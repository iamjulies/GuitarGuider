import { LessonStep } from '../types/guitar';

export const LESSONS: LessonStep[] = [
  {
    id: 'day-1-tune',
    day: 1,
    title: { en: 'Tune Up & Hold Your Guitar', vi: 'Lên dây chuẩn & Tư thế cầm đàn' },
    subtitle: {
      en: 'Standard E-A-D-G-B-E tuning with your microphone',
      vi: 'Lên 6 dây chuẩn E-A-D-G-B-E bằng micro trình duyệt',
    },
    durationMin: 4,
    category: 'setup',
    summary: {
      en: 'Even pros sound off if a string is flat! Open the Mic Tuner, pluck each string gently, and learn the string numbers (6 = thickest top string, 1 = thinnest bottom string).',
      vi: 'Đàn lệch dây thì bấm đúng cũng nghe chênh! Mở Máy Lên Dây Mic, gảy nhẹ từng dây và nhớ thứ tự dây (dây 6 to nhất ở trên, dây 1 nhỏ nhất ở dưới).',
    },
    tips: [
      {
        en: 'Rest the guitar waist on your right thigh and keep the neck angled slightly upward.',
        vi: 'Đặt eo đàn lên đùi phải, giữ cần đàn hơi chếch nhẹ lên trên để cổ tay trái thoải mái.',
      },
      {
        en: 'Place your left thumb behind the center of the neck — not wrapped too high over the top.',
        vi: 'Đặt ngón cái tay trái ở giữa mặt sau cần đàn để các ngón bấm có lực và không chạm dây dưới.',
      },
    ],
    linkedTab: 'tuner',
  },
  {
    id: 'day-2-em-cadd9',
    day: 2,
    title: { en: 'Your First 2 Magic Chords: Em & G', vi: '2 hợp âm đầu tiên: Em & G' },
    subtitle: {
      en: 'Zero barre pain — clean ringing strings in 5 minutes',
      vi: 'Không cần hợp âm chặn — bấm vang trong trẻo sau 5 phút',
    },
    durationMin: 7,
    category: 'chords',
    summary: {
      en: 'Explore Em and G in the 3D Chord Lab. Rotate the 3D neck to Player POV to see how fingertips press just behind the silver fret wire.',
      vi: 'Mở phòng Hợp âm 3D để xem Em và G. Chuyển sang "Góc nhìn người chơi" để thấy đầu ngón tay đặt ngay sát thanh sắt ngăn đàn.',
    },
    tips: [
      {
        en: 'Press with the very tip of your finger right behind the fret wire (not on top of the metal).',
        vi: 'Dùng đúng phần đầu thịt cứng của ngón tay bấm sát thanh sắt ngăn đàn (không đè lên thanh sắt).',
      },
      {
        en: 'Test each string one by one (Arpeggio) to catch any muted or buzzing string.',
        vi: 'Rải thử từng dây một để kiểm tra xem có dây nào bị tịt hay rè tiếng không.',
      },
    ],
    practiceChords: ['Em', 'G'],
    linkedTab: 'chords',
  },
  {
    id: 'day-3-pop-family',
    day: 3,
    title: { en: 'The US-UK 4-Chord Secret (G · Em · C · D)', vi: 'Bộ 4 hợp âm quyền lực (G · Em · C · D)' },
    subtitle: {
      en: 'Unlock hundreds of Olivia Rodrigo & Billie Eilish songs',
      vi: 'Mở khóa hàng trăm bài hát của Olivia Rodrigo & Billie Eilish',
    },
    durationMin: 10,
    category: 'chords',
    summary: {
      en: 'Combine G, Em, C (or Cadd9), and D. Practice switching slowly — aim for smooth hand shapes rather than speed.',
      vi: 'Ghép 4 hợp âm G, Em, C (hoặc Cadd9) và D. Tập chuyển chậm rãi — ưu tiên tay ra đúng khuôn cùng lúc hơn là nhanh.',
    },
    tips: [
      {
        en: 'Try the "Anchor Finger" trick on Em7 → G → Cadd9: fingers 3 & 4 never leave fret 3!',
        vi: 'Thử mẹo "Ngón trụ" với Em7 → G → Cadd9: ngón áp út và ngón út không hề rời khỏi ngăn 3!',
      },
      {
        en: 'Use Wait Mode in Song Studio so the app waits patiently while your fingers find the next chord.',
        vi: 'Bật "Chế độ Chờ (Mic)" ở Phòng Tập để web kiên nhẫn đợi đến khi bạn bấm & gảy đúng hợp âm.',
      },
    ],
    practiceChords: ['G', 'Em', 'C', 'D'],
    linkedSongId: 'olivia-drivers-license',
    linkedTab: 'practice',
  },
  {
    id: 'day-4-capo-magic',
    day: 4,
    title: { en: 'Capo Magic + First Full Song', vi: 'Phép màu của Capo + Chơi trọn bài đầu tiên' },
    subtitle: {
      en: 'Play "drivers license" & "traitor" in the original studio key',
      vi: 'Đệm "drivers license" & "traitor" đúng tông bản thu âm gốc',
    },
    durationMin: 12,
    category: 'song',
    summary: {
      en: 'Learn why almost every acoustic US-UK pop song uses a Capo (Fret 2, 3, or 4): you play easy open chords while sounding like the original track!',
      vi: 'Hiểu vì sao hầu hết nhạc acoustic US-UK đều dùng Capo (ngăn 2, 3 hoặc 4): bạn chỉ cần bấm hợp âm mở dễ ợt mà vẫn ra đúng tông bản gốc!',
    },
    tips: [
      {
        en: 'Clamp your capo snugly just behind the target fret wire, then double-check that strings do not buzz.',
        vi: 'Kẹp Capo chắc chắn ngay sát thanh sắt của ngăn cần kẹp, sau đó gảy thử 6 dây xem có bị rè không.',
      },
      {
        en: 'Swap hard F barre chords for dreamy Fmaj7 — it sounds gorgeous in "traitor" and indie ballads.',
        vi: 'Thay hợp âm chặn F khó nhằn bằng Fmaj7 — nghe cực kỳ bay bổng trong "traitor" và ballad hiện đại.',
      },
    ],
    practiceChords: ['C', 'G', 'Am', 'Fmaj7'],
    linkedSongId: 'olivia-traitor',
    linkedTab: 'practice',
  },
  {
    id: 'day-5-billie-arpeggio',
    day: 5,
    title: { en: 'Billie Eilish Soft Fingerpicking', vi: 'Kỹ thuật rải dây mộc kiểu Billie Eilish' },
    subtitle: {
      en: 'Master intimate bedroom-pop arpeggios with "TV" & "The 30th"',
      vi: 'Làm chủ kiểu rải dây bedroom-pop đầy cảm xúc qua "TV" & "The 30th"',
    },
    durationMin: 12,
    category: 'rhythm',
    summary: {
      en: 'Put down the pick! Assign your right thumb (p) to bass strings 6-5-4, and index-middle-ring (i-m-a) to strings 3-2-1 for silky acoustic arpeggios.',
      vi: 'Tạm cất phím gảy! Chia việc cho tay phải: ngón cái gảy dây bass (6-5-4), ba ngón trỏ-giữa-áp út phụ trách dây 3-2-1 để rải mượt như bản gốc.',
    },
    tips: [
      {
        en: 'Drop tempo to 75% first and focus on making every plucked note equal in volume.',
        vi: 'Giảm tốc độ về 75% trước và chú ý gảy sao cho âm lượng giữa các dây đều nhau, nhẹ nhàng.',
      },
    ],
    practiceChords: ['Em', 'C', 'G', 'D'],
    linkedSongId: 'billie-tv',
    linkedTab: 'practice',
  },
];
