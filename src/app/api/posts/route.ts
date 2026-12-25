import { NextResponse } from 'next/server';
import { limits, standardTags } from '@/config/wedding';
import { ALLOWED_EXT, photoPaths } from '@/lib/paths';
import { getWallPage, isUuid } from '@/lib/posts';
import { BUCKET, db, isConfigured } from '@/lib/supabase-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const url = new URL(req.url);
  try {
    const page = await getWallPage({
      cursor: url.searchParams.get('cursor'),
      deviceId: req.headers.get('x-device-id'),
    });
    return NextResponse.json(page, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) {
    console.error('GET /api/posts', e);
    return NextResponse.json({ error: 'load_failed' }, { status: 500 });
  }
}

type Body = {
  postId?: string;
  name?: string;
  wish?: string;
  tag?: string;
  photos?: {
    ext?: string;
    derived?: boolean;
    width?: number;
    height?: number;
    sizeBytes?: number;
    contentType?: string;
  }[];
};

const clean = (v: unknown) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim() : '');
const toInt = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.round(v) : null);

/** Step 2 of sharing: after the photos are uploaded, publish the post to the wall. */
export async function POST(req: Request) {
  if (!isConfigured()) return NextResponse.json({ error: 'not_configured' }, { status: 503 });
  const body = (await req.json().catch(() => ({}))) as Body;

  const name = clean(body.name);
  const wish = clean(body.wish);
  let tag = clean(body.tag);
  if (standardTags.includes(tag.toLowerCase() as (typeof standardTags)[number])) tag = tag.toLowerCase();
  const photos = Array.isArray(body.photos) ? body.photos : [];

  if (!isUuid(body.postId)) return NextResponse.json({ error: 'bad_post' }, { status: 400 });
  if (!name || name.length > limits.nameMax) return NextResponse.json({ error: 'bad_name' }, { status: 400 });
  if (wish.length > limits.wishMax) return NextResponse.json({ error: 'bad_wish' }, { status: 400 });
  if (!tag || tag.length > limits.tagMax) return NextResponse.json({ error: 'bad_tag' }, { status: 400 });
  if (photos.length < 1 || photos.length > limits.photosPerPost) {
    return NextResponse.json({ error: 'bad_photo_count' }, { status: 400 });
  }

  const postId = body.postId;
  const supa = db();

  // Only publish photos that really arrived in storage.
  const { data: files, error: listError } = await supa.storage.from(BUCKET).list(`posts/${postId}`, { limit: 100 });
  if (listError) return NextResponse.json({ error: 'storage_failed' }, { status: 500 });
  const present = new Map((files ?? []).map((f) => [`posts/${postId}/${f.name}`, f]));

  const rows: Record<string, unknown>[] = [];
  photos.forEach((p, index) => {
    const ext = String(p.ext ?? '').toLowerCase();
    if (!ALLOWED_EXT.includes(ext)) return;
    const paths = photoPaths(postId, index, ext, Boolean(p.derived));
    const original = present.get(paths.original);
    if (!original || !present.has(paths.display) || !present.has(paths.thumb)) return;
    const meta = (original.metadata ?? {}) as { size?: number; mimetype?: string };
    rows.push({
      position: rows.length,
      original_path: paths.original,
      display_path: paths.display,
      thumb_path: paths.thumb,
      width: toInt(p.width),
      height: toInt(p.height),
      size_bytes: meta.size ?? toInt(p.sizeBytes) ?? 0,
      content_type: meta.mimetype ?? (typeof p.contentType === 'string' ? p.contentType.slice(0, 60) : null),
    });
  });
  if (!rows.length) return NextResponse.json({ error: 'no_photos_uploaded' }, { status: 400 });

  const { error } = await supa.rpc('create_post', {
    p_id: postId,
    p_name: name,
    p_wish: wish,
    p_tag: tag,
    p_photos: rows,
  });
  if (error) {
    if (error.code === '23505') return NextResponse.json({ ok: true, postId, photoCount: rows.length });
    console.error('create_post', error);
    return NextResponse.json({ error: 'save_failed' }, { status: 500 });
  }
  return NextResponse.json({ ok: true, postId, photoCount: rows.length });
}
