'use client';

// Helpers for weak venue internet: time limits, patient retries and uploads with real progress.

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Resolves when the phone says it is online again, or after maxMs. */
export function waitForOnline(maxMs = 60000): Promise<void> {
  if (typeof navigator === 'undefined' || navigator.onLine !== false) return Promise.resolve();
  return new Promise((resolve) => {
    const done = () => {
      clearTimeout(timer);
      window.removeEventListener('online', done);
      resolve();
    };
    const timer = setTimeout(done, maxMs);
    window.addEventListener('online', done);
  });
}

/** fetch that gives up after ms instead of hanging on a frozen connection. */
export async function fetchWithTimeout(url: string, init: RequestInit = {}, ms = 20000): Promise<Response> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  try {
    return await fetch(url, { ...init, signal: ctrl.signal });
  } finally {
    clearTimeout(timer);
  }
}

/** Waits before retry number `attempt` (1, 2, 3...): 2s, 4s, 8s, then 15s. */
export async function backoff(attempt: number) {
  await sleep(Math.min(15000, 2000 * 2 ** (attempt - 1)));
  await waitForOnline();
}

/**
 * Sends a request up to `tries` times. Retries on network errors, time outs and server errors (5xx, 408, 429),
 * but not on other 4xx answers, which would fail again the same way.
 */
export async function fetchRetry(url: string, init: RequestInit, opts: { tries?: number; timeoutMs?: number; onRetry?: () => void } = {}) {
  const tries = opts.tries ?? 4;
  let last: Response | null = null;
  for (let attempt = 1; attempt <= tries; attempt++) {
    try {
      const res = await fetchWithTimeout(url, init, opts.timeoutMs ?? 20000);
      if (res.ok || (res.status < 500 && res.status !== 408 && res.status !== 429)) return res;
      last = res;
    } catch {
      last = null;
    }
    if (attempt < tries) {
      opts.onRetry?.();
      await backoff(attempt);
    }
  }
  if (last) return last;
  throw new Error('network');
}

export type UploadOutcome = 'ok' | 'exists' | 'expired' | 'failed';

/**
 * Uploads one file to a Supabase signed upload link with XMLHttpRequest, so progress is reported as bytes go out.
 * Gives up when no bytes move for stallMs (a frozen connection), so the caller can retry.
 */
export function uploadSigned(opts: {
  baseUrl: string;
  anonKey: string;
  bucket: string;
  path: string;
  token: string;
  blob: Blob;
  onProgress: (loaded: number) => void;
  stallMs?: number;
}): Promise<UploadOutcome> {
  return new Promise((resolve) => {
    const xhr = new XMLHttpRequest();
    const url = `${opts.baseUrl}/storage/v1/object/upload/sign/${opts.bucket}/${opts.path}?token=${encodeURIComponent(opts.token)}`;
    xhr.open('PUT', url);
    xhr.setRequestHeader('apikey', opts.anonKey);
    xhr.setRequestHeader('authorization', `Bearer ${opts.anonKey}`);
    xhr.setRequestHeader('x-upsert', 'false');

    let stall: ReturnType<typeof setTimeout> | null = null;
    const armStall = () => {
      if (stall) clearTimeout(stall);
      stall = setTimeout(() => xhr.abort(), opts.stallMs ?? 30000);
    };
    const finish = (o: UploadOutcome) => {
      if (stall) clearTimeout(stall);
      resolve(o);
    };

    xhr.upload.onprogress = (e) => {
      armStall();
      if (e.lengthComputable) opts.onProgress(e.loaded);
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) return finish('ok');
      const text = (xhr.responseText || '').toLowerCase();
      if (xhr.status === 409 || /duplicate|already exists/.test(text)) return finish('exists');
      if (/expired|invalid signature|jwt/.test(text)) return finish('expired');
      finish('failed');
    };
    xhr.onerror = () => finish('failed');
    xhr.onabort = () => finish('failed');
    xhr.ontimeout = () => finish('failed');

    // Photo paths are random and never change, so phones may keep them cached for a year (saves data on the day).
    const body = new FormData();
    body.append('cacheControl', '31536000');
    body.append('', opts.blob);
    armStall();
    xhr.send(body);
  });
}
