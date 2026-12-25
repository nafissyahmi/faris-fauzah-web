import { NextResponse } from 'next/server';
import { ADMIN_COOKIE, clientIp, createSessionToken, pinMatches, sameOrigin } from '@/lib/admin-auth';
import { limits } from '@/config/wedding';
import { db, isConfigured } from '@/lib/supabase-server';

export const runtime = 'nodejs';

const MAX_FAILS = 5;
const WINDOW_MIN = 15;
const PIN_RE = new RegExp(`^\\d{${limits.adminPinLength}}$`);

export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  if (!isConfigured() || !process.env.ADMIN_PIN) return NextResponse.json({ error: 'not_configured' }, { status: 503 });
  if (!PIN_RE.test(process.env.ADMIN_PIN)) {
    console.error(`ADMIN_PIN must be exactly ${limits.adminPinLength} digits. Update it in Vercel and redeploy.`);
    return NextResponse.json({ error: 'not_configured' }, { status: 503 });
  }

  const { pin } = (await req.json().catch(() => ({}))) as { pin?: string };
  const ip = clientIp(req);
  const supa = db();
  const since = new Date(Date.now() - WINDOW_MIN * 60000).toISOString();

  const { count } = await supa
    .from('admin_login_attempts')
    .select('id', { count: 'exact', head: true })
    .eq('ip', ip)
    .gte('created_at', since);
  if ((count ?? 0) >= MAX_FAILS) return NextResponse.json({ error: 'locked' }, { status: 429 });

  if (typeof pin !== 'string' || !PIN_RE.test(pin) || !pinMatches(pin)) {
    await supa.from('admin_login_attempts').insert({ ip });
    return NextResponse.json({ error: 'wrong_pin' }, { status: 401 });
  }

  await supa.from('admin_login_attempts').delete().eq('ip', ip);
  const { token, maxAge } = createSessionToken();
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge,
  });
  return res;
}
