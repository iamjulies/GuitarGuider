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
  Search,
  SlidersHorizontal,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  CameraPreset,
  ChordDefinition,
  Language,
  SongDefinition,
  SongSection,
  SongSectionId,
  StrumBeat,
  ThemeMode,
  TimeSignature,
} from '../../types/guitar';
import { SONGS } from '../../data/songs';
import { CHORDS, transposeChordName } from '../../data/chords';
import { UI_TEXT, t } from '../../i18n/translations';
import { acousticAudio } from '../../audio/synth';
import { MicChordSession } from '../../audio/chordDetector';
import { GuitarCanvas } from '../three/GuitarCanvas';
import { SyncedLyricsPanel } from './SyncedLyricsPanel';

interface PracticeViewProps {
  lang: Language;
  theme: ThemeMode;
  initialSongId?: string;
  initialKeyboardMode?: boolean;
  initialSpeedPct?: number;
  onInspectChord: (chordId: string) => void;
}

const clampPracticeSpeed = (pct?: number): number =>
  Math.min(115, Math.max(50, Math.round((pct ?? 100) / 5) * 5));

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

const expandedPatternCache = new WeakMap<
  StrumBeat[],
  { events: ExpandedPatternEvent[]; totalTicks: number }
>();

function expandPattern(pattern: StrumBeat[]): { events: ExpandedPatternEvent[]; totalTicks: number } {
  const cached = expandedPatternCache.get(pattern);
  if (cached) return cached;
  let cursor = 0;
  const events: ExpandedPatternEvent[] = pattern.map((beat) => {
    const startTick = cursor;
    cursor += beat.ticks;
    return { ...beat, startTick, endTick: cursor };
  });
  const result = { events, totalTicks: Math.max(1, cursor) };
  expandedPatternCache.set(pattern, result);
  return result;
}

const clampVelocity = (v: number): number => Math.min(0.95, Math.max(0.25, v));

/**
 * Returns the section dynamics multiplier (~0.52..1.14) from explicit `section.intensity`
 * or defaults derived from section role, smoothly fading out across the final outro measures.
 */
function getSectionIntensity(
  section: SongSection,
  measureIdx: number,
  totalMeasures: number
): number {
  if (typeof section.intensity === 'number' && Number.isFinite(section.intensity)) {
    return Math.min(1.3, Math.max(0.3, section.intensity));
  }

  const id = section.id;
  if (id === 'intro' || id === 'interlude') return 0.72;
  if (id.startsWith('pre-chorus')) return 0.92;
  if (id.startsWith('verse')) return 0.82;
  if (id === 'chorus-3') return 1.14;
  if (id.startsWith('chorus') || id === 'post-chorus') return 1.08;
  if (id === 'bridge') return 1.04;
  if (id === 'outro') {
    if (totalMeasures <= 1) return 0.62;
    const fadeWindow = Math.min(4, totalMeasures);
    const fadeStart = Math.max(0, totalMeasures - fadeWindow);
    if (measureIdx < fadeStart) return 0.70;
    const progress = fadeWindow <= 1 ? 1 : (measureIdx - fadeStart) / (fadeWindow - 1);
    return 0.70 - progress * 0.18;
  }
  return 0.88;
}

function getSectionDynamicsMeta(intensity: number): {
  label: { en: string; vi: string };
  badgeClass: string;
} {
  if (intensity < 0.76) {
    return {
      label: { en: 'Soft', vi: 'Nhẹ êm' },
      badgeClass: 'border-sky-500/35 bg-sky-500/12 text-sky-500',
    };
  }
  if (intensity < 0.96) {
    return {
      label: { en: 'Medium', vi: 'Vừa phải' },
      badgeClass: 'border-emerald-500/35 bg-emerald-500/12 text-emerald-500',
    };
  }
  return {
    label: { en: 'Strong', vi: 'Mạnh' },
    badgeClass: 'border-amber-500/40 bg-amber-500/15 text-amber-500',
  };
}

function getChordPositionStats(chord: ChordDefinition): { meanFret: number; minFret: number } {
  let sum = 0;
  let count = 0;
  let min = Infinity;
  for (let i = 0; i < 6; i++) {
    const f = chord.frets[i];
    if (f > 0) {
      sum += f;
      count++;
      if (f < min) min = f;
    }
  }
  return {
    meanFret: count > 0 ? sum / count : 0,
    minFret: count > 0 ? min : 0,
  };
}

/**
 * Returns 0 for close/in-position changes (e.g. C ↔ Am7, G → G6 → G7, G ↔ Em),
 * or 0.38–0.88 squeak intensity when shifting fret positions or crossing barres.
 */
function computeFretShiftIntensity(prev: ChordDefinition, cur: ChordDefinition): number {
  if (prev.id === cur.id) return 0;

  const p = getChordPositionStats(prev);
  const c = getChordPositionStats(cur);
  const meanJump = Math.abs(p.meanFret - c.meanFret);
  const baseJump = Math.abs(p.minFret - c.minFret);

  let woundTravel = 0;
  let maxSingleJump = 0;
  for (let i = 0; i < 4; i++) {
    const pf = prev.frets[i];
    const cf = cur.frets[i];
    if (pf > 0 && cf > 0) {
      const diff = Math.abs(pf - cf);
      woundTravel += diff;
      if (diff > maxSingleJump) maxSingleJump = diff;
    }
  }

  const hasBarreSwap =
    Boolean(prev.barre) !== Boolean(cur.barre) ||
    Boolean(prev.barre && cur.barre && prev.barre.fret !== cur.barre.fret);

  if (!hasBarreSwap && meanJump < 1.0 && baseJump <= 1 && maxSingleJump < 2) {
    return 0;
  }

  if (!hasBarreSwap && woundTravel === 0 && meanJump < 1.15 && baseJump <= 1) {
    return 0;
  }

  const score =
    meanJump * 0.24 +
    baseJump * 0.14 +
    Math.min(6, woundTravel) * 0.065 +
    (hasBarreSwap ? 0.28 : 0);

  if (score < 0.34) return 0;
  return Math.min(0.88, Math.max(0.38, Number(score.toFixed(2))));
}

type TempoFilter = 'ALL' | 'slow' | 'medium' | 'fast';
type KeyFilter = 'ALL' | 'major' | 'minor';
type MeterFilter = 'ALL' | TimeSignature;
type CapoFilter = 'ALL' | 'none' | 'capo';
type LengthFilter = 'ALL' | 'short' | 'medium' | 'long';

function computeSongDurationSec(s: SongDefinition): number {
  const sectionMap = new Map(s.sections.map((sec) => [sec.id, sec]));
  let totalBeats = 0;
  for (const secId of s.fullSongOrder) {
    const sec = sectionMap.get(secId);
    if (!sec) continue;
    for (const m of sec.measures) {
      totalBeats += m.beats;
    }
  }
  const unitSec = s.timeSignature === '6/8' ? 60 / (s.bpm * 3) : 60 / s.bpm;
  return Math.round(totalBeats * unitSec);
}

function formatDurationBadge(sec: number): string {
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  return `${mins}:${String(rem).padStart(2, '0')}`;
}

export const PracticeView: React.FC<PracticeViewProps> = ({
  lang,
  theme,
  initialSongId,
  initialKeyboardMode = false,
  initialSpeedPct = 100,
  onInspectChord,
}) => {
  const [selectedArtist, setSelectedArtist] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [tempoFilter, setTempoFilter] = useState<TempoFilter>('ALL');
  const [keyFilter, setKeyFilter] = useState<KeyFilter>('ALL');
  const [meterFilter, setMeterFilter] = useState<MeterFilter>('ALL');
  const [capoFilter, setCapoFilter] = useState<CapoFilter>('ALL');
  const [lengthFilter, setLengthFilter] = useState<LengthFilter>('ALL');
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
  const [speedPct, setSpeedPct] = useState(() => clampPracticeSpeed(initialSpeedPct));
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
  const uiTimersRef = useRef<Set<number>>(new Set());
  const cursorRef = useRef({ orderIdx: 0, measureIdx: 0, tickIdx: 0 });
  const visualCursorRef = useRef({ orderIdx: 0, measureIdx: 0, tickIdx: 0 });
  const prevPlayedChordRef = useRef<ChordDefinition | null>(null);
  const naturalSongEndRef = useRef(false);
  const nextAudioTimeRef = useRef(0);
  const [schedulerEpoch, setSchedulerEpoch] = useState(0);

  const artists = useMemo(() => {
    const counts = new Map<string, number>();
    SONGS.forEach((s) => counts.set(s.artist, (counts.get(s.artist) ?? 0) + 1));
    return Array.from(counts.entries());
  }, []);

  const songDurations = useMemo(() => {
    const map = new Map<string, number>();
    SONGS.forEach((s) => map.set(s.id, computeSongDurationSec(s)));
    return map;
  }, []);

  const activeFilterCount =
    Number(tempoFilter !== 'ALL') +
    Number(keyFilter !== 'ALL') +
    Number(meterFilter !== 'ALL') +
    Number(capoFilter !== 'ALL') +
    Number(lengthFilter !== 'ALL');

  const hasAnyFilter =
    selectedArtist !== 'ALL' || searchQuery.trim().length > 0 || activeFilterCount > 0;

  const resetAllFilters = useCallback(() => {
    setSelectedArtist('ALL');
    setSearchQuery('');
    setTempoFilter('ALL');
    setKeyFilter('ALL');
    setMeterFilter('ALL');
    setCapoFilter('ALL');
    setLengthFilter('ALL');
  }, []);

  const filterGroups = useMemo(
    () => [
      {
        id: 'tempo',
        label: 'Tempo',
        value: tempoFilter,
        onChange: (val: string) => setTempoFilter(val as TempoFilter),
        options: [
          { value: 'ALL', label: lang === 'vi' ? 'Tất cả' : 'All' },
          { value: 'slow', label: lang === 'vi' ? 'Chậm (< 75 BPM)' : 'Slow (< 75)' },
          { value: 'medium', label: lang === 'vi' ? 'Vừa (75–95)' : 'Medium (75–95)' },
          { value: 'fast', label: lang === 'vi' ? 'Nhanh (> 95)' : 'Fast (> 95)' },
        ],
      },
      {
        id: 'key',
        label: lang === 'vi' ? 'Tông' : 'Key',
        value: keyFilter,
        onChange: (val: string) => setKeyFilter(val as KeyFilter),
        options: [
          { value: 'ALL', label: lang === 'vi' ? 'Tất cả' : 'All' },
          { value: 'major', label: lang === 'vi' ? 'Trưởng (Major)' : 'Major' },
          { value: 'minor', label: lang === 'vi' ? 'Thứ (Minor)' : 'Minor' },
        ],
      },
      {
        id: 'meter',
        label: lang === 'vi' ? 'Nhịp' : 'Meter',
        value: meterFilter,
        onChange: (val: string) => setMeterFilter(val as MeterFilter),
        options: [
          { value: 'ALL', label: lang === 'vi' ? 'Tất cả' : 'All' },
          { value: '4/4', label: '4/4 (C)' },
          { value: '3/4', label: '3/4' },
          { value: '6/8', label: '6/8' },
        ],
      },
      {
        id: 'capo',
        label: 'Capo',
        value: capoFilter,
        onChange: (val: string) => setCapoFilter(val as CapoFilter),
        options: [
          { value: 'ALL', label: lang === 'vi' ? 'Tất cả' : 'All' },
          { value: 'none', label: lang === 'vi' ? 'Không Capo' : 'No Capo' },
          { value: 'capo', label: lang === 'vi' ? 'Có Capo' : 'With Capo' },
        ],
      },
      {
        id: 'length',
        label: lang === 'vi' ? 'Độ dài' : 'Length',
        value: lengthFilter,
        onChange: (val: string) => setLengthFilter(val as LengthFilter),
        options: [
          { value: 'ALL', label: lang === 'vi' ? 'Tất cả' : 'All' },
          { value: 'short', label: lang === 'vi' ? 'Ngắn (< 2:30)' : 'Short (< 2:30)' },
          { value: 'medium', label: lang === 'vi' ? 'Vừa (2:30–3:30)' : 'Medium (2:30–3:30)' },
          { value: 'long', label: lang === 'vi' ? 'Dài (> 3:30)' : 'Long (> 3:30)' },
        ],
      },
    ],
    [lang, tempoFilter, keyFilter, meterFilter, capoFilter, lengthFilter]
  );

  const filteredSongs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SONGS.filter((s) => {
      if (selectedArtist !== 'ALL' && s.artist !== selectedArtist) return false;
      if (
        q &&
        ![s.title, s.artist, s.album ?? '', s.originalKey].some((field) =>
          field.toLowerCase().includes(q)
        )
      ) {
        return false;
      }
      if (tempoFilter === 'slow' && s.bpm >= 75) return false;
      if (tempoFilter === 'medium' && (s.bpm < 75 || s.bpm > 95)) return false;
      if (tempoFilter === 'fast' && s.bpm <= 95) return false;

      if (keyFilter !== 'ALL') {
        const keyLower = s.originalKey.toLowerCase();
        if (!keyLower.includes(keyFilter)) return false;
      }

      if (meterFilter !== 'ALL' && s.timeSignature !== meterFilter) return false;

      if (capoFilter === 'none' && s.capo !== 0) return false;
      if (capoFilter === 'capo' && s.capo === 0) return false;

      if (lengthFilter !== 'ALL') {
        const dur = songDurations.get(s.id) ?? 0;
        if (lengthFilter === 'short' && dur >= 150) return false;
        if (lengthFilter === 'medium' && (dur < 150 || dur > 210)) return false;
        if (lengthFilter === 'long' && dur <= 210) return false;
      }

      return true;
    });
  }, [
    selectedArtist,
    searchQuery,
    tempoFilter,
    keyFilter,
    meterFilter,
    capoFilter,
    lengthFilter,
    songDurations,
  ]);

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
  const sectionIntensity = useMemo(
    () => getSectionIntensity(activeSection, safeMeasureIdx, activeSection.measures.length),
    [activeSection, safeMeasureIdx]
  );
  const dynamicsMeta = useMemo(
    () => getSectionDynamicsMeta(sectionIntensity),
    [sectionIntensity]
  );

  // Real duration of current chord in eighth-note ticks!
  // 6/8 stores eighth-note counts directly (e.g. 3, 6, 12); 4/4 & 3/4 store quarter-note beats (e.g. 1, 2, 3, 4, 6, 8 -> *2 ticks)
  const measureTotalTicks =
    song.timeSignature === '6/8'
      ? Math.max(1, Math.round(currentMeasure.beats))
      : Math.max(2, Math.round(currentMeasure.beats * 2));

  const safeTickIdx = tickIdx % measureTotalTicks;
  const localPatternTick = safeTickIdx % patternTotalTicks;

  const isTruncatedPattern = measureTotalTicks < patternTotalTicks;
  const visiblePatternTicks = isTruncatedPattern ? measureTotalTicks : patternTotalTicks;

  const visiblePatternEvents = useMemo(() => {
    if (!isTruncatedPattern) {
      return patternEvents.map((ev, origIdx) => ({
        ...ev,
        origIdx,
        displayTicks: ev.ticks,
      }));
    }
    return patternEvents
      .map((ev, origIdx) => {
        if (ev.startTick >= measureTotalTicks) return null;
        const clamped = Math.min(4, Math.max(1, Math.min(ev.ticks, measureTotalTicks - ev.startTick))) as
          | 1
          | 2
          | 3
          | 4;
        return {
          ...ev,
          origIdx,
          displayTicks: clamped,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);
  }, [patternEvents, isTruncatedPattern, measureTotalTicks]);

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

  const clearScheduledUiTimers = useCallback(() => {
    uiTimersRef.current.forEach((id) => window.clearTimeout(id));
    uiTimersRef.current.clear();
  }, []);

  const resetCursor = useCallback(
    (nextOrder: number, nextMeasure: number, nextTick: number, stopPlayback = false) => {
      clearScheduledUiTimers();
      acousticAudio.dampAllStrings();
      prevPlayedChordRef.current = null;
      naturalSongEndRef.current = false;
      cursorRef.current = {
        orderIdx: nextOrder,
        measureIdx: nextMeasure,
        tickIdx: nextTick,
      };
      visualCursorRef.current = { ...cursorRef.current };
      setOrderIdx(nextOrder);
      setMeasureIdx(nextMeasure);
      setTickIdx(nextTick);
      setSongCompleted(false);
      setWaitingForChord(false);
      lastHitKeyRef.current = '';
      if (stopPlayback) {
        setIsPlaying(false);
      } else {
        setSchedulerEpoch((e) => e + 1);
      }
    },
    [clearScheduledUiTimers]
  );

  useEffect(() => {
    if (initialSongId && SONGS.some((s) => s.id === initialSongId)) {
      setSongId(initialSongId);
      setPracticeScope('full');
      resetCursor(0, 0, 0, true);
    }
  }, [initialSongId, resetCursor]);

  useEffect(() => {
    if (initialKeyboardMode) {
      setKeyboardMode(true);
      setWaitMode(false);
      setGuideAudioOn(false);
      setMetronomeOn(true);
    }
  }, [initialKeyboardMode]);

  useEffect(() => {
    setSpeedPct(clampPracticeSpeed(initialSpeedPct));
  }, [initialSpeedPct]);

  useEffect(() => {
    if (currentChord) {
      micSessionRef.current?.setTarget(currentChord.id, song.capo);
    }
  }, [currentChord, song.capo]);

  useEffect(() => {
    return () => {
      clearScheduledUiTimers();
      acousticAudio.dampAllStrings();
      prevPlayedChordRef.current = null;
      naturalSongEndRef.current = false;
      micSessionRef.current?.stop();
    };
  }, [clearScheduledUiTimers]);

  const triggerPluckBatch = useCallback((stringIndices: number[]) => {
    if (stringIndices.length === 0) return;
    const now = performance.now();
    setPlucked((prev) => {
      const next = [...prev];
      stringIndices.forEach((idx) => {
        if (idx >= 0 && idx < 6) next[idx] = now;
      });
      return next;
    });
  }, []);

  const triggerPluckVisual = useCallback(
    (sIdx: number) => {
      triggerPluckBatch([sIdx]);
    },
    [triggerPluckBatch]
  );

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
      const sustainSec = 3.4;

      if (!currentChord) {
        acousticAudio.dampAllStrings();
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
          clampVelocity(0.8 * sectionIntensity),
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
          clampVelocity(0.82 * sectionIntensity),
          sustainSec
        );
        if (actual >= 0) triggerPluckVisual(actual);
      } else if (currEvent?.action === 'X' && !forcedDirection) {
        acousticAudio.strumChuck(undefined, clampVelocity(0.58 * sectionIntensity));
        triggerPluckBatch([2, 3, 4, 5]);
      } else {
        const dir: 'D' | 'U' =
          forcedDirection ?? (currEvent && currEvent.action === 'U' ? 'U' : 'D');
        const struck = acousticAudio.strumChord(
          currentChord,
          song.capo,
          dir,
          clampVelocity(0.82 * sectionIntensity),
          undefined,
          sustainSec
        );
        triggerPluckBatch(struck);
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
      currentChord,
      song.capo,
      song.style,
      sectionIntensity,
      isPlaying,
      orderIdx,
      safeMeasureIdx,
      safeTickIdx,
      patternTotalTicks,
      localPatternTick,
      triggerPluckBatch,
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

  const liveRef = useRef({
    song,
    practiceScope,
    tickMs,
    guideAudioOn,
    metronomeOn,
    loopFullSong,
    waitMode,
  });
  liveRef.current = {
    song,
    practiceScope,
    tickMs,
    guideAudioOn,
    metronomeOn,
    loopFullSong,
    waitMode,
  };

  // === SAMPLE-ACCURATE WEB AUDIO LOOKAHEAD SEQUENCER (4/4, 6/8, 3/4) ===
  useEffect(() => {
    if (!isPlaying || waitingForChord) {
      clearScheduledUiTimers();
      cursorRef.current = { ...visualCursorRef.current };
      prevPlayedChordRef.current = null;
      if (!isPlaying) {
        if (naturalSongEndRef.current) {
          naturalSongEndRef.current = false;
        } else {
          acousticAudio.dampAllStrings();
        }
      }
      return;
    }

    acousticAudio.resume();
    const LOOKAHEAD_SEC = 0.12;
    const SCHEDULER_INTERVAL_MS = 25;
    nextAudioTimeRef.current = acousticAudio.getCurrentTime() + 0.035;
    let stoppedByWaitOrEnd = false;

    const scheduleNextTicks = () => {
      if (stoppedByWaitOrEnd) return;
      const nowAudio = acousticAudio.getCurrentTime();

      // Recover safely if browser throttled background timers
      if (nextAudioTimeRef.current < nowAudio - 0.1) {
        nextAudioTimeRef.current = nowAudio + 0.02;
      }

      while (nextAudioTimeRef.current < nowAudio + LOOKAHEAD_SEC) {
        const cfg = liveRef.current;
        const curSong = cfg.song;
        const curOrder =
          cfg.practiceScope === 'full'
            ? cursorRef.current.orderIdx % curSong.fullSongOrder.length
            : 0;
        const curSectionId: SongSectionId =
          cfg.practiceScope === 'full'
            ? curSong.fullSongOrder[curOrder]
            : cfg.practiceScope;
        const curSection =
          curSong.sections.find((s) => s.id === curSectionId) ?? curSong.sections[0];
        const curMeasureIdx = cursorRef.current.measureIdx % curSection.measures.length;
        const curMeasure = curSection.measures[curMeasureIdx];
        const isCurNC = curMeasure.chordId === 'N.C.';
        const curChord = isCurNC ? null : CHORDS[curMeasure.chordId] ?? CHORDS.G;

        const curPattern = curSection.patternOverride ?? curSong.pattern;
        const { events: curEvents, totalTicks: curPatternTotal } = expandPattern(curPattern);
        const curMeasureTicks =
          curSong.timeSignature === '6/8'
            ? Math.max(1, Math.round(curMeasure.beats))
            : Math.max(2, Math.round(curMeasure.beats * 2));
        const curTick = cursorRef.current.tickIdx % curMeasureTicks;
        const curLocalPatternTick = curTick % curPatternTotal;

        const barTicks = curSong.timeSignature === '4/4' ? 8 : 6;
        const barTick = curTick % barTicks;
        const playAt = nextAudioTimeRef.current;
        const visualDelayMs = Math.max(0, Math.round((playAt - nowAudio) * 1000));

        const prevChord = prevPlayedChordRef.current;

        // Cleanly mute mismatched strings on chord entry; trigger natural fret-shift or N.C. release squeak
        if (curTick === 0) {
          if (!isCurNC && curChord) {
            acousticAudio.dampMismatchedStrings(curChord, playAt);
            if (cfg.guideAudioOn && prevChord && prevChord.id !== curChord.id) {
              const squeakLevel = computeFretShiftIntensity(prevChord, curChord);
              if (squeakLevel > 0) {
                acousticAudio.playFretSqueak(
                  squeakLevel,
                  Math.max(nowAudio, playAt - 0.045),
                  'shift'
                );
              }
            }
            prevPlayedChordRef.current = curChord;
          } else if (isCurNC) {
            if (cfg.guideAudioOn && prevChord) {
              acousticAudio.playFretSqueak(
                0.42,
                Math.max(nowAudio, playAt - 0.03),
                'release'
              );
            }
            prevPlayedChordRef.current = null;
          }
        } else if (!isCurNC && curChord && !prevPlayedChordRef.current) {
          prevPlayedChordRef.current = curChord;
        }

        // Hardware-timed metronome click
        if (cfg.metronomeOn) {
          if (curSong.timeSignature === '6/8') {
            if (barTick === 0) acousticAudio.playMetronomeClick(true, playAt);
            else if (barTick === 3) acousticAudio.playMetronomeClick(false, playAt);
          } else if (barTick % 2 === 0) {
            acousticAudio.playMetronomeClick(barTick === 0, playAt);
          }
        }

        // Hardware-timed acoustic guitar strum / pluck / chuck scaled by section dynamics
        let visualStrings: number[] = [];
        const startingEvent = curEvents.find((ev) => ev.startTick === curLocalPatternTick);
        if (cfg.guideAudioOn && curChord && startingEvent && startingEvent.action !== '-') {
          const curIntensity = getSectionIntensity(
            curSection,
            curMeasureIdx,
            curSection.measures.length
          );
          if (startingEvent.action === 'D' || startingEvent.action === 'U') {
            visualStrings = acousticAudio.strumChord(
              curChord,
              curSong.capo,
              startingEvent.action,
              clampVelocity((startingEvent.accent ? 0.8 : 0.6) * curIntensity),
              undefined,
              3.4,
              playAt
            );
          } else if (startingEvent.action === 'X') {
            acousticAudio.strumChuck(
              undefined,
              clampVelocity((startingEvent.accent ? 0.62 : 0.45) * curIntensity),
              playAt
            );
            visualStrings = [2, 3, 4, 5];
          } else if (startingEvent.action === 'P' && typeof startingEvent.stringIdx === 'number') {
            const actual = acousticAudio.pluckChordString(
              curChord,
              startingEvent.stringIdx,
              curSong.capo,
              clampVelocity((startingEvent.accent ? 0.82 : 0.64) * curIntensity),
              3.4,
              playAt
            );
            if (actual >= 0) visualStrings = [actual];
          }
        }

        // Batch UI highlight + 3D string shake at matching wall-clock offset
        const snapOrder = curOrder;
        const snapMeasure = curMeasureIdx;
        const snapTick = curTick;
        const timerId = window.setTimeout(() => {
          uiTimersRef.current.delete(timerId);
          visualCursorRef.current = {
            orderIdx: snapOrder,
            measureIdx: snapMeasure,
            tickIdx: snapTick,
          };
          setOrderIdx(snapOrder);
          setMeasureIdx(snapMeasure);
          setTickIdx(snapTick);
          if (visualStrings.length > 0) {
            triggerPluckBatch(visualStrings);
          }
        }, visualDelayMs);
        uiTimersRef.current.add(timerId);

        // Advance audio clock & cursor
        nextAudioTimeRef.current += cfg.tickMs / 1000;

        const nextTick = curTick + 1;
        if (nextTick < curMeasureTicks) {
          cursorRef.current = {
            orderIdx: curOrder,
            measureIdx: curMeasureIdx,
            tickIdx: nextTick,
          };
        } else {
          const nextMeasureInSec = curMeasureIdx + 1;
          if (nextMeasureInSec < curSection.measures.length) {
            cursorRef.current = {
              orderIdx: curOrder,
              measureIdx: nextMeasureInSec,
              tickIdx: 0,
            };
            if (cfg.waitMode && curSection.measures[nextMeasureInSec]?.chordId !== 'N.C.') {
              stoppedByWaitOrEnd = true;
              const waitTimer = window.setTimeout(() => {
                uiTimersRef.current.delete(waitTimer);
                visualCursorRef.current = {
                  orderIdx: curOrder,
                  measureIdx: nextMeasureInSec,
                  tickIdx: 0,
                };
                setMeasureIdx(nextMeasureInSec);
                setTickIdx(0);
                setWaitingForChord(true);
              }, visualDelayMs + Math.round(cfg.tickMs));
              uiTimersRef.current.add(waitTimer);
              break;
            }
          } else if (cfg.practiceScope === 'full') {
            const nextOrder = curOrder + 1;
            if (nextOrder >= curSong.fullSongOrder.length) {
              if (cfg.loopFullSong) {
                cursorRef.current = { orderIdx: 0, measureIdx: 0, tickIdx: 0 };
              } else {
                stoppedByWaitOrEnd = true;
                cursorRef.current = { orderIdx: 0, measureIdx: 0, tickIdx: 0 };
                if (cfg.guideAudioOn && (curChord || prevChord)) {
                  acousticAudio.playFretSqueak(
                    0.65,
                    playAt + (cfg.tickMs / 1000) * 0.7,
                    'release'
                  );
                }
                const endTimer = window.setTimeout(() => {
                  uiTimersRef.current.delete(endTimer);
                  visualCursorRef.current = { orderIdx: 0, measureIdx: 0, tickIdx: 0 };
                  naturalSongEndRef.current = true;
                  prevPlayedChordRef.current = null;
                  setIsPlaying(false);
                  setOrderIdx(0);
                  setMeasureIdx(0);
                  setTickIdx(0);
                  setWaitingForChord(false);
                  setSongCompleted(true);
                }, visualDelayMs + Math.round(cfg.tickMs));
                uiTimersRef.current.add(endTimer);
                break;
              }
            } else {
              cursorRef.current = { orderIdx: nextOrder, measureIdx: 0, tickIdx: 0 };
              if (cfg.waitMode) {
                const nextSec = curSong.sections.find(
                  (s) => s.id === curSong.fullSongOrder[nextOrder]
                );
                if (nextSec?.measures[0]?.chordId !== 'N.C.') {
                  stoppedByWaitOrEnd = true;
                  const waitSecTimer = window.setTimeout(() => {
                    uiTimersRef.current.delete(waitSecTimer);
                    visualCursorRef.current = { orderIdx: nextOrder, measureIdx: 0, tickIdx: 0 };
                    setOrderIdx(nextOrder);
                    setMeasureIdx(0);
                    setTickIdx(0);
                    setWaitingForChord(true);
                  }, visualDelayMs + Math.round(cfg.tickMs));
                  uiTimersRef.current.add(waitSecTimer);
                  break;
                }
              }
            }
          } else {
            cursorRef.current = { orderIdx: 0, measureIdx: 0, tickIdx: 0 };
            if (cfg.waitMode && curSection.measures[0]?.chordId !== 'N.C.') {
              stoppedByWaitOrEnd = true;
              const waitLoopTimer = window.setTimeout(() => {
                uiTimersRef.current.delete(waitLoopTimer);
                visualCursorRef.current = { orderIdx: 0, measureIdx: 0, tickIdx: 0 };
                setMeasureIdx(0);
                setTickIdx(0);
                setWaitingForChord(true);
              }, visualDelayMs + Math.round(cfg.tickMs));
              uiTimersRef.current.add(waitLoopTimer);
              break;
            }
          }
        }
      }
    };

    scheduleNextTicks();
    const intervalId = window.setInterval(scheduleNextTicks, SCHEDULER_INTERVAL_MS);

    return () => {
      window.clearInterval(intervalId);
      clearScheduledUiTimers();
      cursorRef.current = { ...visualCursorRef.current };
    };
  }, [isPlaying, waitingForChord, schedulerEpoch, clearScheduledUiTimers, triggerPluckBatch]);

  const handleSelectSong = (id: string) => {
    setSongId(id);
    setPracticeScope('full');
    resetCursor(0, 0, 0, true);
    setCombo(0);
    setHits(0);
    setAttempts(0);
  };

  const handleSelectScope = (scope: PracticeScope) => {
    setPracticeScope(scope);
    resetCursor(0, 0, 0, false);
  };

  const handleJumpFullOrder = (idx: number) => {
    setPracticeScope('full');
    resetCursor(idx, 0, 0, false);
  };

  const handlePlayToggle = () => {
    if (!isPlaying) {
      acousticAudio.resume();
      naturalSongEndRef.current = false;
      prevPlayedChordRef.current = null;
      cursorRef.current = {
        orderIdx: practiceScope === 'full' ? orderIdx : 0,
        measureIdx: safeMeasureIdx,
        tickIdx: safeTickIdx,
      };
      visualCursorRef.current = { ...cursorRef.current };
      setSongCompleted(false);
      if (waitMode && safeTickIdx === 0 && currentChord) {
        setWaitingForChord(true);
      }
      setIsPlaying(true);
    } else {
      naturalSongEndRef.current = false;
      prevPlayedChordRef.current = null;
      setIsPlaying(false);
      setWaitingForChord(false);
    }
  };

  const handleRestart = () => {
    resetCursor(0, 0, 0, !isPlaying);
    setNailedCount(0);
    setCombo(0);
    setHits(0);
    setAttempts(0);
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

      {/* Artist Filter Pills + Compact Search & Collapsible Filters */}
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* Artist Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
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

          {/* Search Input + Filters Toggle + Quick Reset */}
          <div className="flex flex-wrap items-center gap-1.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  lang === 'vi'
                    ? 'Tìm bài, ca sĩ, album, tông...'
                    : 'Search title, artist, album, key...'
                }
                aria-label={lang === 'vi' ? 'Tìm kiếm bài hát' : 'Search songs'}
                className="w-48 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-1.5 pl-8 pr-7 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors focus:border-[var(--accent)] focus:outline-none sm:w-52"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label={lang === 'vi' ? 'Xóa tìm kiếm' : 'Clear search'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer rounded-full p-0.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setFiltersOpen((v) => !v)}
              aria-expanded={filtersOpen}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all ${
                filtersOpen || activeFilterCount > 0
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:border-[var(--accent)]'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>{lang === 'vi' ? 'Bộ lọc' : 'Filters'}</span>
              {activeFilterCount > 0 && (
                <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[var(--accent)] px-1 font-mono text-[10px] font-bold text-white">
                  {activeFilterCount}
                </span>
              )}
            </button>

            {hasAnyFilter && (
              <button
                type="button"
                onClick={resetAllFilters}
                title={lang === 'vi' ? 'Xóa bộ lọc' : 'Reset filters'}
                aria-label={lang === 'vi' ? 'Xóa bộ lọc' : 'Reset filters'}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
              >
                <RotateCcw className="h-3 w-3" />
                <span className="hidden sm:inline">{lang === 'vi' ? 'Đặt lại' : 'Reset'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Collapsible Filter Pills Drawer */}
        {filtersOpen && (
          <div className="grid gap-x-5 gap-y-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/80 px-3.5 py-2.5 lg:grid-cols-2">
            {filterGroups.map((group) => (
              <div key={group.id} className="flex flex-wrap items-center gap-1.5">
                <span className="w-12 shrink-0 text-[11px] font-semibold text-[var(--text-muted)]">
                  {group.label}:
                </span>
                {group.options.map((opt) => {
                  const active = group.value === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() =>
                        group.onChange(active && opt.value !== 'ALL' ? 'ALL' : opt.value)
                      }
                      className={`cursor-pointer rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors ${
                        active
                          ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:border-[var(--accent)]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            ))}

            <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--text-muted)] lg:justify-end">
              <span>
                {lang === 'vi'
                  ? `Hiển thị ${filteredSongs.length}/${SONGS.length} bài`
                  : `Showing ${filteredSongs.length}/${SONGS.length} songs`}
              </span>
              {hasAnyFilter && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="cursor-pointer font-semibold text-[var(--accent)] hover:underline"
                >
                  {lang === 'vi' ? 'Xóa bộ lọc' : 'Clear filters'}
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Song Selector Grid / Empty State */}
      {filteredSongs.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2.5 rounded-2xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-elevated)]/50 px-4 py-6 text-center">
          <div className="text-xs font-medium text-[var(--text-secondary)]">
            {lang === 'vi'
              ? 'Không tìm thấy bài hát nào khớp với bộ lọc hiện tại.'
              : 'No songs match the current search or filters.'}
          </div>
          <button
            type="button"
            onClick={resetAllFilters}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--accent)] bg-[var(--accent-soft)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--accent)] hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{lang === 'vi' ? 'Xóa bộ lọc' : 'Clear filters'}</span>
          </button>
        </div>
      ) : (
        <div className="grid max-h-[260px] gap-3 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
          {filteredSongs.map((item) => {
            const active = item.id === song.id;
            const durationSec = songDurations.get(item.id) ?? 0;
            const artistAlbumLine = item.album ? `${item.artist} · ${item.album}` : item.artist;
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
                    <div
                      title={artistAlbumLine}
                      className="truncate text-[11px] font-semibold uppercase tracking-wider text-[var(--accent)]"
                    >
                      {artistAlbumLine}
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
                  <span className="rounded-md bg-black/5 px-2 py-0.5 font-mono dark:bg-white/5">
                    {formatDurationBadge(durationSec)}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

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
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="flex flex-wrap items-center gap-1.5 font-semibold text-[var(--text-primary)]">
                <span>
                  {t(UI_TEXT.practice.sectionOf, lang)}:{' '}
                  <span className="text-[var(--accent)]">{t(activeSection.label, lang)}</span>
                </span>
                {!isNoChord && (
                  <span
                    data-testid="section-dynamics-badge"
                    title={`${Math.round(sectionIntensity * 100)}%`}
                    className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold leading-none ${dynamicsMeta.badgeClass}`}
                  >
                    {t(dynamicsMeta.label, lang)}
                  </span>
                )}
                {practiceScope !== 'full' && (
                  <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] text-emerald-500">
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
                    onClick={() => resetCursor(practiceScope === 'full' ? orderIdx : 0, idx, 0, !isPlaying)}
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
                {isNoChord ? (
                  <span className="rounded-full border border-dashed border-amber-500/45 bg-amber-500/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-amber-500">
                    {t(UI_TEXT.practice.noChordLabel, lang)}
                  </span>
                ) : (
                  <span className="font-mono text-[11px] text-[var(--accent)]">
                    {t(activePatternName, lang)}
                    {isTruncatedPattern && (
                      <span className="ml-1.5 text-[10px] text-[var(--text-muted)]">
                        ({visiblePatternTicks}/{patternTotalTicks} ticks)
                      </span>
                    )}
                  </span>
                )}
              </div>

              <div
                className={`grid gap-1.5 transition-opacity ${isNoChord ? 'opacity-45' : ''}`}
                style={{
                  gridTemplateColumns: `repeat(${visiblePatternTicks}, minmax(0, 1fr))`,
                }}
              >
                {visiblePatternEvents.map((ev) => {
                  const isActive = isPlaying && ev.origIdx === activeEventIdx;
                  const noteTitle = t(UI_TEXT.practice.noteLegend[ev.displayTicks], lang);
                  return (
                    <div
                      key={`${ev.startTick}-${ev.origIdx}`}
                      title={noteTitle}
                      style={{ gridColumn: `span ${ev.displayTicks} / span ${ev.displayTicks}` }}
                      className={`relative flex flex-col items-center justify-center rounded-xl border px-1 py-2.5 transition-all ${
                        isNoChord
                          ? isActive
                            ? 'border-dashed border-amber-500/70 bg-amber-500/15 text-amber-500'
                            : 'border-dashed border-[var(--border-subtle)] bg-transparent text-[var(--text-muted)]'
                          : isActive
                          ? 'scale-[1.03] border-[var(--accent)] bg-[var(--accent)] text-white shadow-sm'
                          : ev.action === '-'
                          ? 'border-dashed border-[var(--border-subtle)] bg-transparent text-[var(--text-muted)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {/* Note Value Symbol (♪, ♩, ♩., 𝅗𝅥) */}
                      <span
                        className={`absolute right-1.5 top-1 text-[11px] leading-none font-bold ${
                          isNoChord
                            ? 'text-[var(--text-muted)] opacity-60'
                            : isActive
                            ? 'text-white/90'
                            : 'text-[var(--accent)] opacity-85'
                        }`}
                      >
                        {NOTE_SYMBOL[ev.displayTicks]}
                      </span>

                      <div className="mt-1 flex h-5 items-center justify-center">
                        {isNoChord ? (
                          <span className="font-mono text-xs opacity-65">—</span>
                        ) : (
                          <>
                            {ev.action === 'D' && <ArrowDown className="h-4 w-4 stroke-[2.5]" />}
                            {ev.action === 'U' && <ArrowUp className="h-4 w-4 stroke-[2.5]" />}
                            {ev.action === 'X' && (
                              <span className="font-mono text-base font-black leading-none">×</span>
                            )}
                            {ev.action === 'P' && (
                              <span className="font-mono text-xs font-bold">{ev.label}</span>
                            )}
                            {ev.action === '-' && (
                              <span className="font-mono text-xs opacity-50">—</span>
                            )}
                          </>
                        )}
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

          {/* === SPOTIFY / APPLE-MUSIC STYLE SYNCED LYRICS & BEAT STAGE === */}
          <SyncedLyricsPanel
            song={song}
            lang={lang}
            practiceScope={practiceScope}
            orderIdx={orderIdx}
            measureIdx={safeMeasureIdx}
            tickIdx={safeTickIdx}
            measureTotalTicks={measureTotalTicks}
            isPlaying={isPlaying}
            speedPct={speedPct}
            onSeek={(nextOrder, nextMeasure) =>
              resetCursor(practiceScope === 'full' ? nextOrder : 0, nextMeasure, 0, !isPlaying)
            }
          />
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
