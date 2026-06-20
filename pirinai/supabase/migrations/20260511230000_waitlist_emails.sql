-- supabase/migrations/20260511230000_waitlist_emails.sql
-- waitlist_emails: captura de emails para la lista de espera de Pirinai Academy
-- mientras los precios están ocultos. Solo INSERT público (anon/authenticated);
-- los reads y exports los hace el equipo via service_role.

create extension if not exists pgcrypto;

create table if not exists public.waitlist_emails (
  id         uuid        primary key default gen_random_uuid(),
  email      text        not null,
  source     text,
  created_at timestamptz not null default now()
);

-- Email único case-insensitive — el server action normaliza a lowercase antes
-- de insertar, pero el índice protege contra duplicados también si llega raw.
create unique index if not exists waitlist_emails_email_unique
  on public.waitlist_emails (lower(email));

alter table public.waitlist_emails enable row level security;

drop policy if exists "waitlist_emails_insert_public" on public.waitlist_emails;
create policy "waitlist_emails_insert_public"
  on public.waitlist_emails for insert
  to anon, authenticated
  with check (
    email is not null
    and length(email) between 5 and 320
    and email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
    and (source is null or length(source) <= 100)
  );

revoke select, update, delete on public.waitlist_emails from anon, authenticated;
grant insert on public.waitlist_emails to anon, authenticated;
