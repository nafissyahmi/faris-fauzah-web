-- Faris & Fauzah Wedding Photo Wall: database setup.
-- Run this once in Supabase -> SQL Editor -> New query -> Run.
-- Safe to re-run.

create extension if not exists pgcrypto;

-- One post = one guest share (1-10 photos + name + optional wish + tag).
create table if not exists public.posts (
  id uuid primary key,
  guest_name text not null check (char_length(guest_name) between 1 and 60),
  wish text check (wish is null or char_length(wish) <= 120),
  tag text not null check (char_length(tag) between 1 and 20),
  like_count integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists posts_created_at_idx on public.posts (created_at desc);

create table if not exists public.photos (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts (id) on delete cascade,
  position smallint not null default 0,
  original_path text not null,
  display_path text not null,
  thumb_path text not null,
  width integer,
  height integer,
  size_bytes bigint not null default 0,
  content_type text,
  created_at timestamptz not null default now()
);
create index if not exists photos_post_id_idx on public.photos (post_id, position);

-- One like per phone per post. device_id is a random id stored on the guest's phone.
create table if not exists public.likes (
  post_id uuid not null references public.posts (id) on delete cascade,
  device_id uuid not null,
  created_at timestamptz not null default now(),
  primary key (post_id, device_id)
);

-- Failed admin PIN attempts, used for the lockout.
create table if not exists public.admin_login_attempts (
  id bigserial primary key,
  ip text not null,
  created_at timestamptz not null default now()
);
create index if not exists admin_login_attempts_ip_idx on public.admin_login_attempts (ip, created_at desc);

-- Keep posts.like_count in sync with the likes table.
create or replace function public.sync_like_count() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    update posts set like_count = like_count + 1 where id = new.post_id;
  elsif tg_op = 'DELETE' then
    update posts set like_count = greatest(like_count - 1, 0) where id = old.post_id;
  end if;
  return null;
end $$;

drop trigger if exists likes_sync_count on public.likes;
create trigger likes_sync_count after insert or delete on public.likes
for each row execute function public.sync_like_count();

-- Create a post and its photos in one transaction, so the live wall
-- never sees a post without its photos.
create or replace function public.create_post(
  p_id uuid, p_name text, p_wish text, p_tag text, p_photos jsonb
) returns void
language plpgsql security definer set search_path = public as $$
begin
  insert into posts (id, guest_name, wish, tag) values (p_id, p_name, nullif(p_wish, ''), p_tag);
  insert into photos (post_id, position, original_path, display_path, thumb_path, width, height, size_bytes, content_type)
  select p_id,
         (ph->>'position')::smallint,
         ph->>'original_path',
         ph->>'display_path',
         ph->>'thumb_path',
         nullif(ph->>'width', '')::integer,
         nullif(ph->>'height', '')::integer,
         coalesce((ph->>'size_bytes')::bigint, 0),
         ph->>'content_type'
  from jsonb_array_elements(p_photos) as ph;
end $$;

-- Only the server (service role) may call it.
revoke all on function public.create_post(uuid, text, text, text, jsonb) from public, anon, authenticated;

-- Row Level Security: guests' browsers may only READ posts/photos
-- (needed for live updates). All writes go through the app's server.
alter table public.posts enable row level security;
alter table public.photos enable row level security;
alter table public.likes enable row level security;
alter table public.admin_login_attempts enable row level security;

drop policy if exists "Public can read posts" on public.posts;
create policy "Public can read posts" on public.posts for select to anon, authenticated using (true);
drop policy if exists "Public can read photos" on public.photos;
create policy "Public can read photos" on public.photos for select to anon, authenticated using (true);

-- Table access (new Supabase projects no longer grant this automatically).
grant usage on schema public to anon, authenticated, service_role;

-- Server (secret key): full access to the app's tables.
grant select, insert, update, delete
  on public.posts, public.photos, public.likes, public.admin_login_attempts
  to service_role;
grant usage, select on sequence public.admin_login_attempts_id_seq to service_role;
grant execute on function public.create_post(uuid, text, text, text, jsonb) to service_role;

-- Guests (publishable key): read-only, for live updates. Row Level Security still applies.
grant select on public.posts, public.photos to anon, authenticated;

-- Live updates.
do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'posts') then
    alter publication supabase_realtime add table public.posts;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'photos') then
    alter publication supabase_realtime add table public.photos;
  end if;
end $$;

-- Photo storage bucket (public read, 25 MB per file, images only).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'wedding-photos', 'wedding-photos', true, 26214400,
  array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'image/gif']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
