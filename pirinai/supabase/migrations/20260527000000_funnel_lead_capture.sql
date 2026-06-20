-- supabase/migrations/20260527000000_funnel_lead_capture.sql
-- Infraestructura del funnel de captación: short → ManyChat/bio → bot Telegram → lead.
-- El bot (api/telegram) y el runner (api/cron/sequence) escriben con service_role.
-- ManyChat solo hace el comentario→DM de IG; aquí no participa salvo logs opcionales.
--
-- Tablas:
--   sequences / sequence_messages → la "escalera de subida" (drip por nicho)
--   lead_magnets                  → recursos gratis, ruteados por payload/keyword
--   offers                        → tripwire / curso / academia (escalera de valor)
--   leads                         → personas capturadas + estado de secuencia
--   funnel_events                 → analítica/atribución (short → lead → compra)
--   funnel_purchases              → compras confirmadas (Stripe)
--
-- Convención RLS (igual que seo_agent_infra): sin policies → solo service_role.
-- Excepción: lead_magnets/offers tienen lectura pública del catálogo publicado
-- (la página /recursos y los checkouts lo leen sin service role).

create extension if not exists pgcrypto;

-- ─── 1. Secuencias (drip) ───────────────────────────────────────────────────
create table if not exists public.sequences (
  id          uuid        primary key default gen_random_uuid(),
  slug        text        not null unique,
  niche       text,
  name        text        not null,
  created_at  timestamptz not null default now()
);

create table if not exists public.sequence_messages (
  id            uuid        primary key default gen_random_uuid(),
  sequence_id   uuid        not null references public.sequences(id) on delete cascade,
  step_order    int         not null,
  delay_minutes int         not null default 0,   -- desde el alta en la secuencia / paso previo
  body          text        not null,
  media_url     text,
  buttons       jsonb,                            -- [{ "text": "...", "url": "..." }]
  created_at    timestamptz not null default now(),
  unique (sequence_id, step_order)
);

create index if not exists sequence_messages_seq_idx
  on public.sequence_messages(sequence_id, step_order);

alter table public.sequences         enable row level security;
alter table public.sequence_messages enable row level security;
-- Sin policies → solo service_role (el bot las lee con service role).

-- ─── 2. Ofertas (escalera de valor) ─────────────────────────────────────────
create table if not exists public.offers (
  id             uuid        primary key default gen_random_uuid(),
  slug           text        not null unique,
  name           text        not null,
  tier           text        not null check (tier in ('tripwire','course','academy')),
  niche          text,
  price_cents    int         not null default 0,
  currency       text        not null default 'eur',
  stripe_price_id text,
  next_offer_id  uuid        references public.offers(id) on delete set null,  -- ascensión
  checkout_url   text,
  course_id      uuid        references public.academy_courses(id) on delete set null, -- tier='course' → el curso real (p.ej. el de €200)
  tool_slug      text        references public.academy_tools(slug) on delete set null, -- tool/categoría al que pertenece la oferta
  sequence_id    uuid        references public.sequences(id) on delete set null,       -- secuencia que VENDE esta oferta (usada al ascender)
  status         text        not null default 'draft'
    check (status in ('draft','active','archived')),
  created_at     timestamptz not null default now()
);

alter table public.offers enable row level security;
drop policy if exists "offers_public_read" on public.offers;
create policy "offers_public_read"
  on public.offers for select
  to anon, authenticated
  using (status = 'active');
revoke insert, update, delete on public.offers from anon, authenticated;

-- ─── 3. Lead magnets ────────────────────────────────────────────────────────
create table if not exists public.lead_magnets (
  id           uuid        primary key default gen_random_uuid(),
  slug         text        not null unique,
  title        text        not null,
  niche        text,
  format       text        check (format in ('prompt','workflow','pdf','template','video','link','other')),
  description  text,
  asset_url    text,                               -- Vercel Blob u otro
  payload      text        not null unique,         -- deep-link ?start=<payload> (A-Z a-z 0-9 _ -, <=64)
  keyword      text,                               -- trigger de codeword / ManyChat
  offer_id     uuid        references public.offers(id) on delete set null,      -- tripwire al que puentea
  sequence_id  uuid        references public.sequences(id) on delete set null,   -- secuencia a arrancar
  tool_slug      text      references public.academy_tools(slug) on delete set null, -- el LM "es" este tool (entrega = link a /tools/<slug>)
  tool_preset_id uuid      references public.tool_presets(id) on delete set null,    -- o una receta concreta del tool
  status       text        not null default 'draft'
    check (status in ('draft','published','archived')),
  created_at   timestamptz not null default now()
);

create index if not exists lead_magnets_payload_idx on public.lead_magnets(payload);
create index if not exists lead_magnets_keyword_idx on public.lead_magnets(lower(keyword));

alter table public.lead_magnets enable row level security;
drop policy if exists "lead_magnets_public_read" on public.lead_magnets;
create policy "lead_magnets_public_read"
  on public.lead_magnets for select
  to anon, authenticated
  using (status = 'published');
revoke insert, update, delete on public.lead_magnets from anon, authenticated;

-- ─── 4. Leads ───────────────────────────────────────────────────────────────
create table if not exists public.leads (
  id                    uuid        primary key default gen_random_uuid(),
  telegram_id           bigint      unique,         -- id numérico de Telegram (cabe en bigint)
  telegram_username     text,
  first_name            text,
  email                 text,
  platform              text        check (platform in ('ig','tiktok','youtube','telegram','other')),
  niche                 text,                                                    -- segmento, derivado del lead magnet de entrada
  source_lead_magnet_id uuid        references public.lead_magnets(id) on delete set null,
  current_offer_id      uuid        references public.offers(id) on delete set null,  -- oferta que se le está vendiendo ahora
  status                text        not null default 'new'
    -- state machine anti-limbo (ver lib/funnel.ts): cada estado no-terminal tiene salida garantizada
    check (status in ('new','active','nurturing','buyer','customer','cold','archived','unsubscribed')),
  sequence_id           uuid        references public.sequences(id) on delete set null,
  sequence_step         int         not null default 0,
  next_message_at       timestamptz,                -- null = sin mensaje pendiente; el runner lee esto
  tags                  text[]      not null default '{}',
  created_at            timestamptz not null default now(),
  last_active_at        timestamptz not null default now()
);

-- El runner consulta leads "vencidos": índice parcial para que sea barato.
create index if not exists leads_due_idx
  on public.leads(next_message_at)
  where next_message_at is not null;
create index if not exists leads_status_idx on public.leads(status);

alter table public.leads enable row level security;
-- Sin policies → solo service_role (datos personales).

-- ─── 5. Eventos (analítica / atribución) ────────────────────────────────────
create table if not exists public.funnel_events (
  id            uuid        primary key default gen_random_uuid(),
  lead_id       uuid        references public.leads(id) on delete set null,
  type          text        not null check (type in (
    'capture','start','deliver','click','message_sent','purchase','comment','unsubscribe','watchdog'
  )),
  lead_magnet_id uuid       references public.lead_magnets(id) on delete set null,
  offer_id      uuid        references public.offers(id) on delete set null,
  metadata      jsonb,
  created_at    timestamptz not null default now()
);

create index if not exists funnel_events_lead_idx    on public.funnel_events(lead_id);
create index if not exists funnel_events_type_idx    on public.funnel_events(type, created_at desc);
create index if not exists funnel_events_created_idx on public.funnel_events(created_at desc);

alter table public.funnel_events enable row level security;
-- Sin policies → solo service_role.

-- ─── 6. Compras ─────────────────────────────────────────────────────────────
create table if not exists public.funnel_purchases (
  id                uuid        primary key default gen_random_uuid(),
  lead_id           uuid        references public.leads(id) on delete set null,
  offer_id          uuid        references public.offers(id) on delete set null,
  stripe_session_id text        unique,
  amount_cents      int,
  currency          text        not null default 'eur',
  status            text        not null default 'paid'
    check (status in ('paid','refunded','disputed')),
  created_at        timestamptz not null default now()
);

create index if not exists funnel_purchases_lead_idx on public.funnel_purchases(lead_id);

alter table public.funnel_purchases enable row level security;
-- Sin policies → solo service_role.

-- ─── Comentarios ────────────────────────────────────────────────────────────
comment on table public.sequences        is 'Secuencias de subida (drip) por nicho.';
comment on table public.sequence_messages is 'Mensajes ordenados de cada secuencia; delay_minutes desde el alta.';
comment on table public.lead_magnets     is 'Recursos gratis; el bot rutea por payload (deep-link) o keyword.';
comment on table public.offers           is 'Escalera de valor: tripwire/course/academy; next_offer_id = ascensión.';
comment on table public.leads            is 'Personas capturadas; next_message_at gobierna el runner de la secuencia.';
comment on table public.funnel_events    is 'Atribución y analítica del funnel (short → lead → compra).';
comment on table public.funnel_purchases is 'Compras confirmadas vía Stripe.';
