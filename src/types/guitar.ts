export type Language = 'en' | 'vi';
export type ThemeMode = 'dark' | 'light';
export type AppTab = 'learn' | 'practice' | 'chords' | 'tuner';
export type CameraPreset = 'angled' | 'first-person' | 'front' | 'close-nut';

export interface BilingualText {
  en: string;
  vi: string;
}

export interface ChordDefinition {
  id: string;
  name: string;
  fullName: BilingualText;
  difficulty: 'beginner' | 'easy' | 'intermediate';
  /** 6 strings: [Low E (6), A (5), D (4), G (3), B (2), High E (1)]. -1 = mute, 0 = open, 1+ = fret */
  frets: [number, number, number, number, number, number];
  /** Finger numbers 1-4 (0 = open/mute) */
  fingers: [number, number, number, number, number, number];
  /** Optional barre fret info */
  barre?: { fret: number; fromString: number; toString: number };
  /** Pitch classes 0=C .. 11=B in open position (Capo 0) */
  pitchClasses: number[];
  rootPc: number;
  vibeTag: BilingualText;
  tip: BilingualText;
}

export type TimeSignature = '4/4' | '6/8' | '3/4';

export interface StrumBeat {
  /** 'D' = down, 'U' = up, 'P' = pluck string, 'X' = muted string chuck, '-' = rest */
  action: 'D' | 'U' | 'P' | 'X' | '-';
  /** Note duration in eighth-note ticks: 1 = ♪ (eighth), 2 = ♩ (quarter), 3 = ♩. (dotted quarter), 4 = 𝅗𝅥 (half) */
  ticks: 1 | 2 | 3 | 4;
  /** For 'P' (arpeggio), which string index 0..5 (0=Low E, 5=High E) */
  stringIdx?: number;
  accent?: boolean;
  label: string;
}

export type SongSectionId =
  | 'intro'
  | 'verse'
  | 'verse-1'
  | 'verse-2'
  | 'verse-3'
  | 'pre-chorus'
  | 'pre-chorus-1'
  | 'pre-chorus-2'
  | 'pre-chorus-3'
  | 'chorus'
  | 'chorus-1'
  | 'chorus-2'
  | 'chorus-3'
  | 'post-chorus'
  | 'bridge'
  | 'interlude'
  | 'outro';

export interface SongSectionMeasure {
  chordId: string;
  /** In 4/4 & 3/4: quarter-note beats (e.g. 1, 2, 3, 4, 6, 8). In 6/8: eighth-note counts (e.g. 3 = half bar, 6 = 1 bar, 12 = 2 bars). */
  beats: number;
  lyricCue?: string;
}

export interface SongSection {
  id: SongSectionId;
  label: BilingualText;
  styleNote?: BilingualText;
  /** Optional dynamics velocity multiplier (e.g. 0.72 Intro, 0.82 Verse, 1.08 Chorus); derived from id if omitted */
  intensity?: number;
  /** Optional rhythm pattern override for sections with different groove/intensity (e.g., sparse Intro vs driving Bridge) */
  patternOverride?: StrumBeat[];
  patternNameOverride?: BilingualText;
  measures: SongSectionMeasure[];
}

export interface SongDefinition {
  id: string;
  title: string;
  artist: string;
  album?: string;
  year: number;
  vibeColor: string;
  difficulty: 1 | 2 | 3;
  originalKey: string;
  shapeKey: string;
  capo: number;
  timeSignature: TimeSignature;
  /** Quarter-note BPM for 4/4 & 3/4; dotted-quarter BPM for 6/8 */
  bpm: number;
  style: 'strumming' | 'arpeggio';
  patternName: BilingualText;
  pattern: StrumBeat[];
  chordsUsed: string[];
  description: BilingualText;
  artistNote: BilingualText;
  sections: SongSection[];
  fullSongOrder: SongSectionId[];
}

export type LessonChapterNumber = 1 | 2 | 3 | 4 | 5 | 6;

export interface LessonStep {
  id: string;
  day: number;
  chapter: LessonChapterNumber;
  chapterTitle?: BilingualText;
  title: BilingualText;
  subtitle: BilingualText;
  durationMin: number;
  category: 'setup' | 'chords' | 'rhythm' | 'song';
  summary: BilingualText;
  tips: BilingualText[];
  practiceChords?: string[];
  linkedSongId?: string;
  linkedTab?: AppTab;
  recommendedSpeedPct?: number;
  isBoss?: boolean;
}

export interface PitchResult {
  frequency: number;
  noteName: string;
  octave: number;
  midi: number;
  cents: number;
  closestStringIndex: number; // 0..5
  stringCents: number;
  clarity: number;
  rms: number;
}

export interface ChordMatchResult {
  matched: boolean;
  confidence: number; // 0..1
  detectedChordId: string | null;
  chroma: number[]; // 12 pitch classes normalized 0..1
  rms: number;
}
