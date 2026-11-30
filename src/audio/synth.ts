import { ChordDefinition } from '../types/guitar';
import { midiToFreq, STANDARD_TUNING_FREQS, STANDARD_TUNING_MIDI } from '../data/chords';

class AcousticAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bodyFilter: BiquadFilterNode | null = null;

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();

      // Warm acoustic guitar body resonance filter chain
      this.bodyFilter = this.ctx.createBiquadFilter();
      this.bodyFilter.type = 'peaking';
      this.bodyFilter.frequency.value = 185;
      this.bodyFilter.Q.value = 1.2;
      this.bodyFilter.gain.value = 3.2;

      const trebleSoft = this.ctx.createBiquadFilter();
      trebleSoft.type = 'lowpass';
      trebleSoft.frequency.value = 3400;
      trebleSoft.Q.value = 0.55;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.72;

      this.bodyFilter.connect(trebleSoft);
      trebleSoft.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    return this.ctx;
  }

  /**
   * Karplus-Strong plucked acoustic string synthesis.
   * Produces a remarkably organic steel-string acoustic guitar timbre directly in Web Audio.
   */
  public playGuitarNote(freq: number, delaySec = 0, velocity = 0.75, durationSec = 2.1): void {
    const ctx = this.ensureContext();
    if (!this.bodyFilter) return;

    const sampleRate = ctx.sampleRate;
    const totalSamples = Math.floor(sampleRate * durationSec);
    const buffer = ctx.createBuffer(1, totalSamples, sampleRate);
    const output = buffer.getChannelData(0);

    const period = Math.max(2, Math.round(sampleRate / freq));
    const ring = new Float32Array(period);

    // Warm shaped noise excitation (pick softness) + zero-DC centering
    let prevNoise = 0;
    let sum = 0;
    for (let i = 0; i < period; i++) {
      const white = Math.random() * 2 - 1;
      prevNoise = 0.45 * white + 0.55 * prevNoise;
      ring[i] = prevNoise * velocity;
      sum += ring[i];
    }
    const mean = sum / period;
    for (let i = 0; i < period; i++) {
      ring[i] -= mean;
    }

    // Frequency-dependent decay so bass strings sustain longer than high strings
    const damping = freq < 160 ? 0.9968 : freq < 280 ? 0.9955 : 0.9935;
    let ptr = 0;

    for (let i = 0; i < totalSamples; i++) {
      const nextPtr = (ptr + 1) % period;
      const sample = ring[ptr];
      output[i] = sample;
      // Classic Karplus-Strong averaging filter
      ring[ptr] = 0.5 * (ring[ptr] + ring[nextPtr]) * damping;
      ptr = nextPtr;
    }

    // Smooth micro-fade out at the very tail to guarantee zero click
    const fadeLen = Math.min(2048, totalSamples);
    for (let i = 0; i < fadeLen; i++) {
      output[totalSamples - 1 - i] *= i / fadeLen;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const noteGain = ctx.createGain();
    const startAt = ctx.currentTime + delaySec;
    noteGain.gain.setValueAtTime(0.0005, startAt);
    noteGain.gain.linearRampToValueAtTime(0.55, startAt + 0.008);
    noteGain.gain.exponentialRampToValueAtTime(0.0008, startAt + durationSec);

    source.connect(noteGain);
    noteGain.connect(this.bodyFilter);
    source.start(startAt);
    source.stop(startAt + durationSec + 0.02);
  }

  public playReferenceString(stringIdx: number): void {
    const freq = STANDARD_TUNING_FREQS[stringIdx];
    if (!freq) return;
    this.playGuitarNote(freq, 0, 0.85, 2.8);
  }

  public getBassStringIndex(chord: ChordDefinition): number {
    for (let i = 0; i < 6; i++) {
      if (chord.frets[i] >= 0) return i;
    }
    return 0;
  }

  public pluckChordString(
    chord: ChordDefinition,
    requestedStringIdx: number,
    capo = 0,
    velocity = 0.72,
    durationSec = 2.0
  ): number {
    let actualIdx = requestedStringIdx;
    // If bass note requested (0) and string 6 is muted, pick chord's actual lowest bass string
    if (requestedStringIdx === 0 && chord.frets[0] < 0) {
      actualIdx = this.getBassStringIndex(chord);
    }
    const fret = chord.frets[actualIdx];
    if (fret < 0) return -1;

    const midi = STANDARD_TUNING_MIDI[actualIdx] + capo + fret;
    this.playGuitarNote(midiToFreq(midi), 0, velocity, durationSec);
    return actualIdx;
  }

  public strumChord(
    chord: ChordDefinition,
    capo = 0,
    direction: 'D' | 'U' = 'D',
    velocity = 0.7,
    onStringPluck?: (stringIdx: number) => void,
    durationSec = 1.8
  ): void {
    const order = direction === 'D' ? [0, 1, 2, 3, 4, 5] : [5, 4, 3, 2, 1, 0];
    let step = 0;
    const spreadSec = direction === 'D' ? 0.022 : 0.015;

    order.forEach((sIdx) => {
      const fret = chord.frets[sIdx];
      if (fret < 0) return;
      const midi = STANDARD_TUNING_MIDI[sIdx] + capo + fret;
      const delay = step * spreadSec;
      const vel = direction === 'U' ? velocity * 0.78 : velocity;
      this.playGuitarNote(midiToFreq(midi), delay, vel, durationSec);
      if (onStringPluck) {
        window.setTimeout(() => onStringPluck(sIdx), Math.round(delay * 1000));
      }
      step++;
    });
  }

  /**
   * Percussive muted-string chuck (palm/fret-hand mute slap '×' on beat &).
   */
  public strumChuck(onStringPluck?: (stringIdx: number) => void, velocity = 0.5): void {
    const ctx = this.ensureContext();
    if (!this.masterGain) return;

    const durationSec = 0.055;
    const totalSamples = Math.floor(ctx.sampleRate * durationSec);
    const buffer = ctx.createBuffer(1, totalSamples, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < totalSamples; i++) {
      const env = Math.exp(-i / (ctx.sampleRate * 0.011));
      data[i] = (Math.random() * 2 - 1) * env * velocity;
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1150;
    filter.Q.value = 1.4;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.65, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationSec);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start();
    src.stop(ctx.currentTime + durationSec + 0.01);

    if (onStringPluck) {
      [2, 3, 4, 5].forEach((sIdx, idx) => {
        window.setTimeout(() => onStringPluck(sIdx), idx * 5);
      });
    }
  }

  public arpeggiateChord(
    chord: ChordDefinition,
    capo = 0,
    onStringPluck?: (stringIdx: number) => void
  ): void {
    let step = 0;
    const gapSec = 0.14;
    chord.frets.forEach((fret, sIdx) => {
      if (fret < 0) return;
      const midi = STANDARD_TUNING_MIDI[sIdx] + capo + fret;
      const delay = step * gapSec;
      this.playGuitarNote(midiToFreq(midi), delay, 0.78, 2.1);
      if (onStringPluck) {
        window.setTimeout(() => onStringPluck(sIdx), Math.round(delay * 1000));
      }
      step++;
    });
  }

  public playMetronomeClick(accent = false): void {
    const ctx = this.ensureContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(accent ? 1280 : 880, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(accent ? 540 : 420, ctx.currentTime + 0.035);

    gain.gain.setValueAtTime(accent ? 0.22 : 0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.045);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.05);
  }
}

export const acousticAudio = new AcousticAudioEngine();
