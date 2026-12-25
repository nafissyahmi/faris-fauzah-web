'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { tagLabel, useLang } from '@/lib/i18n';
import { Backdrop } from '../Backdrop';
import { BottomNav } from '../BottomNav';
import { Icon } from '../Icon';
import { LangToggle } from '../LangToggle';
import { MonogramMenu } from '../MonogramMenu';
import type { ShareResult } from './ShareProvider';

/** Seconds before the guest is taken to the wall to see their post. */
const REDIRECT_SECONDS = 5;

const STACK = [
  '-rotate-[7deg] -translate-x-4 -translate-y-1.5',
  'rotate-[7deg] translate-x-4 -translate-y-2',
];

export function UploadSuccess({ result, onDone }: { result: ShareResult; onDone: () => void }) {
  const { t, lang } = useLang();
  const previews = result.previews;
  const front = previews[0];
  const back = previews.slice(1, 3);
  const router = useRouter();
  const pathname = usePathname();
  const [left, setLeft] = useState(REDIRECT_SECONDS);
  const gone = useRef(false);

  const goToWall = useCallback(() => {
    if (gone.current) return;
    gone.current = true;
    onDone();
    if (pathname !== '/') router.push('/');
    window.scrollTo({ top: 0 });
  }, [onDone, pathname, router]);

  useEffect(() => {
    const started = Date.now();
    const id = setInterval(() => {
      const remaining = REDIRECT_SECONDS - Math.floor((Date.now() - started) / 1000);
      if (remaining <= 0) {
        clearInterval(id);
        goToWall();
      } else setLeft(remaining);
    }, 250);
    return () => clearInterval(id);
  }, [goToWall]);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-surface anim-fade-in">
      <div className="min-h-dvh flex flex-col bg-surface max-w-md mx-auto relative overflow-x-hidden pb-nav-toast">
        <Backdrop />

        <header className="relative z-30 px-page-x pt-md tiny:pt-sm flex items-center justify-between gap-sm">
          <MonogramMenu active="wall" />
          <LangToggle id="lang-toggle-success" />
        </header>

        <main className="flex-1 px-page-x py-md flex flex-col items-center justify-center gap-5 short:gap-3 text-center relative z-10">
          <div className="space-y-2">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-secondary/35 bg-surface/80 text-secondary shadow-sm">
              <Icon name="check" className="text-[18px]" />
            </span>
            <h1 className="font-headline text-display-lg-mobile text-on-surface tracking-tight">{t.shared}</h1>
            <p className="font-body text-body-md text-muted max-w-[260px] mx-auto text-balance">{t.sharedBody}</p>
          </div>

          <div className="relative w-52 h-52 short:w-40 short:h-40 tiny:w-32 tiny:h-32 mx-auto my-1">
            {back.map((src, i) => (
              <div key={src} className={`absolute inset-0 rounded-xl overflow-hidden border-2 border-surface shadow-md bg-surface-subtle ${STACK[i]}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" className="w-full h-full object-cover" />
              </div>
            ))}
            <div className="relative z-10 w-full h-full rounded-xl overflow-hidden border-2 border-surface shadow-xl -rotate-[1deg] bg-surface-subtle flex items-center justify-center">
              {front ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={front} alt="" className="w-full h-full object-cover" />
              ) : (
                <Icon name="photo_library" className="text-[40px] text-secondary" />
              )}
            </div>
          </div>

          <blockquote className="space-y-1.5 px-4">
            {result.wish && (
              <p className="font-headline italic text-headline-sm text-on-surface text-balance">“{result.wish}”</p>
            )}
            <footer className="font-label text-label-sm text-muted tracking-wide">
              {result.name} • {tagLabel(result.tag, lang)}
            </footer>
          </blockquote>
        </main>

        {/* Countdown notice: tap to go now. */}
        <button
          type="button"
          onClick={goToWall}
          className="fixed bottom-nav-clear left-1/2 -translate-x-1/2 z-[55] w-[calc(100%-2rem)] max-w-[320px] rounded-2xl bg-secondary text-on-secondary shadow-xl overflow-hidden text-left anim-fade-in"
        >
          <span className="flex items-center gap-2.5 px-4 py-2.5">
            <Icon name="photo_library" className="text-[18px] shrink-0" />
            <span className="flex-1 min-w-0 font-label text-label-sm font-bold leading-snug" aria-live="polite">
              {t.redirectingIn(left)}
            </span>
            <span className="shrink-0 font-label text-[11px] font-bold underline opacity-90">{t.goNow}</span>
          </span>
          <span className="block h-1 w-full bg-white/15">
            <span className="block h-full bg-primary anim-toast-countdown" style={{ animationDuration: `${REDIRECT_SECONDS}s` }} />
          </span>
        </button>

        <BottomNav variant="compact" onNavigate={onDone} />
      </div>
    </div>
  );
}
