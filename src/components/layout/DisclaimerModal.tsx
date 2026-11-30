import React from 'react';
import { Scale, ShieldCheck, X } from 'lucide-react';
import { Language } from '../../types/guitar';
import { UI_TEXT, t } from '../../i18n/translations';

interface DisclaimerModalProps {
  open: boolean;
  onClose: () => void;
  lang: Language;
}

export const DisclaimerModal: React.FC<DisclaimerModalProps> = ({ open, onClose, lang }) => {
  if (!open) return null;

  const paragraphs = UI_TEXT.disclaimer.modalBody[lang];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="studio-card relative w-full max-w-xl rounded-3xl p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent)]">
          <Scale className="h-3.5 w-3.5" />
          <span>{t(UI_TEXT.disclaimer.badge, lang)}</span>
        </div>

        <h2 className="font-display text-3xl tracking-tight">{t(UI_TEXT.disclaimer.modalTitle, lang)}</h2>

        <div className="mt-4 space-y-3 text-sm leading-relaxed text-[var(--text-secondary)]">
          {paragraphs.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>

        <div
          className="mt-6 flex items-center justify-between gap-4 rounded-2xl border p-3.5 text-xs"
          style={{
            backgroundColor: 'var(--bg-secondary)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="flex items-center gap-2 text-[var(--text-secondary)]">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-500" />
            <span>
              {lang === 'vi'
                ? '100% phi thương mại · Âm thanh tổng hợp trực tiếp bằng Web Audio'
                : '100% Non-Commercial · Synthesized Client-Side Web Audio'}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 cursor-pointer rounded-full bg-[var(--accent)] px-4 py-1.5 text-xs font-semibold text-white transition-transform hover:scale-105"
          >
            {t(UI_TEXT.disclaimer.close, lang)}
          </button>
        </div>
      </div>
    </div>
  );
};
