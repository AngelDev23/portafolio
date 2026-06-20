-- supabase/migrations/20260520210000_seo_agent_infra.sql
-- Infraestructura para que un agente SEO externo (OpenClaw u otro) audite
-- el sitio público y proponga cambios que el admin aprueba desde /admin.
--
-- 3 tablas:
--   seo_audit_runs   → histórico de cada auditoría (raw_report jsonb completo)
--   seo_suggestions  → propuestas individuales (pending → approved/rejected/applied)
--   seo_overrides    → lo que la web sirve dinámicamente (lectura pública)

create extension if not exists pgcrypto;

-- ─── 1. Audit runs ──────────────────────────────────────────────────────────
create table if not exists public.seo_audit_runs (
  id            uuid        primary key default gen_random_uuid(),
  agent_name    text        not null,
  started_at    timestamptz not null default now(),
  finished_at   timestamptz,
  status        text        not null default 'running'
    check (status in ('running','done','failed')),
  pages_scanned int         not null default 0,
  issues_found  int         not null default 0,
  summary_md    text,
  raw_report    jsonb
);

create index if not exists seo_audit_runs_started_idx
  on public.seo_audit_runs(started_at desc);

alter table public.seo_audit_runs enable row level security;
-- Sin policies → solo service_role.

-- ─── 2. Suggestions ─────────────────────────────────────────────────────────
create table if not exists public.seo_suggestions (
  id              uuid        primary key default gen_random_uuid(),
  run_id          uuid        references public.seo_audit_runs(id) on delete cascade,
  page_path       text        not null,
  category        text        not null check (category in (
    'meta','schema','content','technical',
    'broken_link','internal_link','image_alt','accessibility','performance'
  )),
  severity        text        not null default 'medium'
    check (severity in ('low','medium','high','critical')),
  field           text,
  current_value   text,
  proposed_value  text,
  rationale       text,
  status          text        not null default 'pending'
    check (status in ('pending','approved','rejected','applied','informational')),
  applied_at      timestamptz,
  rejected_reason text,
  created_at      timestamptz not null default now()
);

create index if not exists seo_suggestions_status_idx
  on public.seo_suggestions(status, created_at desc);
create index if not exists seo_suggestions_path_idx
  on public.seo_suggestions(page_path);
create index if not exists seo_suggestions_run_idx
  on public.seo_suggestions(run_id);

alter table public.seo_suggestions enable row level security;
-- Sin policies → solo service_role.

-- ─── 3. Overrides aplicados (lectura pública) ───────────────────────────────
create table if not exists public.seo_overrides (
  page_path     text        primary key,
  title         text,
  description   text,
  og_image_url  text,
  canonical_url text,
  jsonld        jsonb,
  updated_at    timestamptz not null default now(),
  updated_by    text
);

alter table public.seo_overrides enable row level security;

drop policy if exists "seo_overrides_public_read" on public.seo_overrides;
create policy "seo_overrides_public_read"
  on public.seo_overrides for select
  to anon, authenticated
  using (true);

revoke insert, update, delete on public.seo_overrides from anon, authenticated;
-- service_role tiene acceso por defecto.

comment on table public.seo_audit_runs is
  'Cada ejecución del agente SEO. raw_report guarda el JSON crudo completo.';
comment on table public.seo_suggestions is
  'Propuestas atómicas del agente. Aprobadas con category meta/schema → auto-aplican a seo_overrides.';
comment on table public.seo_overrides is
  'Lo que la web sirve dinámicamente (title/meta/og/canonical/jsonld por path).';
