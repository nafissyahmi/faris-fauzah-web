import { NextResponse } from 'next/server';
import { isUuid } from '@/lib/posts';
import { db, isConfigured } from '@/lib/supabase-server';

export const runtime = 'nodejs';

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!isConfigured()) return NextResponse.json({ error: 'not_configured' }, { status: 503 });
  const { id } = await ctx.params;
  const body = (await req.json().catch(() => ({}))) as { deviceId?: string; liked?: boolean };
  if (!isUuid(id) || !isUuid(body.deviceId)) return NextResponse.json({ error: 'bad_request' }, { status: 400 });

  const supa = db();
  if (body.liked) {
    const { error } = await supa.from('likes').upsert({ post_id: id, device_id: body.deviceId }, { ignoreDuplicates: true });
    if (error && error.code !== '23503') return NextResponse.json({ error: 'failed' }, { status: 500 });
  } else {
    const { error } = await supa.from('likes').delete().eq('post_id', id).eq('device_id', body.deviceId);
    if (error) return NextResponse.json({ error: 'failed' }, { status: 500 });
  }
  const { data } = await supa.from('posts').select('like_count').eq('id', id).maybeSingle();
  return NextResponse.json({ likeCount: data?.like_count ?? 0, liked: Boolean(body.liked) });
}
