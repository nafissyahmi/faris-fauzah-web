'use client';

import { useEffect, useMemo, useState } from 'react';
import { wedding } from '@/config/wedding';
import { useLang } from '@/lib/i18n';
import { Backdrop } from '../Backdrop';
import { Icon } from '../Icon';
import { CameraIcon, GalleryIcon, LaceCorner } from '../icons';
import { LangToggle } from '../LangToggle';
import { MonogramMenu } from '../MonogramMenu';
import { useShare } from '../share/ShareProvider';
import { Tour, tourAlreadyDone, type TourStep } from '../Tour';
import { GuideButton } from './GuideButton';

export function EmptyWall() {
  const { t } = useLang();
  const { openCamera, openPicker } = useShare();
  const [step, setStep] = useState(-1);

  const steps: TourStep[] = useMemo(
    () => [
      { target: 'lang-toggle', title: t.tourLangTitle, desc: t.tourLangDesc },
      { target: 'monogram-menu', title: t.tourMenuTitle, desc: t.tourMenuDesc },
      { target: 'empty-frame-card', title: t.tourFrameTitle, desc: t.tourFrameDesc },
      { target: 'btn-camera-target', title: t.tourCameraTitle, desc: t.tourCameraDesc },
      { target: 'btn-gallery-target', title: t.tourGalleryTitle, desc: t.tourGalleryDesc },
      { target: 'privacy-note', title: t.tourPrivacyTitle, desc: t.tourPrivacyDesc },
    ],
    [t],
  );

  // First visit: walk the guest through the page once.
  useEffect(() => {
    if (!tourAlreadyDone()) {
      const id = setTimeout(() => setStep(0), 600);
      return () => clearTimeout(id);
    }
  }, []);

  return (
    <div className="min-h-dvh flex flex-col bg-surface max-w-md mx-auto relative overflow-x-hidden">
      <Backdrop />
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-surface/55 via-surface/25 to-transparent backdrop-blur-[2px] pointer-events-none" />

      <header className="relative z-30 px-page-x pt-md tiny:pt-sm flex items-center justify-between gap-sm">
        <MonogramMenu active="wall" />
        <div className="flex items-center gap-xs">
          <GuideButton open={step >= 0} onClick={() => setStep(0)} />
          <LangToggle />
        </div>
      </header>

      <main className="flex-1 px-page-x py-lg short:py-sm flex flex-col items-center justify-center gap-md short:gap-sm text-center relative z-10">
        <LaceCorner className="top-3 left-3" />
        <LaceCorner className="top-3 right-3 rotate-90" />
        <LaceCorner className="bottom-3 left-3 -rotate-90" />
        <LaceCorner className="bottom-3 right-3 rotate-180" />

        <div className="flex flex-col items-center gap-xs w-full relative z-10 px-sm py-xs">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-6 -inset-y-5 -z-10 backdrop-blur-[3px]"
            style={{
              background:
                'radial-gradient(ellipse 72% 68% at 50% 50%, rgba(255,255,255,0.72) 0%, rgba(255,255,255,0.42) 48%, rgba(255,255,255,0) 80%)',
              WebkitMaskImage: 'radial-gradient(ellipse 72% 68% at 50% 50%, #000 30%, transparent 80%)',
              maskImage: 'radial-gradient(ellipse 72% 68% at 50% 50%, #000 30%, transparent 80%)',
            }}
          />
          <p className="font-headline font-semibold text-[clamp(31px,8.5vw,40px)] tiny:text-[28px] leading-[1.2] tracking-[-0.5px] text-on-surface whitespace-nowrap">
            {wedding.couple}
          </p>
          <h1 dir="rtl" lang="ar" className="font-arabic font-bold text-[clamp(24px,6.8vw,32px)] tiny:text-[22px] leading-relaxed tiny:leading-normal text-on-surface mt-xs tiny:mt-0 whitespace-nowrap">
            بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
          </h1>
        </div>

        <div aria-hidden="true" className="w-[140px] mx-auto flex items-center justify-center gap-2.5 my-0.5 relative z-10">
          <span className="flex-1 h-px bg-secondary/40 rounded-full" />
          <svg viewBox="0 0 16 16" className="w-3.5 h-3.5 text-secondary/75 shrink-0" fill="currentColor">
            <path d="M8 1L9.9 6.1L15 8L9.9 9.9L8 15L6.1 9.9L1 8L6.1 6.1L8 1Z" />
          </svg>
          <span className="flex-1 h-px bg-secondary/40 rounded-full" />
        </div>

        {/* Ghost frames behind the "Be the first" frame */}
        <div className="w-full max-w-xs relative py-xs flex items-center justify-center z-10">
          <div aria-hidden="true" className="w-40 h-48 short:h-40 tiny:h-32 bg-surface border border-outline rounded-md p-xs -rotate-6 -translate-x-14 opacity-70 absolute shadow-sm flex flex-col gap-xs">
            <div className="w-full flex-1 rounded-sm bg-surface-subtle border border-dotted border-outline" />
            <div className="h-2.5 w-2/3 rounded-full bg-outline/60" />
          </div>
          <div aria-hidden="true" className="w-40 h-48 short:h-40 tiny:h-32 bg-surface border border-outline rounded-md p-xs rotate-6 translate-x-14 opacity-70 absolute shadow-sm flex flex-col gap-xs">
            <div className="w-full flex-1 rounded-sm bg-surface-subtle border border-dotted border-outline" />
            <div className="h-2.5 w-1/2 rounded-full bg-outline/60" />
          </div>

          <button
            id="empty-frame-card"
            type="button"
            onClick={openPicker}
            className="w-64 bg-surface border-2 border-outline-burgundy rounded-lg p-xs relative z-10 shadow-lg text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
          >
            <span className="w-full min-h-[224px] short:min-h-[172px] tiny:min-h-[128px] bg-matcha-mist border-2 border-dashed border-secondary/60 rounded-md px-md py-5 short:py-3 tiny:py-2 flex flex-col items-center justify-center gap-xs text-center">
              <span className="w-12 h-12 tiny:w-9 tiny:h-9 rounded-full bg-secondary text-on-secondary flex items-center justify-center shadow-sm anim-shimmer-sparkle">
                <Icon name="auto_awesome" className="text-[24px]" />
              </span>
              <span className="font-headline text-headline-sm text-on-matcha-mist">{t.frameTitle}</span>
              <span className="font-body text-body-md tiny:text-[14px] tiny:leading-5 text-on-matcha-mist">{t.frameSubtitle}</span>
            </span>
          </button>
        </div>

        <div className="w-full max-w-xs flex flex-col items-center gap-md mt-sm short:gap-sm short:mt-0 relative z-0">
          <div className="flex items-center justify-center gap-lg">
            <button
              id="btn-camera-target"
              type="button"
              onClick={openCamera}
              aria-label={t.takePhoto}
              title={t.takePhoto}
              className="w-16 h-16 tiny:w-14 tiny:h-14 inline-flex items-center justify-center rounded-full bg-secondary text-on-secondary border-[2.5px] border-on-primary shadow-[inset_0_1.5px_0_rgba(255,255,255,0.22),3px_4px_0_#241A06] hover:bg-on-primary active:translate-x-[2px] active:translate-y-[3px] active:shadow-[1px_1px_0_#241A06] motion-reduce:active:translate-x-0 motion-reduce:active:translate-y-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary transition-all duration-150 ease-out"
            >
              <CameraIcon className="w-7 h-6" />
            </button>
            <button
              id="btn-gallery-target"
              type="button"
              onClick={openPicker}
              aria-label={t.chooseGallery}
              title={t.chooseGallery}
              className="w-16 h-16 tiny:w-14 tiny:h-14 inline-flex items-center justify-center rounded-full bg-primary text-on-primary border-[2.5px] border-on-primary shadow-[inset_0_1.5px_0_rgba(255,255,255,0.45),3px_4px_0_#241A06] hover:bg-deep-wine active:translate-x-[2px] active:translate-y-[3px] active:shadow-[1px_1px_0_#241A06] motion-reduce:active:translate-x-0 motion-reduce:active:translate-y-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-all duration-150 ease-out"
            >
              <GalleryIcon className="w-7 h-6" />
            </button>
          </div>

          <div className="flex flex-col items-center gap-xs short:gap-0.5 mt-xs short:mt-0 w-full">
            <p id="privacy-note" className="font-body text-[clamp(11px,3.1vw,13.5px)] tracking-[-0.01em] leading-snug text-on-surface inline-flex items-center justify-center gap-[6px] text-center font-medium whitespace-nowrap">
              <Icon name="visibility" className="text-[17px] text-secondary shrink-0 leading-none" />
              <span>{t.privacy}</span>
            </p>
            <div className="font-body text-[clamp(10px,2.75vw,12px)] leading-snug text-secondary text-center flex flex-col items-center gap-0.5">
              <span className="whitespace-nowrap">{t.permission1}</span>
              <span className="whitespace-nowrap">{t.permission2}</span>
            </div>
          </div>
        </div>
      </main>

      <Tour steps={steps} step={step} setStep={setStep} />
    </div>
  );
}
