import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, Mic, MicOff, Volume2 } from 'lucide-react';
import { CameraPreset, Language, PitchResult, ThemeMode } from '../../types/guitar';
import { STANDARD_TUNING_FREQS, STANDARD_TUNING_NAMES } from '../../data/chords';
import { UI_TEXT, t } from '../../i18n/translations';
import { MicPitchSession } from '../../audio/pitchDetector';
import { acousticAudio } from '../../audio/synth';
import { GuitarCanvas } from '../three/GuitarCanvas';

interface TunerViewProps {
  lang: Language;
  theme: ThemeMode;
}

export const TunerView: React.FC<TunerViewProps> = ({ lang, theme }) => {
  const sessionRef = useRef<MicPitchSession | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [pitch, setPitch] = useState<PitchResult | null>(null);
  const [lockedString, setLockedString] = useState<number | null>(null);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('angled');
  const [plucked, setPlucked] = useState<number[]>([0, 0, 0, 0, 0, 0]);

  useEffect(() => {
    return () => {
      sessionRef.current?.stop();
    };
  }, []);

  const triggerPluckVisual = (sIdx: number) => {
    setPlucked((prev) => {
      const next = [...prev];
      next[sIdx] = performance.now();
      return next;
    });
  };

  const handleToggleMic = async () => {
    if (isListening) {
      sessionRef.current?.stop();
      setIsListening(false);
      setPitch(null);
      return;
    }
    setErrorMsg(null);
    if (!sessionRef.current) {
      sessionRef.current = new MicPitchSession();
    }
    const ok = await sessionRef.current.start(
      (res) => setPitch(res),
      () => {
        setErrorMsg(t(UI_TEXT.tuner.micError, lang));
        setIsListening(false);
      }
    );
    if (ok) setIsListening(true);
  };

  const handlePlayReference = (stringIdx: number) => {
    setLockedString(stringIdx);
    acousticAudio.playReferenceString(stringIdx);
    triggerPluckVisual(stringIdx);
  };

  // Compute active target string and cents offset
  const activeStringIndex =
    lockedString !== null ? lockedString : pitch ? pitch.closestStringIndex : null;

  const displayCents = (() => {
    if (!pitch) return 0;
    if (lockedString !== null) {
      const targetFreq = STANDARD_TUNING_FREQS[lockedString];
      return Math.round(1200 * Math.log2(pitch.frequency / targetFreq));
    }
    return pitch.stringCents;
  })();

  const clampedCents = Math.max(-50, Math.min(50, displayCents));
  const isInTune = Boolean(pitch && Math.abs(displayCents) <= 6);
  const needlePercent = ((clampedCents + 50) / 100) * 100;

  const statusText = !pitch
    ? t(UI_TEXT.tuner.listening, lang)
    : isInTune
    ? t(UI_TEXT.tuner.inTune, lang)
    : displayCents < 0
    ? t(UI_TEXT.tuner.tooFlat, lang)
    : t(UI_TEXT.tuner.tooSharp, lang);

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl tracking-tight">{t(UI_TEXT.tuner.title, lang)}</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            {t(UI_TEXT.tuner.subtitle, lang)}
          </p>
        </div>

        <button
          type="button"
          onClick={handleToggleMic}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-all hover:scale-[1.02] ${
            isListening ? 'bg-rose-500 hover:bg-rose-600' : 'bg-[var(--accent)]'
          }`}
        >
          {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          <span>{isListening ? t(UI_TEXT.tuner.stopMic, lang) : t(UI_TEXT.tuner.startMic, lang)}</span>
        </button>
      </div>

      {errorMsg && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-500">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Live Precision Gauge */}
        <div className="studio-card flex flex-col justify-between rounded-3xl p-6 lg:col-span-5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              STANDARD · E A D G B E
            </span>
            <button
              type="button"
              onClick={() => setLockedString(null)}
              className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                lockedString === null
                  ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)]'
              }`}
            >
              {t(UI_TEXT.tuner.autoMode, lang)}
            </button>
          </div>

          {/* Note Big Display */}
          <div className="my-6 text-center">
            <div
              className={`font-display text-8xl leading-none transition-colors duration-100 ease-out ${
                isInTune
                  ? 'text-emerald-500'
                  : pitch
                  ? 'text-[var(--text-primary)]'
                  : 'text-[var(--text-muted)]'
              }`}
            >
              {pitch
                ? `${pitch.noteName}${pitch.octave}`
                : activeStringIndex !== null
                ? STANDARD_TUNING_NAMES[activeStringIndex]
                : '--'}
            </div>

            <div className="mt-2 font-mono text-sm tabular-nums text-[var(--text-secondary)] transition-all duration-100 ease-out">
              {pitch
                ? `${pitch.frequency.toFixed(1)} Hz · ${displayCents > 0 ? '+' : ''}${displayCents} cents`
                : activeStringIndex !== null
                ? `${STANDARD_TUNING_FREQS[activeStringIndex].toFixed(1)} Hz (Target)`
                : isListening
                ? 'Waiting for signal...'
                : 'Mic paused'}
            </div>

            <div
              className={`mt-3 inline-flex rounded-full px-4 py-1 text-xs font-bold tracking-wide transition-colors duration-100 ease-out ${
                isInTune
                  ? 'bg-emerald-500/15 text-emerald-500'
                  : pitch
                  ? 'bg-amber-500/15 text-amber-500'
                  : 'bg-[var(--bg-secondary)] text-[var(--text-muted)]'
              }`}
            >
              {statusText}
            </div>
          </div>

          {/* Precision Linear Meter (-50 .. 0 .. +50 cents) */}
          <div className="space-y-2">
            <div className="relative h-10 rounded-2xl border px-3" style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-subtle)' }}>
              {/* Center Sweet Spot Zone */}
              <div className="absolute bottom-1 top-1 left-1/2 w-10 -translate-x-1/2 rounded-lg bg-emerald-500/15" />
              <div className="absolute bottom-0 top-0 left-1/2 w-0.5 -translate-x-1/2 bg-emerald-500/70" />

              {/* Tick marks */}
              <div className="flex h-full items-center justify-between opacity-30">
                {Array.from({ length: 11 }).map((_, idx) => (
                  <div
                    key={idx}
                    className={`w-px ${idx === 5 ? 'h-6 bg-emerald-500' : 'h-3 bg-current'}`}
                  />
                ))}
              </div>

              {/* Moving Needle */}
              {pitch && (
                <div
                  className="absolute bottom-1 top-1 w-2 -translate-x-1/2 rounded-full shadow-md transition-all duration-100 ease-out"
                  style={{
                    left: `${needlePercent}%`,
                    backgroundColor: isInTune ? '#10b981' : '#f59e0b',
                  }}
                />
              )}
            </div>
            <div className="flex justify-between font-mono text-[10px] text-[var(--text-muted)]">
              <span>-50¢ FLAT</span>
              <span className="text-emerald-500">0¢ PERFECT</span>
              <span>+50¢ SHARP</span>
            </div>
          </div>

          {/* 6 String Reference Tone Buttons */}
          <div className="mt-6 space-y-2">
            <div className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
              <Volume2 className="h-3.5 w-3.5 text-[var(--accent)]" />
              <span>{t(UI_TEXT.tuner.referenceTone, lang)}</span>
            </div>
            <div className="grid grid-cols-6 gap-2">
              {STANDARD_TUNING_NAMES.map((name, idx) => {
                const isSelected = activeStringIndex === idx;
                return (
                  <button
                    key={name}
                    type="button"
                    onClick={() => handlePlayReference(idx)}
                    className={`flex cursor-pointer flex-col items-center rounded-2xl border py-2.5 transition-all ${
                      isSelected
                        ? 'border-[var(--accent)] bg-[var(--accent)] text-white shadow-md'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-secondary)] hover:border-[var(--accent)]'
                    }`}
                  >
                    <span className="text-[10px] opacity-75">#{6 - idx}</span>
                    <span className="font-mono text-sm font-bold">{name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Interactive 3D Headstock & Strings */}
        <div className="lg:col-span-7">
          <GuitarCanvas
            chord={null}
            capo={0}
            pluckedTimestamps={plucked}
            activeStringIndex={activeStringIndex}
            theme={theme}
            lang={lang}
            cameraPreset={cameraPreset}
            onCameraPresetChange={setCameraPreset}
            onPluckString={handlePlayReference}
            highlightMatched={isInTune}
            heightClass="h-[380px] sm:h-[460px]"
          />
        </div>
      </div>
    </div>
  );
};
