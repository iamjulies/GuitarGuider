import { NOTE_NAMES, STANDARD_TUNING_FREQS } from '../data/chords';
import { PitchResult } from '../types/guitar';

/**
 * YIN Pitch Detection Algorithm — accurate down to Low E2 (82.4 Hz) on acoustic guitar.
 */
function detectPitchYIN(buffer: Float32Array, sampleRate: number): { freq: number; clarity: number; rms: number } | null {
  const n = buffer.length;
  let rmsSum = 0;
  for (let i = 0; i < n; i++) {
    rmsSum += buffer[i] * buffer[i];
  }
  const rms = Math.sqrt(rmsSum / n);
  if (rms < 0.008) return null; // Too quiet

  const half = Math.floor(n / 2);
  const yinBuffer = new Float32Array(half);

  // Step 1: Difference function
  for (let tau = 1; tau < half; tau++) {
    let sum = 0;
    for (let i = 0; i < half; i++) {
      const diff = buffer[i] - buffer[i + tau];
      sum += diff * diff;
    }
    yinBuffer[tau] = sum;
  }

  // Step 2: Cumulative mean normalized difference
  yinBuffer[0] = 1;
  let runningSum = 0;
  for (let tau = 1; tau < half; tau++) {
    runningSum += yinBuffer[tau];
    yinBuffer[tau] = runningSum === 0 ? 1 : (yinBuffer[tau] * tau) / runningSum;
  }

  // Step 3: Absolute threshold in valid guitar frequency range (65 Hz - 1100 Hz)
  const minTau = Math.max(2, Math.floor(sampleRate / 1100));
  const maxTau = Math.min(half - 2, Math.floor(sampleRate / 65));
  const threshold = 0.14;

  let tauEstimate = -1;
  for (let tau = minTau; tau < maxTau; tau++) {
    if (yinBuffer[tau] < threshold) {
      while (tau + 1 < maxTau && yinBuffer[tau + 1] < yinBuffer[tau]) {
        tau++;
      }
      tauEstimate = tau;
      break;
    }
  }

  if (tauEstimate === -1) return null;

  // Step 4: Parabolic interpolation for sub-sample precision
  const x0 = tauEstimate > 0 ? tauEstimate - 1 : tauEstimate;
  const x2 = tauEstimate + 1 < half ? tauEstimate + 1 : tauEstimate;
  let betterTau = tauEstimate;

  if (x0 !== tauEstimate && x2 !== tauEstimate) {
    const s0 = yinBuffer[x0];
    const s1 = yinBuffer[tauEstimate];
    const s2 = yinBuffer[x2];
    const denom = 2 * (2 * s1 - s2 - s0);
    if (Math.abs(denom) > 1e-8) {
      betterTau = tauEstimate + (s2 - s0) / denom;
    }
  }

  const freq = sampleRate / betterTau;
  const clarity = Math.max(0, Math.min(1, 1 - yinBuffer[tauEstimate]));
  if (freq < 65 || freq > 1100 || clarity < 0.72) return null;

  return { freq, clarity, rms };
}

export function analyzeGuitarPitch(freq: number, clarity: number, rms: number): PitchResult {
  const midiFloat = 69 + 12 * Math.log2(freq / 440);
  const midi = Math.round(midiFloat);
  const cents = Math.round((midiFloat - midi) * 100);
  const noteName = NOTE_NAMES[((midi % 12) + 12) % 12];
  const octave = Math.floor(midi / 12) - 1;

  // Find closest standard guitar string (0..5)
  let closestStringIndex = 0;
  let minAbsCents = Infinity;
  let bestStringCents = 0;

  STANDARD_TUNING_FREQS.forEach((targetFreq, idx) => {
    const diffCents = 1200 * Math.log2(freq / targetFreq);
    if (Math.abs(diffCents) < minAbsCents) {
      minAbsCents = Math.abs(diffCents);
      closestStringIndex = idx;
      bestStringCents = Math.round(diffCents);
    }
  });

  return {
    frequency: freq,
    noteName,
    octave,
    midi,
    cents,
    closestStringIndex,
    stringCents: bestStringCents,
    clarity,
    rms,
  };
}

export class MicPitchSession {
  private stream: MediaStream | null = null;
  private ctx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private rafId: number | null = null;
  private buffer: Float32Array<ArrayBuffer> | null = null;
  private smoothFreq: number | null = null;

  public async start(
    onResult: (result: PitchResult | null) => void,
    onError: (err: string) => void
  ): Promise<boolean> {
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      const source = this.ctx.createMediaStreamSource(this.stream);
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 4096;
      source.connect(this.analyser);

      this.buffer = new Float32Array(this.analyser.fftSize);
      this.smoothFreq = null;

      const tick = () => {
        if (!this.analyser || !this.buffer || !this.ctx) return;
        this.analyser.getFloatTimeDomainData(this.buffer);
        const raw = detectPitchYIN(this.buffer, this.ctx.sampleRate);

        if (raw) {
          // Gentle exponential smoothing to stabilize tuner needle
          if (this.smoothFreq && Math.abs(raw.freq - this.smoothFreq) / this.smoothFreq < 0.08) {
            this.smoothFreq = this.smoothFreq * 0.7 + raw.freq * 0.3;
          } else {
            this.smoothFreq = raw.freq;
          }
          onResult(analyzeGuitarPitch(this.smoothFreq, raw.clarity, raw.rms));
        } else {
          onResult(null);
        }

        this.rafId = requestAnimationFrame(tick);
      };

      this.rafId = requestAnimationFrame(tick);
      return true;
    } catch (e) {
      onError(e instanceof Error ? e.message : 'Microphone unavailable');
      this.stop();
      return false;
    }
  }

  public stop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.stream) {
      this.stream.getTracks().forEach((t) => t.stop());
      this.stream = null;
    }
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
    this.analyser = null;
    this.buffer = null;
    this.smoothFreq = null;
  }
}
