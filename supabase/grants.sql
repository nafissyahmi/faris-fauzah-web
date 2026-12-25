-- Table access for the app's roles. New Supabase projects no longer grant this automatically.
-- Safe to run more than once. (Also included in schema.sql.)

grant usage on schema public to anon, authenticated, service_role;

-- Server (secret key): full access to the app's tables.
grant select, insert, update, delete
  on public.posts, public.photos, public.likes, public.admin_login_attempts
  to service_role;
grant usage, select on sequence public.admin_login_attempts_id_seq to service_role;
grant execute on function public.create_post(uuid, text, text, text, jsonb) to service_role;

-- Guests (publishable key): read-only, for live updates. Row Level Security still applies.
grant select on public.posts, public.photos to anon, authenticated;
