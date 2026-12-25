'use client';

import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { supabaseUrl } from './supabase-url';

let client: SupabaseClient | null = null;

/** Browser client (public key): used for direct photo uploads and live updates. */
export function browserDb(): SupabaseClient | null {
  const url = supabaseUrl();
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  if (!client) client = createClient(url, key, { auth: { persistSession: false } });
  return client;
}

export const BUCKET = 'wedding-photos';
