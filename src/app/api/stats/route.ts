import { NextResponse } from 'next/server';
import { getStats } from '@/lib/posts';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const s = await getStats();
    return NextResponse.json(
      { count: s.photoCount, posts: s.postCount, recentThumbnails: s.recentThumbs },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch {
    return NextResponse.json({ error: 'load_failed' }, { status: 500 });
  }
}
