import { ChordDefinition } from '../types/guitar';

export const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const;

/** Standard tuning MIDI notes: Low E2(40), A2(45), D3(50), G3(55), B3(59), High E4(64) */
export const STANDARD_TUNING_MIDI = [40, 45, 50, 55, 59, 64] as const;
export const STANDARD_TUNING_NAMES = ['E2', 'A2', 'D3', 'G3', 'B3', 'E4'] as const;
export const STANDARD_TUNING_FREQS = [82.4069, 110.0, 146.8324, 195.9977, 246.9417, 329.6276] as const;

export const CHORDS: Record<string, ChordDefinition> = {
  Em: {
    id: 'Em',
    name: 'Em',
    fullName: { en: 'E Minor', vi: 'Mi Thứ (E Minor)' },
    difficulty: 'beginner',
    frets: [0, 2, 2, 0, 0, 0],
    fingers: [0, 2, 3, 0, 0, 0],
    pitchClasses: [4, 7, 11], // E, G, B
    rootPc: 4,
    vibeTag: { en: 'Moody · Dark Acoustic', vi: 'Trầm buồn · Billie Eilish Vibe' },
    tip: {
      en: 'Only 2 fingers! Keep your knuckles curved so the open G, B, and high E strings ring cleanly.',
      vi: 'Chỉ cần 2 ngón tay! Cong nhẹ đốt ngón tay để không chạm vào dây 3 (G) bên dưới.',
    },
  },
  Em7: {
    id: 'Em7',
    name: 'Em7',
    fullName: { en: 'E Minor 7 (Indie Voicing)', vi: 'Mi Thứ 7 (Thế bấm Indie)' },
    difficulty: 'beginner',
    frets: [0, 2, 2, 0, 3, 3],
    fingers: [0, 1, 2, 0, 3, 4],
    pitchClasses: [4, 7, 11, 2], // E, G, B, D
    rootPc: 4,
    vibeTag: { en: 'Dreamy · Anchor Fingers', vi: 'Mơ màng · Giữ cố định ngón út' },
    tip: {
      en: 'Leave your ring (3) and pinky (4) anchored on fret 3 — switching to G or Cadd9 becomes effortless!',
      vi: 'Giữ nguyên ngón 3 và 4 ở ngăn 3 — chuyển sang G hay Cadd9 chỉ cần nhấc 2 ngón trên cực nhanh!',
    },
  },
  G: {
    id: 'G',
    name: 'G',
    fullName: { en: 'G Major', vi: 'Sol Trưởng (G Major)' },
    difficulty: 'beginner',
    frets: [3, 2, 0, 0, 3, 3],
    fingers: [2, 1, 0, 0, 3, 4],
    pitchClasses: [7, 11, 2], // G, B, D
    rootPc: 7,
    vibeTag: { en: 'Bright · Pop Anthem', vi: 'Sáng · Đệm hát Pop/Indie' },
    tip: {
      en: 'This 4-finger indie G sounds warmer and makes switching to Cadd9 and D super smooth.',
      vi: 'Thế bấm G 4 ngón kiểu US-UK này nghe dày và ấm hơn, chuyển sang Cadd9 hay D cực mượt.',
    },
  },
  C: {
    id: 'C',
    name: 'C',
    fullName: { en: 'C Major', vi: 'Đô Trưởng (C Major)' },
    difficulty: 'beginner',
    frets: [-1, 3, 2, 0, 1, 0],
    fingers: [0, 3, 2, 0, 1, 0],
    pitchClasses: [0, 4, 7], // C, E, G
    rootPc: 0,
    vibeTag: { en: 'Warm · Essential Ballad', vi: 'Ấm áp · Hợp âm cốt lõi' },
    tip: {
      en: 'Avoid strumming the thickest 6th string (X). Angle your wrist slightly toward the headstock for an easier reach.',
      vi: 'Tránh quạt vào dây 6 trên cùng (X). Xoay nhẹ cổ tay về phía đầu đàn để ngón áp út với ngăn 3 dễ hơn.',
    },
  },
  Cadd9: {
    id: 'Cadd9',
    name: 'Cadd9',
    fullName: { en: 'C Add 9 (Acoustic Wonder)', vi: 'Đô Add 9 (Chuẩn Acoustic US-UK)' },
    difficulty: 'beginner',
    frets: [-1, 3, 2, 0, 3, 3],
    fingers: [0, 2, 1, 0, 3, 4],
    pitchClasses: [0, 4, 7, 2], // C, E, G, D
    rootPc: 0,
    vibeTag: { en: 'Lush · Indie Ballad', vi: 'Trong trẻo · Rất dễ chuyển từ G' },
    tip: {
      en: 'Just move your top two fingers from G down by one string! Used in tons of Olivia, Taylor & Gracie songs.',
      vi: 'Từ hợp âm G, chỉ cần dời 2 ngón trên xuống đúng 1 dây! Cực phổ biến trong nhạc Olivia, Taylor, Gracie.',
    },
  },
  Am: {
    id: 'Am',
    name: 'Am',
    fullName: { en: 'A Minor', vi: 'La Thứ (A Minor)' },
    difficulty: 'beginner',
    frets: [-1, 0, 2, 2, 1, 0],
    fingers: [0, 0, 2, 3, 1, 0],
    pitchClasses: [9, 0, 4], // A, C, E
    rootPc: 9,
    vibeTag: { en: 'Bittersweet · Heartbreak', vi: 'Sâu lắng · Ballad buồn' },
    tip: {
      en: 'To switch between C and Am, only move your ring finger (3)! Keep fingers 1 & 2 planted.',
      vi: 'Mẹo chuyển C ↔ Am: giữ nguyên ngón 1 và ngón 2, chỉ nhấc mỗi ngón áp út (3) thôi!',
    },
  },
  D: {
    id: 'D',
    name: 'D',
    fullName: { en: 'D Major', vi: 'Rê Trưởng (D Major)' },
    difficulty: 'beginner',
    frets: [-1, -1, 0, 2, 3, 2],
    fingers: [0, 0, 0, 1, 3, 2],
    pitchClasses: [2, 6, 9], // D, F#, A
    rootPc: 2,
    vibeTag: { en: 'Crisp · Emotional Lift', vi: 'Sáng rõ · Cao trào điệp khúc' },
    tip: {
      en: 'Strum only the bottom 4 strings (from open D string down). Forms a tight triangle shape.',
      vi: 'Chỉ quạt 4 dây dưới cùng (từ dây 4 trở xuống). Ba ngón tay tạo thành hình tam giác nhỏ gọn.',
    },
  },
  Fmaj7: {
    id: 'Fmaj7',
    name: 'Fmaj7',
    fullName: { en: 'F Major 7 (No-Barre Hero)', vi: 'Fa Trưởng 7 (Thay thế Fa chặn)' },
    difficulty: 'easy',
    frets: [-1, -1, 3, 2, 1, 0],
    fingers: [0, 0, 3, 2, 1, 0],
    pitchClasses: [5, 9, 0, 4], // F, A, C, E
    rootPc: 5,
    vibeTag: { en: 'Dreamy · Beginner F Hack', vi: 'Bay bổng · Bí kíp thay F chặn' },
    tip: {
      en: 'The US-UK beginner secret weapon! Same staircase shape as C moved down a string — lets you play F songs without painful barre chords.',
      vi: 'Vũ khí bí mật cho người mới! Y hệt dáng bậc thang của C nhưng hạ xuống 1 dây — chơi nhạc có F mà không đau tay.',
    },
  },
  Dm: {
    id: 'Dm',
    name: 'Dm',
    fullName: { en: 'D Minor', vi: 'Rê Thứ (D Minor)' },
    difficulty: 'easy',
    frets: [-1, -1, 0, 2, 3, 1],
    fingers: [0, 0, 0, 2, 3, 1],
    pitchClasses: [2, 5, 9], // D, F, A
    rootPc: 2,
    vibeTag: { en: 'Dramatic · Billie Vintage', vi: 'Kịch tính · Chất Vintage Billie' },
    tip: {
      en: 'Strum only the bottom 4 strings. Press right behind the fret wire with your fingertip to avoid buzzing on string 1.',
      vi: 'Chỉ quạt 4 dây dưới. Đặt sát thanh sắt ngăn đàn để dây 1 kêu trong trẻo, không bị rè.',
    },
  },
  E: {
    id: 'E',
    name: 'E',
    fullName: { en: 'E Major', vi: 'Mi Trưởng (E Major)' },
    difficulty: 'easy',
    frets: [0, 2, 2, 1, 0, 0],
    fingers: [0, 2, 3, 1, 0, 0],
    pitchClasses: [4, 8, 11], // E, G#, B
    rootPc: 4,
    vibeTag: { en: 'Soulful · Happier Than Ever', vi: 'Lôi cuốn · Màu Jazz-Pop' },
    tip: {
      en: 'Exactly the same shape as Am, just shifted up by 1 string! Strum all 6 strings boldly.',
      vi: 'Giống hệt thế bấm của Am nhưng dời toàn bộ lên 1 dây! Bạn có thể quạt đầy đủ cả 6 dây.',
    },
  },
  Cmaj7: {
    id: 'Cmaj7',
    name: 'Cmaj7',
    fullName: { en: 'C Major 7 (Dreamy Open)', vi: 'Đô Trưởng 7 (Mơ màng · 2 ngón)' },
    difficulty: 'beginner',
    frets: [-1, 3, 2, 0, 0, 0],
    fingers: [0, 3, 2, 0, 0, 0],
    pitchClasses: [0, 4, 7, 11], // C, E, G, B
    rootPc: 0,
    vibeTag: { en: 'Nostalgic · favorite crime', vi: 'Hoài niệm · Màu Indie/SOUR' },
    tip: {
      en: 'Even easier than C major — just lift your index finger! Creates that bittersweet, nostalgic acoustic sparkle.',
      vi: 'Dễ hơn cả hợp âm C — chỉ cần nhấc ngón trỏ lên! Tạo ngay âm sắc trong trẻo, hoài niệm chuẩn Olivia & SZA.',
    },
  },
  Am7: {
    id: 'Am7',
    name: 'Am7',
    fullName: { en: 'A Minor 7 (Velvet Open)', vi: 'La Thứ 7 (Êm dịu · 2 ngón)' },
    difficulty: 'beginner',
    frets: [-1, 0, 2, 0, 1, 0],
    fingers: [0, 0, 2, 0, 1, 0],
    pitchClasses: [9, 0, 4, 7], // A, C, E, G
    rootPc: 9,
    vibeTag: { en: 'Soft · lacy & R&B', vi: 'Mềm mại · Chuẩn lacy & R&B' },
    tip: {
      en: 'Only 2 fingers! Lift your ring finger from Am so the open G string rings out softly.',
      vi: 'Chỉ dùng đúng 2 ngón! Nhấc ngón áp út khỏi thế Am để dây 3 (G) vang mở cực êm.',
    },
  },
  Dmaj7: {
    id: 'Dmaj7',
    name: 'Dmaj7',
    fullName: { en: 'D Major 7 (Indie Shimmer)', vi: 'Rê Trưởng 7 (Màu Indie/R&B)' },
    difficulty: 'easy',
    frets: [-1, -1, 0, 2, 2, 2],
    fingers: [0, 0, 0, 1, 2, 3],
    pitchClasses: [2, 6, 9, 1], // D, F#, A, C#
    rootPc: 2,
    vibeTag: { en: 'Lush · Neo-Soul & Folk', vi: 'Bay bổng · Neo-Soul & Indie' },
    tip: {
      en: 'Stack fingers 1, 2, 3 tightly in fret 2 on the bottom three strings, and strum from the open D string down.',
      vi: 'Xếp gọn 3 ngón 1-2-3 cùng nằm ở ngăn 2 trên 3 dây dưới cùng, quạt nhẹ từ dây 4 (D) trở xuống.',
    },
  },
};

export const CHORD_ORDER = [
  'Em',
  'G',
  'C',
  'Cmaj7',
  'Am',
  'Am7',
  'D',
  'Dmaj7',
  'Fmaj7',
  'Cadd9',
  'Em7',
  'E',
  'Dm',
];

export function transposeChordName(chordId: string, capo: number): string {
  if (capo === 0) return chordId;
  const match = chordId.match(/^([A-G]#?)(.*)$/);
  if (!match) return chordId;
  const [, root, suffix] = match;
  const idx = NOTE_NAMES.indexOf(root as (typeof NOTE_NAMES)[number]);
  if (idx === -1) return chordId;
  const newRoot = NOTE_NAMES[(idx + capo) % 12];
  return `${newRoot}${suffix}`;
}

export function getChordMidiNotes(chord: ChordDefinition, capo = 0): number[] {
  const notes: number[] = [];
  chord.frets.forEach((fret, stringIdx) => {
    if (fret >= 0) {
      notes.push(STANDARD_TUNING_MIDI[stringIdx] + capo + fret);
    }
  });
  return notes;
}

export function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}
