'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { wedding } from '@/config/wedding';
import { useLang } from '@/lib/i18n';
import { Icon } from './Icon';
import { WallIcon } from './icons';

export type NavKey = 'wall' | 'details' | 'qr' | 'admin';

export const navHref: Record<NavKey, string> = { wall: '/', details: '/details', qr: '/qr', admin: '/admin' };

export function MonogramMenu({ active, dark = false }: { active: NavKey; dark?: boolean }) {
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const items: { key: NavKey; label: string; icon: React.ReactNode }[] = [
    { key: 'wall', label: t.navWall, icon: <WallIcon className="w-5 h-5" /> },
    { key: 'details', label: t.navDetails, icon: <Icon name="event" className="text-[20px]" /> },
    { key: 'qr', label: t.navQr, icon: <Icon name="qr_code_2" className="text-[20px]" /> },
    { key: 'admin', label: t.navAdmin, icon: <Icon name="lock" className="text-[20px]" /> },
  ];

  const itemClass = (key: NavKey) => {
    const base = 'w-full py-sm px-xs rounded-lg flex flex-col items-center justify-center gap-xs text-center transition-colors duration-state-change ease-state-change';
    if (dark) {
      return key === active
        ? `${base} bg-primary/20 border border-primary/50 text-primary`
        : `${base} text-white/90 hover:bg-white/10`;
    }
    if (key === active) return `${base} bg-matcha-mist border border-outline-burgundy text-on-surface`;
    return key === 'admin'
      ? `${base} text-muted hover:bg-surface-subtle hover:text-on-surface`
      : `${base} text-on-surface hover:bg-surface-subtle`;
  };

  return (
    <div ref={ref} className="relative print-hidden">
      <div
        id="monogram-menu"
        className={`relative inline-flex items-center justify-center p-1.5 rounded-full backdrop-blur-md border-2 shadow-md ${
          dark ? 'bg-white/20 border-primary/65' : 'bg-white/55 border-white/95'
        }`}
      >
        {!dark && <span aria-hidden="true" className="absolute inset-0.5 rounded-full bg-white/70 blur-sm pointer-events-none" />}
        <button
          type="button"
          aria-label={open ? t.closeMenu : t.openMenu}
          aria-expanded={open}
          aria-controls="monogram-dropdown"
          onClick={() => setOpen((o) => !o)}
          className={`relative z-10 w-12 h-12 rounded-full flex items-center justify-center font-couple text-headline-sm tracking-tight transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${
            dark
              ? 'bg-primary text-on-primary border border-primary/80 hover:bg-deep-wine focus-visible:outline-primary'
              : 'bg-secondary text-on-secondary border border-outline-matcha hover:bg-on-primary focus-visible:outline-secondary'
          }`}
        >
          {wedding.monogram}
        </button>
      </div>

      {open && (
        <nav
          id="monogram-dropdown"
          aria-label="Primary wedding navigation"
          className={`absolute top-[76px] left-3 w-20 rounded-xl p-xs flex flex-col items-center gap-xs shadow-xl anim-fade-in ${
            dark ? 'bg-on-primary/95 border border-primary/30' : 'bg-surface/95 border border-outline backdrop-blur-md'
          }`}
        >
          {items.map((it) => (
            <Link
              key={it.key}
              href={navHref[it.key]}
              onClick={() => setOpen(false)}
              aria-current={it.key === active ? 'page' : undefined}
              className={itemClass(it.key)}
            >
              {it.icon}
              <span className="font-label text-label-sm">{it.label}</span>
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}
