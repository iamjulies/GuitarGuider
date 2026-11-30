import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Clock,
  Disc3,
  Keyboard,
  Mic,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { AppTab, CameraPreset, Language, ThemeMode } from '../../types/guitar';
import { LESSONS } from '../../data/lessons';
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
    options?: { songId?: string; chordId?: string; keyboardMode?: boolean }
  ) => void;
}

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

  const heroChord = CHORDS[heroChordId] ?? CHORDS.G;
  const progressPct = Math.round((completedLessons.length / LESSONS.length) * 100);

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
    <div className="space-y-10 pb-12">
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
            {['Olivia Rodrigo', 'Billie Eilish', 'Gracie Abrams', 'Capo + Open Chords'].map((tag) => (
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

      {/* === BEGINNER PROGRESS TRACKER === */}
      <section className="studio-card rounded-3xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-3xl tracking-tight">
              {t(UI_TEXT.learn.progressLabel, lang)}
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              {lang === 'vi'
                ? 'Hoàn thành 5 bước ngắn để tự tin đệm hát những bài acoustic US-UK đầu tiên.'
                : 'Complete 5 bite-sized milestones to confidently accompany your first US-UK acoustic songs.'}
            </p>
          </div>
          <div className="text-right">
            <div className="font-mono text-2xl font-bold text-[var(--accent)]">{progressPct}%</div>
            <div className="text-xs text-[var(--text-muted)]">
              {completedLessons.length}/{LESSONS.length} {lang === 'vi' ? 'chặng' : 'milestones'}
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
              width: `${Math.max(progressPct, 4)}%`,
              background: 'linear-gradient(90deg, var(--accent), #10b981)',
            }}
          />
        </div>
      </section>

      {/* === 5-DAY INTERACTIVE ROADMAP === */}
      <section className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {LESSONS.map((lesson) => {
          const isDone = completedLessons.includes(lesson.id);
          const linkedSong = lesson.linkedSongId
            ? SONGS.find((s) => s.id === lesson.linkedSongId)
            : null;

          return (
            <article
              key={lesson.id}
              className="studio-card flex flex-col justify-between rounded-3xl p-6 transition-transform hover:-translate-y-0.5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 font-mono text-xs font-semibold text-[var(--accent)]">
                    {lang === 'vi' ? `CHẶNG ${lesson.day}` : `STEP ${lesson.day}`}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)]">
                    <Clock className="h-3.5 w-3.5" />
                    {lesson.durationMin} min
                  </span>
                </div>

                <h3 className="mt-4 font-display text-2xl leading-snug">
                  {t(lesson.title, lang)}
                </h3>
                <p className="mt-1 text-xs font-medium text-[var(--accent)]">
                  {t(lesson.subtitle, lang)}
                </p>

                <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {t(lesson.summary, lang)}
                </p>

                <ul className="mt-4 space-y-2 border-t pt-3 text-xs text-[var(--text-secondary)]" style={{ borderColor: 'var(--border-subtle)' }}>
                  {lesson.tips.map((tip, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                      <span>{t(tip, lang)}</span>
                    </li>
                  ))}
                </ul>

                {lesson.practiceChords && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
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

              <div className="mt-6 flex items-center justify-between gap-2 border-t pt-4" style={{ borderColor: 'var(--border-subtle)' }}>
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
                    })
                  }
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[var(--bg-secondary)] px-3.5 py-1.5 text-xs font-semibold transition-colors hover:bg-[var(--accent)] hover:text-white"
                >
                  <span>{t(UI_TEXT.learn.openLessonPractice, lang)}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
};
