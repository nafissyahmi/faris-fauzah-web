/**
 * The Supabase project address from NEXT_PUBLIC_SUPABASE_URL, cleaned up.
 * Also accepts a bare Project ID (e.g. "abcdefghijklmnopqrst") and turns it into the full URL.
 * Returns null when the value is missing or can't be a valid address.
 */
export function supabaseUrl(): string | null {
  const raw = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? '').trim().replace(/\/+$/, '');
  if (!raw) return null;
  const url = /^[a-z0-9]{20}$/.test(raw) ? `https://${raw}.supabase.co` : raw;
  try {
    const u = new URL(url);
    return u.protocol === 'https:' || u.protocol === 'http:' ? url : null;
  } catch {
    return null;
  }
}
