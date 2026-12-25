'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLang } from '@/lib/i18n';

export type TourStep = { target: string; title: string; desc: string };

const DONE_KEY = 'wedding_wall_tour_done';

export function tourAlreadyDone() {
  try {
    return localStorage.getItem(DONE_KEY) === 'true';
  } catch {
    return true;
  }
}

/** Step-by-step spotlight tour. `step` < 0 means closed. */
export function Tour({ steps, step, setStep }: { steps: TourStep[]; step: number; setStep: (n: number) => void }) {
  const { t } = useLang();
  const spotRef = useRef<HTMLDivElement>(null);
  const tipRef = useRef<HTMLElement>(null);
  const arrowRef = useRef<HTMLDivElement>(null);
  const [below, setBelow] = useState(true);
  const open = step >= 0 && step < steps.length;

  const close = useCallback(() => {
    try {
      localStorage.setItem(DONE_KEY, 'true');
    } catch {}
    setStep(-1);
  }, [setStep]);

  const position = useCallback(() => {
    if (!open) return;
    const target = document.getElementById(steps[step].target);
    const spot = spotRef.current;
    const tip = tipRef.current;
    const arrow = arrowRef.current;
    if (!target || !spot || !tip || !arrow) return;

    const rect = target.getBoundingClientRect();
    const pad = 6;
    Object.assign(spot.style, {
      top: `${rect.top - pad}px`,
      left: `${rect.left - pad}px`,
      width: `${rect.width + pad * 2}px`,
      height: `${rect.height + pad * 2}px`,
    });

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const tipRect = tip.getBoundingClientRect();
    const tipW = tipRect.width || Math.min(312, vw - 24);
    const tipH = tipRect.height || 180;
    const gap = 16;
    const spaceBelow = vh - rect.bottom - pad;
    const spaceAbove = rect.top - pad;
    const placeBelow = spaceBelow >= tipH + gap || spaceBelow >= spaceAbove;

    let top = placeBelow ? rect.bottom + pad + gap : rect.top - pad - gap - tipH;
    top = Math.max(12, Math.min(vh - tipH - 12, top));
    const centerX = rect.left + rect.width / 2;
    const left = Math.max(12, Math.min(vw - tipW - 12, centerX - tipW / 2));
    tip.style.top = `${top}px`;
    tip.style.left = `${left}px`;
    arrow.style.left = `${Math.max(18, Math.min(tipW - 32, centerX - left - 7))}px`;
    setBelow(placeBelow);
  }, [open, step, steps]);

  useLayoutEffect(() => {
    if (!open) return;
    const target = document.getElementById(steps[step].target);
    target?.scrollIntoView({ block: 'nearest', behavior: 'auto' });
    position();
    const raf = requestAnimationFrame(position);
    tipRef.current?.focus();
    return () => cancelAnimationFrame(raf);
  }, [open, step, steps, position]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('resize', position);
    window.addEventListener('scroll', position, { passive: true });
    window.addEventListener('keydown', onKey);
    document.fonts?.ready.then(position);
    return () => {
      window.removeEventListener('resize', position);
      window.removeEventListener('scroll', position);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, position, close]);

  if (!open) return null;
  const s = steps[step];
  const last = step === steps.length - 1;

  return (
    <>
      <div aria-hidden="true">
        <div id="tour-spotlight" ref={spotRef} />
      </div>
      <aside
        ref={tipRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="tour-title"
        aria-describedby="tour-desc"
        tabIndex={-1}
        className="fixed z-50 w-[min(312px,calc(100vw-24px))] bg-surface border-2 border-secondary rounded-2xl p-md shadow-xl text-left outline-none"
      >
        <div
          ref={arrowRef}
          aria-hidden="true"
          className={`absolute w-3.5 h-3.5 bg-surface border-secondary rotate-45 ${below ? '-top-2 border-t-2 border-l-2' : '-bottom-2 border-r-2 border-b-2'}`}
        />
        <div className="flex items-center justify-between gap-sm mb-xs">
          <span className="font-label text-label-sm text-secondary font-semibold">
            {step + 1} {t.tourOf} {steps.length}
          </span>
          <button type="button" onClick={close} aria-label={t.tourSkipLabel} className="min-h-[48px] px-sm font-label text-label-sm text-muted hover:text-on-surface underline font-bold">
            {t.tourSkip}
          </button>
        </div>
        <h2 id="tour-title" className="font-headline text-headline-sm text-on-surface mb-xs">
          {s.title}
        </h2>
        <p id="tour-desc" className="font-body text-body-md text-on-surface/90 mb-md">
          {s.desc}
        </p>
        <div className="flex items-center justify-between gap-sm">
          <button
            type="button"
            onClick={() => setStep(step - 1)}
            style={{ visibility: step === 0 ? 'hidden' : 'visible' }}
            className="min-h-[48px] px-md rounded-full border-2 border-secondary bg-surface text-on-surface font-label text-label-md hover:bg-surface-subtle font-bold"
          >
            {t.tourBack}
          </button>
          <button
            type="button"
            onClick={() => (last ? close() : setStep(step + 1))}
            className="min-h-[48px] px-lg rounded-full bg-secondary text-on-secondary border-2 border-secondary font-label text-label-md hover:bg-on-primary font-bold"
          >
            {last ? t.tourDone : t.tourNext}
          </button>
        </div>
      </aside>
    </>
  );
}
