import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Guitar,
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
  onInspectChord: (chordId: string) => void;
}

export const PracticeView: React.FC<PracticeViewProps> = ({
  lang,
  theme,
  initialSongId,
  onInspectChord,
}) => {
  const [songId, setSongId] = useState<string>(
    SONGS.some((s) => s.id === initialSongId) ? (initialSongId as string) : SONGS[0].id
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedPct, setSpeedPct] = useState(85);
  const [guideAudioOn, setGuideAudioOn] = useState(true);
  const [metronomeOn, setMetronomeOn] = useState(true);
  const [waitMode, setWaitMode] = useState(false);
  const [waitingForChord, setWaitingForChord] = useState(false);
  const [justMatched, setJustMatched] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [nailedCount, setNailedCount] = useState(0);

  const [measureIdx, setMeasureIdx] = useState(0);
  const [stepIdx, setStepIdx] = useState(0); // 0..7 (8th notes per 4-beat measure)
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('angled');
  const [plucked, setPlucked] = useState<number[]>([0, 0, 0, 0, 0, 0]);

  const micSessionRef = useRef<MicChordSession | null>(null);
  const waitingRef = useRef(false);
  waitingRef.current = waitingForChord;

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

  // Sync live mic target whenever measure or song changes
  useEffect(() => {
    micSessionRef.current?.setTarget(currentChord.id, song.capo);
  }, [currentChord.id, song.capo]);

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

  const handleToggleWaitMode = async () => {
    if (waitMode) {
      micSessionRef.current?.stop();
      setWaitMode(false);
      setWaitingForChord(false);
      setMicError(null);
      return;
    }

    setMicError(null);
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
  ]);

  const handleSelectSong = (id: string) => {
    setSongId(id);
    setMeasureIdx(0);
    setStepIdx(0);
    setIsPlaying(false);
    setWaitingForChord(false);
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
  };

  const handlePluck3D = (sIdx: number) => {
    const actual = acousticAudio.pluckChordString(currentChord, sIdx, song.capo, 0.76);
    if (actual >= 0) triggerPluckVisual(actual);
  };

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

        {nailedCount > 0 && (
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-4 py-1.5 text-xs font-bold text-emerald-500">
            <CheckCircle2 className="h-4 w-4" />
            <span>
              {t(UI_TEXT.practice.streak, lang)}: {nailedCount}
            </span>
          </div>
        )}
      </div>

      {/* Song Selector Carousel */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {SONGS.map((item) => {
          const active = item.id === song.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectSong(item.id)}
              className={`group cursor-pointer rounded-2xl border p-4 text-left transition-all ${
                active
                  ? 'border-[var(--accent)] ring-1 ring-[var(--accent)]'
                  : 'border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
              }`}
              style={{
                backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-elevated)',
              }}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
                    {item.artist}
                  </div>
                  <div className="mt-0.5 font-display text-2xl leading-tight">{item.title}</div>
                </div>
                <span
                  className="shrink-0 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold text-white"
                  style={{ backgroundColor: item.vibeColor }}
                >
                  {item.capo > 0 ? `Capo ${item.capo}` : 'No Capo'}
                </span>
              </div>

              <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px] text-[var(--text-secondary)]">
                <span className="rounded-md bg-black/5 px-2 py-0.5 font-mono dark:bg-white/5">
                  {item.bpm} BPM
                </span>
                <span className="rounded-md bg-black/5 px-2 py-0.5 capitalize dark:bg-white/5">
                  {item.style}
                </span>
                <span className="ml-auto font-mono text-[10px] opacity-80">
                  {item.chordsUsed.join(' · ')}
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
            heightClass="h-[340px] sm:h-[410px]"
          />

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
                    <div className="font-mono text-base font-bold">{m.chordId}</div>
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

        {/* Right: Transport & Wait Mode Controls */}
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
                <div className="mt-1 font-display text-5xl leading-none">{currentChord.name}</div>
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
                <div className="mt-1 font-display text-4xl leading-none opacity-80">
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

            {/* Toggles: Wait Mode (Mic), Guide Audio, Metronome */}
            <div className="mt-5 space-y-2.5 border-t pt-4" style={{ borderColor: 'var(--border-subtle)' }}>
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
                  {waitMode ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4 opacity-60" />}
                  <div>
                    <div className="text-xs font-semibold">{t(UI_TEXT.practice.waitMode, lang)}</div>
                    <div className="text-[10px] opacity-75">
                      {t(UI_TEXT.practice.waitModeHint, lang)}
                    </div>
                  </div>
                </div>
                <span className="font-mono text-[10px] font-bold">{waitMode ? 'ON' : 'OFF'}</span>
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
                {lang === 'vi' ? 'Ghi chú phong cách nghệ sĩ' : 'Artist Playing Note'}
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
