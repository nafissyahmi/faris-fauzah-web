import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { limits } from '@/config/wedding';
import { BUCKET, db, isConfigured } from '@/lib/supabase-server';
import { ALLOWED_EXT, photoPaths } from '@/lib/paths';

export const runtime = 'nodejs';

type Body = { photos?: { ext?: string; derived?: boolean }[] };

/** Step 1 of sharing: hand out one-time upload links so photos go straight to storage. */
export async function POST(req: Request) {
  if (!isConfigured()) return NextResponse.json({ error: 'not_configured' }, { status: 503 });
  const body = (await req.json().catch(() => ({}))) as Body;
  const photos = Array.isArray(body.photos) ? body.photos : [];
  if (photos.length < 1 || photos.length > limits.photosPerPost) {
    return NextResponse.json({ error: 'bad_photo_count' }, { status: 400 });
  }

  const postId = randomUUID();
  const storage = db().storage.from(BUCKET);
  try {
    const uploads = await Promise.all(
      photos.map(async (p, index) => {
        const ext = String(p.ext ?? '').toLowerCase();
        if (!ALLOWED_EXT.includes(ext)) throw new Error('bad_ext');
        const paths = photoPaths(postId, index, ext, Boolean(p.derived));
        const targets = p.derived ? [paths.original, paths.display, paths.thumb] : [paths.original];
        const signed = await Promise.all(
          targets.map(async (path) => {
            const { data, error } = await storage.createSignedUploadUrl(path);
            if (error || !data) throw error ?? new Error('sign_failed');
            return { path, token: data.token };
          }),
        );
        return { original: signed[0], display: signed[1] ?? null, thumb: signed[2] ?? null };
      }),
    );
    return NextResponse.json({ postId, uploads });
  } catch (e) {
    const msg = e instanceof Error && e.message === 'bad_ext' ? 'bad_ext' : 'sign_failed';
    return NextResponse.json({ error: msg }, { status: msg === 'bad_ext' ? 400 : 500 });
  }
}
