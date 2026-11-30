import { BilingualText, LessonChapterNumber, LessonStep } from '../types/guitar';

export interface LessonChapterInfo {
  chapter: LessonChapterNumber;
  title: BilingualText;
  subtitle: BilingualText;
}

export const LESSON_CHAPTERS: LessonChapterInfo[] = [
  {
    chapter: 1,
    title: {
      en: 'Open Chords & Capo Basics',
      vi: 'Nền tảng & Hợp âm Mở + Capo',
    },
    subtitle: {
      en: 'Standard tuning, Em/G, the G–Em–C–D family, and Capo transposition',
      vi: 'Lên dây chuẩn, Em & G, bộ 4 hợp âm G–Em–C–D và kẹp Capo',
    },
  },
  {
    chapter: 2,
    title: {
      en: '4/4, 6/8 & 3/4 Rhythm Mastery',
      vi: 'Làm chủ Nhịp 4/4, 6/8 & 3/4',
    },
    subtitle: {
      en: 'Lock in steady 4/4 pulse, swaying 6/8 ballads, and 3/4 waltz timing',
      vi: 'Giữ phách 4/4 chắc tay, cảm giác lắc 6/8 ballad và nhịp 3/4 waltz',
    },
  },
  {
    chapter: 3,
    title: {
      en: 'Arpeggio & Smooth Bass Walks',
      vi: 'Rải Dây (Arpeggio) & Bass Walk',
    },
    subtitle: {
      en: 'Balance thumb & fingers (p-i-m-a), diagonal picking, and descending basslines',
      vi: 'Chia ngón p-i-m-a đều tiếng, rải dây chéo và đi bass G → G/F# / D/F# → Em',
    },
  },
  {
    chapter: 4,
    title: {
      en: 'Barre Chords & SZA Neo-Soul',
      vi: 'Hợp âm Chặn & SZA Neo-Soul',
    },
    subtitle: {
      en: 'Conquer Bm/F#m/C#m barres and lush Maj7 voicings without hand fatigue',
      vi: 'Chinh phục hợp âm chặn Bm/F#m/C#m và màu âm Maj7 lấp lánh của SZA',
    },
  },
  {
    chapter: 5,
    title: {
      en: 'Dynamics & Split-Beat Turns',
      vi: 'Sắc Thái (Dynamics) & Đổi Nhanh',
    },
    subtitle: {
      en: 'Control whisper-to-roar intensity, punchy N.C. drops, and 1–2 beat changes',
      vi: 'Kiểm soát lực quạt lớn nhỏ, ngắt N.C. dứt khoát và chuyển 1–2 phách chuẩn nhịp',
    },
  },
  {
    chapter: 6,
    title: {
      en: 'Muted Chuck (×) & 190 BPM Boss',
      vi: 'Chặt Dây (×) & Final Boss 190 BPM',
    },
    subtitle: {
      en: 'Build percussive palm-mute chucks from 75% → 90% → 100% full speed',
      vi: 'Luyện chặt dây Muted Chuck (×) tăng tốc 75% → 90% → 100% Boss cuối',
    },
  },
];

const CHAPTER_TITLE_MAP = new Map<LessonChapterNumber, BilingualText>(
  LESSON_CHAPTERS.map((c) => [c.chapter, c.title])
);

const chapterTitleOf = (chapter: LessonChapterNumber): BilingualText =>
  CHAPTER_TITLE_MAP.get(chapter)!;

export const LESSONS: LessonStep[] = [
  // === CHAPTER 1: OPEN CHORDS & CAPO BASICS (STEPS 1-4) ===
  {
    id: 'step-01-tune-posture',
    day: 1,
    chapter: 1,
    chapterTitle: chapterTitleOf(1),
    title: { en: 'Tune Up & Hold Your Guitar', vi: 'Lên dây chuẩn & Tư thế cầm đàn' },
    subtitle: {
      en: 'Standard E-A-D-G-B-E tuning with your live microphone',
      vi: 'Lên 6 dây chuẩn E-A-D-G-B-E bằng micro trình duyệt',
    },
    durationMin: 5,
    category: 'setup',
    summary: {
      en: 'Even pros sound off if a string is flat. Open the Mic Tuner, pluck each open string smoothly, and memorize the 6-to-1 string numbering.',
      vi: 'Đàn lệch dây thì bấm đúng cũng nghe phô! Mở Máy Lên Dây Mic, gảy nhẹ từng dây buông và ghi nhớ thứ tự dây từ 6 (dày nhất) xuống 1 (mảnh nhất).',
    },
    tips: [
      {
        en: 'Rest the guitar waist on your right thigh and angle the neck slightly upward for relaxed wrist posture.',
        vi: 'Đặt eo đàn lên đùi phải, giữ cần đàn hơi chếch lên để cổ tay trái không bị gập gắt.',
      },
      {
        en: 'Plant your left thumb behind the center of the neck — avoid hooking it overly high on day one.',
        vi: 'Đặt ngón cái tay trái ở giữa mặt sau cần đàn để đầu ngón bấm đứng thẳng và không tịt dây dưới.',
      },
    ],
    linkedTab: 'tuner',
  },
  {
    id: 'step-02-em-g',
    day: 2,
    chapter: 1,
    chapterTitle: chapterTitleOf(1),
    title: { en: 'Your First 2 Chords: Em & G', vi: '2 hợp âm đầu tiên: Em & G' },
    subtitle: {
      en: 'Clean ringing strings without painful barre shapes',
      vi: 'Bấm vang trong trẻo sau 5 phút, chưa cần hợp âm chặn',
    },
    durationMin: 8,
    category: 'chords',
    summary: {
      en: 'Inspect Em, Em7, and G in the 3D Chord Lab. Switch to Player POV to place fingertips just behind the fret wire with arched knuckles.',
      vi: 'Mở phòng Hợp âm 3D xem thế bấm Em, Em7 và G. Chuyển sang "Góc nhìn người chơi" để căn đầu ngón tay đặt ngay sát thanh sắt ngăn đàn.',
    },
    tips: [
      {
        en: 'Keep fingers arched like little bridges so adjacent open strings ring freely.',
        vi: 'Uốn cong các đốt ngón tay tạo vòm thoáng để không chạm nhầm vào các dây buông bên dưới.',
      },
      {
        en: 'Use the Arpeggio preview button to check every single string from bass to treble.',
        vi: 'Dùng nút Rải dây từng nốt để kiểm tra xem có dây nào bị tịt hay rè tiếng không.',
      },
    ],
    practiceChords: ['Em', 'G', 'Em7'],
    linkedTab: 'chords',
  },
  {
    id: 'step-03-pop-family',
    day: 3,
    chapter: 1,
    chapterTitle: chapterTitleOf(1),
    title: { en: 'The US-UK 4-Chord Secret: G · Em · C · D', vi: 'Bộ 4 hợp âm quyền lực: G · Em · C · D' },
    subtitle: {
      en: 'Anchor-finger transitions inside "enough for you"',
      vi: 'Mẹo ngón trụ chuyển hợp âm mượt qua "enough for you"',
    },
    durationMin: 10,
    category: 'chords',
    summary: {
      en: 'Combine G, Em, C (or Cadd9), and D using the anchor-finger trick, then test smooth 4-beat switching inside "enough for you" at 80% speed.',
      vi: 'Ghép vòng G, Em, C (hoặc Cadd9) và D bằng mẹo ngón trụ, rồi tập chuyển 4 phách chậm rãi ở 80% tốc độ trong "enough for you".',
    },
    tips: [
      {
        en: 'Lock fingers 3 & 4 on fret 3 when testing Em7 → G → Cadd9 so your hand never loses its bearings.',
        vi: 'Giữ nguyên ngón áp út & út ở ngăn 3 khi chuyển Em7 → G → Cadd9 để bàn tay giữ mốc ổn định.',
      },
      {
        en: 'Turn on Wait Mode (Mic) in Song Studio if you want the chart to pause until each chord rings clean.',
        vi: 'Bật Chế độ Chờ (Mic) nếu muốn bảng nhạc đợi đến khi bạn bấm vang đúng hợp âm mới chạy tiếp.',
      },
    ],
    practiceChords: ['G', 'Em', 'C', 'D', 'Cadd9'],
    linkedSongId: 'olivia-enough-for-you',
    linkedTab: 'practice',
    recommendedSpeedPct: 80,
  },
  {
    id: 'step-04-capo-drivers',
    day: 4,
    chapter: 1,
    chapterTitle: chapterTitleOf(1),
    title: { en: 'Capo Magic & "drivers license"', vi: 'Phép màu Capo & "drivers license"' },
    subtitle: {
      en: 'Capo 3 unlocks studio key Bb Major using open G shapes',
      vi: 'Kẹp Capo 3 chơi đúng tông gốc Bb Major bằng thế tay G siêu dễ',
    },
    durationMin: 12,
    category: 'song',
    summary: {
      en: 'Clamp your Capo on fret 3 and play through "drivers license" at 85% speed. Experience how 8-beat open chords give you space to breathe and sing.',
      vi: 'Kẹp Capo ngăn 3 và đệm bài "drivers license" ở tốc độ 85%. Mỗi hợp âm ngân dài 4–8 phách giúp bạn có dư thời gian chuẩn bị thế tay tiếp theo.',
    },
    tips: [
      {
        en: 'Place the capo close behind the 3rd fret wire with even pressure so open strings stay crisp and in tune.',
        vi: 'Kẹp Capo ngay sát thanh sắt ngăn 3, đủ lực đều trên 6 dây để tiếng vang gọn và không bị chênh phô.',
      },
      {
        en: 'Practice the chorus turnaround Em → D → G → Bm7 slowly in Loop Part mode before playing the full track.',
        vi: 'Dùng chế độ "Lặp Riêng Đoạn" cho đoạn điệp khúc trước khi ghép cả bài.',
      },
    ],
    practiceChords: ['G', 'Em', 'C', 'D', 'Bm7'],
    linkedSongId: 'olivia-drivers-license',
    linkedTab: 'practice',
    recommendedSpeedPct: 85,
  },

  // === CHAPTER 2: 4/4, 6/8 & 3/4 RHYTHM MASTERY (STEPS 5-8) ===
  {
    id: 'step-05-steady-4-4',
    day: 5,
    chapter: 2,
    chapterTitle: chapterTitleOf(2),
    title: { en: 'Steady 4/4 Pulse & Fmaj7 Rescue', vi: 'Giữ nhịp 4/4 & Hợp âm Fmaj7 thay thế' },
    subtitle: {
      en: 'Continuous pendulum right-hand motion with "hope ur ok"',
      vi: 'Tay phải vung đều như con lắc & thay F chặn bằng Fmaj7 ("hope ur ok")',
    },
    durationMin: 11,
    category: 'rhythm',
    summary: {
      en: 'Master the down-up pendulum strumming engine in 4/4 while substituting open Fmaj7 instead of full F barre in "hope ur ok" at 85% speed.',
      vi: 'Giữ cổ tay vung xuống-lên liên tục không khựng ở nhịp 4/4, kết hợp bấm Fmaj7 êm ái thay thế hợp âm F chặn trong "hope ur ok" ở tốc độ 85%.',
    },
    tips: [
      {
        en: 'Ghost misses ("-") mean your hand still swings down/up in the air — never freeze your elbow mid-bar!',
        vi: 'Ký hiệu nghỉ ("-") nghĩa là tay phải vẫn vung qua không khí để giữ đúng nhịp con lắc, tuyệt đối không khựng tay!',
      },
      {
        en: 'Let string 1 ring open on Fmaj7 for a warm indie-pop sheen.',
        vi: 'Thả dây 1 buông tự do ở thế Fmaj7 để tạo độ vang sáng đặc trưng của ballad US-UK.',
      },
    ],
    practiceChords: ['C', 'Am', 'Fmaj7', 'G', 'Dm'],
    linkedSongId: 'olivia-hope-ur-ok',
    linkedTab: 'practice',
    recommendedSpeedPct: 85,
  },
  {
    id: 'step-06-meter-6-8-traitor',
    day: 6,
    chapter: 2,
    chapterTitle: chapterTitleOf(2),
    title: { en: 'Swaying 6/8 Ballad Feel: "traitor"', vi: 'Cảm nhịp 6/8 Ballad cùng "traitor"' },
    subtitle: {
      en: 'Count "1-2-3, 4-5-6" on Capo 3 at 85% speed',
      vi: 'Đếm 6 phách đơn nhấn 1 & 4 qua vòng C–G–Em–Am–Fmaj7',
    },
    durationMin: 12,
    category: 'rhythm',
    summary: {
      en: 'Shift out of 4/4 into compound 6/8 meter! Feel the heavy sway on beats 1 and 4 through "traitor" and the bittersweet Fmaj7 → Fm color shift.',
      vi: 'Chuyển từ 4/4 sang nhịp 6/8 lắc nhẹ theo hai cụm 1-2-3 · 4-5-6 trong "traitor", nổi bật với cú chuyển màu Fmaj7 → Fm cực cảm xúc.',
    },
    tips: [
      {
        en: 'Accent beat 1 firmly across bass strings and let beat 4 brush gently on treble strings.',
        vi: 'Phách 1 quạt dày vào 3 dây bass, phách 4 lướt nhẹ qua 3 dây treble để tạo độ nhún chuẩn 6/8.',
      },
      {
        en: 'Keep your pinkie/ring anchor ready when dropping from Fmaj7 to Fm in the bridge.',
        vi: 'Chuẩn bị trước thế ngón khi hạ từ Fmaj7 sang Fm ở đoạn cao trào.',
      },
    ],
    practiceChords: ['C', 'G', 'Am', 'Fmaj7', 'Fm'],
    linkedSongId: 'olivia-traitor',
    linkedTab: 'practice',
    recommendedSpeedPct: 85,
  },
  {
    id: 'step-07-meter-6-8-gracie',
    day: 7,
    chapter: 2,
    chapterTitle: chapterTitleOf(2),
    title: { en: 'Modern 6/8 Pop Drive & Am7', vi: 'Nhịp 6/8 Pop hiện đại & Am7' },
    subtitle: {
      en: 'Tighten 6/8 chord switching in "I love you, I\'m sorry"',
      vi: 'Chuyển hợp âm 6/8 gọn gàng qua "I love you, I\'m sorry"',
    },
    durationMin: 12,
    category: 'song',
    summary: {
      en: 'Play Gracie Abrams\' Capo 3 6/8 hit at 85% tempo. Focus on the gentle lift between G, D, Am7, and Em before building full chorus momentum.',
      vi: 'Chơi bản hit Capo 3 nhịp 6/8 của Gracie Abrams ở tốc độ 85%. Tập chuyển mượt G – D – Am7 – Em trước khi đẩy lực vào điệp khúc.',
    },
    tips: [
      {
        en: 'Am7 needs just two fingers (fret 1 string 2 + fret 2 string 4), making it effortless out of G or D.',
        vi: 'Hợp âm Am7 chỉ bấm 2 ngón cực nhẹ, rất dễ nối liền từ D hoặc G ở nhịp 6/8.',
      },
      {
        en: 'Hit "Loop Part" on the fast bridge where bars split every 3 eighth-notes.',
        vi: 'Lặp riêng đoạn Bridge khi các hợp âm chỉ kéo dài nửa ô (3 nốt móc đơn).',
      },
    ],
    practiceChords: ['G', 'D', 'Am7', 'C', 'Em'],
    linkedSongId: 'gracie-ilyis',
    linkedTab: 'practice',
    recommendedSpeedPct: 85,
  },
  {
    id: 'step-08-meter-3-4-waltz',
    day: 8,
    chapter: 2,
    chapterTitle: chapterTitleOf(2),
    title: { en: '3/4 Waltz Groove: "Nobody Gets Me"', vi: 'Nhịp 3/4 Waltz cùng "Nobody Gets Me"' },
    subtitle: {
      en: 'Tame 150 BPM triple-meter strumming cleanly at 80% speed',
      vi: 'Làm quen nhịp 3/4 (1-2-3) tốc độ cao ở mức 80% trước',
    },
    durationMin: 12,
    category: 'rhythm',
    summary: {
      en: 'Explore 3/4 waltz time inside SZA\'s acoustic ballad "Nobody Gets Me". Slow the track to 80% (~120 BPM) so three-beat cycles lock in cleanly.',
      vi: 'Khám phá nhịp 3/4 cổ điển qua bản acoustic "Nobody Gets Me" của SZA. Hạ tốc độ xuống 80% (~120 BPM) để giữ chắc chu kỳ đếm 1–2–3.',
    },
    tips: [
      {
        en: 'Feel beat 1 as a warm bass sweep, followed by light 2-3 up/down brushes.',
        vi: 'Đếm rõ 1–2–3: phách 1 quạt sâu dây bass, phách 2 và 3 gảy mảnh nhẹ hơn.',
      },
      {
        en: 'Notice the poignant C → Cm minor turnaround right at the end of the chorus.',
        vi: 'Chú ý cú chuyển C trưởng sang Cm thứ đầy day dứt ở cuối mỗi vòng điệp khúc.',
      },
    ],
    practiceChords: ['G', 'D', 'Am', 'C', 'Cm'],
    linkedSongId: 'sza-nobody-gets-me',
    linkedTab: 'practice',
    recommendedSpeedPct: 80,
  },

  // === CHAPTER 3: ARPEGGIO & SMOOTH BASS WALKS (STEPS 9-11) ===
  {
    id: 'step-09-billie-pima-tv',
    day: 9,
    chapter: 3,
    chapterTitle: chapterTitleOf(3),
    title: { en: 'Bedroom-Pop Fingerpicking: "TV"', vi: 'Rải dây p-i-m-a kiểu Billie ("TV")' },
    subtitle: {
      en: 'Thumb-bass clarity & descending G → G/F# → Em walk',
      vi: 'Chia ngón tay phải p-i-m-a và đường bass G → G/F# → Em êm mượt',
    },
    durationMin: 12,
    category: 'rhythm',
    summary: {
      en: 'Assign thumb (p) to bass strings 6-5-4 and fingers (i-m-a) to strings 3-2-1. Walk the top bass note smoothly from G through G/F# into Em at 80%.',
      vi: 'Phân công ngón cái (p) đánh dây bass 6-5-4, ba ngón i-m-a phụ trách dây 3-2-1. Tập chuyển bass mượt G → G/F# → Em trong "TV" ở 80% tốc độ.',
    },
    tips: [
      {
        en: 'Use your index or thumb quietly on fret 2 string 6 for G/F# without moving your ring finger off string 2.',
        vi: 'Giữ ngón áp út cố định ở dây 1/2 ngăn 3 khi đổi bass sang G/F# để câu nhạc liền mạch.',
      },
      {
        en: 'Respect the silent N.C. breath before Verse 2 — let the chord decay cleanly.',
        vi: 'Tôn trọng khoảng lặng N.C. trước Verse 2 — dừng tiếng gọn, không gảy lố phách.',
      },
    ],
    practiceChords: ['G', 'G/F#', 'Em', 'C', 'D'],
    linkedSongId: 'billie-tv',
    linkedTab: 'practice',
    recommendedSpeedPct: 80,
  },
  {
    id: 'step-10-arp-favorite-crime',
    day: 10,
    chapter: 3,
    chapterTitle: chapterTitleOf(3),
    title: { en: 'Diagonal Arpeggio Flow: "favorite crime"', vi: 'Rải dây chéo & Cmaj7 ("favorite crime")' },
    subtitle: {
      en: 'Capo 2 interwoven picking pattern across G · Em · D · Cmaj7',
      vi: 'Capo 2 với mẫu rải đan xen giữ tiếng vang ngân xuyên suốt hợp âm',
    },
    durationMin: 12,
    category: 'song',
    summary: {
      en: 'Play Olivia Rodrigo\'s Capo 2 arpeggio classic at 85% speed. Keep plucked treble notes shimmering underneath steady bass roots.',
      vi: 'Chơi bản arpeggio nổi tiếng của Olivia Rodrigo (Capo 2) ở tốc độ 85%. Giữ các nốt treble ngân vang quyện vào nốt bass nền.',
    },
    tips: [
      {
        en: 'Hover your picking fingers close to the strings — minimal finger lift builds effortless speed.',
        vi: 'Đặt đầu ngón tay phải gần mặt dây đàn — hạn chế nhấc ngón cao để rải nhanh mà không vấp.',
      },
      {
        en: 'Cmaj7 uses just two fingers on frets 2 & 3, letting string 2 ring glassy and open.',
        vi: 'Hợp âm Cmaj7 buông dây 2 giúp tiếng rải vang sáng hơn hẳn C thường.',
      },
    ],
    practiceChords: ['G', 'Em', 'D', 'Cmaj7', 'Am'],
    linkedSongId: 'olivia-favorite-crime',
    linkedTab: 'practice',
    recommendedSpeedPct: 85,
  },
  {
    id: 'step-11-bass-walk-30th',
    day: 11,
    chapter: 3,
    chapterTitle: chapterTitleOf(3),
    title: { en: 'Walkdowns & B7 Tension: "The 30th"', vi: 'Đảo bass D/F# & Điểm nhấn B7 ("The 30th")' },
    subtitle: {
      en: 'Connect G → D/F# → Em and push into the breathless bridge',
      vi: 'Nối mượt bass G → D/F# → Em và đẩy cao trào qua hợp âm B7, Cm',
    },
    durationMin: 13,
    category: 'chords',
    summary: {
      en: 'Combine gentle picking and urgent bridge intensity in "The 30th" at 80%. Master the D/F# passing bass and dramatic B7 tension chord.',
      vi: 'Kết hợp nét rải nhẹ đầu bài với đoạn Bridge dồn dập trong "The 30th" ở 80% tốc độ. Làm chủ nốt bass lướt D/F# và hợp âm kịch tính B7.',
    },
    tips: [
      {
        en: 'Finger D/F# by placing finger 1 on fret 2 string 6 while forming D below — great left-hand stretch drill.',
        vi: 'Bấm D/F# bằng ngón trỏ giữ dây 6 ngăn 2 và giữ cụm D ở ba dây dưới thật gọn.',
      },
      {
        en: 'Prepare the fast 2-beat switches during the crescendo bridge before accelerating past 90%.',
        vi: 'Tập riêng đoạn Bridge chuyển nhanh trước khi đưa tốc độ về 100%.',
      },
    ],
    practiceChords: ['G', 'D/F#', 'Em', 'C', 'B7', 'Cm'],
    linkedSongId: 'billie-the-30th',
    linkedTab: 'practice',
    recommendedSpeedPct: 80,
  },

  // === CHAPTER 4: BARRE CHORDS & SZA NEO-SOUL (STEPS 12-14) ===
  {
    id: 'step-12-barre-lacy',
    day: 12,
    chapter: 4,
    chapterTitle: chapterTitleOf(4),
    title: { en: 'Conquering Minor Barres: Bm, F#m & Gm', vi: 'Vượt rào Hợp âm Chặn: Bm, F#m & Gm' },
    subtitle: {
      en: 'Clean index-finger roll technique inside "lacy" (Capo 1)',
      vi: 'Mẹo xoay cạnh ngón trỏ để bấm Bm, F#m, Gm không rè trong "lacy"',
    },
    durationMin: 14,
    category: 'chords',
    summary: {
      en: 'Use Capo 1 tension relief in "lacy" at 80% speed to break through barre-chord fatigue across Bm, F#m, and Gm cleanly.',
      vi: 'Lợi thế dây đàn mềm hơn khi kẹp Capo 1 trong "lacy" (tốc độ 80%) giúp bạn làm chủ thế chặn Bm, F#m và Gm êm tay nhất.',
    },
    tips: [
      {
        en: 'Roll your index finger slightly onto its bony thumb-side edge instead of pressing flat.',
        vi: 'Hơi xoay ngón trỏ nghiêng về cạnh xương cứng bên trái thay vì đè phẳng mặt thịt mềm lên dây.',
      },
      {
        en: 'Pull back gently with your fretting arm instead of squeezing purely between thumb and index.',
        vi: 'Dùng lực kéo nhẹ từ cánh tay trái kết hợp tì thân đàn, đừng gồng cứng kẹp giữa ngón cái và ngón trỏ.',
      },
    ],
    practiceChords: ['F', 'Bm', 'F#m', 'Gm'],
    linkedSongId: 'olivia-lacy',
    linkedTab: 'practice',
    recommendedSpeedPct: 80,
  },
  {
    id: 'step-13-sza-supermodel',
    day: 13,
    chapter: 4,
    chapterTitle: chapterTitleOf(4),
    title: { en: 'SZA Neo-Soul Maj7 Colors: "Supermodel"', vi: 'Màu âm Maj7 kiểu SZA ("Supermodel")' },
    subtitle: {
      en: 'No-capo F#maj7 → C#maj7 → Bmaj7 barre slides',
      vi: 'Dịch chuyển thế bấm F#maj7 → C#maj7 → Bmaj7 không cần Capo',
    },
    durationMin: 14,
    category: 'chords',
    summary: {
      en: 'Unlock the signature lush R&B voicing of SZA\'s Ctrl era in "Supermodel" at 80% speed — gliding movable Maj7 shapes up and down the neck.',
      vi: 'Giải mã chất R&B đặc trưng album Ctrl của SZA qua "Supermodel" ở 80% tốc độ — trượt thế tay Maj7 dọc cần đàn mượt mà.',
    },
    tips: [
      {
        en: 'Study C#maj7 and Bmaj7 in 3D Chord Lab first: they share an identical 4-finger skeleton shifted by 2 frets.',
        vi: 'Quan sát C#maj7 và Bmaj7 trong Phòng 3D: thực chất là cùng 1 khuôn tay dịch sang trái 2 ngăn!',
      },
      {
        en: 'Let your index lightly mute string 6 on A-string root shapes so open low E never muddies the chord.',
        vi: 'Chạm nhẹ đầu ngón trỏ vào dây 6 để chặn tiếng dây buông ngoài hợp âm khi đánh gốc ở dây 5.',
      },
    ],
    practiceChords: ['F#maj7', 'C#maj7', 'Bmaj7'],
    linkedSongId: 'sza-supermodel',
    linkedTab: 'practice',
    recommendedSpeedPct: 80,
  },
  {
    id: 'step-14-sza-open-arms',
    day: 14,
    chapter: 4,
    chapterTitle: chapterTitleOf(4),
    title: { en: 'Full-Neck R&B Shifts: "Open Arms"', vi: 'Chuyển chặn C#m & Amaj7 ("Open Arms")' },
    subtitle: {
      en: 'Blend A → C#m → D → Dm with silky Amaj7 close',
      vi: 'Nối A → C#m → D → Dm và chốt mở bay bổng trên Amaj7',
    },
    durationMin: 15,
    category: 'song',
    summary: {
      en: 'Bring open and barre shapes together in SZA\'s "Open Arms" at 85% speed. Stay loose through the 2-beat A → C#m transitions into D → Dm.',
      vi: 'Phối hợp nhuần nhuyễn hợp âm mở và hợp âm chặn C#m trong "Open Arms" ở 85% tốc độ. Giữ tay thả lỏng ở nhịp chuyển nhanh A → C#m → D → Dm.',
    },
    tips: [
      {
        en: 'Switch from D major to Dm melancholic minor by sliding just your index & middle grip smoothly.',
        vi: 'Từ D sang Dm tạo màu u sầu cực đặc trưng — tập đổi hai ngón dưới trước khi đặt nốt gốc.',
      },
      {
        en: 'Let the final Amaj7 bloom gently across the treble strings in the Outro.',
        vi: 'Ở Outro, rải chậm và thả ngân nhẹ hợp âm Amaj7 để tạo kết bài đậm chất R&B.',
      },
    ],
    practiceChords: ['A', 'C#m', 'D', 'Dm', 'Amaj7'],
    linkedSongId: 'sza-open-arms',
    linkedTab: 'practice',
    recommendedSpeedPct: 85,
  },

  // === CHAPTER 5: DYNAMICS & SPLIT-BEAT TURNS (STEPS 15-17) ===
  {
    id: 'step-15-dynamics-wildflower',
    day: 15,
    chapter: 5,
    chapterTitle: chapterTitleOf(5),
    title: { en: 'Delicate Dynamics & Tension: "WILDFLOWER"', vi: 'Điều tiết Sắc thái Động ("WILDFLOWER")' },
    subtitle: {
      en: 'Subtle verse brush to swelling B7 climax on Capo 2',
      vi: 'Kiểm soát lực quạt thì thầm ở Verse và dâng trào ở Bridge (Capo 2)',
    },
    durationMin: 13,
    category: 'rhythm',
    summary: {
      en: 'Shape emotional phrasing in Billie Eilish\'s "WILDFLOWER" at 85% speed. Contrast feather-light Cmaj7 → Bm7 brushes against full chorus strums.',
      vi: 'Tập kể chuyện bằng lực tay phải trong "WILDFLOWER" ở 85% tốc độ: lướt cực nhẹ Cmaj7 → Bm7 ở đoạn đầu rồi mới mở rộng biên độ ở điệp khúc.',
    },
    tips: [
      {
        en: 'Play soft verses near the fretboard edge for a warmer, rounder tone; move closer to the bridge for bite.',
        vi: 'Quạt nhẹ gần phía cuối cần đàn để tiếng ấm dày; dịch tay gần ngựa đàn khi muốn tiếng sắc nét nổi bật.',
      },
      {
        en: 'Preview subtle palm-rest accents here — they prepare your wrist for Chapter 6 muted chucks.',
        vi: 'Làm quen nhẹ với nhịp hãm dây ở giữa ô nhịp để chuẩn bị cho Chương 6.',
      },
    ],
    practiceChords: ['Cmaj7', 'Bm7', 'Em', 'D', 'B7'],
    linkedSongId: 'billie-wildflower',
    linkedTab: 'practice',
    recommendedSpeedPct: 85,
  },
  {
    id: 'step-16-split-beats-wish',
    day: 16,
    chapter: 5,
    chapterTitle: chapterTitleOf(5),
    title: { en: 'Split-Beat Switches & Stops: "wish you were gay"', vi: 'Chuyển gấp 1–2 phách & Ngắt N.C. ("wish you were gay")' },
    subtitle: {
      en: '118 BPM Am–D7–G–Em groove practiced crisply at 80% first',
      vi: 'Làm chủ nhịp 118 BPM & cú ngắt đếm số N.C. ở 80% tốc độ',
    },
    durationMin: 14,
    category: 'chords',
    summary: {
      en: 'Tackling fast chord turns at 118 BPM requires foresight! Drill "wish you were gay" at 80% (~94 BPM) so D7, Gmaj7, and D/F# changes feel effortless.',
      vi: 'Đổi hợp âm nhanh 1–2 phách ở 118 BPM đòi hỏi mắt đọc trước nửa ô! Luyện "wish you were gay" ở 80% (~94 BPM) để làm chủ D7, Gmaj7 và D/F# cực dính.',
    },
    tips: [
      {
        en: 'Keep beat 1 solid when landing on D7 or Em after a quick turnaround.',
        vi: 'Ưu tiên đánh chuẩn nốt bass phách 1 khi đáp xuống D7 hoặc Em ở những ô chia phách ngắn.',
      },
      {
        en: 'Mute all 6 strings flat with your left-hand fingers during the iconic spoken countdown drops.',
        vi: 'Áp nhẹ 4 ngón tay trái chạm hờ lên mặt dây khi gặp đoạn đếm N.C. để cắt tiếng dứt khoát.',
      },
    ],
    practiceChords: ['Am', 'D7', 'G', 'Em', 'Gmaj7', 'D/F#'],
    linkedSongId: 'billie-wish-you-were-gay',
    linkedTab: 'practice',
    recommendedSpeedPct: 80,
  },
  {
    id: 'step-17-build-happier',
    day: 17,
    chapter: 5,
    chapterTitle: chapterTitleOf(5),
    title: { en: 'Whisper-to-Roar Contrast: "Happier Than Ever"', vi: 'Bùng nổ Cao trào ("Happier Than Ever")' },
    subtitle: {
      en: 'Two completely contrasting halves in 6/8 at 85% tempo',
      vi: 'Chuyển trạng thái từ Jazz êm ả sang Punk-Acoustic dữ dội (85%)',
    },
    durationMin: 15,
    category: 'song',
    summary: {
      en: 'Master song-arc stamina across both halves of "Happier Than Ever" at 85% speed: tender E7/Am/Dm7 jazz first, then driving F → Fm power strums.',
      vi: 'Làm chủ cấu trúc hai nửa tương phản kinh điển của "Happier Than Ever" ở 85%: nửa đầu lắng đọng với E7–Am–Dm7, nửa sau bung hết lực qua F → Fm.',
    },
    tips: [
      {
        en: 'Stay relaxed during the calm first half so your right forearm still has stamina for the explosive finale.',
        vi: 'Thả lỏng tối đa ở nửa đầu để giữ sức cổ tay cho chuỗi quạt dày liên hoàn nửa cuối.',
      },
      {
        en: 'Use the Section Bar to isolate the second-half turnaround before tying both halves together.',
        vi: 'Tập tách riêng điệp khúc phần 2 trước khi chạy trọn vẹn cả 2 nửa bài.',
      },
    ],
    practiceChords: ['C', 'E7', 'Am', 'Dm7', 'F', 'Fm'],
    linkedSongId: 'billie-happier-than-ever',
    linkedTab: 'practice',
    recommendedSpeedPct: 85,
  },

  // === CHAPTER 6: MUTED CHUCK (×) & 190 BPM FINAL BOSS (STEPS 18-22) ===
  {
    id: 'step-18-chuck-basics',
    day: 18,
    chapter: 6,
    chapterTitle: chapterTitleOf(6),
    title: { en: 'Muted Chuck (×) Basics: "Special"', vi: 'Cơ chế Chặt Dây Muted Chuck (×): "Special"' },
    subtitle: {
      en: 'Learn clean percussive string slaps at a friendly 76 BPM (80% drill)',
      vi: 'Tập động tác vừa quẹt vừa úp cườm tay tạo tiếng "chặt" gọn ở nhịp chậm',
    },
    durationMin: 12,
    category: 'rhythm',
    summary: {
      en: 'Discover the secret behind percussive acoustic grooves: Muted Chuck (×)! Practice dropping the fleshy heel of your right palm onto strings mid-stroke inside SZA\'s "Special" at 80%.',
      vi: 'Khám phá vũ khí tạo nhịp gõ trống trên đàn thùng: Muted Chuck (×)! Luyện đặt phần thịt cạnh bàn tay phải chặn ngay vào dây đúng khoảnh khắc quạt qua "Special" (80%).',
    },
    tips: [
      {
        en: 'The palm heel touches the strings a split second BEFORE the fingers/pick graze them — yielding a crisp "chicka" thump instead of a ringing chord.',
        vi: 'Cạnh bàn tay úp xuống dây trước khi đầu ngón/phím lướt qua đúng tích tắc, tạo tiếng "tách" gõ trống không lẫn nốt ngân.',
      },
      {
        en: 'Avoid hitting hard — precision palm placement beats raw force every single time.',
        vi: 'Không cần đập mạnh tay vào thùng đàn — đặt đúng vị trí cườm tay sát ngựa đàn tiếng sẽ tự nảy gọn.',
      },
    ],
    practiceChords: ['C', 'Cmaj7', 'F', 'Dm7'],
    linkedSongId: 'sza-special',
    linkedTab: 'practice',
    recommendedSpeedPct: 80,
  },
  {
    id: 'step-19-chuck-bossa',
    day: 19,
    chapter: 6,
    chapterTitle: chapterTitleOf(6),
    title: { en: 'Syncopated Chuck Groove: "Billie Bossa Nova"', vi: 'Chặt Dây Đảo Phách ("Billie Bossa Nova")' },
    subtitle: {
      en: 'Lock Am–Em–G syncopated chucks at 85% (~94 BPM, Capo 3)',
      vi: 'Ghép chặt dây đảo phách nhịp vừa với Am–Em–G (Capo 3 · 85%)',
    },
    durationMin: 13,
    category: 'rhythm',
    summary: {
      en: 'Step up from slow chucks into mid-tempo syncopated bossa grooves! Practice keeping your chuck light and snappy at 85% so upbeats still bounce.',
      vi: 'Nâng cấp từ chặt dây chậm sang nhịp bossa đảo phách tốc độ vừa ở 85%. Giữ cú chặt thật gọn để móc giật lên sau đó bật nảy rõ nhịp.',
    },
    tips: [
      {
        en: 'Only use compact wrist rotation between "×" and "↑" — minimize full-arm swinging.',
        vi: 'Chỉ xoay nhẹ cổ tay ở các cặp "× → ↑" thay vì đánh cả cánh tay từ khuỷu.',
      },
      {
        en: 'Wait for your palm to spring cleanly off the strings on the very next upstroke.',
        vi: 'Nhấc cườm tay khỏi dây ngay lập tức sau cú chặt để phách hất lên tiếp theo vang sạch.',
      },
    ],
    practiceChords: ['Am', 'Em', 'G'],
    linkedSongId: 'billie-bossa-nova',
    linkedTab: 'practice',
    recommendedSpeedPct: 85,
  },
  {
    id: 'step-20-speed-75',
    day: 20,
    chapter: 6,
    chapterTitle: chapterTitleOf(6),
    title: { en: 'Double-Chuck Shuffle Drill · 75% Speed', vi: 'Luyện Phản Xạ Chặt Dây Đôi · Tốc độ 75%' },
    subtitle: {
      en: 'Build muscle memory on ↓ ↑ × ↑ · ↑ × × (~143 BPM)',
      vi: 'Nạp bộ nhớ cơ cho mẫu ↓ ↑ × ↑ · ↑ × × ở mức 75% (~143 BPM)',
    },
    durationMin: 14,
    category: 'rhythm',
    summary: {
      en: 'Stage 1 of the Final Boss climb! Drill "girl i\'ve always been" at 75% speed so your right wrist memorizes the tricky back-to-back double chuck (× ×) cleanly.',
      vi: 'Chặng 1 của hành trình chinh phục Boss cuối! Luyện "girl i\'ve always been" ở 75% tốc độ để cổ tay phải thuộc làu cụm chặt dây đôi liên tiếp (× ×) chuẩn không vấp.',
    },
    tips: [
      {
        en: 'Keep D → G → C switches feather-light on the left hand so all focus stays on right-hand timing.',
        vi: 'Chuyển bộ ba D → G → C thật nhẹ ở tay trái để dồn toàn bộ sự tập trung vào nhịp tay phải.',
      },
      {
        en: 'Play with Keyboard Mode or Metronome ON to audit whether every × lands squarely on the grid.',
        vi: 'Bật Đập nhịp để kiểm tra từng phách × xem đã rơi khít vào ô nhịp chưa.',
      },
    ],
    practiceChords: ['D', 'G', 'C'],
    linkedSongId: 'olivia-girl-ive-always-been',
    linkedTab: 'practice',
    recommendedSpeedPct: 75,
  },
  {
    id: 'step-21-speed-90',
    day: 21,
    chapter: 6,
    chapterTitle: chapterTitleOf(6),
    title: { en: 'Speed Escalation Drill · 90% Speed', vi: 'Tăng Tốc Cổ Tay · Tốc độ 90%' },
    subtitle: {
      en: 'Near-full intensity endurance check (~171 BPM)',
      vi: 'Bài test sức bền cổ tay & độ gọn động tác ở 90% (~171 BPM)',
    },
    durationMin: 14,
    category: 'rhythm',
    summary: {
      en: 'Stage 2 of the Final Boss climb! Push "girl i\'ve always been" to 90% speed. Shrink your strumming arc to 3 inches so you never tense up.',
      vi: 'Chặng 2 tăng tốc lên 90%! Thu hẹp biên độ vung cổ tay lại chỉ còn vài centimet để tay không bị mỏi căng khi giữ nhịp sát 171 BPM.',
    },
    tips: [
      {
        en: 'Loosen your shoulder and grip — tension is the #1 enemy above 165 BPM.',
        vi: 'Thả lỏng vai và không bóp chặt phím/tay; gồng cứng là nguyên nhân số 1 gây trễ nhịp trên 165 BPM.',
      },
      {
        en: 'Loop Verse 1 + Chorus 1 twice smoothly at 90% before challenging the 100% Boss.',
        vi: 'Đệm mượt liên tiếp Verse 1 + Chorus 1 ở 90% rồi hãy bước vào thử thách Boss 100%.',
      },
    ],
    practiceChords: ['D', 'G', 'C'],
    linkedSongId: 'olivia-girl-ive-always-been',
    linkedTab: 'practice',
    recommendedSpeedPct: 90,
  },
  {
    id: 'step-22-final-boss',
    day: 22,
    chapter: 6,
    chapterTitle: chapterTitleOf(6),
    title: {
      en: 'FINAL BOSS: "girl i\'ve always been" (190 BPM)',
      vi: 'FINAL BOSS: "girl i\'ve always been" (190 BPM)',
    },
    subtitle: {
      en: '100% full studio speed · Country Muted Shuffle mastery',
      vi: 'Tốc độ gốc 100% (190 BPM) · Đỉnh cao kỹ thuật chặt dây tay phải',
    },
    durationMin: 18,
    category: 'song',
    summary: {
      en: 'The ultimate GuitarGuider graduation test: perform the full arrangement of "girl i\'ve always been" at 100% speed (190 BPM) with razor-sharp double muted chucks and fearless D → G → C drive.',
      vi: 'Thử thách tốt nghiệp cuối cùng của GuitarGuider: chơi trọn vẹn bản phối "girl i\'ve always been" ở 100% tốc độ gốc (190 BPM) với những cú chặt dây đôi sắc bén và nhịp điệu Country-Folk rực lửa!',
    },
    tips: [
      {
        en: 'Nail the spoken N.C. intro and G* "5-6-5-6-7-8" count-in punch right into the fast Verse.',
        vi: 'Bắt chuẩn đoạn vào thoại N.C. và cú bấm G* đếm "5-6-5-6-7-8" để phi thẳng vào Verse đầy khí thế.',
      },
      {
        en: 'Play Full Song mode from start to final D* chord — once completed, mark Final Boss done to claim 100% mastery!',
        vi: 'Chơi ở chế độ Chơi Cả Bài tới hợp âm D* cuối cùng, sau đó bấm Hoàn thành để chính thức phá đảo 100% Lộ trình!',
      },
    ],
    practiceChords: ['D', 'G', 'C'],
    linkedSongId: 'olivia-girl-ive-always-been',
    linkedTab: 'practice',
    recommendedSpeedPct: 100,
    isBoss: true,
  },
];
