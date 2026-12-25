'use client';

import { useEffect, useState } from 'react';
import { limits, standardTags } from '@/config/wedding';
import { tagLabel, useLang } from '@/lib/i18n';
import type { Aspect } from '@/lib/image-prep';
import { Icon } from '../Icon';
import { CustomTagDialog } from './CustomTagDialog';
import type { ShareItem } from './ShareProvider';

type Props = {
  items: ShareItem[];
  aspect: Aspect;
  setAspect: (a: Aspect) => void;
  tag: string;
  setTag: (t: string) => void;
  customTags: string[];
  addCustomTag: (t: string) => void;
  name: string;
  setName: (v: string) => void;
  wish: string;
  setWish: (v: string) => void;
  onAddMore: () => void;
  onRemove: (key: string) => void;
  onClose: () => void;
  onPost: () => void;
};

export function UploadSheet(p: Props) {
  const { t, lang } = useLang();
  const [tagDialog, setTagDialog] = useState(false);
  const [nameError, setNameError] = useState(false);
  const [photosError, setPhotosError] = useState(false);
  const preparing = p.items.some((i) => !i.prepared);
  const square = p.aspect === 'square';

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !tagDialog && p.onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [p, tagDialog]);

  useEffect(() => {
    if (p.items.length) setPhotosError(false);
  }, [p.items.length]);

  const submit = () => {
    const missingName = !p.name.trim();
    setNameError(missingName);
    setPhotosError(!p.items.length);
    if (missingName || !p.items.length || preparing) return;
    p.onPost();
  };

  const chip = (selected: boolean) =>
    `tag-chip px-3.5 py-1.5 rounded-full font-label font-bold text-label-sm transition-colors duration-state-change ${
      selected ? 'bg-secondary text-on-secondary border border-secondary' : 'bg-matcha-mist text-on-matcha-mist border border-outline hover:bg-primary'
    }`;

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end">
      <div aria-hidden="true" onClick={p.onClose} className="absolute inset-0 bg-secondary/45 backdrop-blur-[3px] anim-fade-in" />

      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-upload-title"
        className="relative z-10 w-full max-w-md mx-auto bg-surface rounded-t-xl border-t border-outline shadow-2xl px-5 pt-3 pb-0 space-y-4 max-h-[94vh] supports-[height:1dvh]:max-h-[94dvh] overflow-y-auto no-scrollbar anim-sheet-up"
      >
        <div className="flex justify-center">
          <div className="w-10 h-1 rounded-full bg-outline-burgundy" />
        </div>

        <header className="flex items-start justify-between gap-3">
          <div>
            <p className="font-label text-label-sm uppercase tracking-widest text-muted font-bold">
              {t.selectedOf(p.items.length, limits.photosPerPost)}
            </p>
            <h1 id="modal-upload-title" className="font-headline text-headline-md text-on-surface mt-0.5">
              {t.sheetTitle}
            </h1>
          </div>
          <button type="button" onClick={p.onClose} aria-label={t.closeSheet} className="w-11 h-11 -mr-2 -mt-1 text-on-surface flex items-center justify-center hover:text-secondary transition-colors duration-state-change">
            <Icon name="close" className="text-[24px]" />
          </button>
        </header>

        {/* Photos strip + crop toggle */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="font-label font-bold text-label-md text-on-surface">{t.selectedPhotos}</span>
            <button
              type="button"
              onClick={() => p.setAspect(square ? 'portrait' : 'square')}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-matcha-mist border border-outline font-label text-label-sm font-bold text-on-matcha-mist hover:bg-primary transition-colors duration-state-change"
            >
              <Icon name="crop" className="text-[14px]" />
              <span>{square ? t.square : t.portrait}</span>
            </button>
          </div>

          <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-1">
            {p.items.map((it, idx) => (
              <div key={it.key} className={`relative shrink-0 w-28 ${square ? 'h-28' : 'h-36'} rounded-md overflow-hidden border border-outline shadow-sm bg-matcha-mist`}>
                {it.prepared?.previewUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={it.prepared.previewUrl} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-secondary">
                    <Icon name={it.prepared ? 'image' : 'hourglass_top'} className={`text-[24px] ${it.prepared ? '' : 'animate-pulse'}`} />
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => p.onRemove(it.key)}
                  aria-label={t.removePhoto(idx + 1)}
                  className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-secondary/85 text-on-secondary flex items-center justify-center backdrop-blur-sm"
                >
                  <Icon name="close" className="text-[14px]" />
                </button>
              </div>
            ))}
            {p.items.length < limits.photosPerPost && (
              <button
                type="button"
                onClick={p.onAddMore}
                className={`shrink-0 w-24 ${square ? 'h-28' : 'h-36'} rounded-md border border-dashed border-secondary bg-matcha-mist/70 flex flex-col items-center justify-center gap-1.5 text-on-matcha-mist hover:bg-matcha-mist transition-colors duration-state-change`}
              >
                <Icon name="add_circle" className="text-[22px] text-secondary" />
                <span className="font-label font-bold text-label-sm">{t.addMore}</span>
              </button>
            )}
          </div>
          {photosError && (
            <p role="alert" className="font-label text-label-md text-error flex items-center gap-xs">
              <Icon name="error" className="text-[16px]" />
              {t.photosRequired}
            </p>
          )}
        </div>

        {/* Posted From */}
        <div className="space-y-2">
          <span className="font-label font-bold text-label-md text-on-surface block">{t.postedFrom}</span>
          <div className="flex flex-wrap gap-2">
            {[...standardTags, ...p.customTags].map((tg) => (
              <button key={tg} type="button" aria-pressed={p.tag === tg} onClick={() => p.setTag(tg)} className={chip(p.tag === tg)}>
                {tagLabel(tg, lang)}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setTagDialog(true)}
              aria-label={t.addCustomTag}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-surface text-secondary border border-dashed border-secondary font-label font-bold text-label-sm hover:bg-matcha-mist transition-colors duration-state-change"
            >
              <Icon name="add" className="text-[15px]" />
              <span>{t.custom}</span>
            </button>
          </div>
        </div>

        {/* Name & wish */}
        <form
          id="share-form"
          className="space-y-3"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <div>
            <label htmlFor="guest-name" className="block font-label font-bold text-label-sm text-on-surface mb-1">
              {t.yourName}
            </label>
            <input
              id="guest-name"
              type="text"
              autoComplete="name"
              maxLength={limits.nameMax}
              value={p.name}
              onChange={(e) => {
                p.setName(e.target.value);
                if (e.target.value.trim()) setNameError(false);
              }}
              placeholder={t.namePlaceholder}
              aria-invalid={nameError}
              aria-describedby={nameError ? 'guest-name-error' : undefined}
              className={`w-full rounded-md bg-matcha-mist px-3.5 py-2.5 text-body-md text-on-surface placeholder:text-muted focus:ring-1 ${
                nameError ? 'border-2 border-error focus:border-error focus:ring-error' : 'border border-outline focus:border-secondary focus:ring-secondary'
              }`}
            />
            {nameError && (
              <p id="guest-name-error" role="alert" className="mt-1 font-label text-label-md text-error flex items-center gap-xs">
                <Icon name="error" className="text-[16px]" />
                {t.nameRequired}
              </p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="wish-input" className="font-label font-bold text-label-sm text-on-surface">
                {t.addWish}
              </label>
              <span className="font-label text-label-sm text-muted tabular-nums">
                {p.wish.length} / {limits.wishMax}
              </span>
            </div>
            <textarea
              id="wish-input"
              rows={2}
              maxLength={limits.wishMax}
              value={p.wish}
              onChange={(e) => p.setWish(e.target.value)}
              placeholder={t.wishPlaceholder}
              className="w-full rounded-md bg-matcha-mist border border-outline px-3.5 py-2.5 text-body-md text-on-surface placeholder:text-muted focus:border-secondary focus:ring-1 focus:ring-secondary resize-none"
            />
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-2">
              {t.wishChips.map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => p.setWish(w)}
                  className="shrink-0 px-3 py-1 rounded-full bg-matcha-mist border border-outline text-on-matcha-mist font-label font-bold text-label-sm hover:bg-primary transition-colors"
                >
                  {w}
                </button>
              ))}
            </div>
          </div>

        </form>
          <div className="sticky bottom-0 z-10 -mx-5 px-5 pt-3 pb-[max(20px,env(safe-area-inset-bottom))] bg-surface shadow-[0_-10px_14px_-12px_rgba(36,26,6,0.35)]">
            <button
              type="submit"
              form="share-form"
              disabled={preparing}
              className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-full bg-secondary text-on-secondary font-label font-bold text-label-md shadow-sm hover:bg-on-primary active:scale-[0.98] transition-all duration-state-change disabled:opacity-70 disabled:cursor-wait"
            >
              <Icon name={preparing ? 'hourglass_top' : 'send'} className="text-[18px]" />
              <span>{preparing ? t.preparing : t.postToWall}</span>
            </button>
          </div>
      </section>

      {tagDialog && (
        <CustomTagDialog
          onClose={() => setTagDialog(false)}
          onSave={(v) => {
            p.addCustomTag(v);
            setTagDialog(false);
          }}
        />
      )}
    </div>
  );
}
