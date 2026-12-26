'use client';

import { usePathname } from 'next/navigation';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { limits } from '@/config/wedding';
import { preparePhoto, type Aspect, type PreparedPhoto } from '@/lib/image-prep';
import { browserDb, BUCKET } from '@/lib/supabase-browser';
import { ShareLimitDialog } from './ShareLimitDialog';
import { UploadSheet } from './UploadSheet';
import { UploadProgress } from './UploadProgress';
import { UploadSuccess } from './UploadSuccess';

export type Stage = 'idle' | 'sheet' | 'uploading' | 'success' | 'error';
export type ItemStatus = 'queued' | 'uploading' | 'done' | 'failed';

export type ShareItem = {
  key: string;
  file: File;
  prepared: PreparedPhoto | null;
  status: ItemStatus;
  progress: number;
};

export type ShareResult = { name: string; wish: string; tag: string; previews: string[] };

type ShareCtx = {
  openPicker: () => void;
  openCamera: () => void;
};

const Ctx = createContext<ShareCtx>({ openPicker: () => {}, openCamera: () => {} });
export const useShare = () => useContext(Ctx);

const NAME_KEY = 'wedding_wall_name';
const SHARED_KEY = 'wedding_wall_shared_photos';

/** Photos this phone has already shared (kept in the browser on the phone). */
function sharedCount(): number {
  try {
    return Math.max(0, Number(localStorage.getItem(SHARED_KEY)) || 0);
  } catch {
    return 0;
  }
}

type SignedFile = { path: string; token: string };
type SignResponse = { postId: string; uploads: { original: SignedFile; display: SignedFile | null; thumb: SignedFile | null }[] };

let keySeq = 0;

export function ShareProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const galleryRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);

  const [stage, setStage] = useState<Stage>('idle');
  const [items, setItems] = useState<ShareItem[]>([]);
  const [aspect, setAspectState] = useState<Aspect>('portrait');
  const [tag, setTag] = useState('friends');
  const [customTags, setCustomTags] = useState<string[]>([]);
  const [name, setName] = useState('');
  const [wish, setWish] = useState('');
  const [result, setResult] = useState<ShareResult | null>(null);
  const [limitOpen, setLimitOpen] = useState(false);
  const cancelled = useRef(false);
  const itemsRef = useRef<ShareItem[]>([]);
  itemsRef.current = items;
  const aspectRef = useRef<Aspect>('portrait');

  useEffect(() => {
    try {
      setName(localStorage.getItem(NAME_KEY) ?? '');
    } catch {}
  }, []);

  // Lock page scroll while a share screen is open.
  useEffect(() => {
    if (stage === 'idle') return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [stage]);

  const prepare = useCallback(async (list: { key: string; file: File }[], a: Aspect) => {
    for (const { key, file } of list) {
      const prepared = await preparePhoto(file, a, key);
      if (aspectRef.current !== a) {
        if (prepared.previewUrl) URL.revokeObjectURL(prepared.previewUrl);
        return;
      }
      setItems((cur) => {
        if (!cur.some((i) => i.key === key)) {
          if (prepared.previewUrl) URL.revokeObjectURL(prepared.previewUrl);
          return cur;
        }
        return cur.map((i) => {
          if (i.key !== key) return i;
          if (i.prepared?.previewUrl) URL.revokeObjectURL(i.prepared.previewUrl);
          return { ...i, prepared };
        });
      });
    }
  }, []);

  const addFiles = useCallback(
    (files: FileList | null) => {
      if (!files || !files.length) return;
      const incoming = Array.from(files).filter((f) => f.type.startsWith('image/') || /\.(heic|heif)$/i.test(f.name));
      const room = Math.min(
        limits.photosPerPost - itemsRef.current.length,
        limits.photosPerPhone - sharedCount() - itemsRef.current.length,
      );
      const added: ShareItem[] = incoming.slice(0, Math.max(0, room)).map((file) => ({
        key: `p${++keySeq}`,
        file,
        prepared: null,
        status: 'queued',
        progress: 0,
      }));
      itemsRef.current = [...itemsRef.current, ...added];
      setItems((cur) => [...cur, ...added]);
      if (added.length) void prepare(added, aspectRef.current);
      setStage('sheet');
    },
    [prepare],
  );

  // Once this phone has shared its photo, the camera and gallery buttons show a thank you note instead.
  const canShare = () => sharedCount() < limits.photosPerPhone;
  const openPicker = useCallback(() => (canShare() ? galleryRef.current?.click() : setLimitOpen(true)), []);
  const openCamera = useCallback(() => (canShare() ? cameraRef.current?.click() : setLimitOpen(true)), []);

  const removeItem = useCallback((key: string) => {
    setItems((cur) => {
      const it = cur.find((i) => i.key === key);
      if (it?.prepared?.previewUrl) URL.revokeObjectURL(it.prepared.previewUrl);
      return cur.filter((i) => i.key !== key);
    });
  }, []);

  const setAspect = useCallback(
    (a: Aspect) => {
      aspectRef.current = a;
      setAspectState(a);
      void prepare(itemsRef.current.map((i) => ({ key: i.key, file: i.file })), a);
    },
    [prepare],
  );

  const reset = useCallback(() => {
    setItems((cur) => {
      cur.forEach((i) => i.prepared?.previewUrl && URL.revokeObjectURL(i.prepared.previewUrl));
      return [];
    });
    setWish('');
    setResult(null);
    setStage('idle');
  }, []);

  // Leaving the success screen through navigation closes it.
  const lastPath = useRef(pathname);
  useEffect(() => {
    if (lastPath.current !== pathname && (stage === 'success' || stage === 'error')) reset();
    lastPath.current = pathname;
  }, [pathname, stage, reset]);

  const update = (key: string, patch: Partial<ShareItem>) =>
    setItems((cur) => cur.map((i) => (i.key === key ? { ...i, ...patch } : i)));

  const post = useCallback(async () => {
    const supa = browserDb();
    const list = items;
    if (!list.length || !list.every((i) => i.prepared)) return;
    cancelled.current = false;
    setStage('uploading');
    setItems((cur) => cur.map((i) => ({ ...i, status: 'queued', progress: 0 })));
    try {
      localStorage.setItem(NAME_KEY, name.trim());
    } catch {}

    try {
      if (!supa) throw new Error('not_configured');
      const photosMeta = list.map((i) => ({ ext: i.prepared!.ext, derived: Boolean(i.prepared!.thumb && i.prepared!.display) }));
      const signRes = await fetch('/api/uploads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ photos: photosMeta }),
      });
      if (!signRes.ok) throw new Error('sign_failed');
      const signed = (await signRes.json()) as SignResponse;

      let succeeded = 0;
      for (let idx = 0; idx < list.length; idx++) {
        if (cancelled.current) return;
        const item = list[idx];
        const p = item.prepared!;
        const slot = signed.uploads[idx];
        const parts: { file: SignedFile; blob: Blob; type: string }[] = [];
        if (slot.thumb && p.thumb) parts.push({ file: slot.thumb, blob: p.thumb, type: 'image/jpeg' });
        if (slot.display && p.display) parts.push({ file: slot.display, blob: p.display, type: 'image/jpeg' });
        parts.push({ file: slot.original, blob: p.original, type: p.originalType });
        const total = parts.reduce((s, x) => s + x.blob.size, 0) || 1;
        let sent = 0;
        update(item.key, { status: 'uploading', progress: 0.04 });

        let ok = true;
        for (const part of parts) {
          if (cancelled.current) return;
          let attempt = 0;
          let done = false;
          while (!done && attempt < 3) {
            attempt++;
            const { error } = await supa.storage
              .from(BUCKET)
              .uploadToSignedUrl(part.file.path, part.file.token, part.blob, { contentType: part.type });
            done = !error || /exists|duplicate/i.test(error.message);
            if (!done && attempt < 3) await new Promise((r) => setTimeout(r, 800 * attempt));
          }
          if (!done) {
            ok = false;
            break;
          }
          sent += part.blob.size;
          update(item.key, { progress: Math.max(0.04, sent / total) });
        }
        update(item.key, { status: ok ? 'done' : 'failed', progress: ok ? 1 : 0 });
        if (ok) succeeded++;
      }
      if (cancelled.current) return;
      if (!succeeded) throw new Error('all_failed');

      const postRes = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          postId: signed.postId,
          name: name.trim(),
          wish: wish.trim(),
          tag,
          photos: list.map((i) => ({
            ext: i.prepared!.ext,
            derived: Boolean(i.prepared!.thumb && i.prepared!.display),
            width: i.prepared!.width,
            height: i.prepared!.height,
            sizeBytes: i.prepared!.original.size,
            contentType: i.prepared!.originalType,
          })),
        }),
      });
      if (!postRes.ok) throw new Error('save_failed');
      try {
        localStorage.setItem(SHARED_KEY, String(sharedCount() + succeeded));
      } catch {}

      setResult({
        name: name.trim(),
        wish: wish.trim(),
        tag,
        previews: list
          .filter((i) => i.prepared?.previewUrl)
          .slice(0, 3)
          .map((i) => i.prepared!.previewUrl!),
      });
      setStage('success');
      window.dispatchEvent(new Event('wedding:photo-uploaded'));
    } catch (e) {
      console.error('share failed', e);
      if (!cancelled.current) setStage('error');
    }
  }, [items, name, wish, tag]);

  const cancelUpload = useCallback(() => {
    cancelled.current = true;
    setItems((cur) => cur.map((i) => ({ ...i, status: 'queued', progress: 0 })));
    setStage('sheet');
  }, []);

  const ctx = useMemo(() => ({ openPicker, openCamera }), [openPicker, openCamera]);

  return (
    <Ctx.Provider value={ctx}>
      {children}

      <input ref={galleryRef} type="file" accept="image/*" multiple={limits.photosPerPost > 1} className="sr-only" tabIndex={-1} aria-hidden="true"
        onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }} />
      <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="sr-only" tabIndex={-1} aria-hidden="true"
        onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }} />

      {stage === 'sheet' && (
        <UploadSheet
          items={items}
          aspect={aspect}
          setAspect={setAspect}
          tag={tag}
          setTag={setTag}
          customTags={customTags}
          addCustomTag={(v) => {
            setCustomTags((c) => (c.includes(v) ? c : [...c, v]));
            setTag(v);
          }}
          name={name}
          setName={setName}
          wish={wish}
          setWish={setWish}
          onAddMore={openPicker}
          onRemove={removeItem}
          onClose={reset}
          onPost={post}
        />
      )}
      {(stage === 'uploading' || stage === 'error') && (
        <UploadProgress
          items={items}
          name={name.trim()}
          failed={stage === 'error'}
          onCancel={cancelUpload}
          onRetry={post}
          onClose={reset}
        />
      )}
      {stage === 'success' && result && <UploadSuccess result={result} onDone={reset} />}
      {limitOpen && <ShareLimitDialog onClose={() => setLimitOpen(false)} />}
    </Ctx.Provider>
  );
}
