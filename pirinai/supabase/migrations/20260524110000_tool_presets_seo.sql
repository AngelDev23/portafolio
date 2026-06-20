-- 20260524110000_tool_presets_seo.sql
--
-- Capa de SEO agresivo para tool_presets. 4 columnas nuevas (todas
-- nullable, aditivas — sin tocar lo existente):
--
--   seo_long_form     text        — 300-500 palabras de contexto SEO
--                                    redactadas por el extractor del hilo
--                                    Discord. Renderizadas como bloque
--                                    introductorio HTML semántico en la
--                                    página pública del preset.
--   meta_title        text        — override del <title> autogenerado.
--                                    Si null, la web genera uno tipo
--                                    "${name} con IA — Tutorial paso a
--                                    paso | Pirinai Academy".
--   meta_description  text        — override de meta description. Si
--                                    null, la web cae a short_description.
--   meta_keywords     text[]      — tags semánticos opcionales. La web
--                                    no los renderiza en <meta keywords>
--                                    (Google los ignora) pero los usa
--                                    para internal linking y para el
--                                    llms.txt.
--
-- Las páginas /tools/* pasan de noindex/auth-gated a indexables públicas
-- con paywall blando del prompt_template (server-side gate). Estos
-- campos son lo que va a hacer que el preset rankee en queries del
-- estilo "cómo hacer X con IA".

alter table public.tool_presets
  add column if not exists seo_long_form    text,
  add column if not exists meta_title       text,
  add column if not exists meta_description text,
  add column if not exists meta_keywords    text[];

comment on column public.tool_presets.seo_long_form is
  '300-500 palabras de contexto SEO redactadas por el extractor. Markdown ligero: ## subheadings, **bold**, listas. Se renderiza como bloque introductorio HTML semántico en la página pública del preset.';
comment on column public.tool_presets.meta_title is
  'Override del <title> SERP. Si null, la web genera "${name} con IA — Tutorial paso a paso | Pirinai Academy". Mantener 50-65 chars máx para no truncar en Google.';
comment on column public.tool_presets.meta_description is
  'Override de la meta description SERP. Si null, cae a short_description. Mantener 140-160 chars.';
comment on column public.tool_presets.meta_keywords is
  'Tags semánticos opcionales (lowercase, sin espacios). NO se renderizan en <meta keywords> porque Google los ignora — la web los usa para internal linking entre presets relacionados y para enriquecer el llms.txt.';

-- Index parcial para queries futuras de internal linking por keyword
create index if not exists tool_presets_meta_keywords_gin_idx
  on public.tool_presets using gin (meta_keywords)
  where meta_keywords is not null;
