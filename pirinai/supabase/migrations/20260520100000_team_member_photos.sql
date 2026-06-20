-- supabase/migrations/20260520100000_team_member_photos.sql
-- Fotos del equipo en la TeamSection de /academia. Solo guardamos la URL
-- de Blob; nombre/rol/bio siguen hardcoded en el array TEAM de
-- components/academia/team-section.tsx (no son editables desde admin).

create table if not exists public.team_member_photos (
  slug       text        primary key,
  photo_url  text,
  updated_at timestamptz not null default now()
);

alter table public.team_member_photos enable row level security;

drop policy if exists "team_member_photos_public_read" on public.team_member_photos;
create policy "team_member_photos_public_read"
  on public.team_member_photos for select
  to anon, authenticated
  using (true);

-- Seed con los 8 slugs que matchean el array TEAM en team-section.tsx.
-- photo_url null hasta que se suban via /admin.
insert into public.team_member_photos (slug) values
  ('victor-founder'),
  ('angel'),
  ('jorge'),
  ('christofer'),
  ('victor-eng'),
  ('albert'),
  ('oscar'),
  ('jesus')
on conflict (slug) do nothing;
