import { ChordDefinition } from '../types/guitar';
import { STANDARD_TUNING_FREQS, STANDARD_TUNING_MIDI, midiToFreq } from '../data/chords';

interface ActiveStringVoice {
  src: AudioBufferSourceNode;
  gain: GainNode;
}

/**
 * Steel-string acoustic guitar synthesizer built on Web Audio API.
 * Features cached extended Karplus-Strong string buffers (pick-position comb +
 * frequency-calibrated brightness), 6-string physical voice tracking,
 * warm dreadnought body EQ, and a synthesized wooden studio room Convolver.
 */
class AcousticAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bodyInput: AudioNode | null = null;
  private activeStrings: Array<ActiveStringVoice | null> = [null, null, null, null, null, null];
  private bufferCache = new Map<string, AudioBuffer>();

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();

      // Acoustic dreadnought body tone shaping
      const lowBody = this.ctx.createBiquadFilter();
      lowBody.type = 'lowshelf';
      lowBody.frequency.value = 128;
      lowBody.gain.value = 2.6;

      const boxCut = this.ctx.createBiquadFilter();
      boxCut.type = 'peaking';
      boxCut.frequency.value = 285;
      boxCut.Q.value = 1.4;
      boxCut.gain.value = -2.4;

      const pickPresence = this.ctx.createBiquadFilter();
      pickPresence.type = 'peaking';
      pickPresence.frequency.value = 2750;
      pickPresence.Q.value = 0.85;
      pickPresence.gain.value = 2.1;

      const highSmooth = this.ctx.createBiquadFilter();
      highSmooth.type = 'lowpass';
      highSmooth.frequency.value = 5600;
      highSmooth.Q.value = 0.5;

      // Gentle dynamics glue so multi-string strums feel warm and cohesive
      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -14;
      compressor.knee.value = 12;
      compressor.ratio.value = 2.8;
      compressor.attack.value = 0.006;
      compressor.release.value = 0.14;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.82;

      // Synthesized small wooden studio room impulse for natural sustain glue
      const convolver = this.ctx.createConvolver();
      convolver.buffer = this.createStudioRoomIR(this.ctx);

      const dryGain = this.ctx.createGain();
      dryGain.gain.value = 0.86;

      const wetGain = this.ctx.createGain();
      wetGain.gain.value = 0.21;

      lowBody.connect(boxCut);
      boxCut.connect(pickPresence);
      pickPresence.connect(highSmooth);

      highSmooth.connect(dryGain);
      highSmooth.connect(convolver);
      convolver.connect(wetGain);

      dryGain.connect(compressor);
      wetGain.connect(compressor);
      compressor.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this.bodyInput = lowBody;
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    return this.ctx;
  }

  private createStudioRoomIR(ctx: AudioContext): AudioBuffer {
    const durationSec = 0.42;
    const length = Math.floor(ctx.sampleRate * durationSec);
    const ir = ctx.createBuffer(2, length, ctx.sampleRate);

    for (let ch = 0; ch < 2; ch++) {
      const data = ir.getChannelData(ch);
      let lowpassState = 0;
      for (let i = 0; i < length; i++) {
        const t = i / ctx.sampleRate;
        const env = Math.exp(-t * 8.5);
        const raw = (Math.random() * 2 - 1) * env;
        // Progressive high-frequency wood absorption
        lowpassState = 0.65 * lowpassState + 0.35 * raw;
        data[i] = lowpassState * 0.45;
      }
      // Subtle early wooden reflections
      [0.009, 0.017, 0.029].forEach((delaySec, idx) => {
        const sampleIdx = Math.min(length - 1, Math.floor(delaySec * ctx.sampleRate + ch * 11));
        data[sampleIdx] += (ch === 0 ? 1 : -1) * 0.22 * (1 - idx * 0.24);
      });
    }

    return ir;
  }

  public getCurrentTime(): number {
    return this.ensureContext().currentTime;
  }

  public resume(): void {
    this.ensureContext();
  }

  /**
   * Build (and cache) an extended Karplus-Strong steel-string buffer.
   * Uses pick-position comb filtering, peak normalization, and frequency-scaled
   * brightness blend so higher strings keep harmonic shimmer instead of dulling cleanly out.
   */
  private getOrCreateStringBuffer(ctx: AudioContext, freq: number, variant: number): AudioBuffer {
    const key = `${Math.round(freq * 4)}-${variant}`;
    const existing = this.bufferCache.get(key);
    if (existing) return existing;

    if (this.bufferCache.size > 160) {
      const firstKey = this.bufferCache.keys().next().value;
      if (firstKey) this.bufferCache.delete(firstKey);
    }

    const sampleRate = ctx.sampleRate;
    const bufferDuration = 3.6;
    const totalSamples = Math.floor(sampleRate * bufferDuration);
    const buffer = ctx.createBuffer(1, totalSamples, sampleRate);
    const output = buffer.getChannelData(0);

    const period = Math.max(4, Math.round(sampleRate / freq));
    const rawExcitation = new Float32Array(period);

    // Pick noise shaped + warm fundamental foundation
    let pink = 0;
    for (let i = 0; i < period; i++) {
      const white = Math.random() * 2 - 1;
      pink = 0.48 * pink + 0.52 * white;
      const fundamentalWarmth = 0.14 * Math.sin((2 * Math.PI * i) / period);
      rawExcitation[i] = pink + fundamentalWarmth;
    }

    // Pick-position comb filter (~17% along string) for realistic acoustic overtone profile
    const pickDelay = Math.max(1, Math.round(period * (variant === 0 ? 0.16 : 0.19)));
    const ring = new Float32Array(period);
    let mean = 0;
    for (let i = 0; i < period; i++) {
      const combed = rawExcitation[i] - 0.38 * rawExcitation[(i - pickDelay + period) % period];
      ring[i] = combed;
      mean += combed;
    }
    mean /= period;

    let maxAbs = 0.0001;
    for (let i = 0; i < period; i++) {
      ring[i] -= mean;
      const absVal = Math.abs(ring[i]);
      if (absVal > maxAbs) maxAbs = absVal;
    }
    const normScale = 0.85 / maxAbs;
    for (let i = 0; i < period; i++) {
      ring[i] *= normScale;
    }

    // Real-time-normalized damping + gentle weighted lowpass blend (retains steel sparkle)
    const decaySeconds = freq < 140 ? 4.4 : freq < 260 ? 3.8 : 3.2;
    const perCycleDamping = Math.min(0.9988, Math.max(0.972, Math.exp(-3.9 / (freq * decaySeconds))));
    const blend = freq < 145 ? 0.22 : freq < 280 ? 0.15 : 0.1;

    let ptr = 0;
    for (let i = 0; i < totalSamples; i++) {
      const nextPtr = (ptr + 1) % period;
      output[i] = ring[ptr];
      ring[ptr] = ((1 - blend) * ring[ptr] + blend * ring[nextPtr]) * perCycleDamping;
      ptr = nextPtr;
    }

    // De-click 2.5ms onset & 65ms tail
    const fadeIn = Math.min(totalSamples, Math.floor(sampleRate * 0.0025));
    for (let i = 0; i < fadeIn; i++) {
      output[i] *= i / fadeIn;
    }
    const fadeOut = Math.min(totalSamples, Math.floor(sampleRate * 0.065));
    for (let i = 0; i < fadeOut; i++) {
      output[totalSamples - 1 - i] *= i / fadeOut;
    }

    this.bufferCache.set(key, buffer);
    return buffer;
  }

  private stopVoiceAt(voice: ActiveStringVoice, whenSec: number, tauSec = 0.008): void {
    if (!this.ctx) return;
    const dampStart = Math.max(this.ctx.currentTime, whenSec - 0.003);
    voice.gain.gain.cancelScheduledValues(dampStart);
    voice.gain.gain.setTargetAtTime(0.0001, dampStart, tauSec);
    try {
      voice.src.stop(dampStart + Math.max(0.035, tauSec * 5));
    } catch {
      // Ignore already stopped sources
    }
  }

  public dampAllStrings(atTimeSec?: number): void {
    if (!this.ctx) return;
    const when = Math.max(this.ctx.currentTime, atTimeSec ?? this.ctx.currentTime);
    for (let i = 0; i < 6; i++) {
      const voice = this.activeStrings[i];
      if (voice) {
        this.stopVoiceAt(voice, when, 0.009);
        this.activeStrings[i] = null;
      }
    }
  }

  /**
   * Gently mute any ringing string that is muted (X) or changed in the incoming chord
   * so bass notes from the previous chord never muddily bleed into open triads like D or Dm.
   */
  public dampMismatchedStrings(chord: ChordDefinition, atTimeSec?: number): void {
    if (!this.ctx) return;
    const when = Math.max(this.ctx.currentTime, atTimeSec ?? this.ctx.currentTime);
    for (let i = 0; i < 6; i++) {
      if (chord.frets[i] < 0 && this.activeStrings[i]) {
        this.stopVoiceAt(this.activeStrings[i]!, when, 0.008);
        this.activeStrings[i] = null;
      }
    }
  }

  public playGuitarNote(
    freq: number,
    delaySec = 0,
    velocity = 0.75,
    durationSec = 3.4,
    stringIdx = -1,
    atTimeSec?: number
  ): void {
    const ctx = this.ensureContext();
    if (!this.bodyInput) return;

    const baseTime = atTimeSec !== undefined ? Math.max(ctx.currentTime, atTimeSec) : ctx.currentTime;
    const startAt = baseTime + delaySec;

    // Crossfade out previous note still ringing on this same physical string
    if (stringIdx >= 0 && stringIdx < 6 && this.activeStrings[stringIdx]) {
      this.stopVoiceAt(this.activeStrings[stringIdx]!, startAt, 0.006);
      this.activeStrings[stringIdx] = null;
    }

    const variant = Math.random() < 0.5 ? 0 : 1;
    const buffer = this.getOrCreateStringBuffer(ctx, freq, variant);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    // Micro human detune (±1.5 cents) prevents machine-gun phase repetition
    source.playbackRate.value = 1 + (Math.random() - 0.5) * 0.0018;

    // Dynamic pick warmth filter: lighter touches sound warmer/softer, accents shimmer brighter
    const touchLPF = ctx.createBiquadFilter();
    touchLPF.type = 'lowpass';
    touchLPF.frequency.value = 1900 + Math.min(1, velocity) * 3800;

    const noteGain = ctx.createGain();
    const targetLevel = 0.24 * Math.min(1.05, Math.max(0.12, velocity));
    noteGain.gain.setValueAtTime(0.0004, startAt);
    noteGain.gain.linearRampToValueAtTime(targetLevel, startAt + 0.004);

    // Subtle stereo spread across fretboard (bass slightly left, treble slightly right)
    const panAmount = stringIdx >= 0 ? (stringIdx - 2.5) * 0.05 : 0;

    source.connect(touchLPF);
    touchLPF.connect(noteGain);

    if (typeof ctx.createStereoPanner === 'function' && panAmount !== 0) {
      const panner = ctx.createStereoPanner();
      panner.pan.value = panAmount;
      noteGain.connect(panner);
      panner.connect(this.bodyInput);
    } else {
      noteGain.connect(this.bodyInput);
    }

    const actualDur = Math.min(3.55, Math.max(1.4, durationSec));
    source.start(startAt);
    source.stop(startAt + actualDur);

    if (stringIdx >= 0 && stringIdx < 6) {
      this.activeStrings[stringIdx] = { src: source, gain: noteGain };
    }
  }

  public playReferenceString(stringIdx: number): void {
    const freq = STANDARD_TUNING_FREQS[stringIdx];
    if (!freq) return;
    this.playGuitarNote(freq, 0, 0.85, 3.2, stringIdx);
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
    durationSec = 3.2,
    atTimeSec?: number
  ): number {
    let actualIdx = requestedStringIdx;
    if (requestedStringIdx === 0 && chord.frets[0] < 0) {
      actualIdx = this.getBassStringIndex(chord);
    }
    const fret = chord.frets[actualIdx];
    if (fret < 0) return -1;

    const midi = STANDARD_TUNING_MIDI[actualIdx] + capo + fret;
    this.playGuitarNote(midiToFreq(midi), 0, velocity, durationSec, actualIdx, atTimeSec);
    return actualIdx;
  }

  public strumChord(
    chord: ChordDefinition,
    capo = 0,
    direction: 'D' | 'U' = 'D',
    velocity = 0.72,
    onStringPluck?: (stringIdx: number) => void,
    durationSec = 3.4,
    atTimeSec?: number
  ): number[] {
    const rawOrder = direction === 'D' ? [0, 1, 2, 3, 4, 5] : [5, 4, 3, 2, 1, 0];
    const sounding = rawOrder.filter((sIdx) => chord.frets[sIdx] >= 0);

    // Authentic upstroke brushes ONLY the top 3-4 treble strings so bass root keeps ringing cleanly!
    const struckStrings =
      direction === 'U' && sounding.length > 4 ? sounding.slice(0, 4) : sounding;

    const spreadSec = direction === 'D' ? 0.0068 : 0.0055;

    struckStrings.forEach((sIdx, step) => {
      const fret = chord.frets[sIdx];
      const midi = STANDARD_TUNING_MIDI[sIdx] + capo + fret;
      const delay = step * spreadSec;
      const upTaper = direction === 'U' ? Math.max(0.42, 0.78 - step * 0.11) : 0.94 + step * 0.015;
      this.playGuitarNote(
        midiToFreq(midi),
        delay,
        velocity * upTaper,
        durationSec,
        sIdx,
        atTimeSec
      );
      if (onStringPluck && atTimeSec === undefined) {
        window.setTimeout(() => onStringPluck(sIdx), Math.round(delay * 1000));
      }
    });

    return struckStrings;
  }

  /**
   * Organic palm/fret-hand muted-string chuck ('×') routed through body filter.
   */
  public strumChuck(
    onStringPluck?: (stringIdx: number) => void,
    velocity = 0.5,
    atTimeSec?: number
  ): void {
    const ctx = this.ensureContext();
    if (!this.bodyInput) return;

    const when = atTimeSec !== undefined ? Math.max(ctx.currentTime, atTimeSec) : ctx.currentTime;
    this.dampAllStrings(when);

    const durationSec = 0.052;
    const totalSamples = Math.floor(ctx.sampleRate * durationSec);
    const buffer = ctx.createBuffer(1, totalSamples, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < totalSamples; i++) {
      const env = Math.exp(-i / (ctx.sampleRate * 0.01));
      data[i] = (Math.random() * 2 - 1) * env * velocity;
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1280;
    filter.Q.value = 1.1;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.36, when);
    gain.gain.exponentialRampToValueAtTime(0.001, when + durationSec);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.bodyInput);
    src.start(when);
    src.stop(when + durationSec + 0.01);

    if (onStringPluck && atTimeSec === undefined) {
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
    const gapSec = 0.135;
    chord.frets.forEach((fret, sIdx) => {
      if (fret < 0) return;
      const midi = STANDARD_TUNING_MIDI[sIdx] + capo + fret;
      const delay = step * gapSec;
      this.playGuitarNote(midiToFreq(midi), delay, 0.78, 3.4, sIdx);
      if (onStringPluck) {
        window.setTimeout(() => onStringPluck(sIdx), Math.round(delay * 1000));
      }
      step++;
    });
  }

  /**
   * Subtle acoustic fret squeak / string slide noise ("tiếng miết dây") routed
   * through the body EQ and room Convolver for realistic hand shifts and phrase releases.
   */
  public playFretSqueak(
    intensity = 0.6,
    atTimeSec?: number,
    variant: 'shift' | 'release' = 'shift'
  ): void {
    const ctx = this.ensureContext();
    if (!this.bodyInput) return;

    const when = atTimeSec !== undefined ? Math.max(ctx.currentTime, atTimeSec) : ctx.currentTime;
    const clampedIntensity = Math.min(1, Math.max(0.1, intensity));
    const isRelease = variant === 'release';

    const durationSec = isRelease
      ? 0.095 + Math.random() * 0.015
      : 0.062 + Math.random() * 0.022;
    const totalSamples = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
    const buffer = ctx.createBuffer(1, totalSamples, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    // Ridge texture (~95–135 Hz ripple from wound phosphor-bronze string ribs)
    const ridgeFreqHz = isRelease ? 82 + Math.random() * 20 : 108 + Math.random() * 32;
    const doubleTap = !isRelease && Math.random() < 0.45;
    let prevNoise = 0;

    for (let i = 0; i < totalSamples; i++) {
      const t = i / ctx.sampleRate;
      const u = i / totalSamples;
      const ridge = 0.55 + 0.45 * Math.sin(2 * Math.PI * ridgeFreqHz * t);

      let env: number;
      if (isRelease) {
        const attack = Math.min(1, u / 0.16);
        const decay = Math.exp(-Math.max(0, u - 0.16) * 4.4);
        env = attack * decay;
      } else if (doubleTap) {
        // Quick two-syllable finger rub ("kit-kit")
        const p1 = Math.exp(-Math.pow((u - 0.24) / 0.13, 2));
        const p2 = 0.72 * Math.exp(-Math.pow((u - 0.68) / 0.16, 2));
        env = p1 + p2;
      } else {
        const attack = Math.min(1, u / 0.12);
        const decay = Math.exp(-Math.max(0, u - 0.12) * 5.2);
        env = attack * decay;
      }

      // Slight high-emphasis differentiator highlights wire winding crispness
      const white = Math.random() * 2 - 1;
      const bright = white - 0.35 * prevNoise;
      prevNoise = white;
      data[i] = bright * ridge * env;
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    // Route through a gentle fret-hand pan & master envelope into dreadnought body EQ
    const outGain = ctx.createGain();
    const peakGain = (isRelease ? 0.24 : 0.30) * clampedIntensity;
    outGain.gain.setValueAtTime(0.0005, when);
    outGain.gain.linearRampToValueAtTime(peakGain, when + 0.005);
    outGain.gain.exponentialRampToValueAtTime(0.0005, when + durationSec);

    if (typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner();
      panner.pan.value = -0.14;
      outGain.connect(panner);
      panner.connect(this.bodyInput);
    } else {
      outGain.connect(this.bodyInput);
    }

    // 3 narrow wound-string squeak bands (1.9 kHz – 3.8 kHz) with subtle frequency sweep
    const squeakBands = isRelease
      ? [
          { startHz: 2350, endHz: 1920, q: 8.5, weight: 0.9 },
          { startHz: 3050, endHz: 2480, q: 11.5, weight: 0.7 },
          { startHz: 3650, endHz: 2950, q: 9.0, weight: 0.45 },
        ]
      : [
          { startHz: 2050, endHz: 2480, q: 8.0, weight: 0.85 },
          { startHz: 2780, endHz: 3320, q: 12.0, weight: 1.0 },
          { startHz: 3580, endHz: 3180, q: 9.5, weight: 0.55 },
        ];

    const jitter = 0.94 + Math.random() * 0.12;
    for (const band of squeakBands) {
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.value = band.q;
      bp.frequency.setValueAtTime(band.startHz * jitter, when);
      bp.frequency.exponentialRampToValueAtTime(band.endHz * jitter, when + durationSec);

      const bandGain = ctx.createGain();
      bandGain.gain.value = band.weight;

      src.connect(bp);
      bp.connect(bandGain);
      bandGain.connect(outGain);
    }

    src.start(when);
    src.stop(when + durationSec + 0.015);
  }

  /**
   * Subtle wooden rim knock metronome so it supports timing without overshadowing acoustic guitar.
   */
  public playMetronomeClick(accent = false, atTimeSec?: number): void {
    const ctx = this.ensureContext();
    const when = atTimeSec !== undefined ? Math.max(ctx.currentTime, atTimeSec) : ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(accent ? 760 : 540, when);
    osc.frequency.exponentialRampToValueAtTime(accent ? 320 : 250, when + 0.025);

    gain.gain.setValueAtTime(accent ? 0.095 : 0.045, when);
    gain.gain.exponentialRampToValueAtTime(0.0008, when + 0.032);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(when);
    osc.stop(when + 0.04);
  }
}

export const acousticAudio = new AcousticAudioEngine();
