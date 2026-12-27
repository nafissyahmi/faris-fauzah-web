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
 * - light: guest pages; the active page expands with its label. The + button sits in the middle and opens the photo picker.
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
  const expanded = `flex-1 min-w-0 inline-flex items-center justify-center gap-1.5 min-h-[42px] narrow:min-h-[38px] px-3 narrow:px-2 py-2 rounded-full [&>*:first-child]:shrink-0 [@media(max-width:389px)]:[&>*:first-child]:hidden [&>span:last-child]:truncate font-label font-bold text-label-sm shadow-sm whitespace-nowrap transition-all duration-state-change ${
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
  const addIcon = <Icon name="add" className="text-[22px]" />;
  // Centre + button: opens the phone's own chooser (take a photo or pick from the photo library).
  const plus = (id?: string) => (
    <button
      id={id}
      type="button"
      aria-label={t.shareMoment}
      title={t.shareMoment}
      onClick={share}
      className={`w-11 h-11 narrow:w-10 narrow:h-10 shrink-0 rounded-full flex items-center justify-center border-2 shadow-sm active:scale-95 transition-all duration-state-change ${
        dark ? 'bg-primary/15 text-primary border-primary/60 hover:bg-primary/25' : 'bg-surface text-secondary border-secondary hover:bg-matcha-mist'
      }`}
    >
      {addIcon}
    </button>
  );

  if (variant === 'compact') {
    return (
      <div className="fixed bottom-safe left-1/2 -translate-x-1/2 z-40 print-hidden">
        <nav aria-label="Primary bottom navigation" className="inline-flex items-center justify-center gap-2 p-1.5 rounded-full bg-surface/90 backdrop-blur-xl border border-outline shadow-lg">
          {link('wall', t.navWallLong, wallIcon)}
          {link('details', t.navDetailsLong, detailsIcon)}
          {plus()}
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
        {/* Two equal halves keep the + button exactly in the middle on every page. */}
        <div className="flex-1 basis-0 min-w-0 flex items-center justify-evenly gap-1.5 narrow:gap-1">
          {active === 'wall' ? (
            <Link
              href="/"
              aria-current="page"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={expanded}
            >
              {wallIcon}
              <span>{t.navWall}</span>
            </Link>
          ) : (
            link('wall', t.navWallLong, wallIcon)
          )}
        {active === 'details' ? (
          <Link href="/details" aria-current="page" className={expanded}>
            {detailsIcon}
            <span>{t.navDetails}</span>
          </Link>
        ) : (
          link('details', t.navDetailsLong, detailsIcon, '', 'nav-details-btn')
        )}
        </div>

        {plus('wall-share-btn')}

        <div className="flex-1 basis-0 min-w-0 flex items-center justify-evenly gap-1.5 narrow:gap-1">

        {active === 'qr' ? (
          <Link href="/qr" aria-current="page" className={expanded}>
            {qrIcon}
            <span>{t.navQr}</span>
          </Link>
        ) : (
          link('qr', t.navQrLong, qrIcon, '', 'nav-qr-btn')
        )}

        {active === 'admin' ? (
          <Link href="/admin" aria-current="page" className={expanded}>
            {adminIcon}
            <span>{t.navAdmin}</span>
          </Link>
        ) : (
          link('admin', t.navAdmin, adminIcon, dark ? '' : 'text-muted hover:text-on-surface', 'nav-admin-btn')
        )}
        </div>
      </nav>
    </div>
  );
}
