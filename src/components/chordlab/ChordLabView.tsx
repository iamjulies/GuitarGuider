import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Mic, MicOff, Music, Sparkles, Volume2 } from 'lucide-react';
import { CameraPreset, ChordMatchResult, Language, ThemeMode } from '../../types/guitar';
import { CHORDS, CHORD_ORDER, NOTE_NAMES, transposeChordName } from '../../data/chords';
import { UI_TEXT, t } from '../../i18n/translations';
import { acousticAudio } from '../../audio/synth';
import { MicChordSession } from '../../audio/chordDetector';
import { GuitarCanvas } from '../three/GuitarCanvas';

interface ChordLabViewProps {
  lang: Language;
  theme: ThemeMode;
  initialChordId?: string;
}

const FINGER_BADGES: { num: 1 | 2 | 3 | 4; color: string }[] = [
  { num: 1, color: '#f59e0b' },
  { num: 2, color: '#10b981' },
  { num: 3, color: '#6366f1' },
  { num: 4, color: '#ec4899' },
];

export const ChordLabView: React.FC<ChordLabViewProps> = ({
  lang,
  theme,
  initialChordId = 'G',
}) => {
  const [selectedId, setSelectedId] = useState<string>(
    CHORDS[initialChordId] ? initialChordId : 'G'
  );
  const [capo, setCapo] = useState<number>(0);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('angled');
  const [plucked, setPlucked] = useState<number[]>([0, 0, 0, 0, 0, 0]);

  const micSessionRef = useRef<MicChordSession | null>(null);
  const [micActive, setMicActive] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [matchResult, setMatchResult] = useState<ChordMatchResult | null>(null);

  const chord = CHORDS[selectedId] ?? CHORDS.G;
  const soundingName = transposeChordName(chord.id, capo);

  useEffect(() => {
    if (CHORDS[initialChordId]) {
      setSelectedId(initialChordId);
    }
  }, [initialChordId]);

  useEffect(() => {
    micSessionRef.current?.setTarget(selectedId, capo);
  }, [selectedId, capo]);

  useEffect(() => {
    return () => {
      micSessionRef.current?.stop();
    };
  }, []);

  const triggerPluckVisual = (sIdx: number) => {
    setPlucked((prev) => {
      const next = [...prev];
      next[sIdx] = performance.now();
      return next;
    });
  };

  const handleStrum = () => {
    acousticAudio.strumChord(chord, capo, 'D', 0.78, triggerPluckVisual);
  };

  const handleArpeggio = () => {
    acousticAudio.arpeggiateChord(chord, capo, triggerPluckVisual);
  };

  const handlePluckSingle = (sIdx: number) => {
    const actual = acousticAudio.pluckChordString(chord, sIdx, capo, 0.78);
    if (actual >= 0) triggerPluckVisual(actual);
  };

  const handleSelectChord = (cid: string) => {
    setSelectedId(cid);
    const c = CHORDS[cid];
    if (c) {
      acousticAudio.strumChord(c, capo, 'D', 0.74, triggerPluckVisual);
    }
  };

  const handleToggleMic = async () => {
    if (micActive) {
      micSessionRef.current?.stop();
      setMicActive(false);
      setMatchResult(null);
      return;
    }
    setMicError(null);
    if (!micSessionRef.current) {
      micSessionRef.current = new MicChordSession();
    }
    const ok = await micSessionRef.current.start(
      selectedId,
      capo,
      (res) => setMatchResult(res),
      () => {
        setMicError(t(UI_TEXT.tuner.micError, lang));
        setMicActive(false);
      }
    );
    if (ok) setMicActive(true);
  };

  const isMatched = Boolean(micActive && matchResult?.matched);

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl tracking-tight">{t(UI_TEXT.chords.title, lang)}</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            {t(UI_TEXT.chords.subtitle, lang)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleStrum}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-transform hover:scale-[1.03]"
          >
            <Volume2 className="h-4 w-4" />
            <span>{t(UI_TEXT.chords.strum, lang)}</span>
          </button>

          <button
            type="button"
            onClick={handleArpeggio}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-colors hover:border-[var(--accent)]"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-strong)',
            }}
          >
            <Music className="h-4 w-4 text-[var(--accent)]" />
            <span>{t(UI_TEXT.chords.arpeggio, lang)}</span>
          </button>

          <button
            type="button"
            onClick={handleToggleMic}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-white transition-all ${
              micActive ? 'bg-rose-500 hover:bg-rose-600' : 'bg-emerald-600 hover:bg-emerald-700'
            }`}
          >
            {micActive ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            <span>
              {micActive ? t(UI_TEXT.chords.micCheckStop, lang) : t(UI_TEXT.chords.micCheckStart, lang)}
            </span>
          </button>
        </div>
      </div>

      {micError && (
        <div className="flex items-center gap-2 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-500">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{micError}</span>
        </div>
      )}

      {/* Chord Picker Ribbon */}
      <div className="flex flex-wrap gap-2">
        {CHORD_ORDER.map((cid) => {
          const item = CHORDS[cid];
          const active = cid === selectedId;
          return (
            <button
              key={cid}
              type="button"
              onClick={() => handleSelectChord(cid)}
              className={`cursor-pointer rounded-2xl border px-4 py-2 font-mono text-sm font-bold transition-all ${
                active
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-white shadow-md'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[var(--accent)]'
              }`}
            >
              {item.name}
            </button>
          );
        })}
      </div>

      {/* Main 3D Stage + Inspector */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <GuitarCanvas
            chord={chord}
            capo={capo}
            pluckedTimestamps={plucked}
            theme={theme}
            lang={lang}
            cameraPreset={cameraPreset}
            onCameraPresetChange={setCameraPreset}
            onPluckString={handlePluckSingle}
            highlightMatched={isMatched}
            heightClass="h-[380px] sm:h-[460px]"
          />
        </div>

        <div className="space-y-4 lg:col-span-4">
          {/* Chord Info Card */}
          <div className="studio-card rounded-3xl p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div
                  className={`font-display leading-none ${
                    chord.name.length >= 8
                      ? 'text-2xl sm:text-3xl'
                      : chord.name.length >= 5
                      ? 'text-3xl sm:text-4xl'
                      : 'text-5xl'
                  }`}
                >
                  {chord.name}
                </div>
                <div className="mt-1 text-sm font-medium text-[var(--text-secondary)]">
                  {t(chord.fullName, lang)}
                </div>
              </div>
              <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-[11px] font-semibold text-[var(--accent)]">
                {t(chord.vibeTag, lang)}
              </span>
            </div>

            {capo > 0 && (
              <div
                className="mt-3 flex items-center justify-between rounded-xl px-3 py-2 text-xs"
                style={{ backgroundColor: 'var(--bg-secondary)' }}
              >
                <span className="text-[var(--text-muted)]">{t(UI_TEXT.chords.soundingAs, lang)}</span>
                <span className="font-mono font-bold text-[var(--accent)]">{soundingName}</span>
              </div>
            )}

            {/* Beginner Tip */}
            <div
              className="mt-4 rounded-2xl border p-3.5 text-xs leading-relaxed text-[var(--text-secondary)]"
              style={{
                backgroundColor: 'var(--bg-secondary)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <div className="mb-1 flex items-center gap-1.5 font-semibold text-[var(--accent)]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>{lang === 'vi' ? 'Mẹo bấm không tịt dây' : 'Clean Tone Pro Tip'}</span>
              </div>
              {t(chord.tip, lang)}
            </div>

            {/* 3D Capo Slider */}
            <div className="mt-5 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[var(--text-primary)]">
                  {t(UI_TEXT.chords.capo, lang)}
                </span>
                <span className="font-mono font-bold text-[var(--accent)]">
                  {capo === 0 ? t(UI_TEXT.chords.noCapo, lang) : `Capo ${capo}`}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={7}
                step={1}
                value={capo}
                onChange={(e) => setCapo(Number(e.target.value))}
                className="h-2 w-full cursor-pointer accent-[var(--accent)]"
              />
              <div className="flex justify-between font-mono text-[10px] text-[var(--text-muted)]">
                {[0, 1, 2, 3, 4, 5, 6, 7].map((n) => (
                  <span key={n}>{n}</span>
                ))}
              </div>
            </div>
          </div>

          {/* Finger Color Legend */}
          <div className="studio-card rounded-3xl p-5">
            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              {t(UI_TEXT.chords.fingerLegend, lang)}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {FINGER_BADGES.map(({ num, color }) => (
                <div
                  key={num}
                  className="flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs font-medium"
                  style={{ backgroundColor: 'var(--bg-secondary)' }}
                >
                  <span
                    className="flex h-5 w-5 items-center justify-center rounded-full font-mono text-[11px] font-bold text-white"
                    style={{ backgroundColor: color }}
                  >
                    {num}
                  </span>
                  <span>{t(UI_TEXT.chords.fingers[num], lang)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Live Mic Chromagram Card (When Mic Active) */}
          {micActive && (
            <div className="studio-card rounded-3xl p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold">
                  {isMatched ? (
                    <span className="inline-flex items-center gap-1.5 text-emerald-500">
                      <CheckCircle2 className="h-4 w-4" />
                      {t(UI_TEXT.chords.micMatched, lang)} {soundingName}!
                    </span>
                  ) : (
                    <span className="text-[var(--text-secondary)]">
                      {t(UI_TEXT.chords.micWaiting, lang)}
                    </span>
                  )}
                </span>
                <span className="font-mono text-xs text-[var(--text-muted)]">
                  {Math.round((matchResult?.confidence ?? 0) * 100)}%
                </span>
              </div>

              {/* 12-Bin Live Chromagram */}
              <div className="mt-3 grid grid-cols-12 items-end gap-1 pt-2">
                {NOTE_NAMES.map((note, idx) => {
                  const val = matchResult?.chroma[idx] ?? 0;
                  const isTargetNote = chord.pitchClasses.some((pc) => (pc + capo) % 12 === idx);
                  return (
                    <div key={note} className="flex flex-col items-center gap-1">
                      <div className="flex h-14 w-full items-end rounded-sm bg-black/10 p-0.5 dark:bg-white/5">
                        <div
                          className="w-full rounded-sm transition-all duration-75"
                          style={{
                            height: `${Math.max(8, Math.round(val * 100))}%`,
                            backgroundColor: isTargetNote ? '#10b981' : 'var(--accent)',
                            opacity: isTargetNote ? 0.95 : 0.4,
                          }}
                        />
                      </div>
                      <span
                        className={`font-mono text-[9px] ${
                          isTargetNote ? 'font-bold text-emerald-500' : 'text-[var(--text-muted)]'
                        }`}
                      >
                        {note}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
