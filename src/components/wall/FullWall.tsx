'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { limits, standardTags, wedding } from '@/config/wedding';
import { relativeTime, tagLabel, useLang } from '@/lib/i18n';
import type { WallPost, WallStats } from '@/lib/types';
import { Backdrop } from '../Backdrop';
import { BottomNav } from '../BottomNav';
import { Icon } from '../Icon';
import { LangToggle } from '../LangToggle';
import { MonogramMenu } from '../MonogramMenu';
import { Tour, tourAlreadyDone, type TourStep } from '../Tour';
import { GuideButton } from './GuideButton';
import { Lightbox } from './Lightbox';
import { PostCard, WishTile } from './PostCard';

type Props = {
  posts: WallPost[];
  stats: WallStats;
  freshIds: Set<string>;
  hasMore: boolean;
  loadingMore: boolean;
  loadMoreFailed: boolean;
  offline: boolean;
  onLoadMore: () => void;
  onToggleLike: (post: WallPost) => void;
};

const WISH_EVERY = 6;

export function FullWall({ posts, stats, freshIds, hasMore, loadingMore, loadMoreFailed, offline, onLoadMore, onToggleLike }: Props) {
  const { t, lang } = useLang();
  const [filter, setFilter] = useState('all');
  const [open, setOpen] = useState<{ id: string; index: number } | null>(null);
  const [step, setStep] = useState(-1);
  const [, setTick] = useState(0);
  const sentinel = useRef<HTMLDivElement>(null);

  // Keep "2m ago" labels fresh.
  useEffect(() => {
    const id = setInterval(() => setTick((n) => n + 1), 60000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!tourAlreadyDone()) {
      const id = setTimeout(() => setStep(0), 800);
      return () => clearTimeout(id);
    }
  }, []);

  // Infinite scroll.
  useEffect(() => {
    const el = sentinel.current;
    if (!el || !hasMore || loadMoreFailed) return;
    const io = new IntersectionObserver((entries) => entries[0].isIntersecting && onLoadMore(), { rootMargin: '600px' });
    io.observe(el);
    return () => io.disconnect();
  }, [hasMore, loadMoreFailed, onLoadMore]);

  const steps: TourStep[] = useMemo(
    () => [
      { target: 'lang-toggle', title: t.tourLangTitle, desc: t.tourLangDesc },
      { target: 'monogram-menu', title: t.tourMenuTitle, desc: t.tourMenuDesc },
      { target: 'wall-share-btn', title: t.tourShareTitle, desc: t.tourShareDesc },
      { target: 'filter-pills', title: t.tourFilterTitle, desc: t.tourFilterDesc },
      { target: 'nav-details-btn', title: t.tourDetailsTitle, desc: t.tourDetailsDesc },
    ],
    [t],
  );

  const filters = useMemo(() => {
    const custom = [...new Set(posts.map((p) => p.tag).filter((tg) => !standardTags.includes(tg as never)))];
    return ['all', ...standardTags, ...custom];
  }, [posts]);

  const visible = filter === 'all' ? posts : posts.filter((p) => p.tag === filter);
  const hero = posts[0];
  const avatars = stats.recentThumbs.slice(0, 3);

  // Sprinkle an editorial wish tile between cards.
  const cells: React.ReactNode[] = [];
  // It features the longest wish from the cards just above that only show it truncated (1–2 photo cards).
  const featured = new Set<string>();
  visible.forEach((post, i) => {
    cells.push(
      <PostCard key={post.id} post={post} fresh={freshIds.has(post.id)} onToggleLike={onToggleLike} onOpen={(p, index) => setOpen({ id: p.id, index })} />,
    );
    if ((i + 1) % WISH_EVERY === 0) {
      const wp = visible
        .slice(i + 1 - WISH_EVERY, i + 1)
        .filter((p) => p.photos.length < 3 && (p.wish?.length ?? 0) >= 12 && !featured.has(p.id))
        .sort((a, b) => (b.wish?.length ?? 0) - (a.wish?.length ?? 0))[0];
      if (wp) {
        featured.add(wp.id);
        cells.push(<WishTile key={`wish-${wp.id}`} post={wp} />);
      }
    }
  });

  const openPost = open ? posts.find((p) => p.id === open.id) ?? null : null;

  return (
    <div className="max-w-md mx-auto min-h-dvh relative overflow-x-hidden pb-nav bg-surface">
      <Backdrop opacity="opacity-35" scrim="bg-surface/65" />

      <header className="sticky top-0 z-30 px-4 pt-3 pb-1 flex items-center justify-between gap-2">
        <MonogramMenu active="wall" />
        <div className="flex items-center gap-2 pt-1">
          <GuideButton open={step >= 0} onClick={() => setStep(0)} />
          <LangToggle />
        </div>
      </header>

      <main className="relative z-10 px-4 pt-3 space-y-4">
        {offline && (
          <p role="status" className="flex items-center justify-center gap-1.5 rounded-full bg-surface/95 border border-outline px-3 py-1.5 font-label text-label-sm font-bold text-secondary shadow-sm">
            <Icon name="wifi_off" className="text-[16px]" />
            {t.wallReconnecting}
          </p>
        )}
        {stats.photoCount >= limits.galleryMaxPhotos && (
          <p role="status" className="flex items-center justify-center gap-1.5 rounded-lg bg-matcha-mist border border-outline-burgundy px-3 py-2 text-center font-label text-label-sm font-bold text-on-matcha-mist">
            <Icon name="photo_library" className="text-[16px] shrink-0" />
            {t.fullBanner}
          </p>
        )}
        {/* Hero */}
        <section className="relative rounded-xl overflow-hidden border border-outline-burgundy shadow-sm bg-secondary">
          {hero && (
            // eslint-disable-next-line @next/next/no-img-element
            // The small copy: this picture changes with every new post, and every open phone downloads it again.
            <img src={hero.photos[0].thumbUrl} alt={hero.guestName} className="w-full h-60 object-cover" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-secondary via-secondary/80 to-transparent" />
          <div className="absolute top-3.5 left-3.5 right-3.5 flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-surface/90 backdrop-blur-md text-on-surface font-label text-label-sm font-bold shadow-sm uppercase">
              {wedding.dateShort[lang]} • {wedding.venue}
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-matcha-mist/95 text-on-matcha-mist font-label text-label-sm font-bold shadow-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse" />
              {stats.photoCount} {t.live}
            </span>
          </div>
          <div className="absolute bottom-4 left-4 right-4 text-on-secondary">
            <p className="font-label text-label-sm uppercase tracking-widest text-matcha-mist font-bold mb-1">{t.heroEyebrow}</p>
            <h1 className="font-headline text-display-lg-mobile font-semibold leading-tight">{wedding.couple}</h1>
            <p className="text-body-md text-on-secondary/90 mt-1">{t.heroSubtitle}</p>
          </div>
        </section>

        {/* Social proof + filters */}
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg bg-matcha-mist border border-outline">
            <div className="flex items-center gap-2.5 min-w-0">
              {avatars.length > 0 && (
                <div className="hidden [@media(min-width:390px)]:flex -space-x-2 shrink-0">
                  {avatars.map((src) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={src} src={src} alt="" className="w-7 h-7 rounded-full object-cover ring-2 ring-matcha-mist" />
                  ))}
                </div>
              )}
              <div className="min-w-0">
                <p className="font-label font-bold text-label-md text-on-matcha-mist truncate">{t.guestsSharing(stats.postCount)}</p>
                <p className="font-label text-label-sm text-muted truncate">
                  {stats.lastPostAt && relativeTime(stats.lastPostAt, t) !== t.justNow
                    ? t.updatedAgo(relativeTime(stats.lastPostAt, t))
                    : t.updatedJustNow}
                </p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-secondary text-on-secondary font-label text-label-sm font-bold whitespace-nowrap shrink-0">
              {t.noAppNeeded}
            </span>
          </div>

          <div id="filter-pills" className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5" role="tablist" aria-label={t.filterPhotos}>
            {filters.map((f) => {
              const on = filter === f;
              return (
                <button
                  key={f}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => setFilter(f)}
                  className={`px-4 py-2 rounded-full font-label font-bold text-label-md whitespace-nowrap transition-all duration-state-change ${
                    on ? 'bg-secondary text-on-secondary border border-secondary' : 'bg-surface text-on-surface border border-outline hover:bg-matcha-mist'
                  }`}
                >
                  {f === 'all' ? t.allMoments : tagLabel(f, lang)}
                </button>
              );
            })}
          </div>
        </section>

        {/* Bento grid */}
        <section className="grid grid-cols-2 gap-3 grid-flow-row-dense">
          {cells}
          {!visible.length && (
            <p className="col-span-2 text-center text-body-md text-muted py-xl">{t.noPhotosInFilter}</p>
          )}
        </section>

        {hasMore && (
          <div ref={sentinel} className="py-md text-center font-label text-label-sm text-muted">
            {loadMoreFailed ? (
              <button
                type="button"
                onClick={onLoadMore}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-full border border-outline bg-surface text-secondary font-bold shadow-sm"
              >
                <Icon name="refresh" className="text-[18px]" />
                {t.loadMoreFailed}
              </button>
            ) : loadingMore ? (
              t.loadingMore
            ) : (
              ' '
            )}
          </div>
        )}
      </main>

      <BottomNav active="wall" />
      <Lightbox post={openPost} index={open?.index ?? 0} onClose={() => setOpen(null)} />
      <Tour steps={steps} step={step} setStep={setStep} />
    </div>
  );
}
