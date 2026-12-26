'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { deviceId } from '@/lib/device';
import { fetchWithTimeout } from '@/lib/net';
import { browserDb } from '@/lib/supabase-browser';
import { useShare } from '../share/ShareProvider';
import type { WallPage, WallPost, WallStats } from '@/lib/types';
import { EmptyWall } from './EmptyWall';
import { FullWall } from './FullWall';
import { WallUnavailable } from './WallUnavailable';

async function fetchPage(cursor?: string | null): Promise<WallPage> {
  const qs = cursor ? `?cursor=${encodeURIComponent(cursor)}` : '';
  const res = await fetchWithTimeout(`/api/posts${qs}`, { headers: { 'x-device-id': deviceId() }, cache: 'no-store' }, 15000);
  if (!res.ok) throw new Error('load_failed');
  return res.json();
}

export function WallClient({ initial }: { initial: WallPage }) {
  const [posts, setPosts] = useState<WallPost[]>(initial.posts);
  const [stats, setStats] = useState<WallStats>(initial.stats);
  const [cursor, setCursor] = useState<string | null>(initial.nextCursor);
  const [loadingMore, setLoadingMore] = useState(false);
  const [freshIds, setFreshIds] = useState<Set<string>>(new Set());
  // Weak venue internet: remember whether the last load failed, and whether the wall ever loaded.
  const [offline, setOffline] = useState(Boolean(initial.failed));
  const [everLoaded, setEverLoaded] = useState(!initial.failed);
  const [retrying, setRetrying] = useState(false);
  const [loadMoreFailed, setLoadMoreFailed] = useState(false);
  const { notePhotoCount } = useShare();
  useEffect(() => notePhotoCount(stats.photoCount), [stats.photoCount, notePhotoCount]);
  const postsRef = useRef(posts);
  postsRef.current = posts;

  /** Re-load the newest page and merge it with older pages already on screen. */
  const refresh = useCallback(async (): Promise<boolean> => {
    try {
      const page = await fetchPage();
      const known = new Set(postsRef.current.map((p) => p.id));
      const oldestFirstPage = page.posts[page.posts.length - 1]?.createdAt;
      const older = oldestFirstPage ? postsRef.current.filter((p) => p.createdAt < oldestFirstPage) : [];
      const added = page.posts.filter((p) => !known.has(p.id)).map((p) => p.id);
      setPosts([...page.posts, ...older]);
      setStats(page.stats);
      if (!older.length) setCursor(page.nextCursor);
      if (added.length && known.size) setFreshIds(new Set(added));
      setOffline(false);
      setEverLoaded(true);
      setLoadMoreFailed(false);
      return true;
    } catch {
      // Keep showing what is already on screen.
      setOffline(true);
      return false;
    }
  }, []);

  // While offline, try again sooner than the 30 second check: 5s, 10s, 20s, then every 30s.
  useEffect(() => {
    if (!offline) return;
    let attempt = 0;
    let timer: ReturnType<typeof setTimeout>;
    const next = () => {
      timer = setTimeout(async () => {
        attempt++;
        if (!(await refresh())) next();
      }, Math.min(30000, 5000 * 2 ** attempt));
    };
    next();
    const onOnline = () => void refresh();
    window.addEventListener('online', onOnline);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('online', onOnline);
    };
  }, [offline, refresh]);

  const retryNow = useCallback(async () => {
    setRetrying(true);
    await refresh();
    setRetrying(false);
  }, [refresh]);

  // Liked state depends on this phone's id, which the server can't know on first render.
  useEffect(() => {
    void refresh();
  }, [refresh]);

  // Live updates (Supabase Realtime), with a slow poll as a safety net.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;
    const soon = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => void refresh(), 400);
    };
    const supa = browserDb();
    const channel = supa
      ?.channel('wall-live')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'posts' }, soon)
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'posts' }, (payload) => {
        const id = (payload.old as { id?: string }).id;
        if (id) setPosts((cur) => cur.filter((p) => p.id !== id));
        soon();
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'photos' }, (payload) => {
        const id = (payload.old as { id?: string }).id;
        if (id)
          setPosts((cur) =>
            cur.map((p) => ({ ...p, photos: p.photos.filter((ph) => ph.id !== id) })).filter((p) => p.photos.length > 0),
          );
        soon();
      })
      .subscribe();

    const poll = setInterval(() => {
      if (document.visibilityState === 'visible') void refresh();
    }, 30000);
    const onVisible = () => document.visibilityState === 'visible' && void refresh();
    const onUploaded = () => void refresh();
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('wedding:photo-uploaded', onUploaded);

    return () => {
      if (timer) clearTimeout(timer);
      clearInterval(poll);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('wedding:photo-uploaded', onUploaded);
      if (channel && supa) void supa.removeChannel(channel);
    };
  }, [refresh]);

  const loadMore = useCallback(async () => {
    if (!cursor || loadingMore) return;
    setLoadingMore(true);
    setLoadMoreFailed(false);
    try {
      const page = await fetchPage(cursor);
      setPosts((cur) => {
        const known = new Set(cur.map((p) => p.id));
        return [...cur, ...page.posts.filter((p) => !known.has(p.id))];
      });
      setCursor(page.nextCursor);
    } catch {
      // Stop the automatic loading until the guest taps to retry, so a dead connection isn't hammered.
      setLoadMoreFailed(true);
    } finally {
      setLoadingMore(false);
    }
  }, [cursor, loadingMore]);

  const toggleLike = useCallback(async (post: WallPost) => {
    const liked = !post.liked;
    setPosts((cur) => cur.map((p) => (p.id === post.id ? { ...p, liked, likeCount: Math.max(0, p.likeCount + (liked ? 1 : -1)) } : p)));
    try {
      const res = await fetch(`/api/posts/${post.id}/like`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deviceId: deviceId(), liked }),
      });
      if (!res.ok) throw new Error();
      const data = (await res.json()) as { likeCount: number; liked: boolean };
      setPosts((cur) => cur.map((p) => (p.id === post.id ? { ...p, liked: data.liked, likeCount: data.likeCount } : p)));
    } catch {
      setPosts((cur) => cur.map((p) => (p.id === post.id ? { ...p, liked: post.liked, likeCount: post.likeCount } : p)));
    }
  }, []);

  if (!posts.length) return everLoaded ? <EmptyWall /> : <WallUnavailable retrying={retrying} onRetry={retryNow} />;
  return (
    <FullWall
      posts={posts}
      stats={stats}
      freshIds={freshIds}
      hasMore={Boolean(cursor)}
      loadingMore={loadingMore}
      loadMoreFailed={loadMoreFailed}
      offline={offline}
      onLoadMore={loadMore}
      onToggleLike={toggleLike}
    />
  );
}
