import 'server-only';
import { db, isConfigured, publicUrl } from './supabase-server';
import type { AdminPhoto } from './types';

type Row = {
  id: string;
  post_id: string;
  thumb_path: string;
  size_bytes: number;
  created_at: string;
  posts: { guest_name: string; wish: string | null; tag: string } | null;
};

/** Every photo on the wall, newest first (pages through Supabase's 1000-row limit). */
export async function getAdminPhotos(): Promise<AdminPhoto[]> {
  if (!isConfigured()) return [];
  const supa = db();
  const out: AdminPhoto[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supa
      .from('photos')
      .select('id, post_id, thumb_path, size_bytes, created_at, posts(guest_name, wish, tag)')
      .order('created_at', { ascending: false })
      .order('position', { ascending: true })
      .range(from, from + 999);
    if (error) throw error;
    const rows = (data ?? []) as unknown as Row[];
    for (const r of rows) {
      out.push({
        id: r.id,
        postId: r.post_id,
        thumbUrl: publicUrl(r.thumb_path),
        guestName: r.posts?.guest_name ?? '',
        wish: r.posts?.wish ?? null,
        tag: r.posts?.tag ?? '',
        createdAt: r.created_at,
        sizeBytes: Number(r.size_bytes) || 0,
      });
    }
    if (rows.length < 1000) break;
  }
  return out;
}
