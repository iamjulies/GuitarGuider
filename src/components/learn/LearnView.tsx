import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Circle,
  Clock,
  Crown,
  Disc3,
  Flame,
  Gauge,
  Keyboard,
  Lock,
  Mic,
  Music2,
  Play,
  Sparkles,
  Trophy,
  Volume2,
} from 'lucide-react';
import { AppTab, CameraPreset, Language, LessonStep, SongDefinition, ThemeMode } from '../../types/guitar';
import { LESSON_CHAPTERS, LESSONS } from '../../data/lessons';
import { CHORDS } from '../../data/chords';
import { SONGS } from '../../data/songs';
import { UI_TEXT, t } from '../../i18n/translations';
import { GuitarCanvas } from '../three/GuitarCanvas';
import { acousticAudio } from '../../audio/synth';

interface LearnViewProps {
  lang: Language;
  theme: ThemeMode;
  completedLessons: string[];
  onToggleComplete: (id: string) => void;
  onNavigate: (
    tab: AppTab,
    options?: { songId?: string; chordId?: string; keyboardMode?: boolean; speedPct?: number }
  ) => void;
}

interface LessonCardProps {
  lesson: LessonStep;
  lang: Language;
  isDone: boolean;
  isCurrent: boolean;
  bossUnlocked: boolean;
  bossConquered: boolean;
  nonBossDoneCount: number;
  nonBossTotalCount: number;
  linkedSong: SongDefinition | null;
  onToggleComplete: (id: string) => void;
  onNavigate: LearnViewProps['onNavigate'];
}

const LessonCard: React.FC<LessonCardProps> = ({
  lesson,
  lang,
  isDone,
  isCurrent,
  bossUnlocked,
  bossConquered,
  nonBossDoneCount,
  nonBossTotalCount,
  linkedSong,
  onToggleComplete,
  onNavigate,
}) => {
  const isBoss = Boolean(lesson.isBoss);
  const effectiveSpeed = lesson.recommendedSpeedPct;
  const speedSuffix =
    effectiveSpeed !== undefined && effectiveSpeed < 100 ? ` (${effectiveSpeed}%)` : '';

  const practiceLabel = isBoss
    ? lang === 'vi'
      ? 'Chinh phục Boss (100%)'
      : 'Challenge Boss (100%)'
    : `${t(UI_TEXT.learn.openLessonPractice, lang)}${speedSuffix}`;

  let cardClass =
    'studio-card flex flex-col justify-between rounded-2xl border p-5 transition-all hover:-translate-y-0.5';
  let cardStyle: React.CSSProperties = { borderColor: 'var(--border-subtle)' };

  if (isBoss) {
    cardClass += ' md:col-span-2';
    if (bossConquered) {
      cardClass += ' ring-2 ring-emerald-500/35';
      cardStyle = {
        borderColor: 'rgba(16, 185, 129, 0.75)',
        background:
          'linear-gradient(135deg, rgba(16, 185, 129, 0.14), rgba(245, 158, 11, 0.08))',
      };
    } else if (bossUnlocked) {
      cardClass += ' ring-2 ring-amber-400/50 shadow-lg';
      cardStyle = {
        borderColor: 'rgba(245, 158, 11, 0.9)',
        background:
          'linear-gradient(135deg, rgba(245, 158, 11, 0.18), rgba(217, 119, 6, 0.07))',
      };
    } else {
      cardStyle = {
        borderColor: 'rgba(217, 119, 6, 0.45)',
        background:
          'linear-gradient(135deg, rgba(217, 119, 6, 0.08), transparent)',
      };
    }
  } else if (isCurrent && !isDone) {
    cardClass += ' ring-1 ring-[var(--accent)]/60';
    cardStyle = {
      borderColor: 'var(--accent)',
      backgroundColor: 'var(--bg-elevated)',
    };
  }

  return (
    <article id={`lesson-${lesson.id}`} className={cardClass} style={cardStyle}>
      <div>
        {/* Top Meta Badges */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {isBoss ? (
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-xs font-bold ${
                  bossConquered
                    ? 'bg-emerald-500 text-white'
                    : bossUnlocked
                    ? 'bg-amber-500 text-white shadow-sm'
                    : 'bg-amber-500/20 text-amber-500'
                }`}
              >
                {bossConquered ? (
                  <Trophy className="h-3.5 w-3.5" />
                ) : (
                  <Crown className="h-3.5 w-3.5" />
                )}
                <span>
                  {lang === 'vi' ? `CHẶNG ${lesson.day} · FINAL BOSS` : `STEP ${lesson.day} · FINAL BOSS`}
                </span>
              </span>
            ) : (
              <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 font-mono text-xs font-semibold text-[var(--accent)]">
                {lang === 'vi' ? `CHẶNG ${lesson.day}` : `STEP ${lesson.day}`}
              </span>
            )}

            {isCurrent && !isDone && !isBoss && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent)] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                <Flame className="h-3 w-3" />
                <span>{lang === 'vi' ? 'Đang học' : 'Up Next'}</span>
              </span>
            )}

            {effectiveSpeed !== undefined && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--text-primary)]">
                <Gauge className="h-3 w-3 text-[var(--accent)]" />
                <span>{effectiveSpeed}%</span>
              </span>
            )}
          </div>

          <span className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)]">
            <Clock className="h-3.5 w-3.5" />
            {lesson.durationMin}m
          </span>
        </div>

        {/* Final Boss Status Banner */}
        {isBoss && (
          <div
            className={`mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs font-semibold ${
              bossConquered
                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-500'
                : bossUnlocked
                ? 'border-amber-400/60 bg-amber-500/20 text-amber-400'
                : 'border-amber-500/30 bg-amber-500/10 text-[var(--text-secondary)]'
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              {bossConquered ? (
                <>
                  <Trophy className="h-4 w-4 shrink-0" />
                  <span>
                    {lang === 'vi'
                      ? 'Đã chinh phục Final Boss · Hoàn thành toàn bộ Lộ trình!'
                      : 'Final Boss Conquered · 100% Roadmap Mastered!'}
                  </span>
                </>
              ) : bossUnlocked ? (
                <>
                  <Sparkles className="h-4 w-4 shrink-0" />
                  <span>
                    {lang === 'vi'
                      ? 'ĐÃ MỞ KHÓA FINAL BOSS! Sẵn sàng thách thức 190 BPM!'
                      : 'FINAL BOSS UNLOCKED! Ready for the 190 BPM challenge!'}
                  </span>
                </>
              ) : (
                <>
                  <Lock className="h-3.5 w-3.5 shrink-0 text-amber-500" />
                  <span>
                    {lang === 'vi'
                      ? `Hoàn thành ${nonBossDoneCount}/${nonBossTotalCount} chặng trước để mở khóa đầy đủ (vẫn có thể thử trước)`
                      : `Complete ${nonBossDoneCount}/${nonBossTotalCount} prior steps to unlock full Boss rank (playable anytime)`}
                  </span>
                </>
              )}
            </span>
          </div>
        )}

        <h3 className="mt-3.5 font-display text-2xl leading-snug">{t(lesson.title, lang)}</h3>
        <p className="mt-1 text-xs font-medium text-[var(--accent)]">{t(lesson.subtitle, lang)}</p>

        {linkedSong && (
          <div
            className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)]"
            style={{
              backgroundColor: 'var(--bg-secondary)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <Music2 className="h-3 w-3 shrink-0 text-[var(--accent)]" />
            <span>
              {linkedSong.title} · {linkedSong.bpm} BPM ({linkedSong.timeSignature})
              {linkedSong.capo > 0 ? ` · Capo ${linkedSong.capo}` : ''}
            </span>
          </div>
        )}

        <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
          {t(lesson.summary, lang)}
        </p>

        <ul
          className="mt-3.5 space-y-1.5 border-t pt-3 text-xs text-[var(--text-secondary)]"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          {lesson.tips.map((tip, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
              <span>{t(tip, lang)}</span>
            </li>
          ))}
        </ul>

        {lesson.practiceChords && (
          <div className="mt-3.5 flex flex-wrap gap-1.5">
            {lesson.practiceChords.map((cid) => (
              <button
                key={cid}
                type="button"
                onClick={() => onNavigate('chords', { chordId: cid })}
                className="cursor-pointer rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                style={{
                  backgroundColor: 'var(--bg-secondary)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                {cid}
              </button>
            ))}
          </div>
        )}
      </div>

      <div
        className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t pt-3.5"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <button
          type="button"
          onClick={() => onToggleComplete(lesson.id)}
          className={`inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold transition-colors ${
            isDone ? 'text-emerald-500' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
          }`}
        >
          {isDone ? <CheckCircle2 className="h-4 w-4" /> : <Circle className="h-4 w-4" />}
          <span>{isDone ? t(UI_TEXT.learn.completed, lang) : t(UI_TEXT.learn.markDone, lang)}</span>
        </button>

        <button
          type="button"
          onClick={() =>
            onNavigate(lesson.linkedTab ?? 'practice', {
              songId: linkedSong?.id,
              chordId: lesson.practiceChords?.[0],
              speedPct: lesson.recommendedSpeedPct,
            })
          }
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
            isBoss
              ? bossUnlocked && !bossConquered
                ? 'bg-amber-500 text-white shadow-md hover:bg-amber-600'
                : 'bg-[var(--accent)] text-white hover:opacity-90'
              : 'bg-[var(--bg-secondary)] hover:bg-[var(--accent)] hover:text-white'
          }`}
        >
          <span>{practiceLabel}</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </article>
  );
};

export const LearnView: React.FC<LearnViewProps> = ({
  lang,
  theme,
  completedLessons,
  onToggleComplete,
  onNavigate,
}) => {
  const [heroChordId, setHeroChordId] = useState<string>('G');
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('angled');
  const [plucked, setPlucked] = useState<number[]>([0, 0, 0, 0, 0, 0]);

  const songMap = useMemo(() => new Map(SONGS.map((s) => [s.id, s])), []);
  const completedSet = useMemo(() => new Set(completedLessons), [completedLessons]);
  const completedCount = useMemo(
    () => LESSONS.filter((l) => completedSet.has(l.id)).length,
    [completedSet]
  );
  const progressPct = Math.round((completedCount / LESSONS.length) * 100);

  const nonBossLessons = useMemo(() => LESSONS.filter((l) => !l.isBoss), []);
  const nonBossDoneCount = useMemo(
    () => nonBossLessons.filter((l) => completedSet.has(l.id)).length,
    [nonBossLessons, completedSet]
  );
  const bossLesson = useMemo(() => LESSONS.find((l) => l.isBoss), []);
  const bossUnlocked = nonBossDoneCount === nonBossLessons.length;
  const bossConquered = Boolean(bossLesson && completedSet.has(bossLesson.id));

  const currentMilestone = useMemo(
    () => LESSONS.find((l) => !completedSet.has(l.id)) ?? bossLesson ?? LESSONS[LESSONS.length - 1],
    [completedSet, bossLesson]
  );

  const [expandedChapters, setExpandedChapters] = useState<Record<number, boolean>>(() => ({
    [currentMilestone.chapter]: true,
  }));

  const prevChapterRef = useRef(currentMilestone.chapter);
  useEffect(() => {
    if (prevChapterRef.current !== currentMilestone.chapter) {
      prevChapterRef.current = currentMilestone.chapter;
      setExpandedChapters((prev) => ({
        ...prev,
        [currentMilestone.chapter]: true,
      }));
    }
  }, [currentMilestone.chapter]);

  const chapterGroups = useMemo(
    () =>
      LESSON_CHAPTERS.map((info) => {
        const steps = LESSONS.filter((l) => l.chapter === info.chapter);
        const doneCount = steps.filter((l) => completedSet.has(l.id)).length;
        const pct = steps.length > 0 ? Math.round((doneCount / steps.length) * 100) : 0;
        const firstDay = steps[0]?.day ?? 1;
        const lastDay = steps[steps.length - 1]?.day ?? firstDay;
        return {
          info,
          steps,
          doneCount,
          totalCount: steps.length,
          pct,
          firstDay,
          lastDay,
          isChapterComplete: steps.length > 0 && doneCount === steps.length,
          isCurrentChapter: currentMilestone.chapter === info.chapter && completedCount < LESSONS.length,
        };
      }),
    [completedSet, currentMilestone.chapter, completedCount]
  );

  const allExpanded = chapterGroups.every((g) => expandedChapters[g.info.chapter]);

  const toggleChapter = (chapterNum: number) => {
    setExpandedChapters((prev) => ({
      ...prev,
      [chapterNum]: !prev[chapterNum],
    }));
  };

  const handleToggleAllChapters = () => {
    const nextState: Record<number, boolean> = {};
    LESSON_CHAPTERS.forEach((c) => {
      nextState[c.chapter] = !allExpanded;
    });
    setExpandedChapters(nextState);
  };

  const handleResumeCurrent = () => {
    setExpandedChapters((prev) => ({
      ...prev,
      [currentMilestone.chapter]: true,
    }));
    window.setTimeout(() => {
      document
        .getElementById(`lesson-${currentMilestone.id}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
  };

  const heroChord = CHORDS[heroChordId] ?? CHORDS.G;

  const triggerPluckVisual = (stringIdx: number) => {
    setPlucked((prev) => {
      const next = [...prev];
      next[stringIdx] = performance.now();
      return next;
    });
  };

  const handleHeroChordPick = (cid: string) => {
    setHeroChordId(cid);
    const chord = CHORDS[cid];
    if (chord) {
      acousticAudio.strumChord(chord, 3, 'D', 0.72, triggerPluckVisual);
    }
  };

  const handlePluckSingle = (sIdx: number) => {
    const actual = acousticAudio.pluckChordString(heroChord, sIdx, 3, 0.75);
    if (actual >= 0) triggerPluckVisual(actual);
  };

  return (
    <div className="space-y-8 pb-12">
      {/* === HERO SECTION WITH LIVE INTERACTIVE 3D GUITAR === */}
      <section className="grid items-center gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <div className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-soft)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent)]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>{t(UI_TEXT.learn.heroBadge, lang)}</span>
          </div>

          <h1 className="font-display text-5xl leading-[1.03] tracking-tight sm:text-6xl">
            {t(UI_TEXT.learn.heroTitle, lang)}
          </h1>

          <p className="text-base leading-relaxed text-[var(--text-secondary)]">
            {t(UI_TEXT.learn.heroDesc, lang)}
          </p>

          {/* Artist Vibe Pills */}
          <div className="flex flex-wrap gap-2">
            {['Olivia Rodrigo', 'Billie Eilish', 'SZA', 'Gracie Abrams'].map((tag) => (
              <span
                key={tag}
                className="rounded-full border px-3 py-1 text-xs font-medium text-[var(--text-secondary)]"
                style={{
                  backgroundColor: 'var(--bg-secondary)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                {tag}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('practice', { songId: 'olivia-drivers-license' })}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-white shadow-lg transition-transform hover:scale-[1.02]"
              style={{ boxShadow: '0 10px 26px -8px var(--accent-glow)' }}
            >
              <Disc3 className="h-4 w-4" />
              <span>{t(UI_TEXT.learn.startPractice, lang)}</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() =>
                onNavigate('practice', {
                  songId: 'olivia-favorite-crime',
                  keyboardMode: true,
                })
              }
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border px-5 py-3 text-sm font-semibold transition-colors hover:border-[var(--accent)]"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-strong)',
              }}
            >
              <Keyboard className="h-4 w-4 text-[var(--accent)]" />
              <span>{t(UI_TEXT.learn.noGuitarCta, lang)}</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('tuner')}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-3 text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
              style={{
                backgroundColor: 'var(--bg-secondary)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <Mic className="h-3.5 w-3.5 text-[var(--accent)]" />
              <span>{t(UI_TEXT.learn.openTuner, lang)}</span>
            </button>
          </div>
        </div>

        {/* Live 3D Showcase */}
        <div className="space-y-3 lg:col-span-7">
          <GuitarCanvas
            chord={heroChord}
            capo={3}
            pluckedTimestamps={plucked}
            theme={theme}
            lang={lang}
            cameraPreset={cameraPreset}
            onCameraPresetChange={setCameraPreset}
            onPluckString={handlePluckSingle}
            heightClass="h-[340px] sm:h-[410px]"
          />

          {/* Quick Interactive Chord Preview Bar */}
          <div className="studio-card flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3">
            <div className="flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)]">
              <Volume2 className="h-4 w-4 text-[var(--accent)]" />
              <span>
                {lang === 'vi'
                  ? 'Bấm thử vòng hợp âm "drivers license" (Capo 3):'
                  : 'Try strumming "drivers license" chords (Capo 3):'}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {['G', 'Em', 'C', 'D'].map((cid) => (
                <button
                  key={cid}
                  type="button"
                  onClick={() => handleHeroChordPick(cid)}
                  className={`cursor-pointer rounded-xl px-3.5 py-1.5 font-mono text-xs font-bold transition-all ${
                    heroChordId === cid
                      ? 'bg-[var(--accent)] text-white shadow-sm'
                      : 'bg-[var(--bg-secondary)] text-[var(--text-primary)] hover:bg-[var(--accent-soft)]'
                  }`}
                >
                  {cid}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* === 6-CHAPTER ROADMAP OVERALL PROGRESS TRACKER === */}
      <section className="studio-card rounded-3xl p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-3xl tracking-tight">
                {t(UI_TEXT.learn.progressLabel, lang)}
              </h2>
              <span className="rounded-full bg-[var(--accent-soft)] px-3 py-0.5 font-mono text-xs font-semibold text-[var(--accent)]">
                {lang === 'vi' ? '6 Chương · 22 Chặng' : '6 Chapters · 22 Steps'}
              </span>
            </div>
            <p className="text-sm text-[var(--text-secondary)]">
              {lang === 'vi'
                ? 'Đi từng bước từ lên dây & hợp âm mở đến điệu 6/8, Arpeggio, Barre và Final Boss Muted Chuck 190 BPM.'
                : 'Step-by-step mastery from open chords & Capo to 6/8 grooves, arpeggios, barres, and the 190 BPM Muted Chuck Boss.'}
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="font-mono text-2xl font-bold text-[var(--accent)]">{progressPct}%</div>
              <div className="text-xs text-[var(--text-muted)]">
                {completedCount}/{LESSONS.length} {lang === 'vi' ? 'chặng' : 'milestones'}
              </div>
            </div>
          </div>
        </div>

        <div
          className="mt-4 h-2.5 w-full overflow-hidden rounded-full"
          style={{ backgroundColor: 'var(--bg-secondary)' }}
        >
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${progressPct === 0 ? 0 : Math.max(progressPct, 4)}%`,
              background: 'linear-gradient(90deg, var(--accent), #10b981)',
            }}
          />
        </div>

        {/* Active Milestone Resume Bar + Chapter Toggle Action */}
        <div
          className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-4"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex min-w-0 flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
            {completedCount === LESSONS.length ? (
              <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-500">
                <Trophy className="h-4 w-4 shrink-0" />
                <span>
                  {lang === 'vi'
                    ? 'Xuất sắc! Bạn đã hoàn thành trọn vẹn 22/22 chặng & Final Boss!'
                    : 'Congratulations! You completed all 22/22 milestones & the Final Boss!'}
                </span>
              </span>
            ) : (
              <>
                <span className="font-semibold text-[var(--text-muted)]">
                  {lang === 'vi' ? 'Chặng đang học dở:' : 'Current milestone:'}
                </span>
                <span className="truncate font-semibold text-[var(--text-primary)]">
                  {lang === 'vi'
                    ? `Chương ${currentMilestone.chapter} · Chặng ${currentMilestone.day}: ${t(currentMilestone.title, lang)}`
                    : `Ch.${currentMilestone.chapter} · Step ${currentMilestone.day}: ${t(currentMilestone.title, lang)}`}
                </span>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleResumeCurrent}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-1.5 text-xs font-semibold text-white shadow-sm transition-transform hover:scale-[1.02]"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>
                {completedCount === LESSONS.length
                  ? lang === 'vi'
                    ? 'Xem lại Final Boss'
                    : 'View Final Boss'
                  : lang === 'vi'
                  ? 'Học tiếp chặng đang dở'
                  : 'Continue Current Step'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleToggleAllChapters}
              className="cursor-pointer rounded-full border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
            >
              {allExpanded
                ? lang === 'vi'
                  ? 'Thu gọn tất cả'
                  : 'Collapse all'
                : lang === 'vi'
                ? 'Mở tất cả chương'
                : 'Expand all'}
            </button>
          </div>
        </div>
      </section>

      {/* === 6-CHAPTER ACCORDION ROADMAP (22 MILESTONES) === */}
      <section className="space-y-4">
        {chapterGroups.map((group) => {
          const isOpen = Boolean(expandedChapters[group.info.chapter]);
          const isFinalChapter = group.info.chapter === 6;

          return (
            <div
              key={group.info.chapter}
              className={`studio-card overflow-hidden rounded-3xl border transition-colors ${
                isFinalChapter && (bossUnlocked || bossConquered)
                  ? bossConquered
                    ? 'border-emerald-500/60'
                    : 'border-amber-400/70'
                  : ''
              }`}
              style={
                !(isFinalChapter && (bossUnlocked || bossConquered))
                  ? { borderColor: 'var(--border-subtle)' }
                  : undefined
              }
            >
              {/* Chapter Accordion Header */}
              <button
                type="button"
                onClick={() => toggleChapter(group.info.chapter)}
                aria-expanded={isOpen}
                className="flex w-full cursor-pointer flex-wrap items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-black/[0.02] dark:hover:bg-white/[0.02]"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-0.5 font-mono text-xs font-bold ${
                        group.isChapterComplete
                          ? 'bg-emerald-500/15 text-emerald-500'
                          : isFinalChapter
                          ? 'bg-amber-500/15 text-amber-500'
                          : 'bg-[var(--accent-soft)] text-[var(--accent)]'
                      }`}
                    >
                      {group.isChapterComplete && <CheckCircle2 className="h-3.5 w-3.5" />}
                      {!group.isChapterComplete && isFinalChapter && <Crown className="h-3.5 w-3.5" />}
                      <span>
                        {lang === 'vi' ? `CHƯƠNG ${group.info.chapter}` : `CHAPTER ${group.info.chapter}`}
                      </span>
                    </span>

                    <span className="font-mono text-xs text-[var(--text-muted)]">
                      {lang === 'vi'
                        ? `Chặng ${group.firstDay}–${group.lastDay}`
                        : `Steps ${group.firstDay}–${group.lastDay}`}
                    </span>

                    {group.isCurrentChapter && (
                      <span className="rounded-full bg-[var(--accent)]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent)]">
                        {lang === 'vi' ? 'Đang học' : 'In Progress'}
                      </span>
                    )}

                    {isFinalChapter && bossUnlocked && !bossConquered && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500 px-2.5 py-0.5 text-[11px] font-bold text-white">
                        <Crown className="h-3 w-3" />
                        <span>{lang === 'vi' ? 'Boss Đã Mở Khóa' : 'Boss Unlocked'}</span>
                      </span>
                    )}
                  </div>

                  <h3 className="font-display text-2xl leading-tight">
                    {t(group.info.title, lang)}
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {t(group.info.subtitle, lang)}
                  </p>
                </div>

                {/* Per-Chapter Mini Progress Bar & Chevron */}
                <div className="flex shrink-0 items-center gap-3.5">
                  <div className="w-28 space-y-1 text-right sm:w-32">
                    <div className="flex items-center justify-between font-mono text-xs">
                      <span className="text-[var(--text-muted)]">
                        {group.doneCount}/{group.totalCount}
                      </span>
                      <span
                        className={`font-bold ${
                          group.isChapterComplete ? 'text-emerald-500' : 'text-[var(--accent)]'
                        }`}
                      >
                        {group.pct}%
                      </span>
                    </div>
                    <div
                      className="h-1.5 w-full overflow-hidden rounded-full"
                      style={{ backgroundColor: 'var(--bg-secondary)' }}
                    >
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${group.pct}%`,
                          backgroundColor: group.isChapterComplete ? '#10b981' : 'var(--accent)',
                        }}
                      />
                    </div>
                  </div>

                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-full border transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    style={{
                      backgroundColor: 'var(--bg-secondary)',
                      borderColor: 'var(--border-subtle)',
                    }}
                  >
                    <ChevronDown className="h-4 w-4 text-[var(--text-secondary)]" />
                  </span>
                </div>
              </button>

              {/* Accordion Body: Milestones Grid */}
              {isOpen && (
                <div
                  className="grid gap-4 border-t p-5 md:grid-cols-2 lg:grid-cols-3"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  {group.steps.map((lesson) => {
                    const isDone = completedSet.has(lesson.id);
                    const linkedSong = lesson.linkedSongId
                      ? songMap.get(lesson.linkedSongId) ?? null
                      : null;

                    return (
                      <LessonCard
                        key={lesson.id}
                        lesson={lesson}
                        lang={lang}
                        isDone={isDone}
                        isCurrent={lesson.id === currentMilestone.id}
                        bossUnlocked={bossUnlocked}
                        bossConquered={bossConquered}
                        nonBossDoneCount={nonBossDoneCount}
                        nonBossTotalCount={nonBossLessons.length}
                        linkedSong={linkedSong}
                        onToggleComplete={onToggleComplete}
                        onNavigate={onNavigate}
                      />
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </section>
    </div>
  );
};
