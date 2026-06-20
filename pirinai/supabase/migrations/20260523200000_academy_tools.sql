-- Pirinai Tools: schema para el armario interno de tools propietarias.
-- v1 lanza con 2 tools (Transiciones Inmobiliarias + Hooks Inmobiliarias),
-- con presets mayormente prompt-only para validar demanda barato antes de
-- conectar Higgsfield. El día que conectemos el agente, los presets que
-- veamos que más tiran se cambian a mode='generate' y ya consumen créditos.

create extension if not exists pgcrypto;

-- ─── 1. academy_tools (registry) ────────────────────────────────────────
create table if not exists public.academy_tools (
  id                 uuid        primary key default gen_random_uuid(),
  slug               text        not null unique,   -- 'transiciones-inmobiliarias'
  name               text        not null,          -- 'Transiciones Inmobiliarias'
  category           text        not null,          -- 'inmobiliarias' | 'virales' | ...
  short_description  text,                          -- 1 línea para listing
  long_description   text,                          -- markdown para detail
  hero_image_url     text,
  status             text        not null default 'live'
    check (status in ('live','beta','coming-soon','archived')),
  is_public_visible  boolean     not null default false,  -- showcase público en /tools
  required_plan      text,                          -- 'lifetime' | 'monthly' | null = any
  sort_order         int         not null default 0,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

create index if not exists academy_tools_status_idx
  on public.academy_tools(status, sort_order);
create index if not exists academy_tools_category_idx
  on public.academy_tools(category);

alter table public.academy_tools enable row level security;
drop policy if exists "academy_tools_public_read_live" on public.academy_tools;
create policy "academy_tools_public_read_live"
  on public.academy_tools for select
  to anon, authenticated
  using (status = 'live' or status = 'beta');
revoke insert, update, delete on public.academy_tools from anon, authenticated;

-- ─── 2. tool_presets ────────────────────────────────────────────────────
create table if not exists public.tool_presets (
  id                  uuid        primary key default gen_random_uuid(),
  tool_slug           text        not null references public.academy_tools(slug) on delete cascade,
  slug                text        not null,
  name                text        not null,
  short_description   text,
  long_description    text,                  -- markdown — "cómo usar este prompt"
  thumbnail_url       text,
  example_video_url   text,                  -- output ejemplo (mp4/webm)
  example_image_url   text,                  -- output ejemplo si no hay vídeo
  mode                text        not null default 'prompt_only'
    check (mode in ('prompt_only','generate')),
  prompt_template     text        not null,  -- el prompt que se envía a Higgsfield (o que el user copia)
  input_count         int         not null default 1
    check (input_count between 0 and 4),
  input_labels        text[]      default '{}'::text[],   -- ej. ['Imagen inicial', 'Imagen final']
  duration_seconds    int         not null default 5,
  aspect_ratio        text        not null default '9:16',
  motion_intensity    text                                       -- 'low' | 'medium' | 'high' (info only)
    check (motion_intensity in ('low','medium','high')),
  credit_cost         int         not null default 1,
  external_tool_hint  text,                  -- 'Higgsfield' | 'Kling' | 'Runway' — para mode=prompt_only
  status              text        not null default 'live'
    check (status in ('live','beta','coming-soon','archived')),
  sort_order          int         not null default 0,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  unique(tool_slug, slug)
);

create index if not exists tool_presets_status_idx
  on public.tool_presets(tool_slug, status, sort_order);

alter table public.tool_presets enable row level security;
drop policy if exists "tool_presets_public_read" on public.tool_presets;
create policy "tool_presets_public_read"
  on public.tool_presets for select
  to anon, authenticated
  using (status = 'live' or status = 'beta');
revoke insert, update, delete on public.tool_presets from anon, authenticated;

-- ─── 3. tool_generations (cola de jobs para mode=generate) ──────────────
create table if not exists public.tool_generations (
  id                  uuid        primary key default gen_random_uuid(),
  user_id             uuid        not null references auth.users(id) on delete cascade,
  tool_slug           text        not null,
  preset_slug         text        not null,
  input_image_urls    text[]      not null default '{}'::text[],
  prompt_used         text        not null,        -- snapshot del prompt al momento del request
  output_url          text,                        -- video URL cuando el agente termina
  status              text        not null default 'pending'
    check (status in ('pending','processing','done','failed','cancelled')),
  error_message       text,
  credits_used        int         not null default 1,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  started_at          timestamptz,
  completed_at        timestamptz
);

create index if not exists tool_generations_user_idx
  on public.tool_generations(user_id, created_at desc);
create index if not exists tool_generations_status_idx
  on public.tool_generations(status, created_at);

alter table public.tool_generations enable row level security;

-- Cada usuario ve solo sus generaciones
drop policy if exists "tool_generations_own_read" on public.tool_generations;
create policy "tool_generations_own_read"
  on public.tool_generations for select
  to authenticated
  using (auth.uid() = user_id);

-- Insert: solo el propio usuario (la app valida créditos en server action)
drop policy if exists "tool_generations_own_insert" on public.tool_generations;
create policy "tool_generations_own_insert"
  on public.tool_generations for insert
  to authenticated
  with check (auth.uid() = user_id);

-- Update / delete solo service_role (admin + agente Higgsfield)

-- ─── 4. tool_credits en user_subscriptions ──────────────────────────────
alter table public.user_subscriptions
  add column if not exists tool_credits_remaining int not null default 0;
alter table public.user_subscriptions
  add column if not exists tool_credits_reset_at  timestamptz;

comment on column public.user_subscriptions.tool_credits_remaining is
  'Créditos restantes para tools de generación (Transiciones, Hooks). Lifetime: 500/mes, Monthly: 50/mes, Blog: 0. Top-ups separados.';

-- ─── 5. SEED DATA ───────────────────────────────────────────────────────
-- 2 tools de salida + 8 presets (mostly prompt-only para validar demanda)

insert into public.academy_tools (slug, name, category, short_description, long_description, status, is_public_visible, sort_order) values
  ('transiciones-inmobiliarias',
   'Transiciones Inmobiliarias',
   'inmobiliarias',
   'Transiciones cinemáticas A→B con IA: cerradura→cocina, día→noche, dolly-in.',
   'Tool propietaria para crear transiciones de vídeo cinemáticas entre escenas de propiedades inmobiliarias. Cada preset tiene un prompt blindado para generar resultados consistentes. Algunas con generación integrada (consumen créditos), otras solo prompt para usar en tu propia cuenta de Higgsfield/Kling/Runway.',
   'live', true, 100),
  ('hooks-inmobiliarias',
   'Hooks Inmobiliarias',
   'inmobiliarias',
   'Primer plano viral de 3-5s que para el scroll: POV, zoom, gancho gráfico.',
   'Tool para generar el HOOK de tus Reels/TikToks de propiedades. Los primeros 3-5 segundos deciden si alguien sigue scrolleando o se queda. Presets curados para producir aperturas que enganchan: POV de llegada, cara→detalle, gancho visual con texto.',
   'live', true, 110)
on conflict (slug) do nothing;

-- Presets: Transiciones (5)
insert into public.tool_presets (tool_slug, slug, name, short_description, long_description, mode, prompt_template, input_count, input_labels, duration_seconds, aspect_ratio, motion_intensity, credit_cost, external_tool_hint, sort_order) values
  ('transiciones-inmobiliarias',
   'camino-del-sol',
   'Camino del sol',
   'Recorrido cinemático por la casa con luz dorada de atardecer.',
   '## Para qué\nCrea un recorrido cinemático por una propiedad iluminado por la luz dorada del atardecer (golden hour). Ideal para destacar materiales nobles y dar sensación de calidez.\n\n## Input ideal\n- 1 foto interior bien iluminada en horizontal o vertical 16:9.\n- Habitaciones con ventanas grandes que sugieran entrada de luz natural.',
   'generate',
   'cinematic dolly-in through luxury interior, golden hour sunlight streaming through windows, slow motion, warm tones, shallow depth of field, anamorphic lens, 4k cinematic',
   1, ARRAY['Foto interior']::text[], 5, '9:16', 'medium', 1, 'Higgsfield', 100),

  ('transiciones-inmobiliarias',
   'cerradura-cocina',
   'Cerradura → Cocina',
   'Entras por el agujero de la cerradura y aterrizas en la cocina principal.',
   '## Para qué\nEfecto viral: la cámara se mete por el agujero de la cerradura de la puerta principal y aterriza dramáticamente dentro de la propiedad (cocina, sala, lo que sea el WOW). Genera engagement brutal en Reels.\n\n## Input ideal\n- Foto 1: cerradura o detalle de puerta de entrada (close-up).\n- Foto 2: la habitación interior donde aterriza la cámara.',
   'prompt_only',
   'cinematic transition shot: extreme close-up of a brass keyhole on a wooden door, camera zooms into the keyhole and emerges in a luxury kitchen interior, smooth match cut, dramatic perspective shift, anamorphic lens, 4k',
   2, ARRAY['Cerradura', 'Cocina destino']::text[], 5, '9:16', 'high', 1, 'Higgsfield', 110),

  ('transiciones-inmobiliarias',
   'morph-habitaciones',
   'Morph entre habitaciones',
   'Sala se transforma en cocina con morph cinemático fluido.',
   '## Para qué\nMorph fluido entre dos espacios de la misma propiedad. Funciona muy bien para mostrar el flujo de la casa o comparar zonas (antes/después de una reforma, sala→dormitorio, etc).\n\n## Input ideal\n- Foto 1: habitación origen.\n- Foto 2: habitación destino.',
   'prompt_only',
   'cinematic morph transition from one luxury room to another, fluid camera movement, walls and furniture seamlessly transform, anamorphic lens, 4k, smooth realistic interpolation',
   2, ARRAY['Habitación 1', 'Habitación 2']::text[], 4, '9:16', 'high', 1, 'Higgsfield', 120),

  ('transiciones-inmobiliarias',
   'dia-noche',
   'Día → Noche',
   'Cambio temporal de iluminación: golden hour a luz cálida nocturna.',
   '## Para qué\nMuestra la misma propiedad de día y de noche en un solo vídeo. Increíble para destacar el ambiente nocturno (luces, vistas, terraza con luna). Top-tier para áticos y casas con vistas.\n\n## Input ideal\n- Foto 1: la propiedad de día.\n- Foto 2: la misma propiedad de noche (o foto día y dejas que la IA simule la noche).',
   'prompt_only',
   'cinematic time-lapse transition from golden hour daylight to atmospheric warm night with interior lights glowing, smooth lighting transition, anamorphic lens, 4k cinematic',
   2, ARRAY['Día', 'Noche']::text[], 5, '9:16', 'medium', 1, 'Higgsfield', 130),

  ('transiciones-inmobiliarias',
   'drone-pullback',
   'Drone pullback',
   'Sale del interior al exterior aéreo en un solo movimiento.',
   '## Para qué\nLa cámara empieza dentro de la propiedad y sale volando hacia atrás revelando el exterior y el entorno. Comunica entorno y ubicación premium en 5 segundos.\n\n## Input ideal\n- Foto 1: interior atractivo (mejor con ventana grande visible al fondo).\n- Foto 2 (opcional): vista aérea exterior.',
   'prompt_only',
   'cinematic drone pullback shot, camera starts inside a luxury interior and pulls back through the window revealing the building and surrounding landscape from above, smooth continuous motion, anamorphic, 4k',
   1, ARRAY['Interior']::text[], 6, '9:16', 'high', 1, 'Higgsfield', 140)
on conflict (tool_slug, slug) do nothing;

-- Presets: Hooks (3)
insert into public.tool_presets (tool_slug, slug, name, short_description, long_description, mode, prompt_template, input_count, input_labels, duration_seconds, aspect_ratio, motion_intensity, credit_cost, external_tool_hint, sort_order) values
  ('hooks-inmobiliarias',
   'pov-llegada-piso',
   'POV: Llegando al piso',
   'Primera persona. Mano abre la puerta y revela el piso. Hook de pertenencia.',
   '## Para qué\nGancho de **pertenencia**: el espectador se identifica como el que está llegando a su nuevo hogar. Funciona increíble para captar leads de compradores. Texto sugerido on-screen: "POV: por fin firmas".\n\n## Input ideal\n- Foto del interior justo detrás de la puerta de entrada.',
   'prompt_only',
   'first-person POV cinematic shot, hand reaching out to open a wooden door, smooth reveal of luxury interior behind the door, warm afternoon lighting, anamorphic lens, 4k cinematic, motivational tone',
   1, ARRAY['Interior tras la puerta']::text[], 3, '9:16', 'low', 1, 'Higgsfield', 100),

  ('hooks-inmobiliarias',
   'cara-detalle-piso',
   'Cara → Detalle killer',
   'Plano de tu cara que zoom-eás al elemento estrella del piso (cocina de lujo, vistas, jacuzzi).',
   '## Para qué\nClásico hook de "match cut": tu cara con expresión sorprendida → corte rápido al elemento que justifica esa sorpresa (la vista, la cocina, el armario walk-in). Crea curiosidad y prepara la pregunta "¿qué le sorprende tanto?".\n\n## Input ideal\n- Selfie tuya con expresión "wow".\n- Foto del detalle killer del piso.',
   'prompt_only',
   'cinematic match cut: medium shot of person with surprised expression looking off-screen, smooth quick zoom transitioning to a stunning interior detail (luxury kitchen / panoramic view / walk-in closet), anamorphic, 4k, viral reel style',
   2, ARRAY['Tu cara', 'Detalle killer']::text[], 3, '9:16', 'high', 1, 'Higgsfield', 110),

  ('hooks-inmobiliarias',
   'stop-scrolling',
   'Stop scrolling: 48h',
   'B-roll cinemático del piso con texto enorme overlay "VENDÍ ESTE PISO EN 48 HORAS".',
   '## Para qué\nGancho directo: el espectador ve un piso top + texto enorme con un claim concreto y verificable. El claim aumenta la curiosidad ("¿cómo?") y para el scroll. Usar SIEMPRE con un claim real para no defraudar después.\n\n## Input ideal\n- Foto del piso top en horizontal o vertical.\n- (Opcional) post-producción: añadir texto overlay grande tipo Capcut/Premiere.',
   'prompt_only',
   'cinematic slow dolly across luxury apartment interior, golden hour lighting, premium real estate b-roll, designed for adding large overlay text in post-production, anamorphic lens, 4k, viral reel format',
   1, ARRAY['B-roll del piso']::text[], 4, '9:16', 'medium', 1, 'Higgsfield', 120)
on conflict (tool_slug, slug) do nothing;

-- ─── Triggers updated_at ────────────────────────────────────────────────
drop trigger if exists academy_tools_touch_updated_at on public.academy_tools;
create trigger academy_tools_touch_updated_at
  before update on public.academy_tools
  for each row execute function public.academy_touch_updated_at();

drop trigger if exists tool_presets_touch_updated_at on public.tool_presets;
create trigger tool_presets_touch_updated_at
  before update on public.tool_presets
  for each row execute function public.academy_touch_updated_at();

drop trigger if exists tool_generations_touch_updated_at on public.tool_generations;
create trigger tool_generations_touch_updated_at
  before update on public.tool_generations
  for each row execute function public.academy_touch_updated_at();

comment on table public.academy_tools is
  'Registro de tools propias de Pirinai. Mostradas en /tools. Cada tool tiene N presets en tool_presets.';
comment on table public.tool_presets is
  'Presets dentro de cada tool. mode=generate llama al agente Higgsfield via tool_generations; mode=prompt_only solo muestra el prompt para copiar.';
comment on table public.tool_generations is
  'Cola de jobs para presets mode=generate. El agente externo (OpenClaw) polea WHERE status=pending, ejecuta en Higgsfield, sube el output y marca status=done.';
