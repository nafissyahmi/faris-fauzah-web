'use client';

import { useEffect, useRef } from 'react';
import { Icon } from '../Icon';
import { closeDialog, openDialog } from '@/lib/dialog';

type Props = {
  open: boolean;
  title: string;
  body: string;
  thumbUrl?: string;
  confirmLabel: string;
  cancelLabel: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmDialog({ open, title, body, thumbUrl, confirmLabel, cancelLabel, busy, onConfirm, onCancel }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) openDialog(d);
    if (!open && d.open) closeDialog(d);
  }, [open]);

  return (
    <dialog
      ref={ref}
      role="alertdialog"
      aria-labelledby="confirm-title"
      aria-describedby="confirm-body"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onCancel();
      }}
      className="w-[calc(100%-2rem)] max-w-[340px] rounded-2xl bg-on-primary text-white border border-primary/40 p-0 shadow-[0_16px_38px_rgba(0,0,0,0.55)]"
    >
      <div className="p-5 flex flex-col items-center text-center gap-3">
        {thumbUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={thumbUrl} alt="" className="w-20 h-20 rounded-lg object-cover border border-primary/35" />
        ) : (
          <span className="w-12 h-12 rounded-full bg-[#EB2D4B]/20 border border-[#FF6B7F]/60 text-[#FF6B7F] flex items-center justify-center">
            <Icon name="delete" className="text-[22px]" />
          </span>
        )}
        <h2 id="confirm-title" className="font-headline text-headline-sm text-white">{title}</h2>
        <p id="confirm-body" className="font-body text-[14px] text-white/75 leading-relaxed">{body}</p>
        <div className="w-full grid grid-cols-2 gap-2 pt-2">
          <button
            type="button"
            autoFocus
            disabled={busy}
            onClick={onCancel}
            className="min-h-[44px] rounded-full border border-primary/45 bg-white/10 text-primary font-label text-label-md font-bold hover:bg-white/20 transition-colors disabled:opacity-60"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className="min-h-[44px] rounded-full bg-[#C81E3A] text-white font-label text-label-md font-bold hover:bg-[#A8162F] transition-colors disabled:opacity-60 inline-flex items-center justify-center gap-1.5"
          >
            <Icon name="delete" className="text-[17px]" />
            {confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
