import React from 'react';
import { BookOpen, Disc3, Guitar, Languages, Moon, Scale, Sliders, Sun } from 'lucide-react';
import { AppTab, Language, ThemeMode } from '../../types/guitar';
import { UI_TEXT, t } from '../../i18n/translations';

interface NavbarProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  lang: Language;
  onToggleLang: () => void;
  onOpenDisclaimer: () => void;
}

const NAV_ITEMS: { id: AppTab; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'learn', icon: BookOpen },
  { id: 'practice', icon: Disc3 },
  { id: 'chords', icon: Guitar },
  { id: 'tuner', icon: Sliders },
];

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onTabChange,
  theme,
  onToggleTheme,
  lang,
  onToggleLang,
  onOpenDisclaimer,
}) => {
  return (
    <header
      className="sticky top-0 z-40 border-b backdrop-blur-xl transition-colors"
      style={{
        backgroundColor: 'var(--bg-glass)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onTabChange('learn')}
          className="group flex cursor-pointer items-center gap-3 text-left"
        >
          <div
            className="flex h-10 w-10 items-center justify-center rounded-2xl text-white shadow-md transition-transform group-hover:scale-105"
            style={{
              background: 'linear-gradient(135deg, var(--accent), #9a4417)',
            }}
          >
            <Guitar className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-2xl leading-none tracking-tight">GuitarGuider</span>
              <span
                className="rounded-full border border-[var(--border)] bg-[var(--bg-soft)] px-2 py-0.5 font-mono text-[10px] font-semibold leading-none text-[var(--text-muted)]"
                title="Build version"
              >
                build63
              </span>
            </div>
            <div className="hidden whitespace-nowrap text-[11px] font-medium text-[var(--text-muted)] lg:block">
              {t(UI_TEXT.brandTagline, lang)}
            </div>
          </div>
        </button>

        {/* Main Nav Tabs (Desktop) */}
        <nav
          className="hidden shrink-0 items-center gap-1 rounded-full border p-1 md:flex"
          style={{
            backgroundColor: 'var(--bg-secondary)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          {NAV_ITEMS.map(({ id, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onTabChange(id)}
                className={`flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium transition-all lg:gap-2 lg:px-4 ${
                  active
                    ? 'bg-[var(--accent)] text-white shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{t(UI_TEXT.nav[id], lang)}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Controls: Lang + Theme + Disclaimer */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onToggleLang}
            title="Switch English / Vietnamese"
            className="flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors hover:border-[var(--accent)]"
            style={{
              backgroundColor: 'var(--bg-secondary)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <Languages className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span className="font-mono">{lang.toUpperCase()}</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            title={theme === 'dark' ? t(UI_TEXT.theme.light, lang) : t(UI_TEXT.theme.dark, lang)}
            className="flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors hover:border-[var(--accent)]"
            style={{
              backgroundColor: 'var(--bg-secondary)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-3.5 w-3.5 text-amber-400" />
                <span className="hidden lg:inline">{t(UI_TEXT.theme.light, lang)}</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5 text-[var(--accent)]" />
                <span className="hidden lg:inline">{t(UI_TEXT.theme.dark, lang)}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenDisclaimer}
            title={t(UI_TEXT.disclaimer.readMore, lang)}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
            style={{
              backgroundColor: 'var(--bg-secondary)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <Scale className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Mobile Bottom-style Horizontal Nav */}
      <div
        className="flex items-center justify-around border-t px-2 py-1.5 md:hidden"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        {NAV_ITEMS.map(({ id, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onTabChange(id)}
              className={`flex cursor-pointer flex-col items-center gap-0.5 rounded-xl px-3 py-1 text-[11px] font-medium transition-colors ${
                active ? 'text-[var(--accent)]' : 'text-[var(--text-secondary)]'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{t(UI_TEXT.nav[id], lang)}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
};
