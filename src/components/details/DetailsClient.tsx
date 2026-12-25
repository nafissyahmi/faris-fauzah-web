'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { wedding, type TimelineItem } from '@/config/wedding';
import { useLang } from '@/lib/i18n';
import { Backdrop } from '../Backdrop';
import { BottomNav } from '../BottomNav';
import { Icon } from '../Icon';
import { LangToggle } from '../LangToggle';
import { MonogramMenu } from '../MonogramMenu';

type Status = 'done' | 'now' | 'next' | 'later';

/** Minutes since midnight in Malaysia time, or null when it isn't the wedding day. */
function weddingDayMinutes(now: Date): { day: 'before' | 'on' | 'after'; minutes: number } {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: wedding.timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '00';
  const date = `${get('year')}-${get('month')}-${get('day')}`;
  const minutes = Number(get('hour')) * 60 + Number(get('minute'));
  if (date < wedding.date) return { day: 'before', minutes };
  if (date > wedding.date) return { day: 'after', minutes };
  return { day: 'on', minutes };
}

const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

function statuses(items: TimelineItem[], now: Date | null): Status[] {
  if (!now) return items.map((_, i) => (i === 0 ? 'next' : 'later'));
  const { day, minutes } = weddingDayMinutes(now);
  if (day === 'after') return items.map(() => 'done');
  if (day === 'before') return items.map((_, i) => (i === 0 ? 'next' : 'later'));
  const out: Status[] = items.map((it) =>
    minutes >= toMin(it.end) ? 'done' : minutes >= toMin(it.start) ? 'now' : 'later',
  );
  const firstLater = out.indexOf('later');
  if (firstLater !== -1) out[firstLater] = 'next';
  return out;
}

export function DetailsClient() {
  const { t, lang } = useLang();
  // Rendered on the client so the statuses follow the guest's clock (in Malaysia time).
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(id);
  }, []);

  const items = wedding.timeline;
  const st = statuses(items, now);

  return (
    <div className="max-w-md mx-auto min-h-dvh relative overflow-x-hidden pb-nav bg-surface">
      <Backdrop opacity="opacity-25" scrim="bg-surface/75" />

      <header className="relative z-30 px-page-x pt-md flex items-center justify-between gap-sm">
        <MonogramMenu active="details" />
        <LangToggle />
      </header>

      <main className="relative z-10 px-4 pt-5 space-y-4">
        <section className="px-1">
          <p className="font-label text-label-sm uppercase tracking-widest text-secondary font-bold">
            {t.walimatulurus}
          </p>
          <h1 className="font-headline font-semibold text-couple-name-mobile text-on-surface mt-0.5">{wedding.couple}</h1>
          <p className="text-body-md text-muted mt-1 text-balance">
            {t.detailsLine(wedding.dateLong[lang], wedding.timeRange[lang], wedding.venue)}
          </p>
        </section>

        <section className="rounded-lg bg-surface border border-outline overflow-hidden shadow-sm">
          <a href={wedding.mapsUrl} target="_blank" rel="noopener noreferrer" aria-label={t.openInMaps} className="relative block h-44">
            <Image src="/images/venue-map-osm.png" alt={t.mapAlt} fill sizes="(max-width: 448px) 100vw, 448px" className="object-cover" />
            <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-surface/90 backdrop-blur-md text-on-surface font-label text-label-sm font-bold shadow-sm">
              {wedding.venueArea}
            </span>
            <span className="absolute bottom-1 right-1.5 px-1.5 rounded bg-surface/80 text-[9px] leading-[14px] text-muted">© OpenStreetMap</span>
          </a>
          <div className="p-4 flex items-center justify-between gap-3">
            <h2 className="font-headline text-headline-sm text-on-surface">{wedding.venue}</h2>
            <div className="flex items-center gap-2.5 shrink-0">
              <a
                href={wedding.wazeUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t.openInWaze}
                title="Waze"
                className="w-11 h-11 rounded-full bg-[#33CCFF] border-2 border-surface shadow-md ring-1 ring-outline flex items-center justify-center active:scale-95 transition-transform duration-state-change"
              >
                <img src="/images/waze.svg" alt="" width={24} height={24} className="w-6 h-6" />
              </a>
              <a
                href={wedding.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t.openInMaps}
                title="Google Maps"
                className="w-11 h-11 rounded-full bg-surface border-2 border-surface shadow-md ring-1 ring-outline flex items-center justify-center active:scale-95 transition-transform duration-state-change"
              >
                <img src="/images/google-maps.svg" alt="" width={17} height={24} className="h-6 w-auto" />
              </a>
            </div>
          </div>
        </section>

        <section className="rounded-lg bg-matcha-mist border border-outline-burgundy p-4 space-y-3.5">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-sm text-on-surface">{t.todaysTimeline}</h2>
            <span className="font-label text-label-sm text-secondary font-bold">{t.events(items.length)}</span>
          </div>
          <ol className="space-y-2.5">
            {items.map((it, i) => {
              const s = st[i];
              const isNow = s === 'now';
              return (
                <li
                  key={it.start + it.title.en}
                  aria-current={isNow ? 'step' : undefined}
                  className={`flex items-start gap-3 p-3 rounded-md bg-surface ${isNow ? 'border-2 border-secondary shadow-sm' : 'border border-outline'}`}
                >
                  <div className={`font-label text-label-sm font-bold pt-0.5 w-12 shrink-0 tabular-nums ${isNow ? 'text-secondary' : 'text-muted'}`}>
                    {it.start}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className={`font-label font-bold text-label-md ${isNow ? 'text-secondary' : 'text-on-surface'}`}>{it.title[lang]}</p>
                      {s === 'done' && <span className="px-2 py-0.5 rounded-full bg-matcha-mist text-muted font-label text-label-sm font-bold">{t.done}</span>}
                      {s === 'now' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-primary text-on-primary font-label text-label-sm font-bold">
                          <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse" />
                          {t.now}
                        </span>
                      )}
                      {s === 'next' && <span className="px-2 py-0.5 rounded-full bg-matcha-mist text-on-matcha-mist font-label text-label-sm font-bold">{t.next}</span>}
                    </div>
                    <p className="text-label-sm text-muted mt-0.5">{it.place[lang]}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

        <section id="contact" className="rounded-lg bg-surface border border-outline p-5 text-center space-y-3 shadow-sm">
          <span className="font-label text-label-sm text-muted tracking-widest uppercase font-bold block">{t.customWall}</span>
          <h2 className="font-headline text-headline-md text-on-surface text-balance">{t.wantThis}</h2>
          <p className="text-body-md text-muted max-w-xs mx-auto text-balance">{t.wantThisBody}</p>
          <div className="pt-1">
            <a
              href={`${wedding.whatsappUrl}?text=${encodeURIComponent(wedding.whatsappMessage)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full max-w-[268px] min-h-12 px-6 py-3 rounded-full bg-secondary text-on-secondary font-label font-bold text-label-md inline-flex items-center justify-center gap-2 shadow-sm hover:bg-on-primary active:scale-[0.98] transition-all duration-state-change"
            >
              <Icon name="chat" className="text-[18px]" />
              <span>{t.chatWhatsapp}</span>
            </a>
          </div>
        </section>
      </main>

      <BottomNav active="details" />
    </div>
  );
}
