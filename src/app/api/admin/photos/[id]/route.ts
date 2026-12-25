import { NextResponse } from 'next/server';
import { isAdmin, sameOrigin } from '@/lib/admin-auth';
import { isUuid } from '@/lib/posts';
import { BUCKET, db } from '@/lib/supabase-server';

export const runtime = 'nodejs';

export async function DELETE(req: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(req) || !(await isAdmin())) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const { id } = await ctx.params;
  if (!isUuid(id)) return NextResponse.json({ error: 'bad_request' }, { status: 400 });

  const supa = db();
  const { data: photo } = await supa
    .from('photos')
    .select('id, post_id, original_path, display_path, thumb_path')
    .eq('id', id)
    .maybeSingle();
  if (!photo) return NextResponse.json({ ok: true });

  const { error } = await supa.from('photos').delete().eq('id', id);
  if (error) return NextResponse.json({ error: 'delete_failed' }, { status: 500 });

  const paths = [...new Set([photo.original_path, photo.display_path, photo.thumb_path])];
  await supa.storage.from(BUCKET).remove(paths);

  // Remove the post entirely once its last photo is gone.
  const { count } = await supa.from('photos').select('id', { count: 'exact', head: true }).eq('post_id', photo.post_id);
  if (!count) await supa.from('posts').delete().eq('id', photo.post_id);

  return NextResponse.json({ ok: true });
}
