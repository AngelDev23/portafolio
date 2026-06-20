-- supabase/migrations/20260527120000_funnel_relations_anti_limbo.sql
-- ALTERs aditivos sobre el funnel ya creado (20260527000000):
--   · relaciona lead_magnets/offers con tools y cursos existentes
--   · amplía el state machine anti-limbo (estados nuevos + evento watchdog)
-- Idempotente (add column if not exists + drop/add constraint). Necesario para
-- DBs donde la primera migración se aplicó antes de añadir estas columnas.

-- ─── offers: relación con cursos/tools + secuencia que vende la oferta ───────
alter table public.offers add column if not exists course_id   uuid references public.academy_courses(id) on delete set null;
alter table public.offers add column if not exists tool_slug   text references public.academy_tools(slug) on delete set null;
alter table public.offers add column if not exists sequence_id uuid references public.sequences(id)       on delete set null;

-- ─── lead_magnets: el LM "es" un tool/receta existente ──────────────────────
alter table public.lead_magnets add column if not exists tool_slug      text references public.academy_tools(slug) on delete set null;
alter table public.lead_magnets add column if not exists tool_preset_id uuid references public.tool_presets(id)    on delete set null;

-- ─── leads: segmento, oferta actual y enum de estados ampliado ──────────────
alter table public.leads add column if not exists niche            text;
alter table public.leads add column if not exists current_offer_id uuid references public.offers(id) on delete set null;

alter table public.leads drop constraint if exists leads_status_check;
alter table public.leads add  constraint leads_status_check
  check (status in ('new','active','nurturing','buyer','customer','cold','archived','unsubscribed'));

-- ─── funnel_events: añade el tipo 'watchdog' ────────────────────────────────
alter table public.funnel_events drop constraint if exists funnel_events_type_check;
alter table public.funnel_events add  constraint funnel_events_type_check
  check (type in ('capture','start','deliver','click','message_sent','purchase','comment','unsubscribe','watchdog'));
