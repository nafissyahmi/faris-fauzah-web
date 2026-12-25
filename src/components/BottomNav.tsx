'use client';

import Link from 'next/link';
import { useLang } from '@/lib/i18n';
import { useShare } from './share/ShareProvider';
import { Icon } from './Icon';
import { WallIcon } from './icons';
import { navHref, type NavKey } from './MonogramMenu';

type Variant = 'light' | 'dark' | 'compact';

/**
 * Floating pill navigation.
 * - light: guest pages; the active page expands with its label (on the wall, "Share a Moment" expands).
 * - dark: admin vault.
 * - compact: centered icon-only bar (upload progress / success screens).
 */
export function BottomNav({ active, variant = 'light', onNavigate }: { active?: NavKey; variant?: Variant; onNavigate?: () => void }) {
  const { t } = useLang();
  const { openPicker } = useShare();
  const dark = variant === 'dark';

  const iconBtn = `w-10 h-10 narrow:w-9 narrow:h-9 shrink-0 rounded-full flex items-center justify-center border active:scale-95 transition-all duration-state-change ${
    dark ? 'bg-white/10 text-primary border-primary/25 hover:bg-white/20' : 'bg-surface-subtle text-on-surface border-outline hover:bg-matcha-mist'
  }`;
  const expanded = `flex-1 min-w-0 inline-flex items-center justify-center gap-1.5 min-h-[42px] narrow:min-h-[38px] px-4 narrow:px-2.5 py-2 rounded-full font-label font-bold text-label-sm shadow-sm whitespace-nowrap transition-all duration-state-change ${
    dark ? 'bg-primary text-on-primary' : 'bg-secondary text-on-secondary hover:bg-on-primary active:scale-[0.98]'
  }`;

  const share = () => {
    onNavigate?.();
    openPicker();
  };

  const link = (key: NavKey, label: string, icon: React.ReactNode, extra = '', id?: string) => (
    <Link id={id} href={navHref[key]} aria-label={label} title={label} onClick={onNavigate} className={`${iconBtn} ${extra}`}>
      {icon}
    </Link>
  );

  const wallIcon = <WallIcon className="w-[18px] h-[18px]" strokeWidth={1.8} />;
  const detailsIcon = <Icon name="event" className="text-[18px]" />;
  const qrIcon = <Icon name="qr_code_2" className="text-[18px]" />;
  const adminIcon = <Icon name="lock" className="text-[18px]" />;
  const addIcon = <Icon name="add" className="text-[20px]" />;

  if (variant === 'compact') {
    return (
      <div className="fixed bottom-safe left-1/2 -translate-x-1/2 z-40 print-hidden">
        <nav aria-label="Primary bottom navigation" className="inline-flex items-center justify-center gap-2 p-1.5 rounded-full bg-surface/90 backdrop-blur-xl border border-outline shadow-lg">
          {link('wall', t.navWallLong, wallIcon)}
          <button type="button" aria-label={t.shareMoment} title={t.shareMoment} onClick={share} className={iconBtn}>
            {addIcon}
          </button>
          {link('details', t.navDetailsLong, detailsIcon)}
          {link('qr', t.navQrLong, qrIcon)}
          {link('admin', t.navAdmin, adminIcon, 'text-muted hover:text-on-surface')}
        </nav>
      </div>
    );
  }

  return (
    <div className="fixed bottom-safe left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-sm print-hidden">
      <nav
        aria-label="Primary bottom navigation"
        className={`flex items-center justify-between gap-1.5 narrow:gap-1 p-1.5 rounded-full backdrop-blur-xl border ${
          dark ? 'bg-on-primary/90 border-primary/40 shadow-xl' : 'bg-surface/90 border-outline shadow-lg'
        }`}
      >
        {active === 'wall' ? (
          <Link href="/" aria-label={t.navWallLong} aria-current="page" className="w-10 h-10 narrow:w-9 narrow:h-9 shrink-0 rounded-full bg-matcha-mist text-secondary flex items-center justify-center border border-outline-burgundy">
            {wallIcon}
          </Link>
        ) : (
          link('wall', t.navWallLong, wallIcon)
        )}

        {active === 'wall' ? (
          <button id="wall-share-btn" type="button" onClick={share} className={`${expanded} gap-1 px-3.5`}>
            {addIcon}
            <span className="narrow:hidden">{t.shareMoment}</span>
            <span className="hidden narrow:inline">{t.shareShort}</span>
          </button>
        ) : (
          <button type="button" aria-label={t.shareMoment} title={t.shareMoment} onClick={share} className={iconBtn}>
            {addIcon}
          </button>
        )}

        {active === 'details' ? (
          <Link href="/details" aria-current="page" className={expanded}>
            {detailsIcon}
            <span>{t.navDetails}</span>
          </Link>
        ) : (
          link('details', t.navDetailsLong, detailsIcon, '', 'nav-details-btn')
        )}

        {active === 'qr' ? (
          <Link href="/qr" aria-current="page" className={expanded}>
            {qrIcon}
            <span>{t.navQr}</span>
          </Link>
        ) : (
          link('qr', t.navQrLong, qrIcon)
        )}

        {active === 'admin' ? (
          <Link href="/admin" aria-current="page" className={expanded}>
            {adminIcon}
            <span>{t.navAdmin}</span>
          </Link>
        ) : (
          link('admin', t.navAdmin, adminIcon, dark ? '' : 'text-muted hover:text-on-surface')
        )}
      </nav>
    </div>
  );
}
