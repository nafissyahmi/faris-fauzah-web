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

function Photo({ post, index, className, onOpen }: { post: WallPost; index: number; className: string; onOpen: Props['onOpen'] }) {
  const photo = post.photos[index];
  return (
    <button type="button" onClick={() => onOpen(post, index)} className={`block overflow-hidden bg-surface-subtle ${className}`} aria-label={post.guestName}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={photo.thumbUrl} alt={post.wish ? `${post.guestName}: ${post.wish}` : post.guestName} loading="lazy" decoding="async" className="w-full h-full object-cover" />
    </button>
  );
}

export function PostCard({ post, fresh, onOpen, onToggleLike }: Props) {
  const { t, lang } = useLang();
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
              <Photo post={post} index={2} onOpen={onOpen} className="w-full h-full" />
              <span className="pointer-events-none absolute inset-0 bg-secondary/65 flex items-center justify-center font-label font-bold text-label-md text-on-secondary">
                {t.photosCount(n)}
              </span>
            </div>
          </div>
          <div className={`absolute top-3.5 left-3.5 ${chipClass} py-1`}>
            {tag} • {relativeTime(post.createdAt, t)}
          </div>
          <Heart post={post} onToggleLike={onToggleLike} className="absolute bottom-3 right-3.5 px-3 py-1.5" />
        </div>
        <div className="p-3.5">
          <div className="flex items-center justify-between gap-2">
            <p className="font-label font-bold text-label-md text-on-surface truncate">{post.guestName}</p>
            <span className="inline-flex items-center gap-1 font-label text-label-sm font-bold text-muted">
              <Icon name="photo_library" className="text-[14px]" />
              {n}
            </span>
          </div>
          {post.wish && <p className="text-body-md text-muted mt-0.5 text-balance">“{post.wish}”</p>}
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
          <div className={`absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 ${chipClass} py-1`}>
            <Icon name="photo_library" className="text-[14px]" />
            {t.photosCount(2)} • {tag}
          </div>
        </div>
        <div className="p-3.5 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="font-label font-bold text-label-md text-on-surface truncate">{post.guestName}</p>
            {post.wish && <p className="text-label-sm text-muted mt-0.5 truncate">{post.wish}</p>}
          </div>
          <Heart post={post} onToggleLike={onToggleLike} className="px-2.5 py-1 !shadow-none border border-outline shrink-0" />
        </div>
      </article>
    );
  }

  return (
    <article className={`col-span-1 rounded-lg bg-surface border border-outline overflow-hidden shadow-sm flex flex-col ${anim}`}>
      <div className="relative">
        <Photo post={post} index={0} onOpen={onOpen} className="w-full h-44" />
        <span className={`absolute top-2.5 left-2.5 max-w-[calc(100%-20px)] truncate pointer-events-none ${chipClass}`}>{tag}</span>
        <Heart post={post} onToggleLike={onToggleLike} className="absolute bottom-2.5 right-2.5 px-2.5 py-1" />
      </div>
      <div className="p-3">
        <p className="font-label font-bold text-label-md text-on-surface truncate">{post.guestName}</p>
        <p className="text-label-sm text-muted mt-0.5 truncate">{post.wish || relativeTime(post.createdAt, t)}</p>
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
