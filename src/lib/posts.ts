import 'server-only';
import { db, isConfigured, publicUrl } from './supabase-server';
import type { WallPage, WallPost, WallStats } from './types';

export const PAGE_SIZE = 24;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (v: unknown): v is string => typeof v === 'string' && UUID_RE.test(v);

type PostRow = {
  id: string;
  guest_name: string;
  wish: string | null;
  tag: string;
  like_count: number;
  created_at: string;
  photos: {
    id: string;
    position: number;
    thumb_path: string;
    display_path: string;
    width: number | null;
    height: number | null;
  }[];
};

const EMPTY_STATS: WallStats = { photoCount: 0, postCount: 0, lastPostAt: null, recentThumbs: [] };

export async function getStats(): Promise<WallStats> {
  if (!isConfigured()) return EMPTY_STATS;
  const supa = db();
  const [photos, posts, recent] = await Promise.all([
    supa.from('photos').select('id', { count: 'exact', head: true }),
    supa.from('posts').select('id', { count: 'exact', head: true }),
    supa.from('photos').select('thumb_path, created_at').order('created_at', { ascending: false }).limit(4),
  ]);
  if (photos.error) throw photos.error;
  if (posts.error) throw posts.error;
  if (recent.error) throw recent.error;
  return {
    photoCount: photos.count ?? 0,
    postCount: posts.count ?? 0,
    lastPostAt: recent.data?.[0]?.created_at ?? null,
    recentThumbs: (recent.data ?? []).map((r) => publicUrl(r.thumb_path)),
  };
}

export async function getWallPage(opts: { cursor?: string | null; deviceId?: string | null } = {}): Promise<WallPage> {
  if (!isConfigured()) return { posts: [], nextCursor: null, stats: EMPTY_STATS, configured: false };
  const supa = db();

  let query = supa
    .from('posts')
    .select('id, guest_name, wish, tag, like_count, created_at, photos(id, position, thumb_path, display_path, width, height)')
    .order('created_at', { ascending: false })
    .order('position', { referencedTable: 'photos', ascending: true })
    .limit(PAGE_SIZE);
  if (opts.cursor && !Number.isNaN(Date.parse(opts.cursor))) query = query.lt('created_at', opts.cursor);

  const [{ data, error }, stats] = await Promise.all([query, opts.cursor ? Promise.resolve(null) : getStats()]);
  if (error) throw error;
  const rows = (data ?? []) as PostRow[];

  let likedIds = new Set<string>();
  if (isUuid(opts.deviceId) && rows.length) {
    const { data: likes } = await supa
      .from('likes')
      .select('post_id')
      .eq('device_id', opts.deviceId)
      .in(
        'post_id',
        rows.map((r) => r.id),
      );
    likedIds = new Set((likes ?? []).map((l) => l.post_id as string));
  }

  const posts: WallPost[] = rows
    .filter((r) => r.photos.length > 0)
    .map((r) => ({
      id: r.id,
      guestName: r.guest_name,
      wish: r.wish,
      tag: r.tag,
      likeCount: r.like_count,
      liked: likedIds.has(r.id),
      createdAt: r.created_at,
      photos: r.photos.map((p) => ({
        id: p.id,
        thumbUrl: publicUrl(p.thumb_path),
        displayUrl: publicUrl(p.display_path),
        width: p.width,
        height: p.height,
      })),
    }));

  return {
    posts,
    nextCursor: rows.length === PAGE_SIZE ? rows[rows.length - 1].created_at : null,
    stats: stats ?? EMPTY_STATS,
    configured: true,
  };
}
