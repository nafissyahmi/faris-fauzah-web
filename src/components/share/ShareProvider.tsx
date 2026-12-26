'use client';

import { usePathname } from 'next/navigation';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { limits } from '@/config/wedding';
import { preparePhoto, type Aspect, type PreparedPhoto } from '@/lib/image-prep';
import { backoff, fetchRetry, fetchWithTimeout, uploadSigned, type UploadOutcome } from '@/lib/net';
import { browserDb, BUCKET } from '@/lib/supabase-browser';
import { supabaseUrl } from '@/lib/supabase-url';
import { GalleryFullDialog } from './GalleryFullDialog';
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
  /** Shown under the bar while a weak signal is being retried. */
  note?: 'retrying' | 'offline';
};

export type ShareResult = { name: string; wish: string; tag: string; previews: string[] };

type ShareCtx = {
  openPicker: () => void;
  openCamera: () => void;
  /** The wall reports the latest photo count so the share buttons know when the gallery is full. */
  notePhotoCount: (n: number) => void;
};

const Ctx = createContext<ShareCtx>({ openPicker: () => {}, openCamera: () => {}, notePhotoCount: () => {} });
export const useShare = () => useContext(Ctx);

const NAME_KEY = 'wedding_wall_name';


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
  const [fullOpen, setFullOpen] = useState(false);
  const galleryFull = useRef(false);
  const notePhotoCount = useCallback((n: number) => {
    galleryFull.current = n >= limits.galleryMaxPhotos;
  }, []);

  // Pages without the wall (Info, QR) still need to know whether the gallery is full.
  useEffect(() => {
    const check = () =>
      void fetchWithTimeout('/api/uploads', { cache: 'no-store' }, 10000)
        .then((r) => (r.ok ? r.json() : null))
        .then((d: { photoCount?: number } | null) => typeof d?.photoCount === 'number' && notePhotoCount(d.photoCount))
        .catch(() => {});
    check();
    const onVisible = () => document.visibilityState === 'visible' && check();
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [notePhotoCount]);
  const cancelled = useRef(false);
  const itemsRef = useRef<ShareItem[]>([]);
  itemsRef.current = items;
  const aspectRef = useRef<Aspect>('portrait');
  // What has already reached storage, so "Try again" continues instead of starting over.
  const resume = useRef<{ sig: string; at: number; signed: SignResponse; done: Set<string> } | null>(null);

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
      const room = limits.photosPerPost - itemsRef.current.length;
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

  // Once the gallery is full, the camera, gallery and + buttons explain that instead of opening the picker.
  const openPicker = useCallback(() => (galleryFull.current ? setFullOpen(true) : galleryRef.current?.click()), []);
  const openCamera = useCallback(() => (galleryFull.current ? setFullOpen(true) : cameraRef.current?.click()), []);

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
    resume.current = null;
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
    setItems((cur) => cur.map((i) => ({ ...i, status: 'queued', progress: 0, note: undefined })));
    try {
      localStorage.setItem(NAME_KEY, name.trim());
    } catch {}

    const baseUrl = supabaseUrl();
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    // Upload links last 2 hours; start fresh well before that, or when the photos or frame changed.
    const sig = `${aspectRef.current}|${list.map((i) => i.key).join(',')}`;
    if (resume.current && (resume.current.sig !== sig || Date.now() - resume.current.at > 90 * 60000)) resume.current = null;

    try {
      if (!supa || !baseUrl || !anonKey) throw new Error('not_configured');
      const photosMeta = list.map((i) => ({ ext: i.prepared!.ext, derived: Boolean(i.prepared!.thumb && i.prepared!.display) }));

      for (let round = 0; round < 2; round++) {
        if (!resume.current) {
          const signRes = await fetchRetry('/api/uploads', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ photos: photosMeta }),
          });
          if (signRes.status === 409) {
            // The gallery filled up while this guest was choosing photos.
            galleryFull.current = true;
            reset();
            setFullOpen(true);
            return;
          }
          if (!signRes.ok) throw new Error('sign_failed');
          resume.current = { sig, at: Date.now(), signed: (await signRes.json()) as SignResponse, done: new Set() };
        }
        const state = resume.current;

        let expired = false;
        let succeeded = 0;
        for (let idx = 0; idx < list.length && !expired; idx++) {
          if (cancelled.current) return;
          const item = list[idx];
          const p = item.prepared!;
          const slot = state.signed.uploads[idx];
          const parts: { file: SignedFile; blob: Blob }[] = [];
          if (slot.thumb && p.thumb) parts.push({ file: slot.thumb, blob: p.thumb });
          if (slot.display && p.display) parts.push({ file: slot.display, blob: p.display });
          parts.push({ file: slot.original, blob: p.original });
          const total = parts.reduce((sum, x) => sum + x.blob.size, 0) || 1;
          let sent = parts.filter((x) => state.done.has(x.file.path)).reduce((sum, x) => sum + x.blob.size, 0);
          update(item.key, { status: 'uploading', progress: Math.max(0.02, sent / total), note: undefined });

          let ok = true;
          for (const part of parts) {
            if (state.done.has(part.file.path)) continue;
            let outcome: UploadOutcome = 'failed';
            for (let attempt = 1; attempt <= 6; attempt++) {
              if (cancelled.current) return;
              outcome = await uploadSigned({
                baseUrl,
                anonKey,
                bucket: BUCKET,
                path: part.file.path,
                token: part.file.token,
                blob: part.blob,
                onProgress: (loaded) => update(item.key, { progress: Math.max(0.02, Math.min(0.99, (sent + loaded) / total)), note: undefined }),
              });
              if (outcome !== 'failed') break;
              if (attempt < 6) {
                update(item.key, { note: typeof navigator !== 'undefined' && navigator.onLine === false ? 'offline' : 'retrying' });
                await backoff(attempt);
              }
            }
            if (outcome === 'expired') {
              expired = true;
              break;
            }
            if (outcome === 'failed') {
              ok = false;
              break;
            }
            state.done.add(part.file.path);
            sent += part.blob.size;
            update(item.key, { progress: Math.max(0.02, Math.min(0.99, sent / total)), note: undefined });
          }
          if (expired) break;
          update(item.key, { status: ok ? 'done' : 'failed', progress: ok ? 1 : 0, note: undefined });
          if (ok) succeeded++;
        }
        if (cancelled.current) return;
        if (expired) {
          resume.current = null;
          continue;
        }
        if (succeeded < list.length) throw new Error('upload_failed');

        const postRes = await fetchRetry('/api/posts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            postId: state.signed.postId,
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
        resume.current = null;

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
        return;
      }
      throw new Error('links_expired');
    } catch (e) {
      console.error('share failed', e);
      if (!cancelled.current) setStage('error');
    }
  }, [items, name, wish, tag, reset]);

  const cancelUpload = useCallback(() => {
    cancelled.current = true;
    setItems((cur) => cur.map((i) => ({ ...i, status: 'queued', progress: 0 })));
    setStage('sheet');
  }, []);

  const ctx = useMemo(() => ({ openPicker, openCamera, notePhotoCount }), [openPicker, openCamera, notePhotoCount]);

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
      {fullOpen && <GalleryFullDialog onClose={() => setFullOpen(false)} />}
    </Ctx.Provider>
  );
}
