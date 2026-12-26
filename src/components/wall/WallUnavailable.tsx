'use client';

import { useLang } from '@/lib/i18n';
import { Backdrop } from '../Backdrop';
import { BottomNav } from '../BottomNav';
import { Icon } from '../Icon';
import { LangToggle } from '../LangToggle';
import { MonogramMenu } from '../MonogramMenu';

/** Shown instead of the empty welcome screen when the gallery could not be loaded at all. */
export function WallUnavailable({ retrying, onRetry }: { retrying: boolean; onRetry: () => void }) {
  const { t } = useLang();
  return (
    <div className="min-h-dvh flex flex-col bg-surface max-w-md mx-auto relative overflow-x-hidden pb-nav">
      <Backdrop />
      <header className="relative z-30 px-page-x pt-md tiny:pt-sm flex items-center justify-between gap-sm">
        <MonogramMenu active="wall" />
        <LangToggle />
      </header>

      <main className="flex-1 px-page-x py-lg flex flex-col items-center justify-center text-center relative z-10" aria-live="polite">
        <div className="w-full max-w-[340px] rounded-xl bg-surface/95 border border-outline shadow-lg p-6 space-y-4">
          <span className="mx-auto w-14 h-14 rounded-full bg-matcha-mist border border-outline-burgundy text-secondary flex items-center justify-center">
            <Icon name="wifi_off" className="text-[28px]" />
          </span>
          <div className="space-y-1.5">
            <h1 className="font-headline text-headline-sm text-on-surface">{t.wallOfflineTitle}</h1>
            <p className="font-body text-body-md text-muted">{t.wallOfflineBody}</p>
          </div>
          <button
            type="button"
            onClick={onRetry}
            disabled={retrying}
            className="w-full h-12 inline-flex items-center justify-center gap-2 rounded-full bg-secondary text-on-secondary font-label font-bold text-label-md shadow-sm disabled:opacity-70 active:scale-[0.98] transition-transform focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
          >
            <Icon name="refresh" className={`text-[20px] ${retrying ? 'animate-spin' : ''}`} />
            {t.tryAgain}
          </button>
        </div>
      </main>

      <BottomNav active="wall" />
    </div>
  );
}
