import React, { useEffect, useState } from 'react';
import { Scale } from 'lucide-react';
import { AppTab, Language, ThemeMode } from './types/guitar';
import { LESSONS } from './data/lessons';
import { UI_TEXT, t } from './i18n/translations';
import { Navbar } from './components/layout/Navbar';
import { DisclaimerModal } from './components/layout/DisclaimerModal';
import { LearnView } from './components/learn/LearnView';
import { PracticeView } from './components/practice/PracticeView';
import { ChordLabView } from './components/chordlab/ChordLabView';
import { TunerView } from './components/tuner/TunerView';

const STORAGE_KEYS = {
  theme: 'guitarguider_theme',
  lang: 'guitarguider_lang',
  progress: 'guitarguider_completed_lessons',
};

const VALID_LESSON_IDS = new Set(LESSONS.map((l) => l.id));

export function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('learn');
  const [selectedSongId, setSelectedSongId] = useState<string>('olivia-drivers-license');
  const [selectedChordId, setSelectedChordId] = useState<string>('G');
  const [startKeyboardMode, setStartKeyboardMode] = useState(false);
  const [selectedSpeedPct, setSelectedSpeedPct] = useState<number>(100);
  const [disclaimerOpen, setDisclaimerOpen] = useState(false);

  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.theme);
    return saved === 'light' ? 'light' : 'dark';
  });

  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.lang);
    return saved === 'en' ? 'en' : 'vi';
  });

  const [completedLessons, setCompletedLessons] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.progress);
      if (!saved) return [];
      const parsed = JSON.parse(saved) as string[];
      return Array.isArray(parsed) ? parsed.filter((id) => VALID_LESSON_IDS.has(id)) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem(STORAGE_KEYS.theme, theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.lang, lang);
  }, [lang]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.progress, JSON.stringify(completedLessons));
  }, [completedLessons]);

  const handleNavigate = (
    tab: AppTab,
    options?: { songId?: string; chordId?: string; keyboardMode?: boolean; speedPct?: number }
  ) => {
    if (options?.songId) setSelectedSongId(options.songId);
    if (options?.chordId) setSelectedChordId(options.chordId);
    if (tab === 'practice') {
      setSelectedSpeedPct(options?.speedPct ?? 100);
    }
    setStartKeyboardMode(Boolean(options?.keyboardMode));
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleLessonComplete = (id: string) => {
    setCompletedLessons((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        lang={lang}
        onToggleLang={() => setLang((prev) => (prev === 'vi' ? 'en' : 'vi'))}
        onOpenDisclaimer={() => setDisclaimerOpen(true)}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-6 sm:px-6 sm:pt-8">
        {activeTab === 'learn' && (
          <LearnView
            lang={lang}
            theme={theme}
            completedLessons={completedLessons}
            onToggleComplete={handleToggleLessonComplete}
            onNavigate={handleNavigate}
          />
        )}

        {activeTab === 'practice' && (
          <PracticeView
            lang={lang}
            theme={theme}
            initialSongId={selectedSongId}
            initialKeyboardMode={startKeyboardMode}
            initialSpeedPct={selectedSpeedPct}
            onInspectChord={(chordId) => handleNavigate('chords', { chordId })}
          />
        )}

        {activeTab === 'chords' && (
          <ChordLabView lang={lang} theme={theme} initialChordId={selectedChordId} />
        )}

        {activeTab === 'tuner' && <TunerView lang={lang} theme={theme} />}
      </main>

      {/* Educational & Non-Commercial Copyright Disclaimer Footer */}
      <footer
        className="mt-auto border-t py-6 text-xs"
        style={{
          backgroundColor: 'var(--bg-secondary)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6">
          <div className="max-w-3xl space-y-1">
            <div className="inline-flex items-center gap-1.5 font-semibold text-[var(--accent)]">
              <Scale className="h-3.5 w-3.5" />
              <span>{t(UI_TEXT.disclaimer.badge, lang)}</span>
            </div>
            <p className="leading-relaxed text-[var(--text-secondary)]">
              {t(UI_TEXT.disclaimer.footerShort, lang)}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setDisclaimerOpen(true)}
            className="shrink-0 cursor-pointer rounded-full border px-4 py-1.5 font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-strong)',
            }}
          >
            {t(UI_TEXT.disclaimer.readMore, lang)}
          </button>
        </div>
      </footer>

      <DisclaimerModal
        open={disclaimerOpen}
        onClose={() => setDisclaimerOpen(false)}
        lang={lang}
      />
    </div>
  );
}

export default App;
