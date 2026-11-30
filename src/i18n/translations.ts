import { Language } from '../types/guitar';

export const UI_TEXT = {
  brandTagline: {
    en: '3D Acoustic Guitar Studio · US-UK Edition',
    vi: 'Phòng tập Guitar 3D · Phong cách US-UK',
  },
  nav: {
    learn: { en: 'Roadmap', vi: 'Lộ trình' },
    practice: { en: 'Song Studio', vi: 'Tập bài hát' },
    chords: { en: '3D Chord Lab', vi: 'Hợp âm 3D' },
    tuner: { en: 'Mic Tuner', vi: 'Lên dây Mic' },
  },
  theme: {
    dark: { en: 'Studio Dark', vi: 'Tối Phòng Thu' },
    light: { en: 'Acoustic Light', vi: 'Sáng Gỗ Mộc' },
  },
  camera: {
    angled: { en: 'Studio 3D', vi: 'Góc Studio 3D' },
    'first-person': { en: 'Player POV', vi: 'Góc nhìn người chơi' },
    front: { en: 'Front Chart', vi: 'Trực diện' },
    'close-nut': { en: 'Close-Up Frets', vi: 'Cận cảnh ngăn đàn' },
  },
  tuner: {
    title: { en: 'Real-Time Precision Guitar Tuner', vi: 'Máy Lên Dây Guitar Qua Micro' },
    subtitle: {
      en: 'Always tune before practicing — accurate strings make chord recognition razor-sharp.',
      vi: 'Luôn lên dây trước khi tập — dây chuẩn giúp nhận diện hợp âm qua mic cực kỳ chính xác.',
    },
    startMic: { en: 'Enable Microphone', vi: 'Bật Micro lên dây' },
    stopMic: { en: 'Stop Microphone', vi: 'Tắt Micro' },
    inTune: { en: 'IN TUNE', vi: 'CHUẨN DÂY' },
    tooFlat: { en: 'TUNE UP (FLAT)', vi: 'VẶN CĂNG LÊN (THẤP)' },
    tooSharp: { en: 'TUNE DOWN (SHARP)', vi: 'NỚI LỎNG RA (CAO)' },
    listening: { en: 'Pluck any open string...', vi: 'Hãy gảy nhẹ một dây buông bất kỳ...' },
    referenceTone: { en: 'Click any string peg or button to hear reference tone', vi: 'Bấm vào nút dây để nghe tiếng mẫu chuẩn' },
    autoMode: { en: 'Auto Detect', vi: 'Tự nhận dây' },
    micError: {
      en: 'Microphone permission denied or unavailable. You can still use the reference tones below.',
      vi: 'Không thể truy cập micro. Bạn vẫn có thể bấm nút nghe tiếng dây mẫu bên dưới để lên dây bằng tai.',
    },
  },
  chords: {
    title: { en: 'Interactive 3D Fretboard & Chord Lab', vi: 'Phòng Khám Phá Hợp Âm & Cần Đàn 3D' },
    subtitle: {
      en: 'Inspect fingerings from any angle, drag to rotate 360°, slide the 3D Capo, and verify your sound with your mic.',
      vi: 'Xoay cần đàn 3D 360° để xem thế bấm chuẩn, kẹp Capo 3D trực tiếp, nghe mẫu và kiểm tra bằng micro.',
    },
    strum: { en: 'Strum Chord', vi: 'Quạt thử' },
    arpeggio: { en: 'Arpeggio Pick', vi: 'Rải từng dây' },
    capo: { en: 'Capo Fret', vi: 'Kẹp Capo ngăn' },
    noCapo: { en: 'Open (No Capo)', vi: 'Không kẹp Capo' },
    soundingAs: { en: 'Sounding pitch', vi: 'Âm thực tế vang lên' },
    fingerLegend: { en: 'Finger Guide', vi: 'Ký hiệu ngón tay trái' },
    fingers: {
      1: { en: '1 · Index', vi: '1 · Ngón trỏ' },
      2: { en: '2 · Middle', vi: '2 · Ngón giữa' },
      3: { en: '3 · Ring', vi: '3 · Ngón áp út' },
      4: { en: '4 · Pinky', vi: '4 · Ngón út' },
    },
    micCheckStart: { en: 'Test My Chord (Mic)', vi: 'Kiểm tra bằng Mic' },
    micCheckStop: { en: 'Stop Listening', vi: 'Dừng nghe Mic' },
    micMatched: { en: 'Clean! Sounds like', vi: 'Chuẩn rồi! Nghe rõ hợp âm' },
    micWaiting: { en: 'Strum your guitar steadily...', vi: 'Hãy quạt hợp âm này trên đàn thật...' },
  },
  practice: {
    title: { en: 'US-UK Acoustic Song Studio', vi: 'Phòng Tập Đệm Hát US-UK' },
    subtitle: {
      en: 'Learn iconic open-chord progressions & picking patterns from Olivia Rodrigo, Billie Eilish, and modern indie-pop artists.',
      vi: 'Tập trực tiếp các vòng hợp âm và điệu rải dây/quạt chả kinh điển của Olivia Rodrigo, Billie Eilish và indie-pop hiện đại.',
    },
    play: { en: 'Play', vi: 'Bắt đầu tập' },
    pause: { en: 'Pause', vi: 'Tạm dừng' },
    restart: { en: 'Restart', vi: 'Tập lại' },
    speed: { en: 'Speed', vi: 'Tốc độ' },
    waitMode: { en: 'Wait Mode (Mic)', vi: 'Chế độ Chờ (Mic)' },
    waitModeHint: {
      en: 'Pauses on each chord change until your microphone hears you play it!',
      vi: 'Tự dừng ở mỗi lần đổi hợp âm cho đến khi micro nghe thấy bạn đánh đúng!',
    },
    backingSound: { en: 'Acoustic Guide', vi: 'Đàn mẫu dẫn nhịp' },
    metronome: { en: 'Metronome', vi: 'Đập nhịp' },
    nowPlaying: { en: 'CURRENT CHORD', vi: 'HỢP ÂM HIỆN TẠI' },
    upNext: { en: 'UP NEXT', vi: 'TIẾP THEO' },
    waitingForYou: { en: 'Listening — strum this chord to continue', vi: 'Đang chờ — hãy gảy hợp âm này để chạy tiếp' },
    chordHit: { en: 'Nice! Matched', vi: 'Tuyệt vời! Đúng hợp âm' },
    streak: { en: 'Chords Nailed', vi: 'Hợp âm chuẩn' },
    rhythmPattern: { en: 'Right-Hand Pattern', vi: 'Điệu Tay Phải' },
    openInChordLab: { en: 'Inspect in 3D Lab', vi: 'Xem thế bấm 3D' },
    allArtists: { en: 'All Artists', vi: 'Tất cả' },
    keyboardMode: { en: 'No-Guitar Mode (Keyboard)', vi: 'Chế độ Không Đàn (Bàn phím)' },
    keyboardModeHint: {
      en: 'No guitar yet? Tap SPACE on each highlighted beat (or press 6–1 to pluck strings) to master rhythm!',
      vi: 'Chưa có đàn? Gõ SPACE đúng nhịp sáng (hoặc bấm phím 6–1 để rải từng dây) để luyện nhịp ngay!',
    },
    keyboardPadStrum: { en: 'TAP / SPACE TO STRUM', vi: 'BẤM / GÕ SPACE ĐỂ QUẠT' },
    keyboardPadPluck: { en: 'TAP / SPACE TO PLUCK', vi: 'BẤM / GÕ SPACE ĐỂ RẢI DÂY' },
    combo: { en: 'Rhythm Combo', vi: 'Chuỗi Đúng Nhịp' },
    accuracy: { en: 'Accuracy', vi: 'Chính xác' },
    hitPerfect: { en: 'PERFECT BEAT!', vi: 'CHUẨN NHỊP!' },
    hitGood: { en: 'GOOD TIMING', vi: 'KHÁ ỔN!' },
    hitRest: { en: 'REST BEAT (Hold!)', vi: 'PHÁCH NGHỈ (Đừng quạt!)' },
    fullSong: { en: 'Full Song', vi: 'Chơi Cả Bài' },
    loopSection: { en: 'Loop Part', vi: 'Lặp Riêng Đoạn' },
    songStructure: { en: 'Song Structure', vi: 'Cấu Trúc Bài Hát' },
    originalKey: { en: 'Studio Key', vi: 'Tông Gốc' },
    capoShapes: { en: 'Shapes', vi: 'Bộ thế bấm' },
    sectionOf: { en: 'Part', vi: 'Đoạn' },
  },
  learn: {
    heroBadge: {
      en: 'Zero-to-Song Beginner Path · US-UK Acoustic',
      vi: 'Lộ trình từ số 0 đến đệm hát · Guitar US-UK',
    },
    heroTitle: {
      en: 'Play songs you actually love from Week One.',
      vi: 'Đệm hát những bản US-UK bạn thích ngay từ tuần đầu.',
    },
    heroDesc: {
      en: 'Skip dry drills. Master the 6 open chords + Capo workflow behind Olivia Rodrigo, Billie Eilish, and Gracie Abrams with an interactive 3D fretboard and live microphone feedback.',
      vi: 'Bỏ qua bài chạy ngón khô khan. Làm chủ 6 hợp âm mở + Capo của Olivia Rodrigo, Billie Eilish, Gracie Abrams cùng cần đàn 3D tương tác và phản hồi qua micro thời gian thực.',
    },
    startPractice: { en: 'Jump into Song Studio', vi: 'Vào tập bài hát ngay' },
    openTuner: { en: 'Tune My Guitar First', vi: 'Lên dây đàn trước' },
    noGuitarCta: { en: 'No Guitar Yet? Try Keyboard Mode', vi: 'Chưa có đàn? Tập bằng Bàn phím' },
    progressLabel: { en: 'Your Beginner Progress', vi: 'Tiến độ người mới của bạn' },
    completed: { en: 'Completed', vi: 'Đã hoàn thành' },
    markDone: { en: 'Mark Complete', vi: 'Đánh dấu xong' },
    openLessonPractice: { en: 'Practice Now', vi: 'Thực hành ngay' },
  },
  disclaimer: {
    badge: { en: 'Educational & Non-Commercial Notice', vi: 'Tuyên bố Giáo dục & Phi thương mại' },
    footerShort: {
      en: 'Non-commercial educational guitar learning tool. All song titles, artist names, and musical compositions belong to their respective copyright holders. No copyrighted master recordings or full lyrics are hosted.',
      vi: 'Ứng dụng học guitar phi thương mại phục vụ mục đích giáo dục. Mọi tên bài hát, nghệ sĩ và quyền tác giả thuộc về chủ sở hữu hợp pháp. Ứng dụng không lưu trữ bản ghi âm gốc hay toàn văn lời bài hát có bản quyền.',
    },
    readMore: { en: 'Copyright & Fair-Use Disclaimer', vi: 'Chi tiết Miễn trừ Bản quyền' },
    modalTitle: { en: 'Educational & Copyright Disclaimer', vi: 'Tuyên bố Miễn trừ Bản quyền & Giáo dục' },
    modalBody: {
      en: [
        'GuitarGuider is a strictly non-commercial, educational web application built to help beginners learn acoustic guitar chords, strumming rhythms, arpeggio patterns, and capo usage.',
        'All artist names (such as Olivia Rodrigo, Billie Eilish, Taylor Swift, Gracie Abrams) and song titles referenced in lessons are used solely for educational identification and commentary under Fair Use principles (17 U.S.C. § 107).',
        'No copyrighted master audio recordings, original stems, or complete song lyrics are stored, streamed, or redistributed by this application. All guide audio is synthesized in real time directly in your browser using Web Audio API.',
        'All copyrights, trademarks, and publishing rights remain the exclusive property of their respective artists, songwriters, and record labels. Please support the original artists on official streaming platforms.',
      ],
      vi: [
        'GuitarGuider là ứng dụng web hoàn toàn phi thương mại, được xây dựng cho mục đích giáo dục nhằm giúp người mới học hợp âm guitar acoustic, nhịp quạt chả, rải dây và cách sử dụng Capo.',
        'Mọi tên nghệ sĩ (như Olivia Rodrigo, Billie Eilish, Taylor Swift, Gracie Abrams) và tên bài hát được nhắc đến chỉ nhằm mục đích nhận diện học thuật và hướng dẫn luyện tập theo nguyên tắc sử dụng hợp lý cho giáo dục (Educational Fair Use).',
        'Ứng dụng không lưu trữ, phát trực tuyến hay phân phối lại bất kỳ tệp âm thanh gốc (master recording) hoặc toàn văn lời bài hát có bản quyền nào. Toàn bộ âm thanh hướng dẫn đều được tổng hợp trực tiếp trên trình duyệt bằng Web Audio API.',
        'Mọi bản quyền tác giả, nhãn hiệu và quyền phát hành thuộc về các nghệ sĩ, nhạc sĩ và hãng đĩa sở hữu hợp pháp. Hãy ủng hộ nghệ sĩ gốc trên các nền tảng nghe nhạc chính thức.',
      ],
    },
    close: { en: 'Understood', vi: 'Đã hiểu' },
  },
} as const;

export function t(obj: { en: string; vi: string }, lang: Language): string {
  return obj[lang];
}
