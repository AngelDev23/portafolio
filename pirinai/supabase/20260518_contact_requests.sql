-- Tabla para guardar los mensajes del formulario de contacto de pirinai.com
create table if not exists public.contact_requests (
  id          uuid        primary key default gen_random_uuid(),
  name        text        not null,
  email       text        not null,
  company     text,
  message     text        not null,
  status      text        not null default 'new'
                check (status in ('new', 'replied')),
  admin_reply text,
  replied_at  timestamptz,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists contact_requests_status_idx
  on public.contact_requests (status);

create index if not exists contact_requests_created_at_idx
  on public.contact_requests (created_at desc);

alter table public.contact_requests enable row level security;

-- Cualquiera puede insertar (formulario público)
create policy "public_insert_contact_requests"
  on public.contact_requests for insert
  to anon, authenticated
  with check (true);

-- Solo el service role (admin via createAdminClient) puede leer y actualizar;
-- los usuarios autenticados normales no tienen acceso a mensajes de otros.
