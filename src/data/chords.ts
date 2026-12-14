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
  'G/F#': {
    id: 'G/F#',
    name: 'G/F#',
    fullName: { en: 'G over F# Bass (Walk-down)', vi: 'Sol bass Fa# (Chuyển bass mượt)' },
    difficulty: 'easy',
    frets: [2, 0, 0, 0, 3, 3],
    fingers: [1, 0, 0, 0, 3, 4],
    pitchClasses: [6, 7, 11, 2], // F#, G, B, D
    rootPc: 6,
    vibeTag: { en: 'Smooth Bass · Billie "TV"', vi: 'Chạy bass mượt · Billie "TV"' },
    tip: {
      en: 'Used right between G and Em! Just slide your bass note down 1 fret to fret 2 on string 6 while keeping fingers 3 & 4 anchored.',
      vi: 'Cầu nối cực mượt giữa G và Em! Chỉ cần đặt ngón trỏ (1) vào ngăn 2 dây 6, giữ nguyên ngón 3 & 4 ở dưới.',
    },
  },
  'G/D': {
    id: 'G/D',
    name: 'G/D',
    fullName: { en: 'G over D Bass (Open Triad)', vi: 'Sol bass Rê (G/D Mở)' },
    difficulty: 'beginner',
    frets: [-1, -1, 0, 0, 0, 3],
    fingers: [0, 0, 0, 0, 0, 3],
    pitchClasses: [2, 7, 11], // D, G, B
    rootPc: 2,
    vibeTag: { en: 'Open Folk · "stranger"', vi: 'Folk mộc · "stranger"' },
    tip: {
      en: 'Easy 1-finger open voicing (x-x-0-0-0-3): mute the low E & A strings so open D, G & B bloom cleanly in the Chorus of "stranger".',
      vi: 'Thế bấm cực dễ chỉ 1 ngón (x-x-0-0-0-3): tránh hai dây trầm E-A và gảy 4 dây dưới để mở điệp khúc bài "stranger" cực sáng!',
    },
  },
  'D/F#': {
    id: 'D/F#',
    name: 'D/F#',
    fullName: { en: 'D over F# Bass (Bridge Walk)', vi: 'Rê bass Fa# (Đoạn Bridge)' },
    difficulty: 'intermediate',
    frets: [2, -1, 0, 2, 3, 2],
    fingers: [1, 0, 0, 2, 4, 3],
    pitchClasses: [6, 2, 9], // F#, D, A
    rootPc: 6,
    vibeTag: { en: 'Cinematic · drivers license', vi: 'Cao trào · drivers license' },
    tip: {
      en: 'Adds a rich bass bridge between G and Em7. You can press fret 2 on string 6 with finger 1 (or lightly wrap your thumb).',
      vi: 'Tạo đường bass cực hay nối giữa G và Em7. Dùng ngón trỏ (1) bấm ngăn 2 dây 6 hoặc móc nhẹ ngón cái nếu tay đủ dài.',
    },
  },
  Bm7: {
    id: 'Bm7',
    name: 'Bm7',
    fullName: { en: 'B Minor 7 (Open · No Barre)', vi: 'Si Thứ 7 (Thế mở · Không chặn)' },
    difficulty: 'easy',
    frets: [-1, 2, 0, 2, 0, 2],
    fingers: [0, 1, 0, 2, 0, 3],
    pitchClasses: [11, 2, 6, 9], // B, D, F#, A
    rootPc: 11,
    vibeTag: { en: 'No-Barre Hero · Indie Pop', vi: 'Né hợp âm chặn · Chuẩn Indie' },
    tip: {
      en: 'Skip painful Bm barre chords! Three fingers on fret 2 (strings 5, 3, 1) with open D & B strings create a lush Bm7.',
      vi: 'Thay thế hoàn hảo cho Si thứ chặn đau tay! Chỉ cần đặt 3 ngón ở ngăn 2 (dây 5, 3, 1) và để dây 4, 2 vang mở.',
    },
  },
  E7: {
    id: 'E7',
    name: 'E7',
    fullName: { en: 'E Dominant 7 (2-Finger Vintage)', vi: 'Mi 7 (Cổ điển · 2 ngón)' },
    difficulty: 'beginner',
    frets: [0, 2, 0, 1, 0, 0],
    fingers: [0, 2, 0, 1, 0, 0],
    pitchClasses: [4, 8, 11, 2], // E, G#, B, D
    rootPc: 4,
    vibeTag: { en: 'Vintage · Happier Than Ever', vi: 'Cổ điển · Happier Than Ever' },
    tip: {
      en: 'Even easier than E Major — just lift your ring finger! Signature jazz-pop tension chord in Billie Eilish songs.',
      vi: 'Dễ hơn cả E trưởng — chỉ cần nhấc ngón áp út! Màu hợp âm vintage cực đặc trưng trong Happier Than Ever.',
    },
  },
  Dm7: {
    id: 'Dm7',
    name: 'Dm7',
    fullName: { en: 'D Minor 7 (Soft R&B / Pop)', vi: 'Rê Thứ 7 (Êm dịu · Pop/R&B)' },
    difficulty: 'easy',
    frets: [-1, -1, 0, 2, 1, 1],
    fingers: [0, 0, 0, 2, 1, 1],
    pitchClasses: [2, 5, 9, 0], // D, F, A, C
    rootPc: 2,
    vibeTag: { en: 'Warm · Jazzy Resolution', vi: 'Ấm áp · Dẫn về G cực mượt' },
    tip: {
      en: 'Flatten just the tip of your index finger (1) across strings 1 & 2 at fret 1, and put finger 2 on string 3 fret 2.',
      vi: 'Đè nhẹ phần đầu ngón trỏ (1) giữ cả 2 dây cuối ở ngăn 1, ngón giữa (2) đặt vào ngăn 2 dây 3.',
    },
  },
  Fm: {
    id: 'Fm',
    name: 'Fm',
    fullName: { en: 'F Minor (Easy Mini Voicing)', vi: 'Fa Thứ (Thế gọn 4 dây)' },
    difficulty: 'intermediate',
    frets: [-1, -1, 3, 1, 1, 1],
    fingers: [0, 0, 3, 1, 1, 1],
    pitchClasses: [5, 8, 0], // F, Ab, C
    rootPc: 5,
    vibeTag: { en: 'Heartbreak Twist · F → Fm', vi: 'Đổi màu buồn · Fmaj7 → Fm' },
    tip: {
      en: 'No 6-string barre needed! Press a mini bar across the bottom 3 strings at fret 1 with finger 1, and ring finger on string 4 fret 3.',
      vi: 'Không cần chặn 6 dây! Chỉ cần đặt ngón trỏ (1) đè 3 dây dưới ở ngăn 1 và ngón áp út (3) bấm ngăn 3 dây 4.',
    },
  },
  Cm: {
    id: 'Cm',
    name: 'Cm',
    fullName: { en: 'C Minor (Open-Friendly Voicing)', vi: 'Đô Thứ (Thế mở 3 ngón)' },
    difficulty: 'easy',
    frets: [-1, 3, 1, 0, 1, -1],
    fingers: [0, 3, 1, 0, 2, 0],
    pitchClasses: [0, 3, 7], // C, Eb, G
    rootPc: 0,
    vibeTag: { en: 'Poignant · Billie "The 30th"', vi: 'Day dứt · Billie "The 30th"' },
    tip: {
      en: 'Zero-barre beginner voicing! Pluck strings 5, 4, 3, 2 (avoid the outer E strings) for that devastatingly soft C minor sound.',
      vi: 'Thế Cm không cần chặn! Chỉ rải 4 dây giữa (dây 5, 4, 3, 2) để lấy đúng màu trầm buồn trong The 30th.',
    },
  },
  B7: {
    id: 'B7',
    name: 'B7',
    fullName: { en: 'B Dominant 7 (Open Classic)', vi: 'Si 7 (Thế mở kinh điển)' },
    difficulty: 'easy',
    frets: [-1, 2, 1, 2, 0, 2],
    fingers: [0, 2, 1, 3, 0, 4],
    pitchClasses: [11, 3, 6, 9], // B, D#, F#, A
    rootPc: 11,
    vibeTag: { en: 'Dramatic Lead-In · Em Pull', vi: 'Dẫn cao trào về Em cực dính' },
    tip: {
      en: 'Avoid string 6 (X). B7 creates strong harmonic pull straight back into Em — super common in Billie Eilish bridges!',
      vi: 'Tránh gảy dây 6 (X). B7 tạo lực hút cực mạnh kéo về hợp âm Em — rất hay gặp ở đoạn Bridge của Billie Eilish!',
    },
  },
  A: {
    id: 'A',
    name: 'A',
    fullName: { en: 'A Major (Open Classic)', vi: 'La Trưởng (A Major)' },
    difficulty: 'beginner',
    frets: [-1, 0, 2, 2, 2, 0],
    fingers: [0, 0, 1, 2, 3, 0],
    pitchClasses: [9, 1, 4], // A, C#, E
    rootPc: 9,
    vibeTag: { en: 'Bright · Acoustic Staple', vi: 'Sáng ấm · Hợp âm mở cơ bản' },
    tip: {
      en: 'Tuck fingers 1, 2, 3 neatly together inside fret 2 on strings 4, 3, and 2. Strum from the open A string down.',
      vi: 'Xếp gọn 3 ngón 1-2-3 sát nhau trong ngăn 2 trên dây 4, 3, 2. Quạt từ dây 5 (A) trở xuống.',
    },
  },
  D7: {
    id: 'D7',
    name: 'D7',
    fullName: { en: 'D Dominant 7 (Vintage Pop)', vi: 'Rê 7 (Màu Pop cổ điển)' },
    difficulty: 'beginner',
    frets: [-1, -1, 0, 2, 1, 2],
    fingers: [0, 0, 0, 2, 1, 3],
    pitchClasses: [2, 6, 9, 0], // D, F#, A, C
    rootPc: 2,
    vibeTag: { en: 'Retro · wish you were gay', vi: 'Retro · wish you were gay' },
    tip: {
      en: 'An inverted triangle compared to D major! Keep index finger (1) on string 2 fret 1 — resolves straight into Gmaj7.',
      vi: 'Hình tam giác ngược so với D trưởng! Ngón trỏ (1) ở ngăn 1 dây 2 — chuyển sang Gmaj7 cực mượt.',
    },
  },
  Gmaj7: {
    id: 'Gmaj7',
    name: 'Gmaj7',
    fullName: { en: 'G Major 7 (Dreamy Indie)', vi: 'Sol Trưởng 7 (Mơ màng Indie)' },
    difficulty: 'beginner',
    frets: [3, 2, 0, 0, 0, 2],
    fingers: [3, 2, 0, 0, 0, 1],
    pitchClasses: [7, 11, 2, 6], // G, B, D, F#
    rootPc: 7,
    vibeTag: { en: 'Lush · Billie & Olivia & SZA', vi: 'Bay bổng · Chuẩn Billie/SZA' },
    tip: {
      en: 'Just drop the high E string from fret 3 (G) down to fret 2 (Gmaj7) for an instant dreamy jazz-indie shimmer!',
      vi: 'Chỉ cần lùi nốt dây 1 từ ngăn 3 (G) xuống ngăn 2 là có ngay màu jazz-indie bay bổng cực cuốn!',
    },
  },
  G6: {
    id: 'G6',
    name: 'G6',
    fullName: { en: 'G Major 6 (2-Finger Open)', vi: 'Sol 6 (Thế mở 2 ngón)' },
    difficulty: 'beginner',
    frets: [3, 2, 0, 0, 0, 0],
    fingers: [2, 1, 0, 0, 0, 0],
    pitchClasses: [7, 11, 2, 4], // G, B, D, E
    rootPc: 7,
    vibeTag: { en: 'Airy · Olivia "begged"', vi: 'Thoáng nhẹ · Olivia "begged"' },
    tip: {
      en: 'Only 2 fingers! Completes the gorgeous descending high-string melody G (fret 3) → Gmaj7 (fret 2) → G6 (open string 1).',
      vi: 'Chỉ dùng 2 ngón! Hoàn thiện câu giai điệu đi xuống cực đẹp ở dây 1: G (ngăn 3) → Gmaj7 (ngăn 2) → G6 (buông).',
    },
  },
  Amaj7: {
    id: 'Amaj7',
    name: 'Amaj7',
    fullName: { en: 'A Major 7 (Neo-Soul Open)', vi: 'La Trưởng 7 (Màu R&B / SZA)' },
    difficulty: 'beginner',
    frets: [-1, 0, 2, 1, 2, 0],
    fingers: [0, 0, 2, 1, 3, 0],
    pitchClasses: [9, 1, 4, 8], // A, C#, E, G#
    rootPc: 9,
    vibeTag: { en: 'Silky · SZA Neo-Soul', vi: 'Mượt mà · Chuẩn R&B SZA' },
    tip: {
      en: 'Drop the middle note of A major back 1 fret to fret 1 on string 3 — instant dreamy Neo-Soul warmth!',
      vi: 'Lùi nốt giữa của thế A trưởng về ngăn 1 dây 3 — ra ngay chất Neo-Soul êm ái của SZA!',
    },
  },
  Am7b5: {
    id: 'Am7b5',
    name: 'Am7b5',
    fullName: { en: 'A Half-Diminished 7 (2-Finger R&B)', vi: 'La Thứ 7 Giáng 5 (2 ngón R&B)' },
    difficulty: 'easy',
    frets: [-1, 0, 1, 0, 1, -1],
    fingers: [0, 0, 1, 0, 2, 0],
    pitchClasses: [9, 0, 3, 7], // A, C, Eb, G
    rootPc: 9,
    vibeTag: { en: 'Lush Tension · SZA "Open Arms"', vi: 'Màu R&B sâu · SZA "Open Arms"' },
    tip: {
      en: 'Only 2 fingers! Pluck the 4 middle strings (5, 4, 3, 2) for that signature soul-melting SZA turnaround chord.',
      vi: 'Chỉ dùng đúng 2 ngón! Rải 4 dây giữa (dây 5, 4, 3, 2) để ra đúng màu R&B da diết cuối vòng Open Arms.',
    },
  },
  'F#maj7': {
    id: 'F#maj7',
    name: 'F#maj7',
    fullName: { en: 'F# Major 7 (Ctrl 3-String Shape)', vi: 'Fa# Trưởng 7 (Thế 3 dây Ctrl)' },
    difficulty: 'easy',
    frets: [-1, -1, 4, 6, 6, -1],
    fingers: [0, 0, 1, 3, 4, 0],
    pitchClasses: [6, 1, 5], // F#, C#, F
    rootPc: 6,
    vibeTag: { en: 'Signature · SZA "Supermodel"', vi: 'Bản gốc · SZA "Supermodel"' },
    tip: {
      en: 'Exact UG #2049561 voicing (x-x-4-6-6-x), zero barre needed! Press D-4 with index (1) and G-6 / B-6 with fingers 3 & 4.',
      vi: 'Đúng thế bấm tab UG #2049561 (x-x-4-6-6-x), không cần chặn! Ngón trỏ (1) bấm dây 4 ngăn 4, ngón 3 & 4 bấm dây 3 & 2 ngăn 6.',
    },
  },
  'C#maj7': {
    id: 'C#maj7',
    name: 'C#maj7',
    fullName: { en: 'C# Major 7 (Neo-Soul 4-String)', vi: 'Đô# Trưởng 7 (Thế 4 dây R&B)' },
    difficulty: 'easy',
    frets: [-1, 4, 6, 5, 6, -1],
    fingers: [0, 1, 3, 2, 4, 0],
    pitchClasses: [1, 8, 0, 5], // C#, G#, C, F
    rootPc: 1,
    vibeTag: { en: 'Warm · SZA "Supermodel"', vi: 'Êm ấm · SZA "Supermodel"' },
    tip: {
      en: 'Exact UG #2049561 voicing (x-4-6-5-6-x)! Pluck or lightly strum only the middle 4 strings (5-4-3-2) — no barre required.',
      vi: 'Đúng thế bấm tab UG #2049561 (x-4-6-5-6-x)! Chỉ gảy/quạt nhẹ 4 dây giữa (5-4-3-2), hoàn toàn không cần bấm chặn.',
    },
  },
  Bmaj7: {
    id: 'Bmaj7',
    name: 'Bmaj7',
    fullName: { en: 'B Major 7 (Neo-Soul 4-String)', vi: 'Si Trưởng 7 (Thế 4 dây R&B)' },
    difficulty: 'easy',
    frets: [-1, 2, 4, 3, 4, -1],
    fingers: [0, 1, 3, 2, 4, 0],
    pitchClasses: [11, 6, 10, 3], // B, F#, A#, D#
    rootPc: 11,
    vibeTag: { en: 'Dreamy · SZA "Supermodel"', vi: 'Mơ màng · SZA "Supermodel"' },
    tip: {
      en: 'Exact UG #2049561 voicing (x-2-4-3-4-x): literally the exact same shape as C#maj7 slid down 2 frets!',
      vi: 'Đúng thế bấm tab UG #2049561 (x-2-4-3-4-x): giữ nguyên y hệt khuôn tay của C#maj7 rồi trượt lùi xuống 2 ngăn!',
    },
  },
  B: {
    id: 'B',
    name: 'B',
    fullName: { en: 'B Major (A-Shape Barre)', vi: 'Si Trưởng (B Major)' },
    difficulty: 'intermediate',
    frets: [-1, 2, 4, 4, 4, 2],
    fingers: [0, 1, 2, 3, 4, 1],
    barre: { fret: 2, fromString: 1, toString: 5 },
    pitchClasses: [11, 3, 6], // B, D#, F#
    rootPc: 11,
    vibeTag: { en: 'Soulful · SZA "20 Something"', vi: 'Bản gốc · SZA "20 Something"' },
    tip: {
      en: 'Standard A-shape barre at fret 2. Beginner hack: mute string 1 (x-2-4-4-4-x) or slap a Capo on fret 4 and play G!',
      vi: 'Thế chặn dáng A ở ngăn 2. Mẹo cho người mới: tạm bỏ dây 1 (chỉ bấm 4 dây giữa x-2-4-4-4-x) hoặc kẹp Capo 4 đánh thế G!',
    },
  },
  'C#m': {
    id: 'C#m',
    name: 'C#m',
    fullName: { en: 'C# Minor (Fret 4 Barre)', vi: 'Đô Thăng Thứ (C#m)' },
    difficulty: 'intermediate',
    frets: [-1, 4, 6, 6, 5, 4],
    fingers: [0, 1, 3, 4, 2, 1],
    barre: { fret: 4, fromString: 1, toString: 5 },
    pitchClasses: [1, 4, 8], // C#, E, G#
    rootPc: 1,
    vibeTag: { en: 'Poignant · "20 Something" V2', vi: 'Sâu lắng · "20 Something" V2' },
    tip: {
      en: 'Am-shape barre at fret 4. Easier option: skip string 1 and press x-4-6-6-5-x with 4 fingertips (no barre!).',
      vi: 'Dáng Am chặn ngăn 4. Cách dễ hơn: bỏ dây 1 và bấm 4 đầu ngón vào x-4-6-6-5-x (không cần chặn)!',
    },
  },
  'G#m': {
    id: 'G#m',
    name: 'G#m',
    fullName: { en: 'G# Minor (Fret 4 Barre)', vi: 'Sol Thăng Thứ (G#m)' },
    difficulty: 'intermediate',
    frets: [4, 6, 6, 4, 4, 4],
    fingers: [1, 3, 4, 1, 1, 1],
    barre: { fret: 4, fromString: 0, toString: 5 },
    pitchClasses: [8, 11, 3], // G#, B, D#
    rootPc: 8,
    vibeTag: { en: 'Dreamy Drop · "20 Something" V2', vi: 'Lắng đọng · "20 Something" V2' },
    tip: {
      en: 'Em-shape barre across fret 4. Beginner hack: just bar the bottom 3 strings (x-x-6-4-4-4) for a clean G#m triad!',
      vi: 'Dáng Em chặn ngăn 4. Mẹo nhẹ tay cho người mới: chỉ cần chặn 3 dây dưới ở ngăn 4 (x-x-6-4-4-4) vẫn ra đúng hợp âm G#m!',
    },
  },
  F: {
    id: 'F',
    name: 'F',
    fullName: { en: 'F Major (E-Shape Barre)', vi: 'Fa Trưởng (F Major)' },
    difficulty: 'intermediate',
    frets: [1, 3, 3, 2, 1, 1],
    fingers: [1, 3, 4, 2, 1, 1],
    barre: { fret: 1, fromString: 0, toString: 5 },
    pitchClasses: [5, 9, 0], // F, A, C
    rootPc: 5,
    vibeTag: { en: 'Warm Subdominant · Pop/R&B', vi: 'Ấm áp kinh điển · Pop/R&B' },
    tip: {
      en: 'Full E-shape barre at fret 1. Easy UG #4455494 swap for "Special": play x-3-3-2-1-0 (Fmaj7/C) so moving to Fmaj7#11/C only lifts finger 1!',
      vi: 'Dáng chặn ngăn 1 chuẩn. Mẹo dễ bấm cho bài "Special" (UG #4455494): có thể bấm thế mở x-3-3-2-1-0 (thả dây 1 buông), chuyển qua Fmaj7#11/C chỉ cần nhấc ngón trỏ!',
    },
  },
  'Fmaj7#11/C': {
    id: 'Fmaj7#11/C',
    name: 'Fmaj7#11/C',
    fullName: { en: 'F Major 7 (#11) / C Bass', vi: 'Fa Trưởng 7 (#11) bass Đô' },
    difficulty: 'easy',
    frets: [-1, 3, 3, 2, 0, 0],
    fingers: [0, 3, 4, 2, 0, 0],
    pitchClasses: [5, 9, 0, 4, 11], // C, F, A, B, E
    rootPc: 5,
    vibeTag: { en: 'Dreamy SZA Voicing · "Special"', vi: 'Màu R&B mơ màng · "Special"' },
    tip: {
      en: 'Exact UG #4455494 voicing (x-3-3-2-0-0) — zero barre! Lift your index finger off string 2 so open B & E create that shimmering R&B color.',
      vi: 'Đúng thế bấm UG #4455494 (x-3-3-2-0-0) không cần chặn! Nhấc ngón trỏ khỏi dây 2 để dây B và E buông vang cực sáng!',
    },
  },
  D5: {
    id: 'D5',
    name: 'D5',
    fullName: { en: 'D Power Chord (Open Intro Step)', vi: 'Rê 5 (Power Chord Mở)' },
    difficulty: 'beginner',
    frets: [-1, -1, 0, 2, 3, -1],
    fingers: [0, 0, 0, 1, 3, 0],
    pitchClasses: [2, 9], // D, A
    rootPc: 2,
    vibeTag: { en: 'Quick Lift · "Special" Intro', vi: 'Bước chuyển sáng · Intro "Special"' },
    tip: {
      en: 'Exact UG #4455494 Intro step (x-x-0-2-3-x): leave out string 1 so only open D, A, and D ring brightly right into F.',
      vi: 'Đúng bước lướt Intro bài "Special" (x-x-0-2-3-x): né dây 1 để chỉ vang 3 nốt D - A - D cực gọn trước khi về F.',
    },
  },
  C6: {
    id: 'C6',
    name: 'C6',
    fullName: { en: 'C Major 6 (Open Color)', vi: 'Đô Trưởng 6 (C6 Mở)' },
    difficulty: 'easy',
    frets: [-1, 3, 2, 2, 1, 0],
    fingers: [0, 4, 2, 3, 1, 0],
    pitchClasses: [0, 4, 9], // C, E, A
    rootPc: 0,
    vibeTag: { en: 'Bittersweet Lift · "drivers license"', vi: 'Màu da diết · "drivers license"' },
    tip: {
      en: 'Freely stack index (1) on B fret 1, middle (2) & ring (3) on D & G fret 2, and pinky (4) on A fret 3! Used right on "\'Cause you said forever" in "drivers license".',
      vi: 'Xếp ngón tự nhiên: trỏ (1) dây 2 ngăn 1, giữa (2) & áp út (3) dây 4–3 ngăn 2, ngón út (4) dây 5 ngăn 3! Cú chuyển đắt giá ở câu "\'Cause you said forever".',
    },
  },
  Bdim: {
    id: 'Bdim',
    name: 'Bdim',
    fullName: { en: 'B Diminished (Open Triad)', vi: 'Si Giảm (Bdim Mở)' },
    difficulty: 'easy',
    frets: [-1, 2, 3, 4, 3, -1],
    fingers: [0, 1, 2, 4, 3, 0],
    pitchClasses: [11, 2, 5], // B, D, F
    rootPc: 11,
    vibeTag: { en: 'Haunting Intro Step · "traitor"', vi: 'Ám ảnh mơ màng · Intro "traitor"' },
    tip: {
      en: 'Exact "traitor" Intro voicing (x-2-3-4-3-x): mute outer E strings and pluck the 4 middle strings for that ghostly harmony turn.',
      vi: 'Đúng thế bấm Intro bài "traitor" (x-2-3-4-3-x): né hai dây E ngoài cùng, rải 4 dây giữa cho ra đúng đoạn ngân mở bài.',
    },
  },
  G7: {
    id: 'G7',
    name: 'G7',
    fullName: { en: 'G Dominant 7 (Open Tension)', vi: 'Sol 7 (G Dominant 7)' },
    difficulty: 'beginner',
    frets: [3, 2, 0, 0, 0, 1],
    fingers: [3, 2, 0, 0, 0, 1],
    pitchClasses: [7, 11, 2, 5], // G, B, D, F
    rootPc: 7,
    vibeTag: { en: 'Chorus Lift · "hope ur ok"', vi: 'Lên cao trào · Điệp khúc "hope ur ok"' },
    tip: {
      en: 'Walk down on string 1: G (fret 3) → G6 (open 0) → G7 (fret 1) right before landing back on C!',
      vi: 'Chạy nốt giảm dần trên dây 1: G (ngăn 3) → G6 (buông 0) → G7 (ngăn 1) rồi đáp mượt về C trong "hope ur ok"!',
    },
  },
  Bm: {
    id: 'Bm',
    name: 'Bm',
    fullName: { en: 'B Minor (A-Shape Barre)', vi: 'Si Thứ (Bm Chặn)' },
    difficulty: 'intermediate',
    frets: [-1, 2, 4, 4, 3, 2],
    fingers: [0, 1, 3, 4, 2, 1],
    barre: { fret: 2, fromString: 1, toString: 5 },
    pitchClasses: [11, 2, 6], // B, D, F#
    rootPc: 11,
    vibeTag: { en: 'Bittersweet Minor · "lacy"', vi: 'Thứ da diết · "lacy"' },
    tip: {
      en: 'A-shape barre at fret 2. Fingerpick "lacy" softly — focus on clean fretting on strings 5-4-3-2 if the full barre buzzes.',
      vi: 'Chặn ngăn 2 dáng Am. Khi rải ngón bài "lacy", hãy ưu tiên bấm chắc dây 5-4-3-2 để hợp âm vang tròn tiếng.',
    },
  },
  'F#m': {
    id: 'F#m',
    name: 'F#m',
    fullName: { en: 'F# Minor (Em-Shape Barre)', vi: 'Fa Thăng Thứ (F#m Chặn)' },
    difficulty: 'intermediate',
    frets: [2, 4, 4, 2, 2, 2],
    fingers: [1, 3, 4, 1, 1, 1],
    barre: { fret: 2, fromString: 0, toString: 5 },
    pitchClasses: [6, 9, 1], // F#, A, C#
    rootPc: 6,
    vibeTag: { en: 'Dreamy Ache · "lacy" Chorus', vi: 'Nỗi buồn mơ màng · Điệp khúc "lacy"' },
    tip: {
      en: 'Em-shape barre at fret 2 (one fret above F). Press gently with the bony side of your index finger so treble strings ring cleanly.',
      vi: 'Dáng Em chặn ngăn 2 (cao hơn F 1 ngăn). Ép nhẹ cạnh ngón trỏ để dây 3-2-1 vang sáng khi rải điệp khúc "lacy".',
    },
  },
  Gm: {
    id: 'Gm',
    name: 'Gm',
    fullName: { en: 'G Minor (Em-Shape Barre)', vi: 'Sol Thứ (Gm Chặn)' },
    difficulty: 'intermediate',
    frets: [3, 5, 5, 3, 3, 3],
    fingers: [1, 3, 4, 1, 1, 1],
    barre: { fret: 3, fromString: 0, toString: 5 },
    pitchClasses: [7, 10, 2], // G, Bb, D
    rootPc: 7,
    vibeTag: { en: 'Minor Plunge · "lacy" Hook', vi: 'Rơi nhẹ màu thứ · Kết điệp khúc "lacy"' },
    tip: {
      en: 'Slide your F#m barre up 1 fret to fret 3! Used at the end of "lacy" chorus for that signature bittersweet minor turn from G major.',
      vi: 'Dịch thế chặn F#m lên 1 ngăn thành chặn ngăn 3! Chuyển từ G trưởng về Gm cuối điệp khúc "lacy" tạo màu buồn cực đắt.',
    },
  },
  Dm7b5: {
    id: 'Dm7b5',
    name: 'Dm7b5',
    fullName: { en: 'D Half-Diminished 7 (Open Tension)', vi: 'Rê Thứ 7 Giáng 5 (Dm7b5 Mở)' },
    difficulty: 'easy',
    frets: [-1, -1, 0, 1, 1, 1],
    fingers: [0, 0, 0, 1, 2, 3],
    pitchClasses: [2, 5, 8, 0], // D, F, Ab, C
    rootPc: 2,
    vibeTag: { en: 'Signature Color · Happier Than Ever', vi: 'Màu da diết · Happier Than Ever' },
    tip: {
      en: 'Open D string + fret 1 on strings 3, 2, 1 (x-x-0-1-1-1)! Just shift your Dm7 middle finger back one fret (or use a mini index bar at fret 1).',
      vi: 'Dây 4 buông + ngăn 1 trên 3 dây dưới (x-x-0-1-1-1)! Từ Dm7 chỉ cần lùi ngón ngăn 2 dây 3 về ngăn 1 (hoặc chặn nhẹ ngón trỏ 3 dây dưới ở ngăn 1).',
    },
  },
  'Am/G': {
    id: 'Am/G',
    name: 'Am/G',
    fullName: { en: 'A Minor / G Bass (Walkdown)', vi: 'La Thứ bass Sol (Chạy bass)' },
    difficulty: 'easy',
    frets: [3, 0, 2, 2, 1, 0],
    fingers: [4, 0, 2, 3, 1, 0],
    pitchClasses: [7, 9, 0, 4], // G, A, C, E
    rootPc: 9,
    vibeTag: { en: 'Descending Bass · Verse Walkdown', vi: 'Chạy nốt bass trầm · Verse Walkdown' },
    tip: {
      en: 'Keep your open Am grip planted and simply add pinky (4) onto string 6 fret 3 (3-0-2-2-1-0)! Smoothly bridges Am down into D/F#.',
      vi: 'Giữ nguyên thế Am quen thuộc và đặt thêm ngón út (4) vào ngăn 3 dây 6 (3-0-2-2-1-0)! Nối cực mượt câu chạy bass Am → Am/G → D/F#.',
    },
  },
  Asus2: {
    id: 'Asus2',
    name: 'Asus2',
    fullName: { en: 'A Suspended 2 (2-Finger Open)', vi: 'La Sus 2 (Thế mở 2 ngón)' },
    difficulty: 'beginner',
    frets: [-1, 0, 2, 2, 0, 0],
    fingers: [0, 0, 1, 2, 0, 0],
    pitchClasses: [9, 4, 11], // A, E, B
    rootPc: 9,
    vibeTag: { en: 'Airy · Olivia "drop dead"', vi: 'Thoáng vang · Olivia "drop dead"' },
    tip: {
      en: 'Exact open voicing (x-0-2-2-0-0): just lift your ring finger (3) off string 2 from an A chord so the open B string sparkles cleanly!',
      vi: 'Thế mở cực thoáng (x-0-2-2-0-0): từ thế A trưởng chỉ cần nhấc ngón 3 ở dây 2 lên để dây B buông ngân sáng!',
    },
  },
  Dsus2: {
    id: 'Dsus2',
    name: 'Dsus2',
    fullName: { en: 'D Suspended 2 (Open Shimmer)', vi: 'Rê Sus 2 (Thế mở 2 ngón)' },
    difficulty: 'beginner',
    frets: [-1, -1, 0, 2, 3, 0],
    fingers: [0, 0, 0, 1, 3, 0],
    pitchClasses: [2, 9, 4], // D, A, E
    rootPc: 2,
    vibeTag: { en: 'Bright · "drop dead" Chorus', vi: 'Sáng rộng · Điệp khúc "drop dead"' },
    tip: {
      en: 'Exact tab voicing (x-x-0-2-3-0): lift middle finger (2) off high E from D major so string 1 rings open before dropping into Dmaj7sus2.',
      vi: 'Đúng thế bấm x-x-0-2-3-0: từ thế D chỉ cần nhấc ngón giữa ở dây 1 lên, chuẩn bị trượt về Dmaj7sus2 cực mượt.',
    },
  },
  Dmaj7sus2: {
    id: 'Dmaj7sus2',
    name: 'Dmaj7sus2',
    fullName: { en: 'D Major 7 Sus 2 (2-Finger Open)', vi: 'Rê Trưởng 7 Sus 2 (2 ngón)' },
    difficulty: 'beginner',
    frets: [-1, -1, 0, 2, 2, 0],
    fingers: [0, 0, 0, 1, 2, 0],
    pitchClasses: [2, 9, 1, 4], // D, A, C#, E
    rootPc: 2,
    vibeTag: { en: 'Nostalgic Lift · "drop dead"', vi: 'Mơ màng · Olivia "drop dead"' },
    tip: {
      en: 'Exact voicing (x-x-0-2-2-0): slide the B-string note down 1 fret from Dsus2 (fret 3 → fret 2) while leaving string 1 wide open!',
      vi: 'Đúng thế bấm x-x-0-2-2-0: từ Dsus2 chỉ cần kéo nốt dây 2 từ ngăn 3 lùi về ngăn 2, vẫn thả buông dây 1!',
    },
  },
  Esus4: {
    id: 'Esus4',
    name: 'Esus4',
    fullName: { en: 'E Suspended 4 (Turnaround)', vi: 'Mi Sus 4 (Chuyển tiếp E)' },
    difficulty: 'beginner',
    frets: [0, 2, 2, 2, 0, 0],
    fingers: [0, 2, 3, 4, 0, 0],
    pitchClasses: [4, 11, 9], // E, B, A
    rootPc: 4,
    vibeTag: { en: 'Pull-off Hook · "drop dead"', vi: 'Tạo đà · "drop dead" / Pop Rock' },
    tip: {
      en: 'Exact voicing (0-2-2-2-0-0): drop your pinky (4) onto fret 2 string 3 while holding E major — sounds bright at the tail of every E bar.',
      vi: 'Đúng thế bấm 0-2-2-2-0-0: giữ nguyên thế E trưởng rồi nhấn thêm ngón út vào ngăn 2 dây 3 ở nửa cuối ô nhịp!',
    },
  },
  'D/C#': {
    id: 'D/C#',
    name: 'D/C#',
    fullName: { en: 'D over C# Bass (Walk-down)', vi: 'Rê bass Đô# (Chuyển bass mượt)' },
    difficulty: 'intermediate',
    frets: [-1, 4, 0, 2, 3, 2],
    fingers: [0, 4, 0, 1, 3, 2],
    pitchClasses: [1, 2, 6, 9], // C#, D, F#, A
    rootPc: 1,
    vibeTag: { en: 'Smooth Descent · "honeybee"', vi: 'Đi bass lùi · "honeybee"' },
    tip: {
      en: 'Classic D → D/C# → Bm descending bassline! Place finger 3 or pinky on string 5 fret 4 (C#) while keeping the D chord sparkling below.',
      vi: 'Cầu nối bass đi xuống kinh điển D → D/C# → Bm! Dùng ngón 3 hoặc 4 bấm nốt C# ở ngăn 4 dây 5, vẫn giữ các nốt dây dưới của D vang sáng.',
    },
  },
  'G/B': {
    id: 'G/B',
    name: 'G/B',
    fullName: { en: 'G over B Bass (Walk-down)', vi: 'Sol bass Si (Nối bass C → G/B)' },
    difficulty: 'beginner',
    frets: [-1, 2, 0, 0, 3, 3],
    fingers: [0, 1, 0, 0, 3, 4],
    pitchClasses: [11, 7, 2], // B, G, D
    rootPc: 11,
    vibeTag: { en: 'Ascending/Descending Bass · "the cure"', vi: 'Chạy bass C → G/B · "the cure"' },
    tip: {
      en: 'Exact indie-rock G/B (x-2-0-0-3-3): press string 5 fret 2 with your index finger while anchoring fingers 3 & 4 on fret 3 — transitions cleanly out of C or into Dm!',
      vi: 'Thế G/B chuẩn acoustic (x-2-0-0-3-3): chỉ cần đặt ngón trỏ (1) ở ngăn 2 dây 5 và giữ ngón 3 & 4 ở ngăn 3 dưới — nối cực mượt sau hợp âm C!',
    },
  },
  'F#': {
    id: 'F#',
    name: 'F#',
    fullName: { en: 'F# Major (E-Shape Barre)', vi: 'Fa# Trưởng (Thế chặn F#)' },
    difficulty: 'intermediate',
    frets: [2, 4, 4, 3, 2, 2],
    fingers: [1, 3, 4, 2, 1, 1],
    barre: { fret: 2, fromString: 0, toString: 5 },
    pitchClasses: [6, 10, 1], // F#, A#, C#
    rootPc: 6,
    vibeTag: { en: 'Chromatic Turn · "less"', vi: 'Đảo màu · Olivia "less"' },
    tip: {
      en: 'Literally your F barre chord moved up 1 fret to fret 2! Used as a dramatic chromatic passing chord in "less" (G → F# → Am → D).',
      vi: 'Chính là thế F chặn trượt lên đúng 1 ngăn (ngăn 2)! Tạo điểm chuyển màu bán cung rất hay trong vòng G → F# → Am → D của "less".',
    },
  },
  Emaj7: {
    id: 'Emaj7',
    name: 'Emaj7',
    fullName: { en: 'E Major 7 (Airy Open)', vi: 'Mi Trưởng 7 (Thế mở thoáng)' },
    difficulty: 'easy',
    frets: [0, 2, 1, 1, 0, 0],
    fingers: [0, 3, 1, 2, 0, 0],
    pitchClasses: [4, 8, 11, 3], // E, G#, B, D#
    rootPc: 4,
    vibeTag: { en: 'Dreamy Neo-Soul · "No More Hiding"', vi: 'Mơ màng · SZA "No More Hiding"' },
    tip: {
      en: 'Open lush voicing (0-2-1-1-0-0): hold strings 4 & 3 at fret 1 with fingers 1 & 2, finger 3 at string 5 fret 2 — lets open strings glow cleanly.',
      vi: 'Thế mở cực mượt (0-2-1-1-0-0): bấm dây 4 & 3 ở ngăn 1 bằng ngón 1 & 2, ngón 3 ở dây 5 ngăn 2 rồi quạt nhẹ cả 6 dây.',
    },
  },
  'C#maj7sus2': {
    id: 'C#maj7sus2',
    name: 'C#maj7sus2',
    fullName: { en: 'C# Major 7 Sus 2 (4th-Fret Neo-Soul)', vi: 'Đô# Trưởng 7 Sus 2 (Chặn ngăn 4)' },
    difficulty: 'intermediate',
    frets: [-1, 4, 6, 5, 4, 4],
    fingers: [0, 1, 3, 2, 1, 1],
    barre: { fret: 4, fromString: 1, toString: 5 },
    pitchClasses: [1, 8, 0, 3], // C#, G#, C, D#
    rootPc: 1,
    vibeTag: { en: 'Cosmic Shimmer · SZA "Saturn"', vi: 'Lấp lánh Neo-Soul · SZA "Saturn"' },
    tip: {
      en: 'Exact 4th-fret shape (x-4-6-5-4-4): barre fret 4 across strings 5–1 with index (1) and fret strings 4 & 3 with fingers 3 & 2 — pairs effortlessly out of C#maj7!',
      vi: 'Thế chặn ngăn 4 chuẩn tab (x-4-6-5-4-4): ngón trỏ chặn ngăn 4 (dây 5–1), ngón 3 & 2 bấm dây 4 ngăn 6 & dây 3 ngăn 5 — nối cực mượt từ C#maj7!',
    },
  },
  'D#m7': {
    id: 'D#m7',
    name: 'D#m7',
    fullName: { en: 'D# Minor 7 (Compact 4-String)', vi: 'Rê# Thứ 7 (Thế gọn 4 dây)' },
    difficulty: 'easy',
    frets: [-1, -1, 1, 3, 2, 2],
    fingers: [0, 0, 1, 4, 2, 3],
    pitchClasses: [3, 6, 10, 1], // D#, F#, A#, C#
    rootPc: 3,
    vibeTag: { en: 'Smooth R&B · SZA "Saturn"', vi: 'Êm ái R&B · SZA "Saturn"' },
    tip: {
      en: 'Exact UG voicing (x-x-1-3-2-2): finger 1 on string 4 fret 1, finger 4 on string 3 fret 3, fingers 2 & 3 on fret 2 — avoid strumming the top two low strings.',
      vi: 'Thế 4 dây gọn chuẩn tab (x-x-1-3-2-2): ngón 1 ở dây 4 ngăn 1, ngón út ở dây 3 ngăn 3, ngón 2 & 3 ở ngăn 2 — tránh quạt 2 dây trầm trên cùng.',
    },
  },
  'A#m7': {
    id: 'A#m7',
    name: 'A#m7',
    fullName: { en: 'A# Minor 7 (1st-Fret Barre)', vi: 'La# Thứ 7 (Chặn ngăn 1)' },
    difficulty: 'intermediate',
    frets: [-1, 1, 3, 1, 2, 1],
    fingers: [0, 1, 3, 1, 2, 1],
    barre: { fret: 1, fromString: 1, toString: 5 },
    pitchClasses: [10, 1, 5, 8], // A#, C#, F, G#
    rootPc: 10,
    vibeTag: { en: 'Warm R&B Bridge · "Saturn"', vi: 'Chuyển hợp âm R&B · "Saturn"' },
    tip: {
      en: 'Exact A-minor 7th barre shifted up 1 fret (x-1-3-1-2-1): identical grip to Bm7 moved down 1 fret to fret 1!',
      vi: 'Chính là thế Bm7 lùi về ngăn 1 (x-1-3-1-2-1)! Giữ nguyên khuôn ngón quen thuộc và tì nhẹ cạnh ngón trỏ ở ngăn 1.',
    },
  },
  'G#7': {
    id: 'G#7',
    name: 'G#7',
    fullName: { en: 'G# Dominant 7 (4th-Fret Barre)', vi: 'Sol# 7 (Chặn ngăn 4)' },
    difficulty: 'intermediate',
    frets: [4, 6, 4, 5, 4, 4],
    fingers: [1, 3, 1, 2, 1, 1],
    barre: { fret: 4, fromString: 0, toString: 5 },
    pitchClasses: [8, 0, 3, 6], // G#, C, D#, F#
    rootPc: 8,
    vibeTag: { en: 'Soul Turnaround · SZA "Saturn"', vi: 'Tạo đà Neo-Soul · SZA "Saturn"' },
    tip: {
      en: 'Fret-4 E7 barre shape (4-6-4-5-4-4): keeps your index anchored right at fret 4 alongside C#maj7 and C#maj7sus2!',
      vi: 'Thế E7 dịch lên ngăn 4 (4-6-4-5-4-4): tận dụng ngay vị trí ngón trỏ ngăn 4 cùng cụm với C#maj7 và C#maj7sus2!',
    },
  },
  'F#7add11': {
    id: 'F#7add11',
    name: 'F#7add11',
    fullName: { en: 'F# Dominant 7 add 11 (Open E Drone)', vi: 'Fa# 7 add 11 (Buông dây B & e)' },
    difficulty: 'intermediate',
    frets: [2, 4, 4, 3, 0, 0],
    fingers: [1, 3, 4, 2, 0, 0],
    pitchClasses: [6, 1, 10, 11, 4], // F#, C#, A#, B, E
    rootPc: 6,
    vibeTag: { en: 'Shimmering Tension · "imperfect for you"', vi: 'Vang lơ lửng · "imperfect for you"' },
    tip: {
      en: 'Play an F# shape (2-4-4-3) without barring so strings 2 & 1 (B & high E) ring wide open — slide up to fret 5 for Aadd9 or down to fret 1 for Fmaj7#11.',
      vi: 'Bấm dáng chặn F# (2-4-4-3) nhưng nhấc phần ngón chặn lên để dây B và high E buông ngân sáng — trượt lên ngăn 5 thành Aadd9, về ngăn 1 thành Fmaj7#11!',
    },
  },
  Aadd9: {
    id: 'Aadd9',
    name: 'Aadd9',
    fullName: { en: 'A Add 9 (5th-Fret Open E Drone)', vi: 'La Add 9 (Ngăn 5 buông dây dưới)' },
    difficulty: 'intermediate',
    frets: [5, 7, 7, 6, 0, 0],
    fingers: [1, 3, 4, 2, 0, 0],
    pitchClasses: [9, 4, 1, 11], // A, E, C#, B
    rootPc: 9,
    vibeTag: { en: 'Lush Wide Lift · "imperfect for you"', vi: 'Mở rộng vang sáng · "imperfect for you"' },
    tip: {
      en: 'Identical staircase shape to F#7add11 shifted up to fret 5 (5-7-7-6-0-0): keep index curved cleanly so open B & high E glow underneath.',
      vi: 'Y hệt khuôn ngón của F#7add11 trượt lên ngăn 5 (5-7-7-6-0-0): khum tròn ngón trỏ (1) để dây 2 & 1 buông ngân không bị chạm câm.',
    },
  },
  'Fmaj7#11': {
    id: 'Fmaj7#11',
    name: 'Fmaj7#11',
    fullName: { en: 'F Major 7 Sharp 11 (1st-Fret Drone)', vi: 'Fa Trưởng 7#11 (Ngăn 1 buông dây dưới)' },
    difficulty: 'intermediate',
    frets: [1, 3, 3, 2, 0, 0],
    fingers: [1, 3, 4, 2, 0, 0],
    pitchClasses: [5, 0, 9, 11, 4], // F, C, A, B, E
    rootPc: 5,
    vibeTag: { en: 'Lydian Resolution · "imperfect for you"', vi: 'Lydian mơ màng · "imperfect for you"' },
    tip: {
      en: 'Classic open-string Fmaj7#11 (1-3-3-2-0-0): drop your F#7add11 shape down 1 fret toward the nut while letting B and high E ring openly into E major.',
      vi: 'Thế Fmaj7#11 buông dây dưới (1-3-3-2-0-0): trượt khuôn F#7add11 lùi 1 ngăn sát lược đàn, tạo độ hút cực mượt về hợp âm E trưởng.',
    },
  },
  'G#/D#': {
    id: 'G#/D#',
    name: 'G#/D#',
    fullName: { en: 'G# Major over D# Bass', vi: 'Sol# Trưởng bass Rê#' },
    difficulty: 'intermediate',
    frets: [-1, 6, 6, 5, 4, 4],
    fingers: [0, 3, 4, 2, 1, 1],
    barre: { fret: 4, fromString: 4, toString: 5 },
    pitchClasses: [3, 8, 0], // D#, G#, C
    rootPc: 3,
    vibeTag: { en: 'Warm Turnaround · "imperfect for you"', vi: 'Đảo bass chuyển đoạn · "imperfect for you"' },
    tip: {
      en: 'Mini C-shape slash chord (x-6-6-5-4-4): barre strings 2 & 1 at fret 4 with index (1), middle (2) on string 3 fret 5, and fingers 3 & 4 on strings 5 & 4 fret 6.',
      vi: 'Thế đảo bass C-shape (x-6-6-5-4-4): ngón trỏ (1) chặn 2 dây cuối ngăn 4, ngón giữa ngăn 5 dây 3, ngón 3 & 4 đặt ngăn 6 dây 5 & 4.',
    },
  },
  'C#m7': {
    id: 'C#m7',
    name: 'C#m7',
    fullName: { en: 'C# Minor 7 (Open B & E)', vi: 'Đô# Thứ 7 (Buông dây 2 & 1)' },
    difficulty: 'easy',
    frets: [-1, 4, 6, 6, 0, 0],
    fingers: [0, 1, 3, 4, 0, 0],
    pitchClasses: [1, 8, 11, 4], // C#, G#, B, E
    rootPc: 1,
    vibeTag: { en: 'Airy Power-7th · "imperfect for you"', vi: 'Nhẹ thoáng 3 ngón · Tiền điệp khúc' },
    tip: {
      en: 'Open C#m7 without barre (x-4-6-6-0-0): hold a C#5 power chord with fingers 1, 3, 4 and arch your wrist so strings B & E sing open.',
      vi: 'Thế C#m7 không cần chặn (x-4-6-6-0-0): bấm đúng 3 ngón hợp âm sức mạnh ở ngăn 4-6-6 và khum tay để 2 dây cuối vang tự nhiên.',
    },
  },
  'A#m7b5': {
    id: 'A#m7b5',
    name: 'A#m7b5',
    fullName: { en: 'A# Half-Diminished 7 (Jazz Pivot)', vi: 'La# Nửa Giảm 7 (Chuyển màu Pre-Chorus)' },
    difficulty: 'intermediate',
    frets: [6, -1, 6, 6, 5, -1],
    fingers: [2, 0, 3, 4, 1, 0],
    pitchClasses: [10, 8, 1, 4], // A#, G#, C#, E
    rootPc: 10,
    vibeTag: { en: 'Soulful Gravity · "imperfect for you"', vi: 'Hòa âm giàu cảm xúc · "imperfect for you"' },
    tip: {
      en: 'Compact jazz shell (6-x-6-6-5-x): middle finger (2) plays string 6 fret 6, fingers 3 & 4 sit on strings 4 & 3 fret 6, index (1) on string 2 fret 5, muting A & high E.',
      vi: 'Thế jazz gọn tay (6-x-6-6-5-x): ngón giữa bấm dây 6 ngăn 6, ngón 3 & 4 đặt dây 4 & 3 ngăn 6, ngón trỏ bấm dây 2 ngăn 5 và chạm câm dây 5 & dây 1.',
    },
  },
  'Em/B': {
    id: 'Em/B',
    name: 'Em/B',
    fullName: { en: 'E Minor over B Bass', vi: 'Mi Thứ bass Si (Cầu nối Điệp khúc)' },
    difficulty: 'beginner',
    frets: [-1, 2, 2, 0, 0, 0],
    fingers: [0, 1, 2, 0, 0, 0],
    pitchClasses: [11, 4, 7], // B, E, G
    rootPc: 11,
    vibeTag: { en: 'Passing Falsetto Lift · "Moonlight"', vi: 'Đảo bass chuyển mượt · "Moonlight"' },
    tip: {
      en: 'Clean open Em/B voicing (x-2-2-0-0-0): place fingers 1 & 2 on strings 5 & 4 fret 2 and strum strings 5–1. Optional high barre (7-7-9-9-8-7) or Bm also works smoothly.',
      vi: 'Thế bấm mở cực dễ (x-2-2-0-0-0): dùng ngón 1 & 2 bấm ngăn 2 dây 5 & 4 và tránh dây 6. Nếu muốn tiếng cao giống bản gốc có thể chặn ngăn 7 (7-7-9-9-8-7) hoặc thay bằng Bm.',
    },
  },
  'G#': {
    id: 'G#',
    name: 'G#',
    fullName: { en: 'G# / Ab Major (E-Shape Fret 4)', vi: 'Sol Thăng Trưởng (Chặn Ngăn 4)' },
    difficulty: 'intermediate',
    frets: [4, 6, 6, 5, 4, 4],
    fingers: [1, 3, 4, 2, 1, 1],
    barre: { fret: 4, fromString: 0, toString: 5 },
    pitchClasses: [8, 0, 3], // G#, C, D#
    rootPc: 8,
    vibeTag: { en: 'Key-Change Lift · "Tattooed Heart"', vi: 'Lên Tông Cao Trào · "Tattooed Heart"' },
    tip: {
      en: 'Full E-shape barre at fret 4 (Ab major): plant finger 1 across fret 4 and keep your wrist relaxed for the sudden +1 key shift out of D.',
      vi: 'Dáng chặn chữ E ở ngăn 4 (tức hợp âm Ab trưởng): trải ngón trỏ đều ngăn 4 để bật tông sáng bừng sau hợp âm D.',
    },
  },
  'C#': {
    id: 'C#',
    name: 'C#',
    fullName: { en: 'C# / Db Major (C-Shape Barre)', vi: 'Đô Thăng Trưởng (Dáng C Chặn Ngăn 1)' },
    difficulty: 'intermediate',
    frets: [-1, 4, 3, 1, 2, 1],
    fingers: [0, 4, 3, 1, 2, 1],
    barre: { fret: 1, fromString: 3, toString: 5 },
    pitchClasses: [1, 5, 8], // C#, F, G#
    rootPc: 1,
    vibeTag: { en: 'Warm Subdominant · Key of G#/Ab', vi: 'Bậc IV Ấm Áp · "Tattooed Heart"' },
    tip: {
      en: 'UG C-shape partial barre (x-4-3-1-2-1): mini-barre strings 3–1 at fret 1 with index (1), middle (2) on string 2 fret 2, ring (3) & pinky (4) on D-3 & A-4.',
      vi: 'Đúng thế bấm C-shape trong tab (x-4-3-1-2-1): dùng ngón trỏ (1) chặn nhẹ 3 dây cuối ngăn 1, ngón 2 bấm dây B ngăn 2, ngón 3 & 4 đặt dây D ngăn 3 và dây A ngăn 4.',
    },
  },
  'D#': {
    id: 'D#',
    name: 'D#',
    fullName: { en: 'D# / Eb Major (D-Shape +1 Fret)', vi: 'Rê Thăng Trưởng (Dáng D Tịnh Tiến)' },
    difficulty: 'intermediate',
    frets: [-1, -1, 1, 3, 4, 3],
    fingers: [0, 0, 1, 2, 4, 3],
    pitchClasses: [3, 7, 10], // D#, G, A#
    rootPc: 3,
    vibeTag: { en: 'Bright Dominant · "Tattooed Heart"', vi: 'Bậc V Vang Sáng · Chuyển Về G#' },
    tip: {
      en: 'Compact D-shape triad (x-x-1-3-4-3): index (1) anchors D fret 1 while fingers 2, 4, 3 form a D triangle up at frets 3–4 — strum the bottom 4 strings cleanly!',
      vi: 'Thế tam âm gọn gàng (x-x-1-3-4-3): ngón trỏ (1) giữ ngăn 1 dây D làm trụ, 3 ngón còn lại (2-4-3) tạo hình tam giác D ở ngăn 3–4 và chỉ quạt 4 dây dưới.',
    },
  },
  'B/D#': {
    id: 'B/D#',
    name: 'B/D#',
    fullName: { en: 'B Major over D# Bass (Walk-down)', vi: 'Si Trưởng bass Rê# (Đi Bass Giảm)' },
    difficulty: 'intermediate',
    frets: [-1, -1, 1, 4, 0, 2],
    fingers: [0, 0, 1, 4, 0, 2],
    pitchClasses: [3, 6, 11], // D#, F#, B
    rootPc: 3,
    vibeTag: { en: 'Chromatic Bass Step · "Santa Tell Me"', vi: 'Chạy Bass Em → B/D# → D · "Santa Tell Me"' },
    tip: {
      en: 'UG slash voicing (x-x-1-4-0-2): plant index (1) on string 4 fret 1 (D#), stretch pinky (4) to string 3 fret 4, keep string 2 open (B), and place middle (2) on string 1 fret 2.',
      vi: 'Đúng thế bấm đảo bass trên tab (x-x-1-4-0-2): ngón trỏ (1) giữ ngăn 1 dây D, ngón út (4) đặt ngăn 4 dây G, thả buông dây B (0) và ngón giữa (2) bấm ngăn 2 dây e.',
    },
  },
  'A/C#': {
    id: 'A/C#',
    name: 'A/C#',
    fullName: { en: 'A Major over C# Bass (2fr Barre)', vi: 'La Trưởng bass Đô# (Chặn Ngăn 2)' },
    difficulty: 'intermediate',
    frets: [-1, 4, 2, 2, 2, 5],
    fingers: [0, 3, 1, 1, 1, 4],
    barre: { fret: 2, fromString: 2, toString: 4 },
    pitchClasses: [1, 4, 9], // C#, E, A
    rootPc: 1,
    vibeTag: { en: 'Bass Walk Completion · D → A/C# → C', vi: 'Nối Bass Mượt D → A/C# → C' },
    tip: {
      en: 'Exact UG A/C# (x-4-2-2-2-5): barre strings D-G-B at fret 2 with index (1), reach ring (3) onto A-4 and pinky (4) onto high e-5 (or mute high e for x-4-2-2-2-x).',
      vi: 'Thế đảo bass A/C# (x-4-2-2-2-5): ngón trỏ (1) chặn dây D-G-B ở ngăn 2, ngón áp út (3) bấm ngăn 4 dây A và út (4) với tới ngăn 5 dây e (có thể bỏ qua dây 1 nếu tay mới tập).',
    },
  },
  'F#m7': {
    id: 'F#m7',
    name: 'F#m7',
    fullName: { en: 'F# Minor 7 (Jazz Shell 2-x-2-2-2-x)', vi: 'Fa# Thứ 7 (Dáng Jazz 2-x-2-2-2-x)' },
    difficulty: 'intermediate',
    frets: [2, -1, 2, 2, 2, -1],
    fingers: [1, 0, 2, 3, 4, 0],
    pitchClasses: [6, 9, 1, 4], // F#, A, C#, E
    rootPc: 6,
    vibeTag: { en: 'R&B / Neo-Soul · "God is a woman"', vi: 'R&B Mượt Mà · "God is a woman"' },
    tip: {
      en: 'Classic thumb-or-index jazz shell (2-x-2-2-2-x): place index (1) on low E-2 and line fingers 2, 3, 4 on D-2, G-2, B-2, muting A & high e — effortless transition out of Em!',
      vi: 'Thế R&B không cần chặn (2-x-2-2-2-x): ngón trỏ (1) bấm dây E-2 (hoặc quấn ngón cái), ba ngón 2-3-4 xếp thẳng hàng ở D-2, G-2, B-2 và chạm câm dây A & e.',
    },
  },
  'A/B': {
    id: 'A/B',
    name: 'A/B',
    fullName: { en: 'A Major / B Bass (B11 Sus)', vi: 'La Trưởng bass Si (Dáng A/B)' },
    difficulty: 'easy',
    frets: [-1, 2, 2, 2, 2, -1],
    fingers: [0, 1, 2, 3, 4, 0],
    pitchClasses: [11, 9, 1, 4], // B, A, C#, E
    rootPc: 11,
    vibeTag: { en: 'R&B Hook Accent · "God is a woman"', vi: 'Nhấn Điệp Khúc R&B · "God is a woman"' },
    tip: {
      en: 'UG A/B voicing (x-2-2-2-2-x): fret strings A, D, G, B at fret 2 together (with fingers 1-2-3-4 or a flat finger pad) right out of Bm!',
      vi: 'Đúng thế bấm tab UG (x-2-2-2-2-x): bấm cả 4 dây giữa (5-4-3-2) tại ngăn 2 ngay sau hợp âm Bm để tạo màu R&B hiện đại.',
    },
  },
  'A/G': {
    id: 'A/G',
    name: 'A/G',
    fullName: { en: 'A Major / G Bass (Thumb-Bass)', vi: 'La Trưởng bass Sol (Chạy Bass Gmaj7 → A/G)' },
    difficulty: 'intermediate',
    frets: [3, -1, 2, 2, 2, -1],
    fingers: [4, 0, 1, 2, 3, 0],
    pitchClasses: [7, 9, 1, 4], // G, A, C#, E
    rootPc: 7,
    vibeTag: { en: 'Lush Passing Pedal · Gmaj7 → A/G', vi: 'Nối Bass Mượt Gmaj7 → A/G' },
    tip: {
      en: 'Exact UG A/G shell (3-x-2-2-2-x): plant fingers 1-2-3 on D-2, G-2, B-2 like an open A chord and add finger 4 (or thumb) onto low E fret 3 — flows seamlessly out of Gmaj7 into Em.',
      vi: 'Giữ nguyên 3 ngón 1-2-3 ở hợp âm A (ngăn 2 dây D-G-B) rồi đặt thêm ngón út hoặc ngón cái vào ngăn 3 dây 6, nối cực mượt từ Gmaj7 về Em.',
    },
  },
  Cm7: {
    id: 'Cm7',
    name: 'Cm7',
    fullName: { en: 'C Minor 7 (Fret 3 Barre)', vi: 'Đô Thứ 7 (Chặn Ngăn 3)' },
    difficulty: 'intermediate',
    frets: [-1, 3, 5, 3, 4, 3],
    fingers: [0, 1, 3, 1, 2, 1],
    barre: { fret: 3, fromString: 1, toString: 5 },
    pitchClasses: [0, 3, 7, 10], // C, Eb, G, Bb
    rootPc: 0,
    vibeTag: { en: 'Dreamy Neo-Soul · "R.E.M"', vi: 'Êm Ái R&B · "R.E.M"' },
    tip: {
      en: 'Am7-shape barre at fret 3 (x-3-5-3-4-3): keeps the same grip as you slide seamlessly up 1 fret to Dbm7 and 3 frets to Ebm7!',
      vi: 'Thế chặn dáng Am7 ở ngăn 3 (x-3-5-3-4-3): chỉ cần giữ nguyên khuôn tay và trượt tịnh tiến lên ngăn 4 cho Dbm7 và ngăn 6 cho Ebm7.',
    },
  },
  Fm7: {
    id: 'Fm7',
    name: 'Fm7',
    fullName: { en: 'F Minor 7 (Fret 1 Barre)', vi: 'Fa Thứ 7 (Chặn Ngăn 1)' },
    difficulty: 'intermediate',
    frets: [1, 3, 1, 1, 1, 1],
    fingers: [1, 3, 1, 1, 1, 1],
    barre: { fret: 1, fromString: 0, toString: 5 },
    pitchClasses: [5, 8, 0, 3], // F, Ab, C, Eb
    rootPc: 5,
    vibeTag: { en: 'Warm Subdominant 7th · "R.E.M"', vi: 'Bậc IV Thứ 7 Ấm Áp · "R.E.M"' },
    tip: {
      en: 'Em7-shape full barre at fret 1 (1-3-1-1-1-1) — you can also play x-8-10-8-9-8 right after sliding up through Ebm7 at fret 6!',
      vi: 'Dáng chặn Em7 ở ngăn 1 (1-3-1-1-1-1) chỉ cần thêm ngón 3 ở dây 5 ngăn 3 — hoặc trượt tiếp khuôn ngăn 6 của Ebm7 lên ngăn 8.',
    },
  },
  Dbm7: {
    id: 'Dbm7',
    name: 'Dbm7',
    fullName: { en: 'Db Minor 7 (Fret 4 Slide)', vi: 'Rê Giáng Thứ 7 (Chặn Ngăn 4)' },
    difficulty: 'intermediate',
    frets: [-1, 4, 6, 4, 5, 4],
    fingers: [0, 1, 3, 1, 2, 1],
    barre: { fret: 4, fromString: 1, toString: 5 },
    pitchClasses: [1, 4, 8, 11], // Db, E, Ab, B
    rootPc: 1,
    vibeTag: { en: 'Chromatic R&B Walk · Cm7 → Dbm7', vi: 'Đi Lên Nửa Cung Mơ Màng · "R.E.M"' },
    tip: {
      en: 'Slide your Cm7 shape (x-3-5-3-4-3) up exactly 1 fret to fret 4 (x-4-6-4-5-4) for a silky neo-soul step.',
      vi: 'Giữ nguyên thế bấm Cm7 và trượt tịnh tiến lên đúng 1 ngăn sang ngăn 4 (x-4-6-4-5-4).',
    },
  },
  Ebm7: {
    id: 'Ebm7',
    name: 'Ebm7',
    fullName: { en: 'Eb Minor 7 (Fret 6 Slide)', vi: 'Mi Giáng Thứ 7 (Chặn Ngăn 6)' },
    difficulty: 'intermediate',
    frets: [-1, 6, 8, 6, 7, 6],
    fingers: [0, 1, 3, 1, 2, 1],
    barre: { fret: 6, fromString: 1, toString: 5 },
    pitchClasses: [3, 6, 10, 1], // Eb, Gb, Bb, Db
    rootPc: 3,
    vibeTag: { en: 'Ascending Neo-Soul · "R.E.M"', vi: 'Hòa Âm Chuyển Tiếp · "R.E.M"' },
    tip: {
      en: 'Slide the Cm7 barre grip cleanly up to fret 6 (x-6-8-6-7-6) — anchors the dreamy Cm7 → Dbm7 → Ebm7 → Fm7 lift!',
      vi: 'Trượt cùng khuôn tay Cm7 lên ngăn 6 (x-6-8-6-7-6), hoàn thiện chuỗi chạy hợp âm Cm7 → Dbm7 → Ebm7 → Fm7.',
    },
  },
  Ab: {
    id: 'Ab',
    name: 'Ab',
    fullName: { en: 'Ab Major (E-Shape Fret 4 Barre)', vi: 'La Giáng Trưởng (Chặn Ngăn 4)' },
    difficulty: 'intermediate',
    frets: [4, 6, 6, 5, 4, 4],
    fingers: [1, 3, 4, 2, 1, 1],
    barre: { fret: 4, fromString: 0, toString: 5 },
    pitchClasses: [8, 0, 3], // Ab, C, Eb
    rootPc: 8,
    vibeTag: { en: 'Tonic Center · "get well soon"', vi: 'Hợp Âm Chủ Ấm Áp · "get well soon"' },
    tip: {
      en: 'Full E-shape barre at fret 4 (4-6-6-5-4-4): keep your index flat right behind the 4th fret wire for clean bell-like Ab voicings.',
      vi: 'Dáng chặn chữ E tại ngăn 4 (4-6-6-5-4-4): đặt ngón trỏ sát thanh phím 4 để vang sáng cả 6 dây.',
    },
  },
  Db: {
    id: 'Db',
    name: 'Db',
    fullName: { en: 'Db Major (UG C-Shape Partial Barre)', vi: 'Rê Giáng Trưởng (Dáng C Chặn Ngăn 1)' },
    difficulty: 'intermediate',
    frets: [-1, 4, 3, 1, 2, 1],
    fingers: [0, 4, 3, 1, 2, 1],
    barre: { fret: 1, fromString: 3, toString: 5 },
    pitchClasses: [1, 5, 8], // Db, F, Ab
    rootPc: 1,
    vibeTag: { en: 'Soulful IV Chord · "get well soon"', vi: 'Bậc IV Mơ Màng · "get well soon"' },
    tip: {
      en: 'Exact UG C-shape voicing (x-4-3-1-2-1): mini-barre strings 3-1 at fret 1 with index (1), middle (2) on B-2, ring (3) on D-3, pinky (4) on A-4.',
      vi: 'Đúng thế bấm UG trong tab (x-4-3-1-2-1): ngón trỏ (1) chặn nhẹ 3 dây cuối ở ngăn 1, ngón 2 bấm dây B ngăn 2, ngón 3 & 4 đặt D-3 và A-4.',
    },
  },
  Bb: {
    id: 'Bb',
    name: 'Bb',
    fullName: { en: 'Bb Major (A-Shape Fret 1 Barre)', vi: 'Si Giáng Trưởng (Chặn Ngăn 1)' },
    difficulty: 'intermediate',
    frets: [-1, 1, 3, 3, 3, 1],
    fingers: [0, 1, 2, 3, 4, 1],
    barre: { fret: 1, fromString: 1, toString: 5 },
    pitchClasses: [10, 2, 5], // Bb, D, F
    rootPc: 10,
    vibeTag: { en: 'Bright Chorus Lift · "get well soon"', vi: 'Mở Sáng Điệp Khúc · "get well soon"' },
    tip: {
      en: 'Classic A-shape barre at fret 1 (x-1-3-3-3-1): mute low E with your index tip and fret D-G-B cleanly at fret 3 with fingers 2-3-4.',
      vi: 'Dáng chặn chữ A ở ngăn 1 (x-1-3-3-3-1): đầu ngón trỏ chạm câm nhẹ dây 6, ba ngón 2-3-4 xếp gọn ở ngăn 3 dây D-G-B.',
    },
  },
  Eb: {
    id: 'Eb',
    name: 'Eb',
    fullName: { en: 'Eb Major (UG D-Shape +1 Fret)', vi: 'Mi Giáng Trưởng (Dáng D Ngăn 1–4)' },
    difficulty: 'intermediate',
    frets: [-1, -1, 1, 3, 4, 3],
    fingers: [0, 0, 1, 2, 4, 3],
    pitchClasses: [3, 7, 10], // Eb, G, Bb
    rootPc: 3,
    vibeTag: { en: 'Crisp Dominant V · "get well soon"', vi: 'Bậc V Rộn Ràng · "get well soon"' },
    tip: {
      en: 'Exact UG D-shape triad (x-x-1-3-4-3): anchor D-1 with index (1) and shape fingers 2-4-3 cleanly across frets 3-4-3 on strings 3-2-1.',
      vi: 'Đúng thế bấm UG (x-x-1-3-4-3): giữ ngón trỏ ở ngăn 1 dây D, 3 ngón 2-4-3 tạo dáng chữ D tịnh tiến lên ngăn 3-4-3.',
    },
  },
  Bbm: {
    id: 'Bbm',
    name: 'Bbm',
    fullName: { en: 'Bb Minor (Am-Shape Fret 1 Barre)', vi: 'Si Giáng Thứ (Chặn Ngăn 1)' },
    difficulty: 'intermediate',
    frets: [-1, 1, 3, 3, 2, 1],
    fingers: [0, 1, 3, 4, 2, 1],
    barre: { fret: 1, fromString: 1, toString: 5 },
    pitchClasses: [10, 1, 5], // Bb, Db, F
    rootPc: 10,
    vibeTag: { en: 'Emotional Refrain Anchor · ii Chord', vi: 'Hòa Âm Sâu Lắng · "get well soon"' },
    tip: {
      en: 'Am-shape barre at fret 1 (x-1-3-3-2-1): keep index barring strings 5-1 at fret 1 and smoothly slide up 2 frets whenever Cm arrives in the Bridge.',
      vi: 'Dáng chặn Am ở ngăn 1 (x-1-3-3-2-1): giữ nguyên khuôn tay để trượt lên đúng 2 ngăn sang Cm cực nhanh ở đoạn Bridge.',
    },
  },
  Gb: {
    id: 'Gb',
    name: 'Gb',
    fullName: { en: 'Gb Major (E-Shape Fret 2 Barre)', vi: 'Sol Giáng Trưởng (Chặn Ngăn 2)' },
    difficulty: 'intermediate',
    frets: [2, 4, 4, 3, 2, 2],
    fingers: [1, 3, 4, 2, 1, 1],
    barre: { fret: 2, fromString: 0, toString: 5 },
    pitchClasses: [6, 10, 1], // Gb, Bb, Db
    rootPc: 6,
    vibeTag: { en: 'Gospel bVII Warmth · "get well soon"', vi: 'Màu Gospel bVII Đầy Cảm Xúc' },
    tip: {
      en: 'Full E-shape barre at fret 2 (2-4-4-3-2-2): identical grip to Ab slid down two frets — drops warmly into the Refrain before lifting straight back to Ab.',
      vi: 'Cùng dáng chặn E của Ab kéo xuống 2 ngăn tại ngăn 2 (2-4-4-3-2-2), tạo màu bVII ấm áp mở đầu đoạn Refrain.',
    },
  },
  Cdim: {
    id: 'Cdim',
    name: 'Cdim',
    fullName: { en: 'C Diminished Triad (UG Fret 3 Voicing)', vi: 'Đô Giảm (Thế Bấm Ngăn 3)' },
    difficulty: 'intermediate',
    frets: [-1, 3, 4, 5, 4, -1],
    fingers: [0, 1, 2, 4, 3, 0],
    pitchClasses: [0, 3, 6], // C, Eb, Gb
    rootPc: 0,
    vibeTag: { en: 'Bittersweet Passing Dim · "Session 32"', vi: 'Màu Giảm Khắc Khoải · "Session 32"' },
    tip: {
      en: 'Exact UG 4-string shell (x-3-4-5-4-x): plant index (1) on A-3, middle (2) on D-4, pinky (4) on G-5, and ring (3) on B-4, muting both E strings — flows effortlessly right next to C#m!',
      vi: 'Đúng thế bấm UG trên 4 dây giữa (x-3-4-5-4-x): trỏ (1) ở A-3, giữa (2) ở D-4, út (4) ở G-5 và áp út (3) ở B-4, chạm câm 2 dây E ngoài cùng.',
    },
  },
  'G#m7': {
    id: 'G#m7',
    name: 'G#m7',
    fullName: { en: 'G# Minor 7 (Em7-Shape Fret 4 Barre)', vi: 'Sol# Thứ 7 (Chặn Ngăn 4)' },
    difficulty: 'intermediate',
    frets: [4, 6, 4, 4, 4, 4],
    fingers: [1, 3, 1, 1, 1, 1],
    barre: { fret: 4, fromString: 0, toString: 5 },
    pitchClasses: [8, 11, 3, 6], // G#, B, D#, F#
    rootPc: 8,
    vibeTag: { en: 'Pre-Chorus R&B Bloom · "Session 32"', vi: 'Nở Rộng Hòa Âm · "Session 32"' },
    tip: {
      en: 'Lift pinky from G#m (4-6-6-4-4-4) to uncover the open-sounding 7th on D-4 (4-6-4-4-4-4) for a silky neo-soul turnaround.',
      vi: 'Chỉ cần nhấc ngón út từ thế G#m (4-6-6-4-4-4) để lộ nốt bậc 7 ở dây D ngăn 4 (4-6-4-4-4-4), cực mượt cho đoạn Pre-Chorus.',
    },
  },
  Dbmaj7: {
    id: 'Dbmaj7',
    name: 'Dbmaj7',
    fullName: { en: 'Db Major 7 (Neo-Soul A-Shape Shell)', vi: 'Rê Giáng Trưởng 7 (Thế R&B 4 Dây)' },
    difficulty: 'easy',
    frets: [-1, 4, 6, 5, 6, -1],
    fingers: [0, 1, 3, 2, 4, 0],
    pitchClasses: [1, 5, 8, 0], // Db, F, Ab, C
    rootPc: 1,
    vibeTag: { en: 'Dreamy Neo-Soul Pad · "Grave"', vi: 'Hòa Âm Mơ Màng · "Grave"' },
    tip: {
      en: 'Identical grip to C#maj7 (x-4-6-5-6-x): anchor index (1) at A-4 and slide smoothly up 2 frets whenever Ebmaj7 appears.',
      vi: 'Cùng thế 4 dây của C#maj7 (x-4-6-5-6-x): bấm gọn dây 5–2 và trượt lên đúng 2 ngăn sang Ebmaj7 trong đoạn Outro.',
    },
  },
  Gbmaj7: {
    id: 'Gbmaj7',
    name: 'Gbmaj7',
    fullName: { en: 'Gb Major 7 (6th-String Jazz Shell)', vi: 'Sol Giáng Trưởng 7 (Dáng Jazz Dây 6)' },
    difficulty: 'intermediate',
    frets: [2, -1, 3, 3, 2, -1],
    fingers: [1, 0, 3, 4, 2, 0],
    pitchClasses: [6, 10, 1, 5], // Gb, Bb, Db, F
    rootPc: 6,
    vibeTag: { en: 'Lush Warm Resolve · "Grave"', vi: 'Màu Jazz Ấm Áp · "Grave"' },
    tip: {
      en: 'Compact jazz shell (2-x-3-3-2-x): finger 1 holds low E-2, middle (2) sits on B-2, and fingers 3-4 stack on D-3 & G-3 while muting A & high e.',
      vi: 'Thế jazz gọn không cần chặn (2-x-3-3-2-x): ngón 1 giữ E-2, ngón 2 bấm B-2, hai ngón 3-4 đặt D-3 & G-3 và chạm câm dây A & e.',
    },
  },
  Bbm7: {
    id: 'Bbm7',
    name: 'Bbm7',
    fullName: { en: 'Bb Minor 7 (Fret 1 Barre)', vi: 'Si Giáng Thứ 7 (Chặn Ngăn 1)' },
    difficulty: 'intermediate',
    frets: [-1, 1, 3, 1, 2, 1],
    fingers: [0, 1, 3, 1, 2, 1],
    barre: { fret: 1, fromString: 1, toString: 5 },
    pitchClasses: [10, 1, 5, 8], // Bb, Db, F, Ab
    rootPc: 10,
    vibeTag: { en: 'Smooth Minor IV · "Grave"', vi: 'Bậc IV Thứ Mượt · "Grave"' },
    tip: {
      en: 'Am7-shape barre at fret 1 (x-1-3-1-2-1): keep index barring strings 5-1 cleanly and lift/add middle finger quickly between Bb7 and Bbm7.',
      vi: 'Dáng chặn Am7 ở ngăn 1 (x-1-3-1-2-1): giữ chắc ngón trỏ chặn 5 dây dưới để chuyển linh hoạt sang Fm7 hoặc Bbm.',
    },
  },
  Bb7: {
    id: 'Bb7',
    name: 'Bb7',
    fullName: { en: 'Bb Dominant 7 (Fret 1 Barre)', vi: 'Si Giáng 7 (Chặn Ngăn 1)' },
    difficulty: 'intermediate',
    frets: [-1, 1, 3, 1, 3, 1],
    fingers: [0, 1, 3, 1, 4, 1],
    barre: { fret: 1, fromString: 1, toString: 5 },
    pitchClasses: [10, 2, 5, 8], // Bb, D, F, Ab
    rootPc: 10,
    vibeTag: { en: 'Bluesy Soul Dominant · "Grave"', vi: 'Hợp Âm Bảy Đậm Chất Soul · "Grave"' },
    tip: {
      en: 'A7-shape barre at fret 1 (x-1-3-1-3-1): let the G-1 note ring under fingers 3 (D-3) & 4 (B-3) for that biting R&B dominant pull back to Fm.',
      vi: 'Dáng chặn A7 ở ngăn 1 (x-1-3-1-3-1): chừa dây G vang nốt ngăn 1 giữa ngón áp út (D-3) và út (B-3) để hút mượt về Fm.',
    },
  },
  Cm6: {
    id: 'Cm6',
    name: 'Cm6',
    fullName: { en: 'C Minor 6 (Neo-Soul Fret 8 Shell)', vi: 'Đô Thứ 6 (Dáng Jazz Ngăn 8)' },
    difficulty: 'intermediate',
    frets: [8, -1, 7, 8, 8, -1],
    fingers: [2, 0, 1, 3, 4, 0],
    pitchClasses: [0, 3, 7, 9], // C, Eb, G, A
    rootPc: 0,
    vibeTag: { en: 'Velvet Dorian Color · "Grave"', vi: 'Màu Dorian Mịn Mượt · "Grave"' },
    tip: {
      en: 'Classic 4-string Dorian shell (8-x-7-8-8-x): slide the identical grip down 2 frets for Bb6 and down another 2 frets for Ab6!',
      vi: 'Thế jazz Dorian 4 dây cực êm (8-x-7-8-8-x): giảm xuống 2 ngăn là Bb6 và xuống thêm 2 ngăn thành Ab6.',
    },
  },
  Eb6: {
    id: 'Eb6',
    name: 'Eb6',
    fullName: { en: 'Eb Major 6 (Fret 1 Compact Shape)', vi: 'Mi Giáng Trưởng 6 (Thế Gọn Ngăn 1)' },
    difficulty: 'easy',
    frets: [-1, -1, 1, 3, 1, 3],
    fingers: [0, 0, 1, 3, 1, 4],
    barre: { fret: 1, fromString: 2, toString: 4 },
    pitchClasses: [3, 7, 10, 0], // Eb, G, Bb, C
    rootPc: 3,
    vibeTag: { en: 'Warm 6th Bounce · "Grave"', vi: 'Hợp Âm 6 Tươi Sáng · "Grave"' },
    tip: {
      en: 'Press index across D-B at fret 1 (x-x-1-3-1-3) and place fingers 3 & 4 on G-3 and high e-3 for a bright 4-string R&B 6th.',
      vi: 'Ngón trỏ đè nhẹ ngăn 1 dây D–B (x-x-1-3-1-3), thêm ngón áp út & út ở G-3 và e-3 để bật màu 6th đặc trưng.',
    },
  },
  Bb6: {
    id: 'Bb6',
    name: 'Bb6',
    fullName: { en: 'Bb Major 6 (Jazz Shell Fret 6)', vi: 'Si Giáng Trưởng 6 (Dáng Jazz Ngăn 6)' },
    difficulty: 'intermediate',
    frets: [6, -1, 5, 7, 6, -1],
    fingers: [2, 0, 1, 4, 3, 0],
    pitchClasses: [10, 2, 5, 7], // Bb, D, F, G
    rootPc: 10,
    vibeTag: { en: 'Warm 6th Shell · Ab6 → Bb6', vi: 'Thế 6th Êm Ái · Ab6 → Bb6' },
    tip: {
      en: 'Movable maj6 jazz shell (6-x-5-7-6-x): exact same left-hand shape as Ab6 slid up 2 frets.',
      vi: 'Cùng khuôn tay với thế Ab6 (4-x-3-5-4-x) chỉ cần trượt lên đúng 2 ngăn sang ngăn 6 (6-x-5-7-6-x).',
    },
  },
  Gm7: {
    id: 'Gm7',
    name: 'Gm7',
    fullName: { en: 'G Minor 7 (E-Shape Fret 3 Barre)', vi: 'Sol Thứ 7 (Chặn Ngăn 3)' },
    difficulty: 'intermediate',
    frets: [3, 5, 3, 3, 3, 3],
    fingers: [1, 3, 1, 1, 1, 1],
    barre: { fret: 3, fromString: 0, toString: 5 },
    pitchClasses: [7, 10, 2, 5], // G, Bb, D, F
    rootPc: 7,
    vibeTag: { en: 'ii–V Turnaround · Gm7 → C', vi: 'Vòng Nối Jazz ii–V · Gm7 → C' },
    tip: {
      en: 'Em7-shape barre at fret 3 (3-5-3-3-3-3): sets up the crisp ii–V cadence into C before dropping back home to F.',
      vi: 'Chặn dáng Em7 ở ngăn 3 (3-5-3-3-3-3), nối chuẩn nhịp ii–V qua C trước khi giải về F.',
    },
  },
  Cm7b5: {
    id: 'Cm7b5',
    name: 'Cm7b5',
    fullName: { en: 'C Half-Diminished 7 (Jazz Pivot)', vi: 'Đô Thứ 7 Giáng 5 (Chuyển Màu Jazz)' },
    difficulty: 'intermediate',
    frets: [-1, 3, 4, 3, 4, -1],
    fingers: [0, 1, 3, 2, 4, 0],
    pitchClasses: [0, 3, 6, 10], // C, Eb, Gb, Bb
    rootPc: 0,
    vibeTag: { en: 'Aching Neo-Soul Half-Dim · "Grave"', vi: 'Màu Nửa Giảm Da Diết · "Grave"' },
    tip: {
      en: 'Compact 4-string half-dim shape (x-3-4-3-4-x): place fingers 1-3-2-4 on strings 5-2 and mute outer E strings — effortless link between Fm and Ab6.',
      vi: 'Thế 4 dây kinh điển của m7b5 (x-3-4-3-4-x): xếp ngón 1-3-2-4 trên 4 dây giữa và câm 2 dây E ngoài cùng.',
    },
  },
  Ab6: {
    id: 'Ab6',
    name: 'Ab6',
    fullName: { en: 'Ab Major 6 (Jazz Shell Fret 4)', vi: 'La Giáng Trưởng 6 (Dáng Jazz Ngăn 4)' },
    difficulty: 'intermediate',
    frets: [4, -1, 3, 5, 4, -1],
    fingers: [2, 0, 1, 4, 3, 0],
    pitchClasses: [8, 0, 3, 5], // Ab, C, Eb, F
    rootPc: 8,
    vibeTag: { en: 'Warm Outro Resolve · "Grave"', vi: 'Hòa Âm Kết Ấm Áp · "Grave"' },
    tip: {
      en: 'Movable maj6 jazz shell (4-x-3-5-4-x): middle (2) on E-4, index (1) on D-3, pinky (4) on G-5, ring (3) on B-4.',
      vi: 'Thế 6th 4 dây mượt mà (4-x-3-5-4-x): ngón 2 bấm E-4, trỏ bấm D-3, út đặt G-5 và áp út ở B-4.',
    },
  },
  Abmaj7: {
    id: 'Abmaj7',
    name: 'Abmaj7',
    fullName: { en: 'Ab Major 7 (6th-String Jazz Shell)', vi: 'La Giáng Trưởng 7 (Dáng Jazz Ngăn 4)' },
    difficulty: 'intermediate',
    frets: [4, -1, 5, 5, 4, -1],
    fingers: [1, 0, 3, 4, 2, 0],
    pitchClasses: [8, 0, 3, 7], // Ab, C, Eb, G
    rootPc: 8,
    vibeTag: { en: 'Floating R&B Pad · "Grave"', vi: 'Hợp Âm Màu R&B Êm Dịu · "Grave"' },
    tip: {
      en: 'Classic 6th-string maj7 shell (4-x-5-5-4-x): identical finger layout to Gbmaj7 slid cleanly up 2 frets.',
      vi: 'Thế maj7 4 dây cực chuẩn (4-x-5-5-4-x): giống hệt dáng Gbmaj7 trượt lên 2 ngăn.',
    },
  },
  Ebmaj7: {
    id: 'Ebmaj7',
    name: 'Ebmaj7',
    fullName: { en: 'Eb Major 7 (A-Shape Fret 6 Shell)', vi: 'Mi Giáng Trưởng 7 (Dáng A Ngăn 6)' },
    difficulty: 'easy',
    frets: [-1, 6, 8, 7, 8, -1],
    fingers: [0, 1, 3, 2, 4, 0],
    pitchClasses: [3, 7, 10, 2], // Eb, G, Bb, D
    rootPc: 3,
    vibeTag: { en: 'Ascending Rhodes Lift · Dbmaj7 → Ebmaj7', vi: 'Chuyển Tông Êm Dịu · Dbmaj7 → Ebmaj7' },
    tip: {
      en: 'Slide Dbmaj7 (x-4-6-5-6-x) up exactly 2 frets to fret 6 (x-6-8-7-8-x) during the Outro jam!',
      vi: 'Chỉ cần giữ nguyên dáng Dbmaj7 và trượt lên 2 ngăn tới ngăn 6 (x-6-8-7-8-x) ở đoạn Outro.',
    },
  },
  Gb6: {
    id: 'Gb6',
    name: 'Gb6',
    fullName: { en: 'Gb Major 6 (Jazz Shell Fret 2)', vi: 'Sol Giáng Trưởng 6 (Dáng Jazz Ngăn 2)' },
    difficulty: 'intermediate',
    frets: [2, -1, 1, 3, 2, -1],
    fingers: [2, 0, 1, 4, 3, 0],
    pitchClasses: [6, 10, 1, 3], // Gb, Bb, Db, Eb
    rootPc: 6,
    vibeTag: { en: 'Color bVII6 · "Grave" Outro', vi: 'Màu bVII6 Độc Đáo · Outro "Grave"' },
    tip: {
      en: 'Movable maj6 shell slid down to fret 2 (2-x-1-3-2-x): gives the Outro jam its dreamy chromatic Phrygian color.',
      vi: 'Thế maj6 trượt xuống ngăn 2 (2-x-1-3-2-x), tạo màu bVII6 mờ ảo cho vòng hòa âm cuối bài.',
    },
  },
  Em7b5: {
    id: 'Em7b5',
    name: 'Em7b5',
    fullName: { en: 'E Half-Diminished 7 (Open Position)', vi: 'Mi Thứ 7 Giáng 5 (Thế Mở)' },
    difficulty: 'easy',
    frets: [0, 1, 2, 0, 3, 0],
    fingers: [0, 1, 2, 0, 3, 0],
    pitchClasses: [4, 7, 10, 2], // E, G, Bb, D
    rootPc: 4,
    vibeTag: { en: 'Dramatic Passing Pivot · Bb6 → Em7b5 → Fm', vi: 'Cú Đảo Hòa Âm Nửa Giảm Trước Fm' },
    tip: {
      en: 'Accessible open voicing (0-1-2-0-3-0): place index on A-1, middle on D-2, ring on B-3 and let E, G, high e chime open!',
      vi: 'Thế mở cực dễ bấm (0-1-2-0-3-0): chỉ cần 3 ngón 1-2-3 ở A-1, D-2, B-3 và để buông 3 dây E, G, e.',
    },
  },
  'F#7': {
    id: 'F#7',
    name: 'F#7',
    fullName: { en: 'F# Dominant 7 (UG Open-e Shape)', vi: 'Fa# 7 (Thế Dây Buông e)' },
    difficulty: 'intermediate',
    frets: [-1, -1, 4, 3, 2, 0],
    fingers: [0, 0, 3, 2, 1, 0],
    pitchClasses: [6, 10, 1, 4], // F#, A#, C#, E
    rootPc: 6,
    vibeTag: { en: 'Soulful V7 Pull · "Deep" (Capo 4)', vi: 'Bậc V7 Hút Về Bm · "Deep"' },
    tip: {
      en: 'Exact UG F#7 voicing (x-x-4-3-2-0): form a staircase down with ring (3) on D-4, middle (2) on G-3, index (1) on B-2, and let open high e ring (or barre 2-4-2-3-2-2).',
      vi: 'Đúng thế bấm UG (x-x-4-3-2-0): xếp 3 ngón 3-2-1 bậc thang ở D-4, G-3, B-2 và để dây e buông (hoặc chặn 2-4-2-3-2-2 nếu muốn tiếng trầm dày).',
    },
  },
  Dm6: {
    id: 'Dm6',
    name: 'Dm6',
    fullName: { en: 'D Minor 6 (Open Dorian Color)', vi: 'Rê Thứ 6 (Thế Mở Dorian)' },
    difficulty: 'beginner',
    frets: [-1, -1, 0, 2, 0, 1],
    fingers: [0, 0, 0, 2, 0, 1],
    pitchClasses: [2, 5, 9, 11], // D, F, A, B
    rootPc: 2,
    vibeTag: { en: 'Vintage Soul Minor 6 · "Nobody Else"', vi: 'Màu Minor 6 Cổ Điển · "Nobody Else"' },
    tip: {
      en: 'Lift pinky from open Dm so B rings open (x-x-0-2-0-1): only two fingers needed (middle on G-2, index on high e-1)!',
      vi: 'Chỉ cần nhấc ngón từ thế Dm mở để dây B vang tự nhiên (x-x-0-2-0-1) — chỉ bấm đúng 2 ngón ở G-2 và e-1!',
    },
  },
  Bbmaj7: {
    id: 'Bbmaj7',
    name: 'Bbmaj7',
    fullName: { en: 'Bb Major 7 (A-Shape Fret 1 Barre)', vi: 'Si Giáng Trưởng 7 (Chặn Ngăn 1)' },
    difficulty: 'intermediate',
    frets: [-1, 1, 3, 2, 3, 1],
    fingers: [0, 1, 3, 2, 4, 1],
    barre: { fret: 1, fromString: 1, toString: 5 },
    pitchClasses: [10, 2, 5, 9], // Bb, D, F, A
    rootPc: 10,
    vibeTag: { en: 'Warm Quiet Storm Ballad · "Nobody Else"', vi: 'Hòa Âm Ballad Mơ Màng · "Nobody Else"' },
    tip: {
      en: 'Amaj7-shape barre at fret 1 (x-1-3-2-3-1): keeps your index barring fret 1 so switching between Bb, Bbm7, and Bbmaj7 takes minimal finger movement.',
      vi: 'Dáng chặn Amaj7 ở ngăn 1 (x-1-3-2-3-1): giữ nguyên ngón trỏ chặn ngăn 1 để đổi cực êm giữa Bb, Bbm7 và Bbmaj7.',
    },
  },
  A7: {
    id: 'A7',
    name: 'A7',
    fullName: { en: 'A Dominant 7 (Open Classic)', vi: 'La 7 (Thế Mở Kinh Điển)' },
    difficulty: 'beginner',
    frets: [-1, 0, 2, 0, 2, 0],
    fingers: [0, 0, 1, 0, 2, 0],
    pitchClasses: [9, 1, 4, 7], // A, C#, E, G
    rootPc: 9,
    vibeTag: { en: 'Smooth Dominant Resolve · A7 → Dm', vi: 'Bậc V7 Hút Về Dm Kinh Điển' },
    tip: {
      en: 'Simple 2-finger open A7 (x-0-2-0-2-0): let the open G string shine right between D-2 and B-2 before resolving cleanly into Dm.',
      vi: 'Thế A7 chỉ 2 ngón cực dễ (x-0-2-0-2-0): để buông dây G giữa D-2 và B-2 tạo màu 7 ấm áp dẫn về Dm.',
    },
  },
  F6: {
    id: 'F6',
    name: 'F6',
    fullName: { en: 'F Major 6 (Open-D Jazz Shell)', vi: 'Fa Trưởng 6 (Dáng Jazz Ngăn 1)' },
    difficulty: 'easy',
    frets: [1, -1, 0, 2, 1, -1],
    fingers: [1, 0, 0, 3, 2, 0],
    pitchClasses: [5, 9, 0, 2], // F, A, C, D
    rootPc: 5,
    vibeTag: { en: 'Lush Slow-Jam Color · "Nobody Else"', vi: 'Màu Slow-Jam Ngọt Ngào · "Nobody Else"' },
    tip: {
      en: 'Easy 3-finger shell (1-x-0-2-1-x): low E-1 with index, open D, middle/ring on B-1 & G-2 — belongs to the exact same movable shape as Gb6 & Ab6!',
      vi: 'Thế jazz 6th gọn 3 ngón ở ngăn 1 (1-x-0-2-1-x), cùng họ khuôn tay với Gb6 (ngăn 2) và Ab6 (ngăn 4).',
    },
  },
  Bm7b5: {
    id: 'Bm7b5',
    name: 'Bm7b5',
    fullName: { en: 'B Half-Diminished 7 (Jazz Shell)', vi: 'Si Thứ 7 Giáng 5 (Thế Nửa Giảm)' },
    difficulty: 'intermediate',
    frets: [-1, 2, 3, 2, 3, -1],
    fingers: [0, 1, 3, 2, 4, 0],
    pitchClasses: [11, 2, 5, 9], // B, D, F, A
    rootPc: 11,
    vibeTag: { en: 'Soulful Passing Turn · Am7 → Bm7b5 → Bb6', vi: 'Nối Bass Bán Cung · Am7 → Bm7b5 → Bb6' },
    tip: {
      en: 'Exact Cm7b5 grip slid 1 fret down to fret 2 (x-2-3-2-3-x) for the silky ascending Verse 2 harmony.',
      vi: 'Cùng thế bấm Cm7b5 kéo lùi 1 ngăn về ngăn 2 (x-2-3-2-3-x), mở đầu mượt mà cho đoạn Verse 2.',
    },
  },
  F7: {
    id: 'F7',
    name: 'F7',
    fullName: { en: 'F Dominant 7 (E7-Shape Fret 1 Barre)', vi: 'Fa 7 (Chặn Ngăn 1)' },
    difficulty: 'intermediate',
    frets: [1, 3, 1, 2, 1, 1],
    fingers: [1, 3, 1, 2, 1, 1],
    barre: { fret: 1, fromString: 0, toString: 5 },
    pitchClasses: [5, 9, 0, 3], // F, A, C, Eb
    rootPc: 5,
    vibeTag: { en: 'Gospel Turnaround · Em7 → F7 → Gm7b5', vi: 'Vòng Đảo Gospel · Em7 → F7 → Gm7b5' },
    tip: {
      en: 'Full F barre minus the pinky (1-3-1-2-1-1): uncovers the Eb note on string 4 fret 1 for a classic soul turnaround.',
      vi: 'Từ thế F trưởng chặn ngăn 1 chỉ cần nhấc ngón út ra (1-3-1-2-1-1) để vang nốt bảy giáng ở dây D.',
    },
  },
  Gm7b5: {
    id: 'Gm7b5',
    name: 'Gm7b5',
    fullName: { en: 'G Half-Diminished 7 (Jazz Shell Fret 3)', vi: 'Sol Thứ 7 Giáng 5 (Dáng Jazz Ngăn 3)' },
    difficulty: 'intermediate',
    frets: [3, -1, 3, 3, 2, -1],
    fingers: [2, 0, 3, 4, 1, 0],
    pitchClasses: [7, 10, 1, 5], // G, Bb, Db, F
    rootPc: 7,
    vibeTag: { en: 'Lush Slow-Jam Outro Pivot · "Nobody Else"', vi: 'Màu Nửa Giảm Êm Ái · Outro "Nobody Else"' },
    tip: {
      en: 'Compact 4-string half-dim shell (3-x-3-3-2-x): fret B-2 with index (1), E-3 with middle (2), D-3 & G-3 with ring & pinky.',
      vi: 'Thế 4 dây không cần chặn ở ngăn 3 (3-x-3-3-2-x), xếp ngón gọn nhẹ cho hợp âm nửa giảm đoạn Outro.',
    },
  },
  A6: {
    id: 'A6',
    name: 'A6',
    fullName: { en: 'A Major 6 (Open Mini-Barre)', vi: 'La Trưởng 6 (Chặn Nhẹ Ngăn 2)' },
    difficulty: 'easy',
    frets: [-1, 0, 2, 2, 2, 2],
    fingers: [0, 0, 1, 1, 1, 1],
    barre: { fret: 2, fromString: 2, toString: 5 },
    pitchClasses: [9, 1, 4, 6], // A, C#, E, F#
    rootPc: 9,
    vibeTag: { en: 'Warm Ambient Final Chord · "Nobody Else"', vi: 'Hợp Âm Kết Lắng Đọng · "Nobody Else"' },
    tip: {
      en: 'Lay index flat across D-G-B-e at fret 2 (x-0-2-2-2-2) and strum strings 5–1 cleanly for the luminous closing chime.',
      vi: 'Chỉ cần dùng ngón trỏ đè nhẹ 4 dây cuối ở ngăn 2 và để buông dây A (x-0-2-2-2-2) để tiếng đàn ngân vang kết bài.',
    },
  },
  'C#m9': {
    id: 'C#m9',
    name: 'C#m9',
    fullName: { en: 'C# Minor 9 (Neo-Soul 4-String Shell)', vi: 'Đô# Thứ 9 (Thế R&B 4 Dây)' },
    difficulty: 'intermediate',
    frets: [-1, 4, 2, 4, 4, -1],
    fingers: [0, 2, 1, 3, 4, 0],
    pitchClasses: [1, 3, 4, 11], // C#, D#, E, B
    rootPc: 1,
    vibeTag: { en: 'Signature Acoustic R&B · "Session 32"', vi: 'Màu Độc Quyền Acoustic R&B · "Session 32"' },
    tip: {
      en: 'Barre-free neo-soul 9th grip (x-4-2-4-4-x): plant index (1) on D-2, middle (2) on A-4, ring (3) on G-4, pinky (4) on B-4 — produces the exact singing D# over C#m shimmer in Session 32!',
      vi: 'Thế hợp âm màu 9 không cần chặn (x-4-2-4-4-x): trỏ (1) ở D-2, giữa (2) ở A-4, áp út (3) ở G-4 và út (4) ở B-4 — tạo đúng tiếng ngân C#m9 mơ màng đặc trưng của Session 32.',
    },
  },
};

export const CHORD_ORDER = [
  'Em',
  'G',
  'Gmaj7',
  'G6',
  'G7',
  'G/B',
  'C',
  'C6',
  'Cmaj7',
  'Am',
  'Am7',
  'Am7b5',
  'A#m7',
  'A',
  'Asus2',
  'Amaj7',
  'D',
  'Dsus2',
  'Dmaj7sus2',
  'D5',
  'D7',
  'Dmaj7',
  'D/C#',
  'D#m7',
  'F',
  'F#',
  'Fmaj7',
  'Fmaj7#11/C',
  'Cadd9',
  'Em7',
  'E',
  'Emaj7',
  'Esus4',
  'G#7',
  'E7',
  'B',
  'Bdim',
  'Bmaj7',
  'C#m',
  'G#m',
  'F#maj7',
  'C#maj7',
  'C#maj7sus2',
  'Dm',
  'Dm7',
  'Bm',
  'Bm7',
  'B7',
  'F#m',
  'Gm',
  'G/F#',
  'G/D',
  'D/F#',
  'Am/G',
  'Dm7b5',
  'Fm',
  'Cm',
  'F#7add11',
  'Aadd9',
  'Fmaj7#11',
  'G#/D#',
  'C#m7',
  'A#m7b5',
  'Em/B',
  'G#',
  'C#',
  'D#',
  'B/D#',
  'A/C#',
  'F#m7',
  'A/B',
  'A/G',
  'Cm7',
  'Fm7',
  'Dbm7',
  'Ebm7',
  'Ab',
  'Db',
  'Bb',
  'Eb',
  'Bbm',
  'Gb',
  'Cdim',
  'G#m7',
  'Dbmaj7',
  'Gbmaj7',
  'Bbm7',
  'Bb7',
  'Cm6',
  'Eb6',
  'Bb6',
  'Gm7',
  'Cm7b5',
  'Ab6',
  'Abmaj7',
  'Ebmaj7',
  'Gb6',
  'Em7b5',
  'F#7',
  'Dm6',
  'Bbmaj7',
  'A7',
  'F6',
  'Bm7b5',
  'F7',
  'Gm7b5',
  'A6',
  'C#m9',
];

const FLAT_ENHARMONICS: Record<string, string> = {
  'A#': 'Bb',
  'D#': 'Eb',
  'G#': 'Ab',
  'C#': 'Db',
  'F#': 'F#',
};

function transposeSingleNote(note: string, capo: number): string {
  const idx = NOTE_NAMES.indexOf(note as (typeof NOTE_NAMES)[number]);
  if (idx === -1) return note;
  const raw = NOTE_NAMES[(idx + capo) % 12];
  return FLAT_ENHARMONICS[raw] ?? raw;
}

export function transposeChordName(chordId: string, capo: number): string {
  if (capo === 0) return chordId;
  const parts = chordId.split('/');
  const mainMatch = parts[0].match(/^([A-G]#?)(.*)$/);
  if (!mainMatch) return chordId;
  const [, root, suffix] = mainMatch;
  const transposedMain = `${transposeSingleNote(root, capo)}${suffix}`;
  if (parts[1]) {
    return `${transposedMain}/${transposeSingleNote(parts[1], capo)}`;
  }
  return transposedMain;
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
