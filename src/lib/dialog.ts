/** showModal() with a fallback for browsers without <dialog> support (iOS Safari < 15.4). */
export function openDialog(d: HTMLDialogElement) {
  if (typeof d.showModal === 'function') {
    try {
      d.showModal();
      return;
    } catch {
      /* fall through */
    }
  }
  d.setAttribute('open', '');
  d.classList.add('dialog-fallback');
}

export function closeDialog(d: HTMLDialogElement) {
  if (typeof d.close === 'function') d.close();
  else {
    d.removeAttribute('open');
    d.classList.remove('dialog-fallback');
    d.dispatchEvent(new Event('close'));
  }
}
