import { WallClient } from '@/components/wall/WallClient';
import { getWallPage } from '@/lib/posts';
import type { WallPage } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function WallPage() {
  let initial: WallPage;
  try {
    initial = await getWallPage();
  } catch (e) {
    console.error('wall load failed', e);
    initial = { posts: [], nextCursor: null, stats: { photoCount: 0, postCount: 0, lastPostAt: null, recentThumbs: [] }, configured: true, failed: true };
  }
  return <WallClient initial={initial} />;
}
