'use client';

import { useLang } from '@/lib/i18n';
import { Icon } from '../Icon';

export function GuideButton({ open, onClick }: { open: boolean; onClick: () => void }) {
  const { t } = useLang();
  return (
    <button
      type="button"
      aria-label={t.replayTour}
      aria-expanded={open}
      onClick={onClick}
      className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-full bg-surface/85 backdrop-blur-md border border-outline text-secondary shadow-sm hover:bg-matcha-mist active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary transition-all duration-state-change"
    >
      <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" aria-hidden="true" />
      <Icon name="help" className="text-[18px]" />
      <span className="font-label font-bold text-label-sm uppercase tracking-wide">{t.guide}</span>
    </button>
  );
}
