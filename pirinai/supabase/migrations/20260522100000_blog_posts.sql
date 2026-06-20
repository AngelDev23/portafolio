-- supabase/migrations/20260522100000_blog_posts.sql
-- Blog de Pirinai Academy: noticias de IA + análisis, modelo lead-in con paywall.
--
-- Acceso a contenido paywalled:
--  - Lifetime de academia → acceso total a todo el blog.
--  - Suscripción 'blog_monthly' (80 €/mes) → acceso total al blog (sin academia).
--  - Anónimos / monthly de academia → ven solo el preview (paywall_after_chars).

create extension if not exists pgcrypto;

-- ─── 1. Relajar el check de user_subscriptions.plan ─────────────────────────
-- Necesitamos un nuevo plan 'blog_monthly'.
alter table public.user_subscriptions
  drop constraint if exists user_subscriptions_plan_check;

alter table public.user_subscriptions
  add constraint user_subscriptions_plan_check
    check (plan in ('monthly', 'lifetime', 'blog_monthly'));

comment on column public.user_subscriptions.plan is
  'monthly: academia mensual; lifetime: academia de por vida (incluye blog); blog_monthly: solo blog (80 €/mes).';

-- ─── 2. blog_posts ──────────────────────────────────────────────────────────
create table if not exists public.blog_posts (
  id                    uuid        primary key default gen_random_uuid(),
  slug                  text        not null unique,
  title                 text        not null,
  excerpt               text,                                           -- 1-2 líneas para listing + OG
  content_md            text        not null,                           -- fuente markdown
  content_html          text,                                           -- pre-rendered en cada save (server action)
  cover_image_url       text,
  category              text        not null default 'general',
  tags                  text[]      default '{}'::text[],

  -- Paywall
  is_paywalled          boolean     not null default true,
  paywall_after_chars   int         not null default 1500,              -- ~250-400 palabras

  -- Meta
  reading_time_min      int,
  author_name           text,
  author_avatar_url     text,

  -- SEO overrides (si el agente o tú quieren forzar algo distinto del default)
  seo_title             text,
  seo_description       text,
  jsonld                jsonb,

  -- Lifecycle
  status                text        not null default 'draft'
    check (status in ('draft','published','archived')),
  published_at          timestamptz,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

create index if not exists blog_posts_status_published_idx
  on public.blog_posts(status, published_at desc);
create index if not exists blog_posts_category_idx
  on public.blog_posts(category);
create index if not exists blog_posts_slug_idx
  on public.blog_posts(slug);

-- Trigger para updated_at — reusamos academy_touch_updated_at() de migration anterior.
drop trigger if exists blog_posts_touch_updated_at on public.blog_posts;
create trigger blog_posts_touch_updated_at
  before update on public.blog_posts
  for each row execute function public.academy_touch_updated_at();

-- ─── 3. RLS ─────────────────────────────────────────────────────────────────
alter table public.blog_posts enable row level security;

-- Lectura pública SOLO de posts publicados.
-- El preview de contenido paywalled se hace en el server (truncar antes de
-- enviar al cliente si user no tiene acceso) — la fila completa se lee, la
-- aplicación decide qué muestra.
drop policy if exists "blog_posts_public_read_published" on public.blog_posts;
create policy "blog_posts_public_read_published"
  on public.blog_posts for select
  to anon, authenticated
  using (status = 'published');

-- Escritura: solo service_role (admin actions usan createAdminClient).
revoke insert, update, delete on public.blog_posts from anon, authenticated;

comment on table public.blog_posts is
  'Posts del blog/news. Render server-side desde content_html; content_md es la fuente editable. Paywall lo aplica la aplicación leyendo is_paywalled + el subscriptions del user.';
