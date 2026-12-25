'use client';

import { useLang } from '@/lib/i18n';

export function LangToggle({ dark = false, id = 'lang-toggle' }: { dark?: boolean; id?: string }) {
  const { lang, setLang, t } = useLang();
  const isBm = lang === 'bm';
  const btn = (on: boolean) =>
    `relative z-10 w-full h-full inline-flex items-center justify-center rounded-full text-label-sm font-label transition-colors duration-200 ${
      on ? `font-bold ${dark ? 'text-on-primary' : 'text-secondary'}` : dark ? 'text-primary/85' : 'text-on-secondary/80'
    }`;
  return (
    <div
      id={id}
      role="group"
      aria-label={t.langSwitch}
      className={`relative inline-grid grid-cols-2 items-center rounded-full border-2 shadow-sm p-[3px] w-[90px] h-[48px] shrink-0 print-hidden ${
        dark ? 'border-primary/65 bg-on-primary/70' : 'border-secondary bg-secondary'
      }`}
    >
      <span
        aria-hidden="true"
        style={{ transform: isBm ? 'translateX(42px)' : 'translateX(0px)' }}
        className={`pointer-events-none absolute top-[3px] bottom-[3px] left-[3px] w-[38px] rounded-full shadow-md transition-transform duration-200 ease-out ${
          dark ? 'bg-primary' : 'bg-surface'
        }`}
      />
      <button type="button" aria-pressed={!isBm} onClick={() => setLang('en')} className={btn(!isBm)}>
        EN
      </button>
      <button type="button" aria-pressed={isBm} onClick={() => setLang('bm')} className={btn(isBm)}>
        BM
      </button>
    </div>
  );
}
