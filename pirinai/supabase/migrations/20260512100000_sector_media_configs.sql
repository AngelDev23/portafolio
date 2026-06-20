-- supabase/migrations/20260512100000_sector_media_configs.sql
-- 3 imágenes verticales por sector en SectorBridge (Inmobiliarias, PYMEs,
-- Marketing & agencias) gestionables desde /admin. URL apunta a Vercel Blob.

create table if not exists public.sector_media_configs (
  sector      text        not null check (sector in ('inmobiliarias','pymes','marketing')),
  slot_index  smallint    not null check (slot_index between 1 and 3),
  media_url   text,
  updated_at  timestamptz not null default now(),
  primary key (sector, slot_index)
);

-- RLS: lectura pública (la landing /academia-site la consume vía API),
-- escritura solo via service_role (server action gated por requireAcademyAdmin).
alter table public.sector_media_configs enable row level security;

drop policy if exists "sector_media_configs_public_read" on public.sector_media_configs;
create policy "sector_media_configs_public_read"
  on public.sector_media_configs for select
  to anon, authenticated
  using (true);

-- Seed: 9 filas (3 sectores × 3 slots), media_url null hasta que se suban.
insert into public.sector_media_configs (sector, slot_index) values
  ('inmobiliarias', 1), ('inmobiliarias', 2), ('inmobiliarias', 3),
  ('pymes', 1),         ('pymes', 2),         ('pymes', 3),
  ('marketing', 1),     ('marketing', 2),     ('marketing', 3)
on conflict (sector, slot_index) do nothing;
