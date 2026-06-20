-- Videos editables para la cuadrícula de casos de uso en la landing de la academia
create table if not exists public.use_case_configs (
  id         text        primary key,
  video_url  text,
  updated_at timestamptz not null default now()
);

-- RLS: solo lectura pública; escritura reservada al service role
alter table public.use_case_configs enable row level security;

create policy "use_case_configs_public_read"
  on public.use_case_configs for select
  to anon, authenticated
  using (true);

-- Seed con los 12 IDs del UseCaseGrid
insert into public.use_case_configs (id) values
  ('real-estate'),
  ('architecture'),
  ('product-model'),
  ('ugc'),
  ('avatar'),
  ('influencer'),
  ('invoices'),
  ('virtual-employee'),
  ('dashboard'),
  ('app'),
  ('website'),
  ('system')
on conflict (id) do nothing;
