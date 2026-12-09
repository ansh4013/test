-- sites.sql - run once in Supabase: SQL Editor -> New query -> paste -> Run.
-- Creates the list of websites that sites.html edits, with security rules:
--   * anyone can READ the list (it is public information)
--   * only YOU can add, change or delete websites
--
-- STEP 1: replace CHANGE_ME@example.com below with the email of your Supabase
--         Auth user (Authentication -> Users -> Add user). Until you do, nobody can write.
-- STEP 2: Authentication -> Sign In / Providers -> turn OFF "Allow new users to sign up".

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

-- Your current websites (safe to re-run; existing rows are kept)
insert into public.nexora_sites (id, data, active) values
  ('nexora', '{"id":"nexora","name":"Nexora AI","url":"https://ansh4013.github.io/aichatbot-/","tagline":"The next era of digital intelligence","description":"Nexora AI is a futuristic artificial intelligence platform designed to help people think beyond, create beyond and explore the next era of digital intelligence.","keywords":["AI assistant","creative intelligence","problem solving","future technology","next generation AI"],"category":"Artificial intelligence","schemaType":"WebApplication","language":"en","location":{"country":"","region":"","city":"","lat":"","lng":"","geoRegion":""},"areaServed":"Worldwide","image":"","faq":[],"sameAs":[],"alternates":[],"hub":false,"active":true,"updated":""}'::jsonb, true),
  ('discipline', '{"id":"discipline","name":"Discipline","url":"https://ansh4013.github.io/dashboard/discipline.html","tagline":"Consistency, focus and habits","description":"A platform dedicated to consistency, self-improvement, focus and the habits that shape extraordinary futures.","keywords":["discipline","habits","focus","self improvement","consistency"],"category":"Productivity","schemaType":"WebSite","language":"en","location":{"country":"","region":"","city":"","lat":"","lng":"","geoRegion":""},"areaServed":"Worldwide","image":"","faq":[],"sameAs":[],"alternates":[],"hub":false,"active":true,"updated":""}'::jsonb, true),
  ('dashboard', '{"id":"dashboard","name":"Main Dashboard","url":"https://ansh4013.github.io/dashboard/","tagline":"Your websites in one place","description":"A personal dashboard that links to every website, tracks live visitors and ranks each site automatically.","keywords":["dashboard","website analytics","site ranking","portfolio"],"category":"Analytics","schemaType":"WebSite","language":"en","location":{"country":"","region":"","city":"","lat":"","lng":"","geoRegion":""},"areaServed":"Worldwide","image":"","faq":[],"sameAs":[],"alternates":[],"hub":true,"active":true,"updated":""}'::jsonb, true)
on conflict (id) do nothing;
