import { CHORDS } from '../data/chords';
import { ChordMatchResult } from '../types/guitar';

/**
 * Computes a 12-bin Chromagram (C..B) from FFT magnitude spectrum in guitar range (75Hz - 1400Hz),
 * then scores chords using cosine similarity + root emphasis.
 */
function computeChroma(freqData: Float32Array, sampleRate: number, fftSize: number): number[] {
  const chroma = new Array<number>(12).fill(0);
  const binHz = sampleRate / fftSize;
  const minBin = Math.max(1, Math.floor(75 / binHz));
  const maxBin = Math.min(freqData.length - 1, Math.ceil(1400 / binHz));

  for (let i = minBin; i <= maxBin; i++) {
    const db = freqData[i];
    if (db < -78) continue;
    // Convert dB to linear energy above noise floor
    const mag = Math.pow(10, (db + 80) / 25);
    const freq = i * binHz;
    const midi = 69 + 12 * Math.log2(freq / 440);
    const nearest = Math.round(midi);
    const dist = Math.abs(midi - nearest);

    // Gaussian weighting around exact semitone center to reject between-note noise
    if (dist < 0.45) {
      const weight = Math.exp(-dist * dist * 12);
      const pc = ((nearest % 12) + 12) % 12;
      // Slightly boost fundamental guitar octaves (80-450 Hz)
      const octaveBoost = freq < 460 ? 1.35 : 0.85;
      chroma[pc] += mag * weight * octaveBoost;
    }
  }

  const maxVal = Math.max(...chroma, 1e-6);
  return chroma.map((v) => v / maxVal);
}

function scoreChordTemplate(chroma: number[], pitchClasses: number[], rootPc: number, capo: number): number {
  const template = new Array<number>(12).fill(0);
  pitchClasses.forEach((pc) => {
    const shifted = (pc + capo) % 12;
    template[shifted] = shifted === (rootPc + capo) % 12 ? 1.35 : 1.0;
  });

  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < 12; i++) {
    dot += chroma[i] * template[i];
    normA += chroma[i] * chroma[i];
    normB += template[i] * template[i];
  }
  if (normA < 1e-6 || normB < 1e-6) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

export class MicChordSession {
  private stream: MediaStream | null = null;
  private ctx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private rafId: number | null = null;
  private freqData: Float32Array<ArrayBuffer> | null = null;
  private timeData: Float32Array<ArrayBuffer> | null = null;
  private targetChordId = 'G';
  private capo = 0;

  public setTarget(chordId: string, capo: number): void {
    this.targetChordId = chordId;
    this.capo = capo;
  }

  public async start(
    targetChordId: string,
    capo: number,
    onResult: (res: ChordMatchResult) => void,
    onError: (err: string) => void
  ): Promise<boolean> {
    this.targetChordId = targetChordId;
    this.capo = capo;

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
      this.analyser.fftSize = 8192;
      this.analyser.smoothingTimeConstant = 0.72;
      source.connect(this.analyser);

      this.freqData = new Float32Array(this.analyser.frequencyBinCount);
      this.timeData = new Float32Array(2048);

      const tick = () => {
        if (!this.analyser || !this.freqData || !this.timeData || !this.ctx) return;

        this.analyser.getFloatTimeDomainData(this.timeData);
        let rmsSum = 0;
        for (let i = 0; i < this.timeData.length; i++) {
          rmsSum += this.timeData[i] * this.timeData[i];
        }
        const rms = Math.sqrt(rmsSum / this.timeData.length);

        this.analyser.getFloatFrequencyData(this.freqData);
        const chroma = computeChroma(this.freqData, this.ctx.sampleRate, this.analyser.fftSize);

        if (rms < 0.012) {
          onResult({
            matched: false,
            confidence: 0,
            detectedChordId: null,
            chroma,
            rms,
          });
        } else {
          const targetChord = CHORDS[this.targetChordId];
          const targetScore = targetChord
            ? scoreChordTemplate(chroma, targetChord.pitchClasses, targetChord.rootPc, this.capo)
            : 0;

          let bestId: string | null = null;
          let bestScore = 0;
          Object.values(CHORDS).forEach((c) => {
            const s = scoreChordTemplate(chroma, c.pitchClasses, c.rootPc, this.capo);
            if (s > bestScore) {
              bestScore = s;
              bestId = c.id;
            }
          });

          // Match if target score is strong enough and close to the top candidate
          const matched = targetScore >= 0.68 && targetScore >= bestScore - 0.09;
          onResult({
            matched,
            confidence: targetScore,
            detectedChordId: bestScore >= 0.6 ? bestId : null,
            chroma,
            rms,
          });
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
    this.freqData = null;
    this.timeData = null;
  }
}
