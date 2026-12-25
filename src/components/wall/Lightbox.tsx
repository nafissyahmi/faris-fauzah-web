'use client';

import { useEffect, useRef, useState } from 'react';
import { relativeTime, tagLabel, useLang } from '@/lib/i18n';
import type { WallPost } from '@/lib/types';
import { Icon } from '../Icon';
import { closeDialog, openDialog } from '@/lib/dialog';

export function Lightbox({ post, index, onClose }: { post: WallPost | null; index: number; onClose: () => void }) {
  const { t, lang } = useLang();
  const ref = useRef<HTMLDialogElement>(null);
  const [i, setI] = useState(index);
  const touchX = useRef<number | null>(null);

  useEffect(() => {
    setI(index);
    const d = ref.current;
    if (!d) return;
    if (post && !d.open) openDialog(d);
    if (!post && d.open) closeDialog(d);
  }, [post, index]);

  if (!post) return <dialog ref={ref} onClose={onClose} />;
  const n = post.photos.length;
  const photo = post.photos[Math.min(i, n - 1)];
  const go = (delta: number) => setI((cur) => (cur + delta + n) % n);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && ref.current && closeDialog(ref.current)}
      className="rounded-xl bg-surface text-on-surface border border-outline p-0 max-w-sm w-[calc(100%-2rem)] shadow-2xl overflow-hidden"
    >
      <div
        className="relative bg-on-primary"
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current === null || n < 2) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
          touchX.current = null;
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={photo.id} src={photo.displayUrl} alt={post.guestName} className="w-full max-h-[62vh] supports-[height:1dvh]:max-h-[62dvh] object-contain" />
        <button type="button" onClick={() => ref.current && closeDialog(ref.current)} aria-label={t.closePreview} className="absolute top-3 right-3 w-9 h-9 rounded-full bg-surface/90 backdrop-blur-md text-on-surface flex items-center justify-center shadow-sm">
          <Icon name="close" className="text-[18px]" />
        </button>
        {n > 1 && (
          <>
            <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-surface/90 backdrop-blur-md font-label text-label-sm font-bold tabular-nums">
              {Math.min(i, n - 1) + 1} / {n}
            </span>
            <button type="button" onClick={() => go(-1)} aria-label={t.prevPhoto} className="absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-surface/90 backdrop-blur-md text-on-surface flex items-center justify-center shadow-sm">
              <Icon name="chevron_left" className="text-[22px]" />
            </button>
            <button type="button" onClick={() => go(1)} aria-label={t.nextPhoto} className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-surface/90 backdrop-blur-md text-on-surface flex items-center justify-center shadow-sm">
              <Icon name="chevron_right" className="text-[22px]" />
            </button>
          </>
        )}
      </div>
      <div className="p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="font-headline text-headline-sm text-on-surface truncate">{post.guestName}</p>
          <span className="font-label text-label-sm text-muted shrink-0">{relativeTime(post.createdAt, t)}</span>
        </div>
        <p className="font-label text-label-sm text-secondary font-bold mt-0.5">{tagLabel(post.tag, lang)}</p>
        {post.wish && <p className="text-body-md text-muted mt-1.5">{post.wish}</p>}
      </div>
    </dialog>
  );
}
