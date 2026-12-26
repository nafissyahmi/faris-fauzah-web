'use client';

import { useEffect, useRef } from 'react';
import { useLang } from '@/lib/i18n';
import { Icon } from '../Icon';

/** Shown instead of the photo picker once the gallery has reached its photo limit. */
export function GalleryFullDialog({ onClose }: { onClose: () => void }) {
  const { t } = useLang();
  const okRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    okRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[60] bg-secondary/55 backdrop-blur-[2px] flex items-center justify-center px-5 anim-fade-in" onClick={onClose}>
      <section
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="gallery-full-title"
        aria-describedby="gallery-full-body"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[350px] rounded-xl bg-surface text-on-surface border border-outline shadow-2xl p-5 space-y-4 text-center"
      >
        <span className="mx-auto w-12 h-12 rounded-full bg-secondary text-on-secondary flex items-center justify-center shadow-sm">
          <Icon name="photo_library" className="text-[24px]" />
        </span>
        <div className="space-y-1.5">
          <h2 id="gallery-full-title" className="font-headline text-headline-sm text-on-surface">
            {t.fullTitle}
          </h2>
          <p id="gallery-full-body" className="font-body text-body-md text-muted">
            {t.fullBody}
          </p>
        </div>
        <button
          ref={okRef}
          type="button"
          onClick={onClose}
          className="w-full h-12 rounded-full bg-secondary text-on-secondary font-label font-bold text-label-md shadow-sm active:scale-[0.98] transition-transform focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
        >
          {t.limitOk}
        </button>
      </section>
    </div>
  );
}
