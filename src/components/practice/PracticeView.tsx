import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Flame,
  Guitar,
  Keyboard,
  Mic,
  MicOff,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CameraPreset, Language, ThemeMode } from '../../types/guitar';
import { SONGS } from '../../data/songs';
import { CHORDS, transposeChordName } from '../../data/chords';
import { UI_TEXT, t } from '../../i18n/translations';
import { acousticAudio } from '../../audio/synth';
import { MicChordSession } from '../../audio/chordDetector';
import { GuitarCanvas } from '../three/GuitarCanvas';

interface PracticeViewProps {
  lang: Language;
  theme: ThemeMode;
  initialSongId?: string;
  initialKeyboardMode?: boolean;
  onInspectChord: (chordId: string) => void;
}

type RhythmFeedback = {
  type: 'perfect' | 'good' | 'rest';
  label: string;
  id: number;
} | null;

export const PracticeView: React.FC<PracticeViewProps> = ({
  lang,
  theme,
  initialSongId,
  initialKeyboardMode = false,
  onInspectChord,
}) => {
  const [selectedArtist, setSelectedArtist] = useState<string>('ALL');
  const [songId, setSongId] = useState<string>(
    SONGS.some((s) => s.id === initialSongId) ? (initialSongId as string) : SONGS[0].id
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedPct, setSpeedPct] = useState(85);
  const [guideAudioOn, setGuideAudioOn] = useState(!initialKeyboardMode);
  const [metronomeOn, setMetronomeOn] = useState(true);
  const [waitMode, setWaitMode] = useState(false);
  const [keyboardMode, setKeyboardMode] = useState(initialKeyboardMode);
  const [waitingForChord, setWaitingForChord] = useState(false);
  const [justMatched, setJustMatched] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [nailedCount, setNailedCount] = useState(0);

  // No-Guitar Keyboard Mode stats & feedback
  const [combo, setCombo] = useState(0);
  const [hits, setHits] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [rhythmFeedback, setRhythmFeedback] = useState<RhythmFeedback>(null);
  const [padPressed, setPadPressed] = useState(false);

  const [measureIdx, setMeasureIdx] = useState(0);
  const [stepIdx, setStepIdx] = useState(0); // 0..7 (8th notes per 4-beat measure)
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('angled');
  const [plucked, setPlucked] = useState<number[]>([0, 0, 0, 0, 0, 0]);

  const micSessionRef = useRef<MicChordSession | null>(null);
  const waitingRef = useRef(false);
  waitingRef.current = waitingForChord;

  const lastHitKeyRef = useRef<string>('');

  const artists = useMemo(() => {
    const counts = new Map<string, number>();
    SONGS.forEach((s) => counts.set(s.artist, (counts.get(s.artist) ?? 0) + 1));
    return Array.from(counts.entries());
  }, []);

  const filteredSongs = useMemo(
    () => (selectedArtist === 'ALL' ? SONGS : SONGS.filter((s) => s.artist === selectedArtist)),
    [selectedArtist]
  );

  const song = SONGS.find((s) => s.id === songId) ?? SONGS[0];
  const currentMeasure = song.progression[measureIdx % song.progression.length];
  const nextMeasure = song.progression[(measureIdx + 1) % song.progression.length];
  const currentChord = CHORDS[currentMeasure.chordId] ?? CHORDS.G;
  const effectiveBpm = Math.round((song.bpm * speedPct) / 100);

  useEffect(() => {
    if (initialSongId && SONGS.some((s) => s.id === initialSongId)) {
      setSongId(initialSongId);
      setMeasureIdx(0);
      setStepIdx(0);
      setIsPlaying(false);
      setWaitingForChord(false);
    }
  }, [initialSongId]);

  useEffect(() => {
    if (initialKeyboardMode) {
      setKeyboardMode(true);
      setWaitMode(false);
      setGuideAudioOn(false);
      setMetronomeOn(true);
    }
  }, [initialKeyboardMode]);

  // Sync live mic target whenever measure or song changes
  useEffect(() => {
    micSessionRef.current?.setTarget(currentChord.id, song.capo);
  }, [currentChord.id, song.capo]);

  useEffect(() => {
    return () => {
      micSessionRef.current?.stop();
    };
  }, []);

  const triggerPluckVisual = useCallback((sIdx: number) => {
    setPlucked((prev) => {
      const next = [...prev];
      next[sIdx] = performance.now();
      return next;
    });
  }, []);

  const flashFeedback = useCallback((type: 'perfect' | 'good' | 'rest', label: string) => {
    const id = performance.now();
    setRhythmFeedback({ type, label, id });
    if (type === 'perfect') {
      setJustMatched(true);
      window.setTimeout(() => setJustMatched(false), 320);
    }
    window.setTimeout(() => {
      setRhythmFeedback((curr) => (curr && curr.id === id ? null : curr));
    }, 650);
  }, []);

  // Trigger manual strum or pluck in No-Guitar Keyboard Mode
  const performKeyboardAction = useCallback(
    (forcedDirection?: 'D' | 'U', forcedStringIdx?: number) => {
      setPadPressed(true);
      window.setTimeout(() => setPadPressed(false), 120);

      const beatObj = song.pattern[stepIdx % song.pattern.length];

      // 1. Play sound & vibrate 3D strings immediately
      if (typeof forcedStringIdx === 'number') {
        const actual = acousticAudio.pluckChordString(currentChord, forcedStringIdx, song.capo, 0.8);
        if (actual >= 0) triggerPluckVisual(actual);
      } else if (song.style === 'arpeggio') {
        const targetString =
          beatObj && beatObj.action === 'P' && typeof beatObj.stringIdx === 'number'
            ? beatObj.stringIdx
            : 0;
        const actual = acousticAudio.pluckChordString(currentChord, targetString, song.capo, 0.82);
        if (actual >= 0) triggerPluckVisual(actual);
      } else {
        const dir: 'D' | 'U' =
          forcedDirection ?? (beatObj && beatObj.action === 'U' ? 'U' : 'D');
        acousticAudio.strumChord(currentChord, song.capo, dir, 0.8, triggerPluckVisual);
      }

      // 2. Evaluate rhythm accuracy if playing
      if (!isPlaying) return;

      const hitKey = `${measureIdx}-${stepIdx}`;
      if (lastHitKeyRef.current === hitKey) return;
      lastHitKeyRef.current = hitKey;

      setAttempts((a) => a + 1);

      if (beatObj && beatObj.action !== '-') {
        setHits((h) => h + 1);
        setCombo((c) => c + 1);
        flashFeedback('perfect', t(UI_TEXT.practice.hitPerfect, lang));
      } else {
        // Check if adjacent step was active (grace window for beginners)
        const prevBeat = song.pattern[(stepIdx - 1 + song.pattern.length) % song.pattern.length];
        const nextBeat = song.pattern[(stepIdx + 1) % song.pattern.length];
        if (prevBeat?.action !== '-' || nextBeat?.action !== '-') {
          setHits((h) => h + 1);
          setCombo((c) => c + 1);
          flashFeedback('good', t(UI_TEXT.practice.hitGood, lang));
        } else {
          setCombo(0);
          flashFeedback('rest', t(UI_TEXT.practice.hitRest, lang));
        }
      }
    },
    [song, stepIdx, currentChord, isPlaying, measureIdx, triggerPluckVisual, flashFeedback, lang]
  );

  // Global keyboard listener when No-Guitar Mode is enabled
  useEffect(() => {
    if (!keyboardMode) return;

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;

      if (e.code === 'Space') {
        e.preventDefault();
        performKeyboardAction();
      } else if (e.code === 'ArrowDown') {
        e.preventDefault();
        performKeyboardAction('D');
      } else if (e.code === 'ArrowUp') {
        e.preventDefault();
        performKeyboardAction('U');
      } else if (['Digit6', 'Digit5', 'Digit4', 'Digit3', 'Digit2', 'Digit1'].includes(e.code)) {
        // Guitar string numbering: key 6 = Low E (index 0) ... key 1 = High E (index 5)
        e.preventDefault();
        const keyNum = Number(e.code.replace('Digit', ''));
        const stringIdx = 6 - keyNum;
        performKeyboardAction(undefined, stringIdx);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [keyboardMode, performKeyboardAction]);

  const handleToggleKeyboardMode = () => {
    setKeyboardMode((prev) => {
      const next = !prev;
      if (next) {
        micSessionRef.current?.stop();
        setWaitMode(false);
        setWaitingForChord(false);
        setGuideAudioOn(false);
        setMetronomeOn(true);
        setCombo(0);
        setHits(0);
        setAttempts(0);
      } else {
        setGuideAudioOn(true);
      }
      return next;
    });
  };

  const handleToggleWaitMode = async () => {
    if (waitMode) {
      micSessionRef.current?.stop();
      setWaitMode(false);
      setWaitingForChord(false);
      setMicError(null);
      return;
    }

    setMicError(null);
    setKeyboardMode(false);
    setGuideAudioOn(true);

    if (!micSessionRef.current) {
      micSessionRef.current = new MicChordSession();
    }

    const ok = await micSessionRef.current.start(
      currentChord.id,
      song.capo,
      (res) => {
        if (res.matched && waitingRef.current) {
          setWaitingForChord(false);
          setJustMatched(true);
          setNailedCount((c) => c + 1);
          window.setTimeout(() => setJustMatched(false), 650);
        }
      },
      () => {
        setMicError(t(UI_TEXT.tuner.micError, lang));
        setWaitMode(false);
      }
    );

    if (ok) {
      setWaitMode(true);
      if (isPlaying && stepIdx === 0) {
        setWaitingForChord(true);
      }
    }
  };

  // Core rhythmic sequencer loop (eighth-note steps)
  useEffect(() => {
    if (!isPlaying || waitingForChord) return;

    const eighthNoteMs = (60 / effectiveBpm / 2) * 1000;
    const beatObj = song.pattern[stepIdx % song.pattern.length];

    // Metronome click on quarter notes (steps 0, 2, 4, 6)
    if (metronomeOn && stepIdx % 2 === 0) {
      acousticAudio.playMetronomeClick(stepIdx === 0);
    }

    // Play acoustic guitar guide (strumming or arpeggio)
    if (guideAudioOn && beatObj) {
      if (beatObj.action === 'D' || beatObj.action === 'U') {
        acousticAudio.strumChord(
          currentChord,
          song.capo,
          beatObj.action,
          beatObj.accent ? 0.78 : 0.56,
          triggerPluckVisual
        );
      } else if (beatObj.action === 'P' && typeof beatObj.stringIdx === 'number') {
        const actual = acousticAudio.pluckChordString(
          currentChord,
          beatObj.stringIdx,
          song.capo,
          beatObj.accent ? 0.8 : 0.62
        );
        if (actual >= 0) triggerPluckVisual(actual);
      }
    }

    const timer = window.setTimeout(() => {
      const nextStep = stepIdx + 1;
      if (nextStep >= song.pattern.length) {
        const nextMeasureIdx = (measureIdx + 1) % song.progression.length;
        setStepIdx(0);
        setMeasureIdx(nextMeasureIdx);
        if (waitMode) {
          setWaitingForChord(true);
        }
      } else {
        setStepIdx(nextStep);
      }
    }, eighthNoteMs);

    return () => window.clearTimeout(timer);
  }, [
    isPlaying,
    waitingForChord,
    stepIdx,
    measureIdx,
    effectiveBpm,
    song,
    currentChord,
    guideAudioOn,
    metronomeOn,
    waitMode,
    triggerPluckVisual,
  ]);

  const handleSelectSong = (id: string) => {
    setSongId(id);
    setMeasureIdx(0);
    setStepIdx(0);
    setIsPlaying(false);
    setWaitingForChord(false);
    setCombo(0);
    setHits(0);
    setAttempts(0);
  };

  const handlePlayToggle = () => {
    if (!isPlaying) {
      if (waitMode && stepIdx === 0) {
        setWaitingForChord(true);
      }
      setIsPlaying(true);
    } else {
      setIsPlaying(false);
      setWaitingForChord(false);
    }
  };

  const handleRestart = () => {
    setMeasureIdx(0);
    setStepIdx(0);
    setWaitingForChord(false);
    setNailedCount(0);
    setCombo(0);
    setHits(0);
    setAttempts(0);
    lastHitKeyRef.current = '';
  };

  const handlePluck3D = (sIdx: number) => {
    const actual = acousticAudio.pluckChordString(currentChord, sIdx, song.capo, 0.76);
    if (actual >= 0) triggerPluckVisual(actual);
  };

  const accuracyPct = attempts > 0 ? Math.round((hits / attempts) * 100) : 100;

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl tracking-tight">{t(UI_TEXT.practice.title, lang)}</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            {t(UI_TEXT.practice.subtitle, lang)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {keyboardMode && attempts > 0 && (
            <div className="inline-flex items-center gap-3 rounded-full bg-[var(--accent-soft)] px-4 py-1.5 text-xs font-bold text-[var(--accent)]">
              <span className="inline-flex items-center gap-1">
                <Flame className="h-3.5 w-3.5" />
                {t(UI_TEXT.practice.combo, lang)}: {combo}
              </span>
              <span className="opacity-40">|</span>
              <span>
                {t(UI_TEXT.practice.accuracy, lang)}: {accuracyPct}%
              </span>
            </div>
          )}

          {nailedCount > 0 && (
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-4 py-1.5 text-xs font-bold text-emerald-500">
              <CheckCircle2 className="h-4 w-4" />
              <span>
                {t(UI_TEXT.practice.streak, lang)}: {nailedCount}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Artist Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setSelectedArtist('ALL')}
          className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
            selectedArtist === 'ALL'
              ? 'border-[var(--accent)] bg-[var(--accent)] text-white shadow-sm'
              : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:border-[var(--accent)]'
          }`}
        >
          {t(UI_TEXT.practice.allArtists, lang)} ({SONGS.length})
        </button>

        {artists.map(([artistName, count]) => {
          const active = selectedArtist === artistName;
          return (
            <button
              key={artistName}
              type="button"
              onClick={() => setSelectedArtist(artistName)}
              className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                active
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-white shadow-sm'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:border-[var(--accent)]'
              }`}
            >
              {artistName} ({count})
            </button>
          );
        })}
      </div>

      {/* Song Selector Grid (Scrollable max height so workspace stays compact) */}
      <div className="grid max-h-[260px] gap-3 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
        {filteredSongs.map((item) => {
          const active = item.id === song.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectSong(item.id)}
              className={`group cursor-pointer rounded-2xl border p-3.5 text-left transition-all ${
                active
                  ? 'border-[var(--accent)] ring-1 ring-[var(--accent)]'
                  : 'border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
              }`}
              style={{
                backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-elevated)',
              }}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent)]">
                    {item.artist}
                  </div>
                  <div className="mt-0.5 truncate font-display text-xl leading-tight">
                    {item.title}
                  </div>
                </div>
                <span
                  className="shrink-0 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold text-white"
                  style={{ backgroundColor: item.vibeColor }}
                >
                  {item.capo > 0 ? `Capo ${item.capo}` : 'No Capo'}
                </span>
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] text-[var(--text-secondary)]">
                <span className="rounded-md bg-black/5 px-2 py-0.5 font-mono dark:bg-white/5">
                  {item.bpm} BPM
                </span>
                <span className="rounded-md bg-black/5 px-2 py-0.5 capitalize dark:bg-white/5">
                  {item.style}
                </span>
                <span className="ml-auto font-mono text-[10px] opacity-80">
                  {item.chordsUsed.slice(0, 4).join(' · ')}
                  {item.chordsUsed.length > 4 ? '…' : ''}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {micError && (
        <div className="flex items-center gap-2 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-500">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{micError}</span>
        </div>
      )}

      {/* === LIVE 3D GUITAR + SONG HUD === */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <div className="relative">
            <GuitarCanvas
              chord={currentChord}
              capo={song.capo}
              pluckedTimestamps={plucked}
              theme={theme}
              lang={lang}
              cameraPreset={cameraPreset}
              onCameraPresetChange={setCameraPreset}
              onPluckString={handlePluck3D}
              highlightMatched={justMatched}
              heightClass="h-[340px] sm:h-[400px]"
            />

            {/* Floating Rhythm Timing Feedback Pill */}
            {rhythmFeedback && (
              <div
                className={`pointer-events-none absolute bottom-4 right-4 rounded-full px-4 py-1.5 text-xs font-bold text-white shadow-lg transition-all ${
                  rhythmFeedback.type === 'perfect'
                    ? 'bg-emerald-500'
                    : rhythmFeedback.type === 'good'
                    ? 'bg-amber-500'
                    : 'bg-rose-500/90'
                }`}
              >
                {rhythmFeedback.label}
              </div>
            )}
          </div>

          {/* Interactive No-Guitar Keyboard / Touch Pad (Shown when Keyboard Mode is ON) */}
          {keyboardMode && (
            <div
              className="studio-card rounded-3xl border-2 p-4 transition-colors"
              style={{ borderColor: 'var(--accent)' }}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-[var(--accent)]">
                  <Keyboard className="h-4 w-4" />
                  <span>{t(UI_TEXT.practice.keyboardMode, lang)}</span>
                </div>
                <div className="font-mono text-[11px] text-[var(--text-muted)]">
                  {song.style === 'arpeggio'
                    ? lang === 'vi'
                      ? 'Phím SPACE: Rải theo nhịp · Phím 6→1: Gảy từng dây'
                      : 'SPACE: Pluck beat · Keys 6→1: Individual strings'
                    : lang === 'vi'
                    ? 'Phím SPACE / ↓ / ↑: Quạt chả đúng nhịp'
                    : 'SPACE / ↓ / ↑: Strum on highlighted beat'}
                </div>
              </div>

              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    performKeyboardAction();
                  }}
                  className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl py-4 font-mono text-sm font-bold text-white shadow-md transition-transform ${
                    padPressed ? 'scale-[0.97] bg-emerald-500' : 'bg-[var(--accent)] hover:opacity-95'
                  }`}
                >
                  <span>
                    {song.style === 'arpeggio'
                      ? t(UI_TEXT.practice.keyboardPadPluck, lang)
                      : t(UI_TEXT.practice.keyboardPadStrum, lang)}
                  </span>
                </button>

                {/* Individual 6-String Pluck Keys for Arpeggio Practice */}
                <div className="grid grid-cols-6 gap-1.5 sm:w-64">
                  {[6, 5, 4, 3, 2, 1].map((keyNum) => {
                    const sIdx = 6 - keyNum;
                    const isMuted = currentChord.frets[sIdx] === -1;
                    return (
                      <button
                        key={keyNum}
                        type="button"
                        disabled={isMuted}
                        onMouseDown={(e) => {
                          e.preventDefault();
                          performKeyboardAction(undefined, sIdx);
                        }}
                        className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border py-2 font-mono text-xs font-bold transition-all ${
                          isMuted
                            ? 'cursor-not-allowed opacity-30'
                            : 'border-[var(--border-strong)] bg-[var(--bg-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)] active:scale-95'
                        }`}
                      >
                        <span>{keyNum}</span>
                        <span className="text-[9px] opacity-65">
                          {['E', 'A', 'D', 'G', 'B', 'e'][sIdx]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Chord Progression Timeline Highway */}
          <div className="studio-card rounded-3xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                {song.artist} — {song.title} ({song.capo > 0 ? `Capo ${song.capo}` : 'Open'})
              </div>
              <div className="text-xs font-medium text-[var(--accent)]">
                {currentMeasure.lyricCue}
              </div>
            </div>

            <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-8">
              {song.progression.map((m, idx) => {
                const isCurrent = idx === measureIdx;
                return (
                  <button
                    key={`${m.chordId}-${idx}`}
                    type="button"
                    onClick={() => {
                      setMeasureIdx(idx);
                      setStepIdx(0);
                      setWaitingForChord(false);
                    }}
                    className={`relative cursor-pointer overflow-hidden rounded-2xl border py-3 text-center transition-all ${
                      isCurrent
                        ? 'scale-[1.03] border-[var(--accent)] bg-[var(--accent)] text-white shadow-md'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--text-primary)] hover:border-[var(--accent)]'
                    }`}
                  >
                    <div className="font-mono text-sm font-bold sm:text-base">{m.chordId}</div>
                    {isCurrent && (
                      <div
                        className="absolute bottom-0 left-0 h-1 bg-white/85 transition-all duration-100"
                        style={{ width: `${((stepIdx + 1) / song.pattern.length) * 100}%` }}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Right-Hand Strumming / Arpeggio Pattern Visualizer */}
            <div className="mt-5">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-semibold text-[var(--text-secondary)]">
                  {t(UI_TEXT.practice.rhythmPattern, lang)}
                </span>
                <span className="font-mono text-[11px] text-[var(--accent)]">
                  {t(song.patternName, lang)}
                </span>
              </div>

              <div className="grid grid-cols-8 gap-1.5">
                {song.pattern.map((beat, idx) => {
                  const isActive = isPlaying && idx === stepIdx;
                  return (
                    <div
                      key={idx}
                      className={`flex flex-col items-center justify-center rounded-xl border py-2 transition-all ${
                        isActive
                          ? 'scale-105 border-[var(--accent)] bg-[var(--accent)] text-white shadow-sm'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--text-secondary)]'
                      }`}
                    >
                      <div className="flex h-5 items-center justify-center">
                        {beat.action === 'D' && <ArrowDown className="h-4 w-4 stroke-[2.5]" />}
                        {beat.action === 'U' && <ArrowUp className="h-4 w-4 stroke-[2.5]" />}
                        {beat.action === 'P' && (
                          <span className="font-mono text-xs font-bold">{beat.label}</span>
                        )}
                        {beat.action === '-' && <span className="opacity-35">·</span>}
                      </div>
                      <span className="mt-0.5 font-mono text-[10px] opacity-75">
                        {beat.action === 'P' ? idx + 1 : beat.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Transport & Modes */}
        <div className="space-y-4 lg:col-span-4">
          {/* Active & Next Chord Card */}
          <div className="studio-card rounded-3xl p-5">
            <div className="grid grid-cols-2 gap-3">
              <div
                className="rounded-2xl border p-3.5"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  borderColor: 'var(--accent)',
                }}
              >
                <div className="text-[10px] font-bold tracking-wider text-[var(--accent)]">
                  {t(UI_TEXT.practice.nowPlaying, lang)}
                </div>
                <div className="mt-1 font-display text-4xl leading-none sm:text-5xl">
                  {currentChord.name}
                </div>
                {song.capo > 0 && (
                  <div className="mt-1 font-mono text-[11px] text-[var(--text-secondary)]">
                    = {transposeChordName(currentChord.id, song.capo)}
                  </div>
                )}
              </div>

              <div
                className="rounded-2xl border p-3.5"
                style={{
                  backgroundColor: 'var(--bg-secondary)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <div className="text-[10px] font-bold tracking-wider text-[var(--text-muted)]">
                  {t(UI_TEXT.practice.upNext, lang)}
                </div>
                <div className="mt-1 font-display text-3xl leading-none opacity-80 sm:text-4xl">
                  {nextMeasure.chordId}
                </div>
                <button
                  type="button"
                  onClick={() => onInspectChord(currentChord.id)}
                  className="mt-2 inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-[var(--accent)] hover:underline"
                >
                  <Guitar className="h-3 w-3" />
                  <span>{t(UI_TEXT.practice.openInChordLab, lang)}</span>
                </button>
              </div>
            </div>

            {/* Wait Mode Status Banner */}
            {waitingForChord && (
              <div className="mt-4 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-3 text-center">
                <div className="text-xs font-semibold text-amber-500">
                  {t(UI_TEXT.practice.waitingForYou, lang)}
                </div>
                <button
                  type="button"
                  onClick={() => setWaitingForChord(false)}
                  className="mt-2 cursor-pointer rounded-full bg-amber-500/20 px-3 py-1 text-[11px] font-semibold text-amber-500 hover:bg-amber-500/30"
                >
                  {lang === 'vi' ? 'Bỏ qua bước chờ này →' : 'Skip / Continue →'}
                </button>
              </div>
            )}

            {/* Main Play / Pause / Restart Controls */}
            <div className="mt-5 flex items-center gap-2">
              <button
                type="button"
                onClick={handlePlayToggle}
                className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--accent)] py-3 text-sm font-semibold text-white shadow-md transition-transform hover:scale-[1.02]"
              >
                {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                <span>
                  {isPlaying ? t(UI_TEXT.practice.pause, lang) : t(UI_TEXT.practice.play, lang)}
                </span>
              </button>

              <button
                type="button"
                onClick={handleRestart}
                title={t(UI_TEXT.practice.restart, lang)}
                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border transition-colors hover:border-[var(--accent)]"
                style={{
                  backgroundColor: 'var(--bg-secondary)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>

            {/* Tempo Speed Slider */}
            <div className="mt-5 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold">{t(UI_TEXT.practice.speed, lang)}</span>
                <span className="font-mono font-bold text-[var(--accent)]">
                  {speedPct}% · {effectiveBpm} BPM
                </span>
              </div>
              <input
                type="range"
                min={50}
                max={115}
                step={5}
                value={speedPct}
                onChange={(e) => setSpeedPct(Number(e.target.value))}
                className="h-2 w-full cursor-pointer accent-[var(--accent)]"
              />
              <div className="flex justify-between font-mono text-[10px] text-[var(--text-muted)]">
                <span>50% Slow</span>
                <span>75% Learn</span>
                <span>100% Original</span>
              </div>
            </div>

            {/* Practice Modes: No-Guitar Keyboard Mode + Wait Mode (Mic) + Audio Toggles */}
            <div className="mt-5 space-y-2.5 border-t pt-4" style={{ borderColor: 'var(--border-subtle)' }}>
              {/* No-Guitar Keyboard Mode Toggle */}
              <button
                type="button"
                onClick={handleToggleKeyboardMode}
                className={`flex w-full cursor-pointer items-center justify-between rounded-2xl border px-3.5 py-2.5 text-left transition-all ${
                  keyboardMode
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--text-primary)]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Keyboard className="h-4 w-4 shrink-0" />
                  <div>
                    <div className="text-xs font-semibold">
                      {t(UI_TEXT.practice.keyboardMode, lang)}
                    </div>
                    <div className="text-[10px] opacity-80">
                      {t(UI_TEXT.practice.keyboardModeHint, lang)}
                    </div>
                  </div>
                </div>
                <span className="ml-2 font-mono text-[10px] font-bold">
                  {keyboardMode ? 'ON' : 'OFF'}
                </span>
              </button>

              {/* Wait Mode (Live Mic) Toggle */}
              <button
                type="button"
                onClick={handleToggleWaitMode}
                className={`flex w-full cursor-pointer items-center justify-between rounded-2xl border px-3.5 py-2.5 text-left transition-all ${
                  waitMode
                    ? 'border-emerald-500 bg-emerald-500/12 text-emerald-500'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--text-primary)]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {waitMode ? (
                    <Mic className="h-4 w-4 shrink-0" />
                  ) : (
                    <MicOff className="h-4 w-4 shrink-0 opacity-60" />
                  )}
                  <div>
                    <div className="text-xs font-semibold">{t(UI_TEXT.practice.waitMode, lang)}</div>
                    <div className="text-[10px] opacity-75">
                      {t(UI_TEXT.practice.waitModeHint, lang)}
                    </div>
                  </div>
                </div>
                <span className="ml-2 font-mono text-[10px] font-bold">
                  {waitMode ? 'ON' : 'OFF'}
                </span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setGuideAudioOn((v) => !v)}
                  className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-semibold transition-colors ${
                    guideAudioOn
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--text-muted)]'
                  }`}
                >
                  {guideAudioOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                  <span>{t(UI_TEXT.practice.backingSound, lang)}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setMetronomeOn((v) => !v)}
                  className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-semibold transition-colors ${
                    metronomeOn
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--text-muted)]'
                  }`}
                >
                  <span>{t(UI_TEXT.practice.metronome, lang)}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Artist & Song Coaching Note */}
          <div className="studio-card rounded-3xl p-5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>
                {lang === 'vi' ? 'Ghi chú tông gốc & phong cách' : 'Verified Key & Artist Note'}
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
              {t(song.description, lang)}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-[var(--text-primary)]">
              {t(song.artistNote, lang)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
