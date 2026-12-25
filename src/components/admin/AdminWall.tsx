'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { relativeTime, tagLabel, useLang } from '@/lib/i18n';
import type { AdminPhoto } from '@/lib/types';
import { BottomNav } from '../BottomNav';
import { Icon } from '../Icon';
import { MonogramMenu } from '../MonogramMenu';
import { ConfirmDialog } from './ConfirmDialog';

function formatSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(0, Math.round(bytes / 1024))} KB`;
  if (bytes < 1024 ** 3) return `${Math.round(bytes / 1024 / 1024)} MB`;
  return `${(bytes / 1024 ** 3).toFixed(1)} GB`;
}

export function AdminWall({ initial, configured }: { initial: AdminPhoto[]; configured: boolean }) {
  const { t, lang } = useLang();
  const router = useRouter();
  const [photos, setPhotos] = useState(initial);
  const [filter, setFilter] = useState('all');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [confirm, setConfirm] = useState<AdminPhoto | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [zipping, setZipping] = useState(false);
  const [, setTick] = useState(0);
  const zipForm = useRef<HTMLFormElement>(null);

  const reload = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/photos', { cache: 'no-store' });
      if (res.status === 401) return router.refresh();
      if (!res.ok) return;
      const body = (await res.json()) as { photos: AdminPhoto[] };
      setPhotos(body.photos);
      const ids = new Set(body.photos.map((p) => p.id));
      setSelected((cur) => new Set([...cur].filter((id) => ids.has(id))));
    } catch {
      /* offline: keep what we have */
    }
  }, [router]);

  // New guest photos keep arriving during the event.
  useEffect(() => {
    const id = setInterval(() => {
      if (document.visibilityState === 'visible') reload();
      setTick((n) => n + 1);
    }, 30000);
    return () => clearInterval(id);
  }, [reload]);

  const tagCounts = useMemo(() => {
    const m = new Map<string, number>();
    for (const p of photos) m.set(p.tag, (m.get(p.tag) ?? 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [photos]);

  const visible = filter === 'all' ? photos : photos.filter((p) => p.tag === filter);
  const guests = useMemo(() => new Set(photos.map((p) => p.postId)).size, [photos]);
  const totalBytes = useMemo(() => photos.reduce((s, p) => s + p.sizeBytes, 0), [photos]);
  const count = selected.size;
  const allSelected = count > 0 && count === photos.length;

  const toggle = (id: string) =>
    setSelected((cur) => {
      const next = new Set(cur);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const selectAll = () => setSelected((cur) => new Set([...cur, ...visible.map((p) => p.id)]));
  const deselectAll = () => setSelected(new Set());

  async function doDelete() {
    if (!confirm) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/photos/${confirm.id}`, { method: 'DELETE' });
      if (res.status === 401) return router.refresh();
      if (res.ok) {
        const id = confirm.id;
        setPhotos((cur) => cur.filter((p) => p.id !== id));
        setSelected((cur) => {
          const next = new Set(cur);
          next.delete(id);
          return next;
        });
        setConfirm(null);
      }
    } finally {
      setDeleting(false);
    }
  }

  async function lock() {
    await fetch('/api/admin/logout', { method: 'POST' }).catch(() => {});
    router.refresh();
  }

  function download() {
    if (!count || !zipForm.current) return;
    zipForm.current.submit();
    // The browser handles the download; show feedback for a moment.
    setZipping(true);
    setTimeout(() => setZipping(false), 6000);
  }

  // Match "All" filter if the active custom tag disappears after deletions.
  useEffect(() => {
    if (filter !== 'all' && !photos.some((p) => p.tag === filter)) setFilter('all');
  }, [photos, filter]);

  return (
    <div className="min-h-dvh flex flex-col bg-secondary text-on-secondary max-w-md mx-auto relative overflow-x-hidden pb-nav">
      <div aria-hidden="true" className="fixed inset-0 bg-secondary -z-10" />
      <div aria-hidden="true" className="absolute -top-24 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full bg-primary/10 blur-3xl pointer-events-none" />

      <header className="sticky top-0 z-30 px-page-x pt-md pb-xs flex items-center justify-between gap-sm bg-secondary/85 backdrop-blur-md">
        <MonogramMenu active="admin" dark />
        <div className="flex items-center gap-2">
          <span className="font-label text-label-sm font-bold bg-primary/20 border border-primary/45 text-primary px-3 min-h-[42px] inline-flex items-center rounded-full tabular-nums">
            {t.photosPill(photos.length)}
          </span>
          <button
            type="button"
            onClick={lock}
            className="min-h-[42px] px-3.5 rounded-full border-2 border-primary/65 bg-on-primary/70 text-primary hover:bg-primary hover:text-on-primary font-label text-label-sm font-bold inline-flex items-center gap-1.5 transition-colors"
          >
            <Icon name="logout" className="text-[17px]" />
            {t.lock}
          </button>
        </div>
      </header>

      <section className="relative z-10 px-page-x pt-sm pb-xs flex flex-col gap-3">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar" role="tablist">
          {[['all', photos.length] as [string, number], ...tagCounts].map(([tag, n]) => {
            const on = filter === tag;
            return (
              <button
                key={tag}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => setFilter(tag)}
                className={`px-3.5 py-1.5 rounded-full font-label text-label-sm shrink-0 transition-colors ${
                  on ? 'bg-primary text-on-primary font-bold' : 'bg-white/10 border border-primary/25 text-white/85 hover:bg-white/15'
                }`}
              >
                {tag === 'all' ? t.all : tagLabel(tag, lang)} ({n})
              </button>
            );
          })}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-on-primary/65 border border-primary/30 px-4 py-3 flex items-center gap-3">
            <span className="w-9 h-9 rounded-full bg-primary/15 text-primary hidden [@media(min-width:360px)]:flex items-center justify-center shrink-0">
              <Icon name="group" className="text-[19px]" />
            </span>
            <div>
              <p className="font-title text-[18px] font-bold text-white leading-none tabular-nums whitespace-nowrap">{guests}</p>
              <p className="font-label text-[11px] text-primary/80 mt-0.5 whitespace-nowrap">{t.guestsShared}</p>
            </div>
          </div>
          <div className="rounded-2xl bg-on-primary/65 border border-primary/30 px-4 py-3 flex items-center gap-3">
            <span className="w-9 h-9 rounded-full bg-primary/15 text-primary hidden [@media(min-width:360px)]:flex items-center justify-center shrink-0">
              <Icon name="cloud_done" className="text-[19px]" />
            </span>
            <div>
              <p className="font-title text-[18px] font-bold text-white leading-none tabular-nums whitespace-nowrap">{formatSize(totalBytes)}</p>
              <p className="font-label text-[11px] text-primary/80 mt-0.5 whitespace-nowrap">{t.fullResArchive}</p>
            </div>
          </div>
        </div>
      </section>

      {count > 0 && (
        <section id="selection-bar" className="relative z-10 px-page-x pt-sm flex items-center justify-between gap-2 anim-fade-in">
          <div>
            <p className="font-label text-[11px] uppercase tracking-[0.18em] text-primary/85 font-bold">{t.coupleVault}</p>
            <h1 className="font-headline text-[22px] text-white leading-tight" aria-live="polite">{t.selectedCount(count)}</h1>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={selectAll}
              className={`px-3 py-1.5 rounded-full font-label text-label-sm transition-colors ${
                allSelected ? 'bg-primary text-on-primary font-bold' : 'border border-primary/45 bg-white/10 text-primary font-semibold hover:bg-white/20'
              }`}
            >
              {t.selectAll}
            </button>
            <button type="button" onClick={deselectAll} className="px-3 py-1.5 rounded-full border border-primary/30 bg-on-primary/60 text-white/85 font-label text-label-sm font-semibold hover:bg-white/15 transition-colors">
              {t.deselectAll}
            </button>
          </div>
        </section>
      )}

      <main className="flex-1 px-page-x py-md flex flex-col gap-3 relative z-10">
        {!configured && <p className="rounded-xl border border-primary/35 bg-white/10 p-4 text-[14px] text-white/85">{t.setupMissing}</p>}
        {configured && !photos.length && <p className="rounded-xl border border-primary/35 bg-white/10 p-4 text-[14px] text-white/85 text-center">{t.noPhotosYet}</p>}

        {visible.map((p) => {
          const on = selected.has(p.id);
          const ago = relativeTime(p.createdAt, t);
          return (
            <article
              key={p.id}
              role="checkbox"
              aria-checked={on}
              tabIndex={0}
              onClick={() => toggle(p.id)}
              onKeyDown={(e) => {
                if (e.key === ' ' || e.key === 'Enter') {
                  e.preventDefault();
                  toggle(p.id);
                }
              }}
              className={`cursor-pointer rounded-xl p-2.5 flex items-center gap-3 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary ${
                on ? 'bg-white/15 border border-primary' : 'bg-white/10 border border-primary/35 hover:border-primary/65'
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.thumbUrl} alt={p.guestName} loading="lazy" className="w-20 h-20 rounded-lg object-cover border border-primary/35 shrink-0" />
              <div className="flex-1 min-w-0">
                <h2 className="font-headline text-[17px] text-white leading-tight truncate">{p.guestName}</h2>
                <p className="font-body text-[12.5px] text-white/75 truncate mt-0.5">{p.wish || tagLabel(p.tag, lang)}</p>
                <span className="font-label text-[11px] text-primary/80 mt-1 inline-block">
                  {ago === t.justNow ? t.uploadedJustNow : ago}
                </span>
              </div>
              <div className="flex flex-col items-end gap-2.5 shrink-0">
                {on ? (
                  <span className="w-6 h-6 rounded-full bg-primary text-on-primary flex items-center justify-center transition-all">
                    <Icon name="check" className="text-[15px] font-bold" />
                  </span>
                ) : (
                  <span className="w-6 h-6 rounded-full border-2 border-primary/45 bg-transparent transition-all" />
                )}
                <button
                  type="button"
                  aria-label={`${t.delete}: ${p.guestName}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setConfirm(p);
                  }}
                  onKeyDown={(e) => e.stopPropagation()}
                  className="w-8 h-8 -m-1.5 inline-flex items-center justify-center text-white/55 hover:text-[#FF6B7F] transition-colors"
                >
                  <Icon name="delete" className="text-[18px]" />
                </button>
              </div>
            </article>
          );
        })}

        {count > 0 && (
          <div id="download-btn-wrap" className="pt-2 sticky bottom-nav-clear anim-fade-in">
            <button
              type="button"
              onClick={download}
              disabled={zipping}
              className="w-full min-h-[50px] p-1 rounded-full border border-primary/65 bg-secondary/90 backdrop-blur-md hover:border-primary transition-colors"
            >
              <span className="w-full min-h-[42px] px-5 py-2 rounded-full bg-primary text-on-primary font-label text-label-md font-bold inline-flex items-center justify-center gap-2 hover:bg-deep-wine transition-colors">
                <Icon name={zipping ? 'hourglass_top' : 'folder_zip'} className="text-[19px]" />
                <span>{zipping ? t.preparingZip : allSelected ? t.downloadAll : t.downloadN(count)}</span>
              </span>
            </button>
          </div>
        )}
      </main>

      <form ref={zipForm} method="POST" action="/api/admin/zip" className="hidden">
        <input type="hidden" name="all" value={allSelected ? '1' : '0'} />
        <input type="hidden" name="ids" value={allSelected ? '' : [...selected].join(',')} />
      </form>

      <BottomNav active="admin" variant="dark" />

      <ConfirmDialog
        open={!!confirm}
        title={t.removeTitle}
        body={t.removeBody}
        thumbUrl={confirm?.thumbUrl}
        confirmLabel={deleting ? t.deleting : t.deletePhoto}
        cancelLabel={t.keepPhoto}
        busy={deleting}
        onConfirm={doDelete}
        onCancel={() => setConfirm(null)}
      />
    </div>
  );
}
