import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Flame,
  Guitar,
  Keyboard,
  Layers,
  Mic,
  MicOff,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CameraPreset, Language, SongSectionId, StrumBeat, ThemeMode } from '../../types/guitar';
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

type PracticeScope = 'full' | SongSectionId;

interface ExpandedPatternEvent extends StrumBeat {
  startTick: number;
  endTick: number; // exclusive
}

const NOTE_SYMBOL: Record<1 | 2 | 3 | 4, string> = {
  1: '♪',
  2: '♩',
  3: '♩.',
  4: '𝅗𝅥',
};

function expandPattern(pattern: StrumBeat[]): { events: ExpandedPatternEvent[]; totalTicks: number } {
  let cursor = 0;
  const events: ExpandedPatternEvent[] = pattern.map((beat) => {
    const startTick = cursor;
    cursor += beat.ticks;
    return { ...beat, startTick, endTick: cursor };
  });
  return { events, totalTicks: Math.max(1, cursor) };
}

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
  const [practiceScope, setPracticeScope] = useState<PracticeScope>('full');
  const [orderIdx, setOrderIdx] = useState(0);
  const [measureIdx, setMeasureIdx] = useState(0);
  const [tickIdx, setTickIdx] = useState(0); // Eighth-note tick inside current chord measure

  const [isPlaying, setIsPlaying] = useState(false);
  const [loopFullSong, setLoopFullSong] = useState(false);
  const [songCompleted, setSongCompleted] = useState(false);
  const [speedPct, setSpeedPct] = useState(100);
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

  const activeSectionId: SongSectionId =
    practiceScope === 'full'
      ? song.fullSongOrder[orderIdx % song.fullSongOrder.length]
      : practiceScope;

  const activeSection =
    song.sections.find((sec) => sec.id === activeSectionId) ?? song.sections[0];

  const activePattern = activeSection.patternOverride ?? song.pattern;
  const activePatternName = activeSection.patternNameOverride ?? song.patternName;

  const { events: patternEvents, totalTicks: patternTotalTicks } = useMemo(
    () => expandPattern(activePattern),
    [activePattern]
  );

  const safeMeasureIdx = measureIdx % activeSection.measures.length;
  const currentMeasure = activeSection.measures[safeMeasureIdx];
  const isNoChord = currentMeasure.chordId === 'N.C.';
  const currentChord = isNoChord ? null : CHORDS[currentMeasure.chordId] ?? CHORDS.G;

  // Real duration of current chord in eighth-note ticks!
  // 6/8 stores eighth-note counts directly (e.g. 3, 6, 12); 4/4 & 3/4 store quarter-note beats (e.g. 1, 2, 3, 4, 6, 8 -> *2 ticks)
  const measureTotalTicks =
    song.timeSignature === '6/8'
      ? Math.max(1, Math.round(currentMeasure.beats))
      : Math.max(2, Math.round(currentMeasure.beats * 2));

  const safeTickIdx = tickIdx % measureTotalTicks;
  const localPatternTick = safeTickIdx % patternTotalTicks;

  const activeEventIdx = useMemo(
    () =>
      patternEvents.findIndex(
        (ev) => localPatternTick >= ev.startTick && localPatternTick < ev.endTick
      ),
    [patternEvents, localPatternTick]
  );

  // Compute upcoming chord (including crossing into next section in Full Song mode)
  const { nextChordId, nextSectionLabel } = useMemo(() => {
    if (safeMeasureIdx + 1 < activeSection.measures.length) {
      return {
        nextChordId: activeSection.measures[safeMeasureIdx + 1].chordId,
        nextSectionLabel: null as string | null,
      };
    }
    if (practiceScope === 'full') {
      const nextOrd = (orderIdx + 1) % song.fullSongOrder.length;
      const nextSecId = song.fullSongOrder[nextOrd];
      const nextSec = song.sections.find((s) => s.id === nextSecId) ?? song.sections[0];
      return {
        nextChordId: nextSec.measures[0].chordId,
        nextSectionLabel: t(nextSec.label, lang),
      };
    }
    return {
      nextChordId: activeSection.measures[0].chordId,
      nextSectionLabel: null as string | null,
    };
  }, [safeMeasureIdx, activeSection, practiceScope, orderIdx, song, lang]);

  const effectiveBpm = Math.round((song.bpm * speedPct) / 100);

  // Exact eighth-note tick duration in ms based on real time signature!
  // 6/8: BPM = dotted-quarter (= 3 eighth-notes) -> tickMs = 60 / (bpm * 3) * 1000
  // 4/4 & 3/4: BPM = quarter-note (= 2 eighth-notes) -> tickMs = 60 / (bpm * 2) * 1000
  const tickMs =
    song.timeSignature === '6/8'
      ? (60 / (effectiveBpm * 3)) * 1000
      : (60 / (effectiveBpm * 2)) * 1000;

  useEffect(() => {
    if (initialSongId && SONGS.some((s) => s.id === initialSongId)) {
      setSongId(initialSongId);
      setPracticeScope('full');
      setOrderIdx(0);
      setMeasureIdx(0);
      setTickIdx(0);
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

  useEffect(() => {
    if (currentChord) {
      micSessionRef.current?.setTarget(currentChord.id, song.capo);
    }
  }, [currentChord, song.capo]);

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
      window.setTimeout(() => setJustMatched(false), 300);
    }
    window.setTimeout(() => {
      setRhythmFeedback((curr) => (curr && curr.id === id ? null : curr));
    }, 650);
  }, []);

  // Trigger manual strum or pluck in No-Guitar Keyboard Mode (duration-aware!)
  const performKeyboardAction = useCallback(
    (forcedDirection?: 'D' | 'U', forcedStringIdx?: number) => {
      setPadPressed(true);
      window.setTimeout(() => setPadPressed(false), 110);

      const currEvent = patternEvents[activeEventIdx] ?? patternEvents[0];
      const sustainSec = Math.min(2.4, Math.max(0.9, ((currEvent?.ticks ?? 2) * tickMs) / 1000 * 2.1));

      if (!currentChord) {
        if (isPlaying) {
          setCombo(0);
          flashFeedback('rest', t(UI_TEXT.practice.noChordHint, lang));
        }
        return;
      }

      if (typeof forcedStringIdx === 'number') {
        const actual = acousticAudio.pluckChordString(
          currentChord,
          forcedStringIdx,
          song.capo,
          0.8,
          sustainSec
        );
        if (actual >= 0) triggerPluckVisual(actual);
      } else if (currEvent?.action === 'P' || song.style === 'arpeggio') {
        const targetString =
          currEvent && currEvent.action === 'P' && typeof currEvent.stringIdx === 'number'
            ? currEvent.stringIdx
            : 0;
        const actual = acousticAudio.pluckChordString(
          currentChord,
          targetString,
          song.capo,
          0.82,
          sustainSec
        );
        if (actual >= 0) triggerPluckVisual(actual);
      } else if (currEvent?.action === 'X' && !forcedDirection) {
        acousticAudio.strumChuck(triggerPluckVisual, 0.58);
      } else {
        const dir: 'D' | 'U' =
          forcedDirection ?? (currEvent && currEvent.action === 'U' ? 'U' : 'D');
        acousticAudio.strumChord(currentChord, song.capo, dir, 0.8, triggerPluckVisual, sustainSec);
      }

      if (!isPlaying) return;

      const hitKey = `${orderIdx}-${safeMeasureIdx}-${activeEventIdx}-${Math.floor(
        safeTickIdx / patternTotalTicks
      )}`;
      if (lastHitKeyRef.current === hitKey) return;
      lastHitKeyRef.current = hitKey;

      setAttempts((a) => a + 1);

      if (currEvent && currEvent.action !== '-') {
        const isExactStart = localPatternTick === currEvent.startTick;
        setHits((h) => h + 1);
        setCombo((c) => c + 1);
        flashFeedback(
          isExactStart ? 'perfect' : 'good',
          isExactStart ? t(UI_TEXT.practice.hitPerfect, lang) : t(UI_TEXT.practice.hitGood, lang)
        );
      } else {
        setCombo(0);
        flashFeedback('rest', t(UI_TEXT.practice.hitRest, lang));
      }
    },
    [
      patternEvents,
      activeEventIdx,
      tickMs,
      currentChord,
      song.capo,
      song.style,
      isPlaying,
      orderIdx,
      safeMeasureIdx,
      safeTickIdx,
      patternTotalTicks,
      localPatternTick,
      triggerPluckVisual,
      flashFeedback,
      lang,
    ]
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
      currentChord?.id ?? 'G',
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
      if (isPlaying && safeTickIdx === 0 && currentChord) {
        setWaitingForChord(true);
      }
    }
  };

  // === TRUE VARIABLE-DURATION & MULTI-METER SEQUENCER (4/4, 6/8, 3/4) ===
  useEffect(() => {
    if (!isPlaying || waitingForChord) return;

    const barTicks = song.timeSignature === '4/4' ? 8 : 6;
    const barTick = safeTickIdx % barTicks;

    // Accurate musical metronome accent per time signature
    if (metronomeOn) {
      if (song.timeSignature === '6/8') {
        if (barTick === 0) acousticAudio.playMetronomeClick(true);
        else if (barTick === 3) acousticAudio.playMetronomeClick(false);
      } else {
        // 4/4 (0, 2, 4, 6) and 3/4 (0, 2, 4)
        if (barTick % 2 === 0) {
          acousticAudio.playMetronomeClick(barTick === 0);
        }
      }
    }

    // Trigger strum/pluck ONLY on the exact start tick of a musical note event (silent on N.C.)
    const startingEvent = patternEvents.find((ev) => ev.startTick === localPatternTick);
    if (guideAudioOn && currentChord && startingEvent && startingEvent.action !== '-') {
      // Scale note ring/sustain to match its musical note value (♪ crisp vs ♩. / 𝅗𝅥 lush!)
      const sustainSec = Math.min(
        2.6,
        Math.max(0.75, ((startingEvent.ticks * tickMs) / 1000) * 2.15)
      );
      if (startingEvent.action === 'D' || startingEvent.action === 'U') {
        acousticAudio.strumChord(
          currentChord,
          song.capo,
          startingEvent.action,
          startingEvent.accent ? 0.78 : 0.56,
          triggerPluckVisual,
          sustainSec
        );
      } else if (startingEvent.action === 'X') {
        acousticAudio.strumChuck(triggerPluckVisual, startingEvent.accent ? 0.62 : 0.45);
      } else if (startingEvent.action === 'P' && typeof startingEvent.stringIdx === 'number') {
        const actual = acousticAudio.pluckChordString(
          currentChord,
          startingEvent.stringIdx,
          song.capo,
          startingEvent.accent ? 0.8 : 0.6,
          sustainSec
        );
        if (actual >= 0) triggerPluckVisual(actual);
      }
    }

    const timer = window.setTimeout(() => {
      const nextTick = safeTickIdx + 1;
      if (nextTick >= measureTotalTicks) {
        const nextMeasureInSec = safeMeasureIdx + 1;
        setTickIdx(0);
        if (nextMeasureInSec >= activeSection.measures.length) {
          setMeasureIdx(0);
          if (practiceScope === 'full') {
            const nextOrder = orderIdx + 1;
            if (nextOrder >= song.fullSongOrder.length) {
              if (loopFullSong) {
                setOrderIdx(0);
              } else {
                // Full song finished cleanly after Outro!
                setIsPlaying(false);
                setOrderIdx(0);
                setWaitingForChord(false);
                setSongCompleted(true);
                return;
              }
            } else {
              setOrderIdx(nextOrder);
              if (waitMode) {
                const nextSec = song.sections.find((s) => s.id === song.fullSongOrder[nextOrder]);
                if (nextSec?.measures[0]?.chordId !== 'N.C.') setWaitingForChord(true);
              }
            }
          } else if (waitMode && activeSection.measures[0]?.chordId !== 'N.C.') {
            setWaitingForChord(true);
          }
        } else {
          setMeasureIdx(nextMeasureInSec);
          if (waitMode && activeSection.measures[nextMeasureInSec]?.chordId !== 'N.C.') {
            setWaitingForChord(true);
          }
        }
      } else {
        setTickIdx(nextTick);
      }
    }, tickMs);

    return () => window.clearTimeout(timer);
  }, [
    isPlaying,
    waitingForChord,
    safeTickIdx,
    localPatternTick,
    measureTotalTicks,
    safeMeasureIdx,
    activeSection,
    practiceScope,
    orderIdx,
    loopFullSong,
    tickMs,
    song,
    patternEvents,
    currentChord,
    guideAudioOn,
    metronomeOn,
    waitMode,
    triggerPluckVisual,
  ]);

  const handleSelectSong = (id: string) => {
    setSongId(id);
    setPracticeScope('full');
    setOrderIdx(0);
    setMeasureIdx(0);
    setTickIdx(0);
    setIsPlaying(false);
    setSongCompleted(false);
    setWaitingForChord(false);
    setCombo(0);
    setHits(0);
    setAttempts(0);
    lastHitKeyRef.current = '';
  };

  const handleSelectScope = (scope: PracticeScope) => {
    setPracticeScope(scope);
    if (scope === 'full') {
      setOrderIdx(0);
    }
    setMeasureIdx(0);
    setTickIdx(0);
    setSongCompleted(false);
    setWaitingForChord(false);
    lastHitKeyRef.current = '';
  };

  const handleJumpFullOrder = (idx: number) => {
    setPracticeScope('full');
    setOrderIdx(idx);
    setMeasureIdx(0);
    setTickIdx(0);
    setSongCompleted(false);
    setWaitingForChord(false);
    lastHitKeyRef.current = '';
  };

  const handlePlayToggle = () => {
    if (!isPlaying) {
      setSongCompleted(false);
      if (waitMode && safeTickIdx === 0 && currentChord) {
        setWaitingForChord(true);
      }
      setIsPlaying(true);
    } else {
      setIsPlaying(false);
      setWaitingForChord(false);
    }
  };

  const handleRestart = () => {
    setOrderIdx(0);
    setMeasureIdx(0);
    setTickIdx(0);
    setSongCompleted(false);
    setWaitingForChord(false);
    setNailedCount(0);
    setCombo(0);
    setHits(0);
    setAttempts(0);
    lastHitKeyRef.current = '';
  };

  const handlePluck3D = (sIdx: number) => {
    if (!currentChord) return;
    const actual = acousticAudio.pluckChordString(currentChord, sIdx, song.capo, 0.76);
    if (actual >= 0) triggerPluckVisual(actual);
  };

  const formatBeatsBadge = (beats: number): string => {
    if (song.timeSignature === '6/8') {
      return `${beats}/8`;
    }
    return `${beats} ${t(UI_TEXT.practice.beatsUnit, lang)}`;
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

      {/* Song Selector Grid */}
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
                  {item.originalKey}
                </span>
                <span className="rounded-md bg-black/5 px-2 py-0.5 font-mono font-semibold text-[var(--accent)] dark:bg-white/5">
                  {item.timeSignature}
                </span>
                <span className="rounded-md bg-black/5 px-2 py-0.5 font-mono dark:bg-white/5">
                  {item.bpm} BPM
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

      {/* === LIVE 3D GUITAR + FULL SONG STRUCTURE HUD === */}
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
              isNoChord={isNoChord}
              heightClass="h-[340px] sm:h-[400px]"
            />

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

          {/* Interactive No-Guitar Keyboard / Touch Pad */}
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
                      ? 'Phím SPACE: Rải theo trường độ · Phím 6→1: Gảy từng dây'
                      : 'SPACE: Pluck on beat · Keys 6→1: Individual strings'
                    : lang === 'vi'
                    ? 'Phím SPACE / ↓ / ↑: Quạt đúng ô nhịp sáng'
                    : 'SPACE / ↓ / ↑: Strum on highlighted note'}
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

                <div className="grid grid-cols-6 gap-1.5 sm:w-64">
                  {[6, 5, 4, 3, 2, 1].map((keyNum) => {
                    const sIdx = 6 - keyNum;
                    const isMuted = !currentChord || currentChord.frets[sIdx] === -1;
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

          {/* === SONG STRUCTURE + VARIABLE-DURATION CHORD TIMELINE === */}
          <div className="studio-card rounded-3xl p-5">
            {/* Verified Original Key + Capo + Meter Header */}
            <div
              className="flex flex-wrap items-center justify-between gap-2 border-b pb-3.5"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  {song.artist} — {song.title}
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono font-semibold text-[var(--accent)]">
                    {t(UI_TEXT.practice.originalKey, lang)}: {song.originalKey}
                  </span>
                  <span className="rounded-full bg-[var(--bg-secondary)] px-2.5 py-0.5 font-mono text-[var(--text-secondary)]">
                    {song.capo > 0
                      ? `Capo ${song.capo} · ${t(UI_TEXT.practice.capoShapes, lang)} ${song.shapeKey}`
                      : `No Capo · ${song.shapeKey}`}
                  </span>
                  <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono font-semibold text-emerald-500">
                    {t(UI_TEXT.practice.timeSig, lang)} {song.timeSignature}
                  </span>
                </div>
              </div>

              {activeSection.styleNote && (
                <div className="rounded-full bg-[var(--bg-secondary)] px-3 py-1 text-[11px] font-medium text-[var(--accent)]">
                  {t(activeSection.label, lang)}: {t(activeSection.styleNote, lang)}
                </div>
              )}
            </div>

            {/* Scope Selector: Full Song vs Loop Any Part */}
            <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleSelectScope('full')}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  practiceScope === 'full'
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-white shadow-sm'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:border-[var(--accent)]'
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                <span>{t(UI_TEXT.practice.fullSong, lang)}</span>
              </button>

              <span className="mx-1 text-xs text-[var(--text-muted)]">|</span>

              {song.sections.map((sec) => {
                const isLoopingThis = practiceScope === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => handleSelectScope(sec.id)}
                    className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all ${
                      isLoopingThis
                        ? 'border-emerald-500 bg-emerald-500 text-white shadow-sm'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:border-[var(--accent)]'
                    }`}
                  >
                    {isLoopingThis && <Repeat className="h-3 w-3" />}
                    <span>{t(sec.label, lang)}</span>
                  </button>
                );
              })}
            </div>

            {/* Full Song Arrangement Map Strip */}
            {practiceScope === 'full' && (
              <div
                className="mt-3 flex flex-wrap items-center gap-1.5 rounded-2xl p-2.5"
                style={{ backgroundColor: 'var(--bg-secondary)' }}
              >
                <span className="mr-1 text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  {t(UI_TEXT.practice.songStructure, lang)}:
                </span>
                {song.fullSongOrder.map((secId, idx) => {
                  const secObj = song.sections.find((s) => s.id === secId);
                  const isCurrentPart = idx === orderIdx % song.fullSongOrder.length;
                  const isPastPart = idx < orderIdx % song.fullSongOrder.length;
                  return (
                    <button
                      key={`${secId}-${idx}`}
                      type="button"
                      onClick={() => handleJumpFullOrder(idx)}
                      className={`cursor-pointer rounded-lg px-2 py-0.5 font-mono text-[11px] font-semibold transition-all ${
                        isCurrentPart
                          ? 'bg-[var(--accent)] text-white shadow-sm'
                          : isPastPart
                          ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                          : 'bg-black/5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] dark:bg-white/5'
                      }`}
                    >
                      {secObj ? t(secObj.label, lang) : secId}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Active Section Chord Measures WITH REAL BEAT DURATIONS */}
            <div className="mt-4 flex items-center justify-between text-xs">
              <span className="font-semibold text-[var(--text-primary)]">
                {t(UI_TEXT.practice.sectionOf, lang)}:{' '}
                <span className="text-[var(--accent)]">{t(activeSection.label, lang)}</span>
                {practiceScope !== 'full' && (
                  <span className="ml-2 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] text-emerald-500">
                    {t(UI_TEXT.practice.loopSection, lang)}
                  </span>
                )}
              </span>
              <span className="text-[var(--text-secondary)]">{currentMeasure.lyricCue}</span>
            </div>

            <div className="mt-2.5 grid grid-cols-3 gap-2 sm:grid-cols-6">
              {activeSection.measures.map((m, idx) => {
                const isCurrent = idx === safeMeasureIdx;
                const isMeasureNC = m.chordId === 'N.C.';
                return (
                  <button
                    key={`${activeSection.id}-${m.chordId}-${idx}`}
                    type="button"
                    onClick={() => {
                      setMeasureIdx(idx);
                      setTickIdx(0);
                      setSongCompleted(false);
                      setWaitingForChord(false);
                    }}
                    className={`relative cursor-pointer overflow-hidden rounded-2xl border px-1.5 py-2.5 text-center transition-all ${
                      isCurrent
                        ? 'scale-[1.03] border-[var(--accent)] bg-[var(--accent)] text-white shadow-md'
                        : isMeasureNC
                        ? 'border-dashed border-amber-500/45 bg-amber-500/5 text-amber-500 hover:border-[var(--accent)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--text-primary)] hover:border-[var(--accent)]'
                    }`}
                  >
                    <div
                      className={`font-mono font-bold ${
                        m.chordId.length >= 8
                          ? 'text-[11px] tracking-tight sm:text-xs'
                          : 'text-sm sm:text-base'
                      }`}
                    >
                      {m.chordId}
                    </div>
                    <div
                      className={`mt-0.5 font-mono text-[9px] ${
                        isCurrent ? 'text-white/90' : 'text-[var(--text-muted)]'
                      }`}
                    >
                      {!isMeasureNC && song.capo > 0
                        ? `${transposeChordName(m.chordId, song.capo)} · `
                        : ''}
                      {formatBeatsBadge(m.beats)}
                    </div>
                    {isCurrent && (
                      <div
                        className="absolute bottom-0 left-0 h-1 bg-white/90 transition-all duration-100"
                        style={{ width: `${((safeTickIdx + 1) / measureTotalTicks) * 100}%` }}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* === PROPORTIONAL NOTE-DURATION RHYTHM BAR (♪ ♩ ♩. 𝅗𝅥) === */}
            <div className="mt-5">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[var(--text-secondary)]">
                  {t(UI_TEXT.practice.rhythmPattern, lang)} ({song.timeSignature})
                </span>
                <span className="font-mono text-[11px] text-[var(--accent)]">
                  {t(activePatternName, lang)}
                </span>
              </div>

              <div
                className="grid gap-1.5"
                style={{
                  gridTemplateColumns: `repeat(${patternTotalTicks}, minmax(0, 1fr))`,
                }}
              >
                {patternEvents.map((ev, idx) => {
                  const isActive = isPlaying && idx === activeEventIdx;
                  const noteTitle = t(UI_TEXT.practice.noteLegend[ev.ticks], lang);
                  return (
                    <div
                      key={`${ev.startTick}-${idx}`}
                      title={noteTitle}
                      style={{ gridColumn: `span ${ev.ticks} / span ${ev.ticks}` }}
                      className={`relative flex flex-col items-center justify-center rounded-xl border px-1 py-2.5 transition-all ${
                        isActive
                          ? 'scale-[1.03] border-[var(--accent)] bg-[var(--accent)] text-white shadow-sm'
                          : ev.action === '-'
                          ? 'border-dashed border-[var(--border-subtle)] bg-transparent text-[var(--text-muted)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {/* Note Value Symbol (♪, ♩, ♩., 𝅗𝅥) */}
                      <span
                        className={`absolute right-1.5 top-1 text-[11px] leading-none font-bold ${
                          isActive ? 'text-white/90' : 'text-[var(--accent)] opacity-85'
                        }`}
                      >
                        {NOTE_SYMBOL[ev.ticks]}
                      </span>

                      <div className="mt-1 flex h-5 items-center justify-center">
                        {ev.action === 'D' && <ArrowDown className="h-4 w-4 stroke-[2.5]" />}
                        {ev.action === 'U' && <ArrowUp className="h-4 w-4 stroke-[2.5]" />}
                        {ev.action === 'X' && <span className="font-mono text-base font-black leading-none">×</span>}
                        {ev.action === 'P' && (
                          <span className="font-mono text-xs font-bold">{ev.label}</span>
                        )}
                        {ev.action === '-' && <span className="font-mono text-xs opacity-50">—</span>}
                      </div>

                      <span className="mt-0.5 font-mono text-[10px] opacity-75">
                        {ev.action === 'P' ? `t${ev.startTick + 1}` : ev.label}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Note Duration Legend */}
              <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] text-[var(--text-muted)]">
                {([1, 2, 3, 4] as const).map((tk) => (
                  <span key={tk}>{t(UI_TEXT.practice.noteLegend[tk], lang)}</span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Transport & Modes */}
        <div className="space-y-4 lg:col-span-4">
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
                <div
                  className={`mt-1 font-display leading-none ${
                    (currentChord?.name.length ?? 0) >= 8
                      ? 'text-xl sm:text-2xl'
                      : (currentChord?.name.length ?? 0) >= 5
                      ? 'text-3xl sm:text-4xl'
                      : 'text-4xl sm:text-5xl'
                  }`}
                >
                  {currentChord ? currentChord.name : 'N.C.'}
                </div>
                <div className="mt-1 font-mono text-[11px] text-[var(--text-secondary)]">
                  {currentChord
                    ? `${song.capo > 0 ? `= ${transposeChordName(currentChord.id, song.capo)} · ` : ''}${formatBeatsBadge(
                        currentMeasure.beats
                      )}`
                    : `${t(UI_TEXT.practice.noChordLabel, lang)} · ${formatBeatsBadge(
                        currentMeasure.beats
                      )}`}
                </div>
              </div>

              <div
                className="rounded-2xl border p-3.5"
                style={{
                  backgroundColor: 'var(--bg-secondary)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <div className="text-[10px] font-bold tracking-wider text-[var(--text-muted)]">
                  {nextSectionLabel ? `→ ${nextSectionLabel}` : t(UI_TEXT.practice.upNext, lang)}
                </div>
                <div
                  className={`mt-1 font-display leading-none opacity-80 ${
                    nextChordId.length >= 8
                      ? 'text-lg sm:text-xl'
                      : nextChordId.length >= 5
                      ? 'text-2xl sm:text-3xl'
                      : 'text-3xl sm:text-4xl'
                  }`}
                >
                  {nextChordId}
                </div>
                {currentChord && (
                  <button
                    type="button"
                    onClick={() => onInspectChord(currentChord.id)}
                    className="mt-2 inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-[var(--accent)] hover:underline"
                  >
                    <Guitar className="h-3 w-3" />
                    <span>{t(UI_TEXT.practice.openInChordLab, lang)}</span>
                  </button>
                )}
              </div>
            </div>

            {songCompleted && (
              <div className="mt-4 rounded-2xl border border-emerald-500/40 bg-emerald-500/12 p-3 text-center text-xs font-semibold text-emerald-500">
                {t(UI_TEXT.practice.songDone, lang)}
              </div>
            )}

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

            {/* Play / Pause / Restart / Loop Full */}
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

              {practiceScope === 'full' && (
                <button
                  type="button"
                  onClick={() => setLoopFullSong((v) => !v)}
                  title={t(UI_TEXT.practice.loopFull, lang)}
                  className={`flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border transition-colors ${
                    loopFullSong
                      ? 'border-emerald-500 bg-emerald-500/15 text-emerald-500'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--text-muted)] hover:border-[var(--accent)]'
                  }`}
                >
                  <Repeat className="h-4 w-4" />
                </button>
              )}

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
                  {speedPct}% · {effectiveBpm} BPM ({song.timeSignature})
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

            {/* Practice Modes */}
            <div
              className="mt-5 space-y-2.5 border-t pt-4"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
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
                  {guideAudioOn ? (
                    <Volume2 className="h-3.5 w-3.5" />
                  ) : (
                    <VolumeX className="h-3.5 w-3.5" />
                  )}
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
                {lang === 'vi' ? 'Ghi chú tông gốc & nhịp điệu' : 'Verified Key & Rhythm Note'}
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
