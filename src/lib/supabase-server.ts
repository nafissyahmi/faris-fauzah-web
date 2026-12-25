import 'server-only';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { supabaseUrl } from './supabase-url';

export const BUCKET = 'wedding-photos';

let client: SupabaseClient | null = null;
let warned = false;

export function isConfigured() {
  const ok = Boolean(supabaseUrl() && process.env.SUPABASE_SERVICE_ROLE_KEY);
  if (!ok && process.env.NEXT_PUBLIC_SUPABASE_URL && !warned) {
    warned = true;
    console.warn('NEXT_PUBLIC_SUPABASE_URL is not a valid address. Use the Project URL, e.g. https://abcdefghijklmnopqrst.supabase.co');
  }
  return ok;
}

/** Server-only client with full access. Never import this from client components. */
export function db(): SupabaseClient {
  if (!isConfigured()) throw new Error('Supabase is not configured. Fill in .env.local (see .env.example).');
  if (!client) {
    client = createClient(supabaseUrl()!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return client;
}

export function publicUrl(path: string) {
  return `${supabaseUrl()}/storage/v1/object/public/${BUCKET}/${path
    .split('/')
    .map(encodeURIComponent)
    .join('/')}`;
}
