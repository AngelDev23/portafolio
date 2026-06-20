-- supabase/migrations/20260529000000_funnel_handoffs.sql
-- Handoffs del bot → agente humano/IA en WhatsApp.
-- El bot es transaccional ("escribo 'resumen' y me entrega el recurso"); cuando el
-- lead se sale del guion (texto libre en mitad de la secuencia), el bot le ofrece
-- pasar la duda a WhatsApp y guarda el contacto + contexto en bruto aquí.
-- El agente externo polea `where status = 'pending'` y atiende.

-- ─── 1. Mini-FSM en leads ───────────────────────────────────────────────────
-- Una sola columna que marca qué espera el bot del próximo mensaje del lead.
-- null = nada especial; 'handoff' = esperando datos de WhatsApp + contexto.
alter table public.leads
  add column if not exists awaiting text;

-- ─── 2. Tabla handoffs ──────────────────────────────────────────────────────
create table if not exists public.handoffs (
  id          uuid        primary key default gen_random_uuid(),
  lead_id     uuid        references public.leads(id) on delete set null,
  channel     text        not null default 'whatsapp'
    check (channel in ('whatsapp','email','call')),
  contact     text        not null,                       -- p.ej. +34666112233
  context     jsonb,                                      -- { raw_text, telegram_username, first_name, sequence_id, from_status }
  status      text        not null default 'pending'
    check (status in ('pending','handled','dropped')),
  created_at  timestamptz not null default now(),
  handled_at  timestamptz
);

create index if not exists handoffs_status_idx  on public.handoffs(status, created_at desc);
create index if not exists handoffs_lead_idx    on public.handoffs(lead_id);

alter table public.handoffs enable row level security;
-- Sin policies → solo service_role (datos personales: nº de teléfono).

comment on table public.handoffs is
  'Cola del bot → agente WhatsApp. Bot encola; agente externo polea pending y marca handled.';
comment on column public.leads.awaiting is
  'Mini-FSM del webhook: qué espera el bot del siguiente mensaje del lead (null | handoff).';
