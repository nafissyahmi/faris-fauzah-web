'use client';

import { useState } from 'react';
import { wedding } from '@/config/wedding';
import { useLang } from '@/lib/i18n';
import { Backdrop } from '../Backdrop';
import { BottomNav } from '../BottomNav';
import { Icon } from '../Icon';
import { LangToggle } from '../LangToggle';
import { MonogramMenu } from '../MonogramMenu';

export function QrClient({ url, svg }: { url: string; svg: string }) {
  const { t } = useLang();
  const [copied, setCopied] = useState(false);
  const display = url.replace(/^https?:\/\//, '');

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = url;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }

  return (
    <div className="min-h-dvh flex flex-col justify-between bg-surface max-w-md mx-auto p-lg short:pt-md pb-nav relative overflow-x-hidden">
      <div className="print-hidden absolute inset-0 pointer-events-none">
        <Backdrop opacity="opacity-45" scrim="bg-surface/65" />
      </div>

      <div className="relative z-30 pb-sm flex items-start justify-between print-hidden">
        <MonogramMenu active="qr" />
        <LangToggle />
      </div>

      <main className="flex-1 flex flex-col items-center justify-center relative z-10 gap-md short:gap-sm">
        <div className="w-full bg-surface/95 border border-outline-burgundy rounded-2xl px-6 py-7 short:py-5 shadow-md flex flex-col items-center text-center print-plain">
          <p className="font-label text-[13px] uppercase tracking-[0.22em] text-secondary font-bold">{t.guestAccessQr}</p>
          <h1 className="font-headline font-semibold text-couple-name-mobile text-on-surface mt-1">{wedding.couple}</h1>
          <p className="font-headline text-headline-sm text-muted mt-0.5">{t.scanToShare}</p>

          <div className="relative mt-7 mb-4 short:mt-6 short:mb-3 p-4 short:p-3 bg-white border-2 border-primary rounded-xl shadow-sm print-plain">
            <div className="absolute -top-5 left-1/2 -translate-x-1/2 w-10 h-10 rounded-full bg-secondary text-on-secondary border-2 border-surface shadow-md flex items-center justify-center font-couple text-[14px]">
              {wedding.monogram}
            </div>
            <div
              className="w-52 h-52 short:w-44 short:h-44 tiny:w-36 tiny:h-36 pt-1 flex items-center justify-center [&>svg]:w-full [&>svg]:h-full"
              role="img"
              aria-label={t.qrAria}
              dangerouslySetInnerHTML={{ __html: svg }}
            />
          </div>

          <div className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-matcha-mist border border-outline mt-1">
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="min-w-0 flex-1 inline-flex items-center gap-1.5 font-label text-[12px] font-bold text-on-surface underline truncate hover:text-secondary transition-colors"
            >
              <Icon name="link" className="text-[16px] shrink-0 text-secondary" />
              <span className="truncate">{display}</span>
              <Icon name="open_in_new" className="text-[14px] shrink-0 text-secondary print-hidden" />
            </a>
            <button
              type="button"
              onClick={copy}
              aria-live="polite"
              className="shrink-0 px-3 py-1.5 rounded-full bg-secondary text-on-secondary font-label text-[11px] font-bold hover:bg-on-primary transition-colors print-hidden"
            >
              {copied ? t.copied : t.copy}
            </button>
          </div>
        </div>
      </main>

      <div className="print-hidden">
        <BottomNav active="qr" />
      </div>
    </div>
  );
}
