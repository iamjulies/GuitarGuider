import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Clock,
  FileAudio,
  FileText,
  Music2,
  SlidersHorizontal,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { Language, SongDefinition, SongSectionId } from '../../types/guitar';
import { transposeChordName } from '../../data/chords';
import { t } from '../../i18n/translations';

interface SyncedLyricsPanelProps {
  song: SongDefinition;
  lang: Language;
  practiceScope: 'full' | SongSectionId;
  orderIdx: number;
  measureIdx: number;
  tickIdx: number;
  measureTotalTicks: number;
  isPlaying: boolean;
  speedPct: number;
  onSeek: (orderIdx: number, measureIdx: number) => void;
}

interface TimelineRow {
  key: string;
  orderIdx: number;
  measureIdx: number;
  sectionId: SongSectionId;
  sectionLabel: string;
  isSectionStart: boolean;
  chordId: string;
  soundingChord: string | null;
  beats: number;
  startSec: number;
  endSec: number;
  cue: string;
}

interface CustomLyricLine {
  id: string;
  text: string;
  timeSec?: number; // present when parsed from .lrc [mm:ss.xx]
  mappedOrderIdx?: number;
  mappedMeasureIdx?: number;
}

const STORAGE_KEY = 'guitarguider_custom_lyrics_v1';

const PANEL_TEXT = {
  title: { en: 'Synced Lyrics & Beat Stage', vi: 'Khung Lời & Nhịp Chạy Theo Hợp Âm' },
  lrcBadge: { en: 'LRC Time-Synced', vi: 'Đang chạy theo .lrc' },
  cueBadge: { en: 'Chord & Cue Sync', vi: 'Đồng bộ Hợp âm & Cue' },
  pasteLyricsBtn: { en: 'Paste Lyrics / .lrc', vi: 'Nạp Lời / .lrc' },
  loadAudioBtn: { en: 'Load Local MP3', vi: 'Chọn MP3 test lệch' },
  clearLyrics: { en: 'Clear Custom', vi: 'Xóa lời nạp' },
  saveLyrics: { en: 'Apply Sync', vi: 'Áp dụng đồng bộ' },
  drawerTitle: {
    en: 'Paste local .lrc timestamps or raw lyric lines for personal sync testing',
    vi: 'Dán lời bài hát chuẩn .lrc ([00:12.40]...) hoặc từng dòng lời để test độ khớp hợp âm',
  },
  drawerHint: {
    en: 'Supports standard .lrc timestamps ([mm:ss.xx]) for exact second lock, or plain lyric lines auto-mapped to chords. Stored locally in your browser only.',
    vi: 'Hỗ trợ chuẩn .lrc ([mm:ss.xx]) khóa khớp từng giây, hoặc lời thường (tự động loại dòng hợp âm/header). Dữ liệu chỉ lưu cục bộ trên trình duyệt của bạn.',
  },
  placeholder: {
    en: '[00:08.30] First line...\n[00:15.00] Second line...\n(or paste plain lines without timestamps)',
    vi: '[00:08.30] Dòng hát 1...\n[00:15.00] Dòng hát 2...\n(hoặc dán từng dòng lời thường để khớp theo ô nhịp)',
  },
  mp3Active: { en: 'Local MP3 synced', vi: 'MP3 test đang chạy song song' },
  offsetLabel: { en: 'Audio offset', vi: 'Độ trễ MP3' },
  disclaimer: {
    en: 'Copyright & Sync Notice: Built-in view shows timestamps + short anchor cues per measure (full copyrighted lyrics are intentionally not bundled). Use "Paste Lyrics / .lrc" or "Load Local MP3" above to verify full alignment.',
    vi: 'Lưu ý bản quyền & đồng bộ: App mặc định hiển thị mốc thời gian + cue neo ngắn theo ô nhịp (không lưu trữ nguyên văn full lời bài hát có bản quyền). Dùng "Nạp Lời / .lrc" hoặc "Chọn MP3" phía trên để test lệch chi tiết.',
  },
};

function formatClock(sec: number): string {
  const safe = Math.max(0, sec);
  const mins = Math.floor(safe / 60);
  const secs = Math.floor(safe % 60);
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

function stripLeadingTimestamp(cue?: string): string {
  if (!cue) return '';
  return cue.replace(/^\d+:\d{2}\s*(?:[·•-]\s*)?/, '').trim();
}

function parseCustomLyrics(raw: string): { mode: 'lrc' | 'plain'; lines: CustomLyricLine[] } {
  const rawLines = raw.split(/\r?\n/);
  const lrcItems: CustomLyricLine[] = [];
  const timeTagRegex = /\[(\d{1,2}):(\d{2})(?:[.:](\d{1,3}))?\]/g;

  for (let i = 0; i < rawLines.length; i++) {
    const line = rawLines[i].trim();
    if (!line) continue;
    const matches = [...line.matchAll(timeTagRegex)];
    if (matches.length > 0) {
      const textOnly = line.replace(timeTagRegex, '').trim();
      if (!textOnly) continue;
      for (const m of matches) {
        const mins = Number(m[1]);
        const secs = Number(m[2]);
        const msRaw = m[3] ? Number(m[3].padEnd(3, '0').slice(0, 3)) : 0;
        lrcItems.push({
          id: `lrc-${i}-${m[0]}`,
          text: textOnly,
          timeSec: mins * 60 + secs + msRaw / 1000,
        });
      }
    }
  }

  if (lrcItems.length >= 2) {
    lrcItems.sort((a, b) => (a.timeSec ?? 0) - (b.timeSec ?? 0));
    return { mode: 'lrc', lines: lrcItems };
  }

  // Plain lyric mode: filter section headers [Verse] and pure chord rows like "D  Bm  G  D"
  const chordLineRegex =
    /^(?:(?:[A-G](?:#|b)?(?:maj7|m7b5|m7|maj|min|dim|aug|sus\d?|add\d+|\d)*)(?:\/[A-G](?:#|b)?)?|\s|\|x\d+)+$/i;
  const plain: CustomLyricLine[] = [];
  rawLines.forEach((l, idx) => {
    const clean = l.trim();
    if (!clean) return;
    if (/^\[[^\]]+\]$/.test(clean)) return;
    if (chordLineRegex.test(clean) && clean.split(/\s+/).length <= 8) return;
    plain.push({ id: `plain-${idx}`, text: clean });
  });

  return { mode: 'plain', lines: plain };
}

export const SyncedLyricsPanel: React.FC<SyncedLyricsPanelProps> = ({
  song,
  lang,
  practiceScope,
  orderIdx,
  measureIdx,
  tickIdx,
  measureTotalTicks,
  isPlaying,
  speedPct,
  onSeek,
}) => {
  const scrollBoxRef = useRef<HTMLDivElement | null>(null);
  const activeItemRef = useRef<HTMLButtonElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [draftText, setDraftText] = useState('');
  const [savedLyricsMap, setSavedLyricsMap] = useState<Record<string, string>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Record<string, string>) : {};
    } catch {
      return {};
    }
  });

  const [localMp3Url, setLocalMp3Url] = useState<string | null>(null);
  const [localMp3Name, setLocalMp3Name] = useState<string | null>(null);
  const [audioOffsetMs, setAudioOffsetMs] = useState(0);

  // Clean up Blob URL on replace or unmount
  useEffect(() => {
    return () => {
      if (localMp3Url) URL.revokeObjectURL(localMp3Url);
    };
  }, [localMp3Url]);

  // Reset draft when switching songs
  const storedRawForSong = savedLyricsMap[song.id] ?? '';
  useEffect(() => {
    setDraftText(storedRawForSong);
  }, [song.id, storedRawForSong]);

  const parsedCustom = useMemo(
    () => (storedRawForSong ? parseCustomLyrics(storedRawForSong) : null),
    [storedRawForSong]
  );

  // Build full nominal song timeline (mm:ss locked to original song BPM so it aligns 1:1 with real MP3 & LRC!)
  const unitSec = useMemo(
    () => (song.timeSignature === '6/8' ? 60 / (song.bpm * 3) : 60 / song.bpm),
    [song.bpm, song.timeSignature]
  );

  const { rows, totalSec } = useMemo(() => {
    const built: TimelineRow[] = [];
    let runningSec = 0;

    if (practiceScope === 'full') {
      song.fullSongOrder.forEach((secId, oIdx) => {
        const sec = song.sections.find((s) => s.id === secId) ?? song.sections[0];
        const secLabel = t(sec.label, lang);
        sec.measures.forEach((m, mIdx) => {
          const startSec = runningSec;
          const dur = m.beats * unitSec;
          runningSec += dur;
          const cleanCue = stripLeadingTimestamp(m.lyricCue);
          built.push({
            key: `${oIdx}-${mIdx}`,
            orderIdx: oIdx,
            measureIdx: mIdx,
            sectionId: sec.id,
            sectionLabel: secLabel,
            isSectionStart: mIdx === 0,
            chordId: m.chordId,
            soundingChord:
              song.capo > 0 && m.chordId !== 'N.C.'
                ? transposeChordName(m.chordId, song.capo)
                : null,
            beats: m.beats,
            startSec,
            endSec: runningSec,
            cue: cleanCue || `${secLabel} · ${m.chordId}`,
          });
        });
      });
    } else {
      const sec = song.sections.find((s) => s.id === practiceScope) ?? song.sections[0];
      const secLabel = t(sec.label, lang);
      sec.measures.forEach((m, mIdx) => {
        const startSec = runningSec;
        const dur = m.beats * unitSec;
        runningSec += dur;
        const cleanCue = stripLeadingTimestamp(m.lyricCue);
        built.push({
          key: `0-${mIdx}`,
          orderIdx: 0,
          measureIdx: mIdx,
          sectionId: sec.id,
          sectionLabel: secLabel,
          isSectionStart: mIdx === 0,
          chordId: m.chordId,
          soundingChord:
            song.capo > 0 && m.chordId !== 'N.C.'
              ? transposeChordName(m.chordId, song.capo)
              : null,
          beats: m.beats,
          startSec,
          endSec: runningSec,
          cue: cleanCue || `${secLabel} · ${m.chordId}`,
        });
      });
    }

    return { rows: built, totalSec: runningSec };
  }, [song, practiceScope, lang, unitSec]);

  const activeOrder = practiceScope === 'full' ? orderIdx % song.fullSongOrder.length : 0;
  const activeRowIndex = useMemo(() => {
    const idx = rows.findIndex(
      (r) => r.orderIdx === activeOrder && r.measureIdx === measureIdx
    );
    return idx >= 0 ? idx : 0;
  }, [rows, activeOrder, measureIdx]);

  const activeRow = rows[activeRowIndex];
  const measureProgress =
    measureTotalTicks > 0 ? Math.min(1, (tickIdx + 1) / measureTotalTicks) : 0;

  const currentSongSec = useMemo(() => {
    if (!activeRow) return 0;
    const intraFraction = measureTotalTicks > 0 ? tickIdx / measureTotalTicks : 0;
    return activeRow.startSec + intraFraction * (activeRow.endSec - activeRow.startSec);
  }, [activeRow, tickIdx, measureTotalTicks]);

  // If plain custom lyrics are active, distribute lines cleanly over non-N.C. rows
  const mappedPlainLines = useMemo(() => {
    if (!parsedCustom || parsedCustom.mode !== 'plain' || parsedCustom.lines.length === 0) {
      return null;
    }
    const playableRows = rows.filter((r) => r.chordId !== 'N.C.');
    if (playableRows.length === 0) return null;
    return parsedCustom.lines.map((line, i) => {
      const targetRow =
        playableRows[Math.min(playableRows.length - 1, Math.floor((i * playableRows.length) / parsedCustom.lines.length))];
      return {
        ...line,
        timeSec: targetRow.startSec,
        mappedOrderIdx: targetRow.orderIdx,
        mappedMeasureIdx: targetRow.measureIdx,
        chordId: targetRow.chordId,
        sectionLabel: targetRow.sectionLabel,
      };
    });
  }, [parsedCustom, rows]);

  const activeLrcIndex = useMemo(() => {
    if (!parsedCustom || parsedCustom.mode !== 'lrc') return -1;
    let found = 0;
    const probe = currentSongSec + 0.15;
    for (let i = 0; i < parsedCustom.lines.length; i++) {
      if ((parsedCustom.lines[i].timeSec ?? 0) <= probe) found = i;
      else break;
    }
    return found;
  }, [parsedCustom, currentSongSec]);

  const activePlainIndex = useMemo(() => {
    if (!mappedPlainLines) return -1;
    let found = 0;
    for (let i = 0; i < mappedPlainLines.length; i++) {
      if (mappedPlainLines[i].timeSec <= currentSongSec + 0.15) found = i;
      else break;
    }
    return found;
  }, [mappedPlainLines, currentSongSec]);

  // Sync local MP3 audio element to GuitarGuider clock cleanly
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !localMp3Url) return;
    audio.playbackRate = Math.max(0.5, Math.min(1.5, speedPct / 100));

    const targetTime = Math.max(0, currentSongSec + audioOffsetMs / 1000);
    if (isPlaying) {
      if (Math.abs(audio.currentTime - targetTime) > 0.35) {
        audio.currentTime = targetTime;
      }
      if (audio.paused) {
        audio.play().catch(() => {});
      }
    } else {
      if (!audio.paused) audio.pause();
      if (Math.abs(audio.currentTime - targetTime) > 0.2) {
        audio.currentTime = targetTime;
      }
    }
  }, [isPlaying, localMp3Url, speedPct, currentSongSec, audioOffsetMs]);

  // Auto-scroll ONLY the inner scroll container (never page scroll!)
  useEffect(() => {
    const box = scrollBoxRef.current;
    const target = activeItemRef.current;
    if (!box || !target) return;
    const desiredTop = Math.max(
      0,
      target.offsetTop - box.clientHeight / 2 + target.clientHeight / 2
    );
    box.scrollTo({ top: desiredTop, behavior: 'smooth' });
  }, [activeRowIndex, activeLrcIndex, activePlainIndex]);

  const handleSaveCustom = () => {
    const trimmed = draftText.trim();
    const next = { ...savedLyricsMap };
    if (trimmed) next[song.id] = trimmed;
    else delete next[song.id];
    setSavedLyricsMap(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
    setDrawerOpen(false);
  };

  const handleClearCustom = () => {
    setDraftText('');
    const next = { ...savedLyricsMap };
    delete next[song.id];
    setSavedLyricsMap(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleUploadMp3 = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (localMp3Url) URL.revokeObjectURL(localMp3Url);
    const url = URL.createObjectURL(file);
    setLocalMp3Url(url);
    setLocalMp3Name(file.name);
    e.target.value = '';
  };

  const findNearestMeasureForSec = (sec: number) => {
    let best = rows[0];
    let bestDiff = Infinity;
    for (const r of rows) {
      const diff = Math.abs(r.startSec - sec);
      if (diff < bestDiff) {
        bestDiff = diff;
        best = r;
      }
    }
    if (best) onSeek(best.orderIdx, best.measureIdx);
  };

  return (
    <div
      className="studio-card relative overflow-hidden rounded-3xl border"
      style={{
        borderColor: 'var(--border-subtle)',
        background: `radial-gradient(circle at 14% 0%, ${song.vibeColor}1f 0%, transparent 55%), var(--bg-card)`,
      }}
    >
      {/* Hidden local audio element for optional MP3 A/B sync test */}
      {localMp3Url && <audio ref={audioRef} src={localMp3Url} preload="auto" />}

      {/* Header bar */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3 sm:px-5"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className="flex items-center gap-2.5">
          <div
            className="flex h-8 w-8 items-center justify-center rounded-xl text-white shadow-sm"
            style={{ backgroundColor: song.vibeColor }}
          >
            <Music2 className={`h-4 w-4 ${isPlaying ? 'animate-pulse' : ''}`} />
          </div>
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-[var(--text-primary)]">
              <span>{t(PANEL_TEXT.title, lang)}</span>
              <span className="rounded-full bg-[var(--bg-secondary)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--accent)]">
                {parsedCustom?.mode === 'lrc'
                  ? t(PANEL_TEXT.lrcBadge, lang)
                  : t(PANEL_TEXT.cueBadge, lang)}
              </span>
            </div>
            <div className="mt-0.5 flex items-center gap-2 font-mono text-[10px] text-[var(--text-muted)]">
              <Clock className="h-3 w-3" />
              <span className="tabular-nums font-semibold text-[var(--text-secondary)]">
                {formatClock(currentSongSec)} / {formatClock(totalSec)}
              </span>
              <span>·</span>
              <span>
                {song.bpm} BPM ({song.timeSignature})
              </span>
            </div>
          </div>
        </div>

        {/* Action controls: Paste Lyrics / .lrc & Load Local MP3 */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setDrawerOpen((o) => !o)}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition-all ${
              drawerOpen || storedRawForSong
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:border-[var(--accent)]'
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            <span>{t(PANEL_TEXT.pasteLyricsBtn, lang)}</span>
          </button>

          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3 py-1.5 text-[11px] font-semibold text-[var(--text-secondary)] transition-all hover:border-[var(--accent)] hover:text-[var(--accent)]">
            <Upload className="h-3.5 w-3.5" />
            <span>{t(PANEL_TEXT.loadAudioBtn, lang)}</span>
            <input
              type="file"
              accept="audio/*"
              onChange={handleUploadMp3}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Local MP3 Sync Bar when user loaded a track */}
      {localMp3Name && (
        <div
          className="flex flex-wrap items-center justify-between gap-2 border-b bg-emerald-500/8 px-4 py-2 text-[11px] sm:px-5"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex items-center gap-2 font-medium text-emerald-500">
            <FileAudio className="h-3.5 w-3.5 shrink-0" />
            <span className="max-w-[220px] truncate">{localMp3Name}</span>
            <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 font-mono text-[9px]">
              {t(PANEL_TEXT.mp3Active, lang)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-3 w-3 text-[var(--text-muted)]" />
            <span className="font-mono text-[10px] text-[var(--text-secondary)]">
              {t(PANEL_TEXT.offsetLabel, lang)}: {audioOffsetMs >= 0 ? `+${audioOffsetMs}` : audioOffsetMs}ms
            </span>
            <button
              type="button"
              onClick={() => setAudioOffsetMs((v) => Math.max(-3000, v - 100))}
              className="cursor-pointer rounded-md border border-[var(--border-subtle)] px-1.5 py-0.5 font-mono text-[10px] hover:border-[var(--accent)]"
            >
              -100ms
            </button>
            <button
              type="button"
              onClick={() => setAudioOffsetMs((v) => Math.min(3000, v + 100))}
              className="cursor-pointer rounded-md border border-[var(--border-subtle)] px-1.5 py-0.5 font-mono text-[10px] hover:border-[var(--accent)]"
            >
              +100ms
            </button>
            <button
              type="button"
              onClick={() => {
                if (audioRef.current) audioRef.current.pause();
                setLocalMp3Url(null);
                setLocalMp3Name(null);
                setAudioOffsetMs(0);
              }}
              title="Remove local MP3"
              className="cursor-pointer rounded-md p-1 text-[var(--text-muted)] hover:text-rose-500"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Expandable .lrc / Custom Lyrics Input Drawer */}
      {drawerOpen && (
        <div
          className="border-b bg-black/15 p-4 dark:bg-black/30 sm:px-5"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-xs font-semibold text-[var(--text-primary)]">
                {t(PANEL_TEXT.drawerTitle, lang)}
              </div>
              <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                {t(PANEL_TEXT.drawerHint, lang)}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="cursor-pointer rounded-lg p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <textarea
            rows={4}
            value={draftText}
            onChange={(e) => setDraftText(e.target.value)}
            placeholder={t(PANEL_TEXT.placeholder, lang)}
            className="mt-2.5 w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-3 font-mono text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
          />

          <div className="mt-2.5 flex flex-wrap items-center justify-end gap-2">
            {storedRawForSong && (
              <button
                type="button"
                onClick={handleClearCustom}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-rose-500/40 px-3 py-1 text-[11px] font-semibold text-rose-500 hover:bg-rose-500/10"
              >
                <Trash2 className="h-3 w-3" />
                <span>{t(PANEL_TEXT.clearLyrics, lang)}</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleSaveCustom}
              className="cursor-pointer rounded-full bg-[var(--accent)] px-4 py-1.5 text-[11px] font-semibold text-white shadow-sm hover:opacity-95"
            >
              {t(PANEL_TEXT.saveLyrics, lang)}
            </button>
          </div>
        </div>
      )}

      {/* Main Apple-Music / Spotify-Style Scrolling Lyric & Cue Stage */}
      <div
        ref={scrollBoxRef}
        className="relative h-[250px] overflow-y-auto scroll-smooth px-4 py-8 sm:h-[280px] sm:px-6"
      >
        {parsedCustom?.mode === 'lrc' ? (
          <div className="space-y-3">
            {parsedCustom.lines.map((line, i) => {
              const isAct = i === activeLrcIndex;
              const isPast = i < activeLrcIndex;
              return (
                <button
                  key={line.id}
                  ref={isAct ? activeItemRef : undefined}
                  type="button"
                  onClick={() => findNearestMeasureForSec(line.timeSec ?? 0)}
                  className={`block w-full cursor-pointer rounded-2xl px-4 py-2.5 text-left transition-all duration-300 ${
                    isAct
                      ? 'scale-[1.01] border bg-[var(--accent-soft)] shadow-md'
                      : isPast
                      ? 'opacity-40 hover:opacity-75'
                      : 'opacity-70 hover:opacity-100'
                  }`}
                  style={isAct ? { borderColor: song.vibeColor } : { borderColor: 'transparent' }}
                >
                  <div className="flex items-center gap-3">
                    <span className="shrink-0 font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                      {formatClock(line.timeSec ?? 0)}
                    </span>
                    <span
                      className={`leading-snug transition-all ${
                        isAct
                          ? 'text-base font-bold text-[var(--text-primary)] sm:text-xl'
                          : 'text-sm font-medium text-[var(--text-secondary)]'
                      }`}
                    >
                      {line.text}
                    </span>
                    {isAct && activeRow && (
                      <span
                        className="ml-auto shrink-0 rounded-full px-2.5 py-0.5 font-mono text-xs font-bold text-white"
                        style={{ backgroundColor: song.vibeColor }}
                      >
                        {activeRow.chordId}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        ) : mappedPlainLines ? (
          <div className="space-y-2.5">
            {mappedPlainLines.map((line, i) => {
              const isAct = i === activePlainIndex;
              const isPast = i < activePlainIndex;
              return (
                <button
                  key={line.id}
                  ref={isAct ? activeItemRef : undefined}
                  type="button"
                  onClick={() =>
                    onSeek(line.mappedOrderIdx ?? 0, line.mappedMeasureIdx ?? 0)
                  }
                  className={`block w-full cursor-pointer rounded-2xl px-4 py-2.5 text-left transition-all duration-300 ${
                    isAct
                      ? 'scale-[1.01] border bg-[var(--accent-soft)] shadow-md'
                      : isPast
                      ? 'opacity-40 hover:opacity-75'
                      : 'opacity-70 hover:opacity-100'
                  }`}
                  style={isAct ? { borderColor: song.vibeColor } : { borderColor: 'transparent' }}
                >
                  <div className="flex items-center gap-3">
                    <span className="shrink-0 font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                      {formatClock(line.timeSec)}
                    </span>
                    <span
                      className="shrink-0 rounded-lg border px-2 py-0.5 font-mono text-[11px] font-bold"
                      style={{
                        borderColor: isAct ? song.vibeColor : 'var(--border-subtle)',
                        color: isAct ? song.vibeColor : 'var(--text-secondary)',
                      }}
                    >
                      {line.chordId}
                    </span>
                    <span
                      className={`leading-snug ${
                        isAct
                          ? 'text-base font-bold text-[var(--text-primary)] sm:text-lg'
                          : 'text-sm font-medium text-[var(--text-secondary)]'
                      }`}
                    >
                      {line.text}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="space-y-2">
            {rows.map((row, idx) => {
              const isAct = idx === activeRowIndex;
              const isPast = idx < activeRowIndex;
              return (
                <React.Fragment key={row.key}>
                  {row.isSectionStart && (
                    <div className="pt-2 pb-1 first:pt-0">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-secondary)] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--accent)]">
                        {row.sectionLabel} · {formatClock(row.startSec)}
                      </span>
                    </div>
                  )}
                  <button
                    ref={isAct ? activeItemRef : undefined}
                    type="button"
                    onClick={() => onSeek(row.orderIdx, row.measureIdx)}
                    className={`relative block w-full cursor-pointer overflow-hidden rounded-2xl border px-3.5 py-2.5 text-left transition-all duration-200 ${
                      isAct
                        ? 'scale-[1.01] shadow-md'
                        : isPast
                        ? 'border-transparent opacity-45 hover:opacity-80'
                        : 'border-transparent opacity-75 hover:border-[var(--border-subtle)] hover:opacity-100'
                    }`}
                    style={
                      isAct
                        ? {
                            borderColor: song.vibeColor,
                            backgroundColor: `${song.vibeColor}1a`,
                          }
                        : undefined
                    }
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`w-10 shrink-0 font-mono text-[11px] tabular-nums ${
                          isAct ? 'font-bold text-[var(--accent)]' : 'text-[var(--text-muted)]'
                        }`}
                      >
                        {formatClock(row.startSec)}
                      </span>

                      <span
                        className={`min-w-[54px] shrink-0 rounded-xl px-2 py-0.5 text-center font-mono text-xs font-bold ${
                          isAct
                            ? 'text-white shadow-sm'
                            : row.chordId === 'N.C.'
                            ? 'border border-dashed border-amber-500/50 text-amber-500'
                            : 'bg-[var(--bg-secondary)] text-[var(--text-primary)]'
                        }`}
                        style={isAct ? { backgroundColor: song.vibeColor } : undefined}
                      >
                        {row.chordId}
                      </span>

                      <span
                        className={`flex-1 leading-snug transition-all ${
                          isAct
                            ? 'text-base font-bold text-[var(--text-primary)] sm:text-lg'
                            : 'text-xs font-medium text-[var(--text-secondary)] sm:text-sm'
                        }`}
                      >
                        {row.cue}
                      </span>

                      {row.soundingChord && isAct && (
                        <span className="hidden shrink-0 font-mono text-[10px] text-[var(--text-muted)] sm:inline">
                          = {row.soundingChord}
                        </span>
                      )}
                    </div>

                    {isAct && (
                      <div
                        className="absolute bottom-0 left-0 h-1 transition-all duration-100"
                        style={{
                          width: `${measureProgress * 100}%`,
                          backgroundColor: song.vibeColor,
                        }}
                      />
                    )}
                  </button>
                </React.Fragment>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer Copyright & Sync Reference Disclaimer */}
      <div
        className="flex items-start gap-2 border-t bg-black/5 px-4 py-2.5 text-[10px] leading-relaxed text-[var(--text-muted)] dark:bg-white/[0.02] sm:px-5"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500/80" />
        <span>{t(PANEL_TEXT.disclaimer, lang)}</span>
      </div>
    </div>
  );
};
