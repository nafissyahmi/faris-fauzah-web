'use client';

import { useLang } from '@/lib/i18n';
import { Backdrop } from '../Backdrop';
import { BottomNav } from '../BottomNav';
import { Icon } from '../Icon';
import { LangToggle } from '../LangToggle';
import { MonogramMenu } from '../MonogramMenu';
import type { ShareItem } from './ShareProvider';

type Props = {
  items: ShareItem[];
  name: string;
  failed: boolean;
  onCancel: () => void;
  onRetry: () => void;
  onClose: () => void;
};

export function UploadProgress({ items, name, failed, onCancel, onRetry, onClose }: Props) {
  const { t } = useLang();
  const done = items.filter((i) => i.status === 'done').length;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-surface anim-fade-in">
      <div className="min-h-dvh flex flex-col bg-surface max-w-md mx-auto relative overflow-x-hidden pb-nav">
        <Backdrop />

        <header className="relative z-30 px-page-x pt-md tiny:pt-sm flex items-center justify-between gap-sm">
          <MonogramMenu active="wall" />
          <LangToggle id="lang-toggle-upload" />
        </header>

        <main className="flex-1 px-page-x py-md flex flex-col items-center justify-center gap-4 short:gap-3 relative z-10" aria-live="polite" aria-busy={!failed}>
          <div className="text-center space-y-1.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface/85 backdrop-blur-md border border-outline text-secondary font-label font-bold text-label-sm shadow-sm">
              {t.uploadedOf(done, items.length)}
            </span>
            <h1 className="font-headline text-display-lg-mobile text-on-surface tracking-tight">
              {failed ? t.uploadErrorTitle : t.savingToWall}
            </h1>
            <p className="font-body text-body-md text-muted max-w-[270px] mx-auto text-balance">
              {failed ? t.uploadErrorBody : t.syncingBy(name)}
            </p>
          </div>

          <section className="w-full max-w-[320px] rounded-xl bg-surface/90 backdrop-blur-xl border border-outline shadow-md p-3.5 space-y-2.5 max-h-[46vh] supports-[height:1dvh]:max-h-[46dvh] tiny:max-h-[34vh] tiny:supports-[height:1dvh]:max-h-[34dvh] overflow-y-auto no-scrollbar">
            {items.map((it, idx) => {
              const thumb = it.prepared?.previewUrl;
              const img = thumb ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={thumb} alt={t.photoN(idx + 1)} className="w-11 h-11 rounded-md object-cover shrink-0" />
              ) : (
                <span className="w-11 h-11 rounded-md bg-matcha-mist text-secondary flex items-center justify-center shrink-0">
                  <Icon name="image" className="text-[20px]" />
                </span>
              );

              if (it.status === 'done') {
                return (
                  <div key={it.key} className="flex items-center gap-3 p-2 rounded-lg bg-matcha-mist/70 border border-outline/60">
                    {img}
                    <div className="flex-1 min-w-0">
                      <p className="font-label font-bold text-label-md text-on-surface truncate">{t.photoN(idx + 1)}</p>
                      <p className="font-label text-label-sm text-secondary font-semibold">{t.savedToWall}</p>
                    </div>
                    <span className="w-7 h-7 rounded-full bg-secondary text-on-secondary flex items-center justify-center shrink-0">
                      <Icon name="check" className="text-[16px]" />
                    </span>
                  </div>
                );
              }
              if (it.status === 'uploading') {
                const pct = Math.round(it.progress * 100);
                return (
                  <div key={it.key} className="flex items-center gap-3 p-2 rounded-lg bg-surface border border-secondary/50 shadow-sm">
                    {img}
                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-label font-bold text-label-md text-on-surface truncate">{t.photoN(idx + 1)}</p>
                        <span className="font-label font-bold text-label-sm text-secondary tabular-nums">{pct}%</span>
                      </div>
                      <div
                        className="relative w-full h-1.5 rounded-full bg-surface-subtle overflow-hidden"
                        role="progressbar"
                        aria-valuenow={pct}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={t.photoN(idx + 1)}
                      >
                        <div className="h-full rounded-full bg-secondary transition-[width] duration-500" style={{ width: `${pct}%` }} />
                        <div className="absolute inset-y-0 left-0 w-1/3 bg-white/40 anim-queue-sweep" />
                      </div>
                      {it.note && (
                        <p className="font-label text-label-sm text-muted flex items-center gap-1">
                          <Icon name="schedule" className="text-[14px]" />
                          {it.note === 'offline' ? t.uploadWaitingSignal : t.uploadRetrying}
                        </p>
                      )}
                    </div>
                  </div>
                );
              }
              return (
                <div key={it.key} className="flex items-center gap-3 p-2 rounded-lg bg-surface-subtle/60 border border-outline/40 opacity-75">
                  {img}
                  <div className="flex-1 min-w-0">
                    <p className="font-label font-bold text-label-md text-on-surface truncate">{t.photoN(idx + 1)}</p>
                    <p className={`font-label text-label-sm ${it.status === 'failed' ? 'text-error font-semibold' : 'text-muted'}`}>
                      {it.status === 'failed' ? t.uploadFailed : t.waitingInQueue}
                    </p>
                  </div>
                  <span className={`w-7 h-7 rounded-full border flex items-center justify-center shrink-0 ${it.status === 'failed' ? 'border-error text-error' : 'border-outline text-muted'}`}>
                    <Icon name={it.status === 'failed' ? 'error' : 'schedule'} className="text-[16px]" />
                  </span>
                </div>
              );
            })}
          </section>

          {failed ? (
            <div className="flex items-center gap-2">
              <button type="button" onClick={onClose} className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-5 py-2 rounded-full bg-surface/85 backdrop-blur-md border border-outline text-on-surface font-label font-semibold text-label-sm shadow-sm hover:bg-matcha-mist">
                {t.backToWall}
              </button>
              <button type="button" onClick={onRetry} className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-5 py-2 rounded-full bg-secondary text-on-secondary font-label font-bold text-label-sm shadow-sm hover:bg-on-primary">
                <Icon name="refresh" className="text-[16px]" />
                {t.tryAgain}
              </button>
            </div>
          ) : (
            <button type="button" onClick={onCancel} className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-5 py-2 rounded-full bg-surface/85 backdrop-blur-md border border-outline text-on-surface font-label font-semibold text-label-sm shadow-sm hover:bg-matcha-mist active:scale-95 transition-all duration-state-change">
              <Icon name="close" className="text-[16px]" />
              <span>{t.cancelUpload}</span>
            </button>
          )}
        </main>

        {failed && <BottomNav variant="compact" onNavigate={onClose} />}
      </div>
    </div>
  );
}
