-- Video config for the 3 static course marketing pages (ads, apps, automatizaciones).
-- Completely separate from academy_courses — these are landing pages, not course records.

create table if not exists public.marketing_page_configs (
  slug                text        primary key,
  preview_short_1_url text,
  preview_short_2_url text,
  preview_short_3_url text,
  intro_video_url     text,
  spec_videos         jsonb,
  updated_at          timestamptz not null default now()
);

-- Pre-seed the 3 marketing pages so the admin always has rows to update
insert into public.marketing_page_configs (slug)
values ('ads'), ('apps'), ('automatizaciones')
on conflict (slug) do nothing;

-- RLS: service-role client can write; public can read
alter table public.marketing_page_configs enable row level security;

drop policy if exists "public_read_marketing_configs" on public.marketing_page_configs;
create policy "public_read_marketing_configs"
  on public.marketing_page_configs
  for select
  using (true);

revoke insert, update, delete on public.marketing_page_configs from anon, authenticated;
grant select on public.marketing_page_configs to anon, authenticated;
