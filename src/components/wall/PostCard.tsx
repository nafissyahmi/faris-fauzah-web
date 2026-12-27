'use client';

import { relativeTime, tagLabel, useLang } from '@/lib/i18n';
import type { WallPost } from '@/lib/types';
import { Icon } from '../Icon';

type Props = {
  post: WallPost;
  fresh: boolean;
  onOpen: (post: WallPost, index: number) => void;
  onToggleLike: (post: WallPost) => void;
};

const chipClass = 'px-2.5 py-0.5 rounded-full bg-surface/90 backdrop-blur-md text-on-surface font-label text-label-sm font-bold shadow-sm';

/** Same on every post: the group tag in the top left corner, the photo count in the top right. */
function Corners({ tag, n, inset }: { tag: string; n: number; inset: string }) {
  const { t } = useLang();
  return (
    <div className={`pointer-events-none absolute ${inset} flex items-start justify-between gap-1.5`}>
      <span className={`min-w-0 truncate ${chipClass} py-1`}>{tag}</span>
      <span className={`shrink-0 inline-flex items-center gap-1 ${chipClass} py-1`} aria-label={t.photosCount(n)}>
        <Icon name="photo_library" className="text-[14px]" />
        <span className="tabular-nums">{n}</span>
      </span>
    </div>
  );
}

/** Same on every post: name, wish, then when it was posted. */
function Caption({ post, wishLines }: { post: WallPost; wishLines: 'one' | 'full' }) {
  const { t } = useLang();
  return (
    <div className="min-w-0">
      <p className="font-label font-bold text-label-md text-on-surface truncate">{post.guestName}</p>
      {post.wish && (
        <p className={`text-label-sm text-muted mt-0.5 ${wishLines === 'one' ? 'truncate' : 'break-words'}`}>{post.wish}</p>
      )}
      <p className="font-label text-label-sm text-muted/80 mt-0.5 truncate">{relativeTime(post.createdAt, t)}</p>
    </div>
  );
}

function Heart({ post, onToggleLike, className }: { post: WallPost; onToggleLike: Props['onToggleLike']; className: string }) {
  const { t } = useLang();
  return (
    <button
      type="button"
      aria-label={t.likePhoto}
      aria-pressed={post.liked}
      onClick={(e) => {
        e.stopPropagation();
        onToggleLike(post);
      }}
      className={`inline-flex items-center gap-1 rounded-full font-label text-label-sm font-bold shadow-sm active:scale-95 transition-all duration-state-change ${
        post.liked ? 'bg-secondary text-on-secondary' : 'bg-surface/90 backdrop-blur-md text-on-surface'
      } ${className}`}
    >
      <Icon name="favorite" filled={post.liked} className={`text-[14px] ${post.liked ? 'text-on-secondary' : 'text-secondary'}`} />
      <span className="tabular-nums">{post.likeCount}</span>
    </button>
  );
}

function Photo({ post, index, className, onOpen, dim = false }: { post: WallPost; index: number; className: string; onOpen: Props['onOpen']; dim?: boolean }) {
  const photo = post.photos[index];
  return (
    <button type="button" onClick={() => onOpen(post, index)} className={`block overflow-hidden bg-surface-subtle ${className}`} aria-label={post.guestName}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={photo.thumbUrl} alt={post.wish ? `${post.guestName}: ${post.wish}` : post.guestName} loading="lazy" decoding="async" className="w-full h-full object-cover" style={dim ? { filter: 'brightness(0.5)' } : undefined} />
    </button>
  );
}

export function PostCard({ post, fresh, onOpen, onToggleLike }: Props) {
  const { lang } = useLang();
  const n = post.photos.length;
  const tag = tagLabel(post.tag, lang);
  const anim = fresh ? 'anim-card-in' : '';

  if (n >= 3) {
    return (
      <article className={`col-span-2 rounded-lg bg-surface border border-outline overflow-hidden shadow-sm ${anim}`}>
        <div className="relative p-1.5 pb-0">
          <div className="grid grid-cols-3 grid-rows-2 gap-1.5 h-56 rounded-md overflow-hidden">
            <Photo post={post} index={0} onOpen={onOpen} className="col-span-2 row-span-2 w-full h-full" />
            <Photo post={post} index={1} onOpen={onOpen} className="col-span-1 row-span-1 w-full h-full" />
            <div className="relative col-span-1 row-span-1">
              <Photo post={post} index={2} onOpen={onOpen} className="w-full h-full" dim={n > 3} />
              {n > 3 && (
                // The total is already in the top right corner; this shows how many more open on tap.
                <span className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center font-headline font-semibold text-headline-sm" style={{ color: '#fff', textShadow: '0 1px 4px rgba(0,0,0,0.6)' }}>
                  +{n - 3}
                </span>
              )}
            </div>
          </div>
          <Corners tag={tag} n={n} inset="top-3.5 left-3.5 right-3.5" />
        </div>
        <div className="p-3.5 flex items-center justify-between gap-2">
          <Caption post={post} wishLines="full" />
          <Heart post={post} onToggleLike={onToggleLike} className="px-2.5 py-1 !shadow-none border border-outline shrink-0" />
        </div>
      </article>
    );
  }

  if (n === 2) {
    return (
      <article className={`col-span-2 rounded-lg bg-surface border border-outline overflow-hidden shadow-sm ${anim}`}>
        <div className="relative p-1.5 pb-0">
          <div className="grid grid-cols-2 gap-1.5 h-44 rounded-md overflow-hidden">
            <Photo post={post} index={0} onOpen={onOpen} className="w-full h-full" />
            <Photo post={post} index={1} onOpen={onOpen} className="w-full h-full" />
          </div>
          <Corners tag={tag} n={n} inset="top-3.5 left-3.5 right-3.5" />
        </div>
        <div className="p-3.5 flex items-center justify-between gap-2">
          <Caption post={post} wishLines="one" />
          <Heart post={post} onToggleLike={onToggleLike} className="px-2.5 py-1 !shadow-none border border-outline shrink-0" />
        </div>
      </article>
    );
  }

  return (
    <article className={`col-span-1 rounded-lg bg-surface border border-outline overflow-hidden shadow-sm flex flex-col ${anim}`}>
      <div className="relative">
        <Photo post={post} index={0} onOpen={onOpen} className="w-full h-44" />
        <Corners tag={tag} n={n} inset="top-2.5 left-2.5 right-2.5" />
        <Heart post={post} onToggleLike={onToggleLike} className="absolute bottom-2.5 right-2.5 px-2.5 py-1" />
      </div>
      <div className="p-3">
        <Caption post={post} wishLines="one" />
      </div>
    </article>
  );
}

export function WishTile({ post }: { post: WallPost }) {
  const { lang } = useLang();
  return (
    <article className="col-span-2 rounded-lg bg-matcha-mist border border-outline-burgundy p-4 flex items-center justify-between gap-4">
      <div className="min-w-0">
        <span className="inline-block px-2.5 py-0.5 rounded-full bg-surface border border-outline font-label text-label-sm font-bold text-secondary mb-1.5">
          {tagLabel(post.tag, lang)}
        </span>
        <p className="font-headline text-headline-sm text-on-matcha-mist mt-0.5 break-words">“{post.wish}”</p>
        <p className="font-label font-bold text-label-sm text-muted mt-2">— {post.guestName}</p>
      </div>
      <div className="w-12 h-12 rounded-full bg-surface flex items-center justify-center shrink-0 text-secondary shadow-sm border border-outline">
        <Icon name="auto_awesome" className="text-[22px]" />
      </div>
    </article>
  );
}
