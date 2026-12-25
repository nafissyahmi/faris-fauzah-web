'use client';

import { useEffect, useRef, useState } from 'react';
import { limits, standardTags, tagLabels } from '@/config/wedding';
import { useLang } from '@/lib/i18n';
import { Icon } from '../Icon';

/** "Add Your Group" pop-up for a custom "Posted From" tag. */
export function CustomTagDialog({ onClose, onSave }: { onClose: () => void; onSave: (tag: string) => void }) {
  const { t } = useLang();
  const [value, setValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  const save = () => {
    const v = value.replace(/\s+/g, ' ').trim();
    if (!v) return;
    // Typing "Family" etc. picks the built-in group instead of making a duplicate.
    const match = standardTags.find((k) => [k, tagLabels[k].en, tagLabels[k].bm].some((x) => x.toLowerCase() === v.toLowerCase()));
    onSave(match ?? v);
  };

  return (
    <div className="fixed inset-0 z-[60] bg-secondary/55 backdrop-blur-[2px] flex items-center justify-center px-5 anim-fade-in" onClick={onClose}>
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="popup-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[350px] rounded-xl bg-surface text-on-surface border border-outline shadow-2xl p-5 space-y-4"
      >
        <header className="flex items-center justify-between gap-3">
          <div>
            <p className="font-label text-label-sm uppercase tracking-widest text-muted font-bold">{t.postedFrom}</p>
            <h2 id="popup-title" className="font-headline text-headline-sm text-on-surface mt-0.5">
              {t.addYourGroup}
            </h2>
          </div>
          <button type="button" onClick={onClose} aria-label={t.closePopup} className="w-9 h-9 -mr-1.5 -mt-1 text-on-surface flex items-center justify-center hover:text-secondary transition-colors">
            <Icon name="close" className="text-[22px]" />
          </button>
        </header>

        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="custom-tag-field" className="font-label font-bold text-label-sm text-on-surface">
                {t.whoFrom}
              </label>
              <span className="font-label text-label-sm text-muted tabular-nums">
                {value.length} / {limits.tagMax}
              </span>
            </div>
            <input
              ref={inputRef}
              id="custom-tag-field"
              type="text"
              maxLength={limits.tagMax}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder={t.tagPlaceholder}
              className="w-full rounded-md bg-matcha-mist border border-outline px-3.5 py-2.5 text-body-md text-on-surface placeholder:text-muted focus:border-secondary focus:ring-1 focus:ring-secondary"
            />
            <p className="text-label-sm text-muted">{t.tagHelper}</p>
          </div>

          <div className="space-y-2">
            <span className="font-label font-bold text-label-sm text-muted block">{t.quickSuggestions}</span>
            <div className="flex flex-wrap gap-2">
              {t.tagSuggestions
                .filter((s) => s.length <= limits.tagMax)
                .map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setValue(s)}
                    className="px-3 py-1 rounded-full bg-matcha-mist border border-outline text-on-matcha-mist font-label font-bold text-label-sm hover:bg-primary transition-colors"
                  >
                    {s}
                  </button>
                ))}
            </div>
          </div>

          <div className="flex items-center gap-2.5 pt-1">
            <button type="button" onClick={onClose} className="px-5 py-2.5 min-h-[44px] rounded-full bg-matcha-mist border border-outline text-on-matcha-mist font-label font-bold text-label-sm hover:bg-primary transition-colors">
              {t.cancel}
            </button>
            <button
              type="submit"
              disabled={!value.trim()}
              className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-5 py-2.5 rounded-full bg-secondary text-on-secondary font-label font-bold text-label-sm shadow-sm hover:bg-on-primary active:scale-[0.98] transition-all disabled:opacity-60"
            >
              <Icon name="add" className="text-[16px]" />
              <span>{t.addTag}</span>
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
