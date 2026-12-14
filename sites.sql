-- sites.sql - run once in Supabase: SQL Editor -> New query -> paste -> Run.
-- Creates an empty website registry that sites.html edits, with security rules:
--   * anyone can READ the list (it is public information)
--   * only YOU can add, change or delete websites
--
-- STEP 1: replace CHANGE_ME@example.com below with the email of your Supabase
--         Auth user (Authentication -> Users -> Add user). Until you do, nobody can write.
-- STEP 2: Authentication -> Sign In / Providers -> turn OFF "Allow new users to sign up".
-- The configured Auth email is the sole registry owner. Use your own account email
-- and keep this project in your Supabase account; all other users are read-only.

create table if not exists public.nexora_sites (
  id          text primary key check (id ~ '^[a-z0-9_]{1,24}$'),
  data        jsonb not null default '{}'::jsonb check (pg_column_size(data) < 20000),
  active      boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

alter table public.nexora_sites enable row level security;

drop policy if exists "sites are public" on public.nexora_sites;
create policy "sites are public" on public.nexora_sites
  for select to anon, authenticated using (true);

drop policy if exists "owner adds sites" on public.nexora_sites;
create policy "owner adds sites" on public.nexora_sites
  for insert to authenticated with check ((auth.jwt() ->> 'email') = 'CHANGE_ME@example.com');

drop policy if exists "owner edits sites" on public.nexora_sites;
create policy "owner edits sites" on public.nexora_sites
  for update to authenticated using ((auth.jwt() ->> 'email') = 'CHANGE_ME@example.com')
  with check ((auth.jwt() ->> 'email') = 'CHANGE_ME@example.com');

drop policy if exists "owner deletes sites" on public.nexora_sites;
create policy "owner deletes sites" on public.nexora_sites
  for delete to authenticated using ((auth.jwt() ->> 'email') = 'CHANGE_ME@example.com');

-- No websites are inserted. Add them from sites.html after setup.
