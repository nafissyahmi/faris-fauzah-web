'use client';

export type Aspect = 'portrait' | 'square';

export type PreparedPhoto = {
  key: string;
  file: File;
  /** What is saved for the ZIP: a 2048px good quality JPEG of the whole photo, or the untouched file when that is smaller or unreadable. */
  original: Blob;
  originalType: string;
  ext: string;
  /** Small preview (wall grid) and display copy (full-screen view). Null if this browser can't read the file. */
  thumb: Blob | null;
  display: Blob | null;
  width: number | null;
  height: number | null;
  previewUrl: string | null;
};

const THUMB_EDGE = 640;
const DISPLAY_EDGE = 1600;
// Kept copy for the ZIP: about 1 MB, so the free 1 GB of storage holds roughly 700 to 800 photos.
const KEEP_EDGE = 2048;

const MIME_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/heic': 'heic',
  'image/heif': 'heif',
  'image/gif': 'gif',
};

export function extFor(file: File) {
  const fromMime = MIME_EXT[file.type.toLowerCase()];
  if (fromMime) return fromMime;
  const fromName = file.name.split('.').pop()?.toLowerCase() ?? '';
  if (fromName === 'jpeg') return 'jpg';
  return ['jpg', 'png', 'webp', 'heic', 'heif', 'gif'].includes(fromName) ? fromName : 'jpg';
}

type Source = { el: CanvasImageSource; w: number; h: number; close: () => void };

async function decode(file: File): Promise<Source | null> {
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
    return { el: bmp, w: bmp.width, h: bmp.height, close: () => bmp.close() };
  } catch {}
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return { el: img, w: img.naturalWidth, h: img.naturalHeight, close: () => URL.revokeObjectURL(url) };
  } catch {
    URL.revokeObjectURL(url);
    return null;
  }
}

function render(src: Source, aspect: Aspect | null, maxEdge: number, quality: number): Promise<Blob | null> {
  // Centre crop to the chosen frame (4:5 or 1:1), then scale down. A null aspect keeps the whole photo.
  let sw = src.w;
  let sh = src.h;
  if (aspect) {
    const ratio = aspect === 'square' ? 1 : 4 / 5;
    if (sw / sh > ratio) sw = Math.round(sh * ratio);
    else sh = Math.round(sw / ratio);
  }
  const sx = Math.round((src.w - sw) / 2);
  const sy = Math.round((src.h - sh) / 2);
  const scale = Math.min(1, maxEdge / Math.max(sw, sh));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(sw * scale));
  canvas.height = Math.max(1, Math.round(sh * scale));
  const ctx = canvas.getContext('2d');
  if (!ctx) return Promise.resolve(null);
  ctx.imageSmoothingQuality = 'high';
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(src.el, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve) => canvas.toBlob((b) => resolve(b), 'image/jpeg', quality));
}

/** Builds the wall copies and the 2048px copy kept for the ZIP. */
export async function preparePhoto(file: File, aspect: Aspect, key: string): Promise<PreparedPhoto> {
  const base: PreparedPhoto = {
    key, file, original: file, originalType: file.type || 'image/jpeg', ext: extFor(file),
    thumb: null, display: null, width: null, height: null, previewUrl: null,
  };
  const src = await decode(file);
  if (!src) return base;
  try {
    const thumb = await render(src, aspect, THUMB_EDGE, 0.82);
    const display = await render(src, aspect, DISPLAY_EDGE, 0.86);
    if (!thumb || !display) return base;
    // 2048px at 85% is about half the size of 2560px at 90%, and still prints sharply up to about A5.
    const keep = await render(src, null, KEEP_EDGE, 0.85);
    const smaller = keep && keep.size < file.size;
    return {
      ...base,
      ...(smaller ? { original: keep, originalType: 'image/jpeg', ext: 'jpg' } : {}),
      thumb,
      display,
      width: src.w,
      height: src.h,
      previewUrl: URL.createObjectURL(thumb),
    };
  } finally {
    src.close();
  }
}
