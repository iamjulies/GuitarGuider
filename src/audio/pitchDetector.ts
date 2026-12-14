import { NOTE_NAMES, STANDARD_TUNING_FREQS } from '../data/chords';
import { PitchResult } from '../types/guitar';

const ATTACK_RMS = 0.007;
const ATTACK_CLARITY = 0.72;
const SUSTAIN_RMS = 0.003;
const SUSTAIN_CLARITY = 0.58;
const HOLD_MS = 650;
const SMOOTH_MAX_DELTA_RATIO = 0.08;
const JUMP_CONFIRM_RATIO = 0.05;
const JUMP_CONFIRM_FRAMES = 2;

/**
 * YIN Pitch Detection Algorithm — accurate down to Low E2 (82.4 Hz) on acoustic guitar.
 * Uses hysteresis thresholds so newly plucked notes stay clean while decaying tails hold smoothly.
 */
function detectPitchYIN(
  buffer: Float32Array,
  sampleRate: number,
  isTracking = false
): { freq: number; clarity: number; rms: number } | null {
  const n = buffer.length;
  let rmsSum = 0;
  for (let i = 0; i < n; i++) {
    rmsSum += buffer[i] * buffer[i];
  }
  const rms = Math.sqrt(rmsSum / n);
  const minRms = isTracking ? SUSTAIN_RMS : ATTACK_RMS;
  const minClarity = isTracking ? SUSTAIN_CLARITY : ATTACK_CLARITY;
  if (rms < minRms) return null; // Too quiet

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
  // Prefer a deep first dip to avoid octave errors on attack; during sustain allow falling back
  // to the deepest valley so decaying strings stay tracked down to minClarity (0.58).
  const minTau = Math.max(2, Math.floor(sampleRate / 1100));
  const maxTau = Math.min(half - 2, Math.floor(sampleRate / 65));
  const threshold = isTracking ? 0.22 : 0.16;

  let tauEstimate = -1;
  let bestTau = -1;
  let bestVal = Infinity;

  for (let tau = minTau; tau < maxTau; tau++) {
    const val = yinBuffer[tau];
    if (val < bestVal) {
      bestVal = val;
      bestTau = tau;
    }
    if (val < threshold) {
      while (tau + 1 < maxTau && yinBuffer[tau + 1] < yinBuffer[tau]) {
        tau++;
      }
      tauEstimate = tau;
      break;
    }
  }

  if (tauEstimate === -1) {
    if (bestTau !== -1 && bestVal <= 1 - minClarity) {
      tauEstimate = bestTau;
    } else {
      return null;
    }
  }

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
  if (freq < 65 || freq > 1100 || clarity < minClarity) return null;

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
  private lastValidTime = 0;
  private lastResult: PitchResult | null = null;
  private pendingJumpFreq: number | null = null;
  private pendingJumpCount = 0;

  private resetTrackingState(): void {
    this.smoothFreq = null;
    this.lastValidTime = 0;
    this.lastResult = null;
    this.pendingJumpFreq = null;
    this.pendingJumpCount = 0;
  }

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
      this.resetTrackingState();

      const tick = () => {
        if (!this.analyser || !this.buffer || !this.ctx) return;
        this.analyser.getFloatTimeDomainData(this.buffer);
        const now = performance.now();
        const isTracking = this.lastResult !== null && now - this.lastValidTime <= HOLD_MS;
        const raw = detectPitchYIN(this.buffer, this.ctx.sampleRate, isTracking);

        if (raw) {
          let accepted = false;
          if (this.smoothFreq === null) {
            this.smoothFreq = raw.freq;
            this.pendingJumpFreq = null;
            this.pendingJumpCount = 0;
            accepted = true;
          } else if (Math.abs(raw.freq - this.smoothFreq) / this.smoothFreq < SMOOTH_MAX_DELTA_RATIO) {
            // Smooth exponential filter to keep the needle steady while ringing
            this.smoothFreq = 0.8 * this.smoothFreq + 0.2 * raw.freq;
            this.pendingJumpFreq = null;
            this.pendingJumpCount = 0;
            accepted = true;
          } else {
            // Ignore isolated 1-frame jumps (e.g. harmonic/octave glitches) until confirmed
            if (
              this.pendingJumpFreq !== null &&
              Math.abs(raw.freq - this.pendingJumpFreq) / this.pendingJumpFreq < JUMP_CONFIRM_RATIO
            ) {
              this.pendingJumpCount += 1;
              this.pendingJumpFreq = 0.5 * this.pendingJumpFreq + 0.5 * raw.freq;
            } else {
              this.pendingJumpFreq = raw.freq;
              this.pendingJumpCount = 1;
            }

            if (this.pendingJumpCount >= JUMP_CONFIRM_FRAMES) {
              this.smoothFreq = this.pendingJumpFreq;
              this.pendingJumpFreq = null;
              this.pendingJumpCount = 0;
              accepted = true;
            }
          }

          if (accepted && this.smoothFreq !== null) {
            this.lastValidTime = now;
            const result = analyzeGuitarPitch(this.smoothFreq, raw.clarity, raw.rms);
            this.lastResult = result;
            onResult(result);
          } else if (this.lastResult !== null && now - this.lastValidTime > HOLD_MS) {
            this.resetTrackingState();
            onResult(null);
          }
        } else {
          this.pendingJumpFreq = null;
          this.pendingJumpCount = 0;
          if (this.lastResult !== null && now - this.lastValidTime > HOLD_MS) {
            this.resetTrackingState();
            onResult(null);
          }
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
    this.resetTrackingState();
  }
}
