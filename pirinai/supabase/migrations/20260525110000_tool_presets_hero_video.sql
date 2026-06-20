-- 20260525110000_tool_presets_hero_video.sql
--
-- Añade hero_video_url a tool_presets. Es el sizzle reel del preset:
-- video corto que muestra el flujo entero compactado (input →
-- transición/composición → resultado final). Lo sube el experto al
-- hilo Discord y el extractor del dashboard P6 lo persiste aquí.
--
-- Usos:
--   - Lista pública /tools/[slug] → card thumb (autoplay loop muted).
--   - Detalle público /tools/[slug]/[preset] → hero arriba del tutorial.
-- Fallback en ambos lugares: si NULL, cae al placeholder del
-- output_step_id (lo que ya hace hoy).
--
-- Aditiva pura. Nullable, sin default — los presets existentes lo
-- mantienen NULL hasta que el extractor los re-procese o el admin lo
-- sube manualmente.
--
-- También expande el shape del jsonb user_inputs para admitir dos
-- campos opcionales nuevos por input — esto NO requiere migration SQL
-- porque jsonb acepta keys arbitrarias. Se documenta solo aquí para
-- referencia:
--
--   user_inputs[i] = {
--     key, label, type, required, accept?, options?,
--     example_url?:     text     -- URL pública de un ejemplo subido por el experto
--     example_caption?: text     -- ej. "Plano medio sobre fondo neutro"
--   }

alter table public.tool_presets
  add column if not exists hero_video_url text;

comment on column public.tool_presets.hero_video_url is
  'Sizzle reel del preset — video corto que muestra el flujo entero (input → transición → resultado). Lo sube el experto al hilo Discord. Usado como hero en /tools/[slug]/[preset] y como thumb en /tools/[slug]. NULL = sin reel, fallback al placeholder del output_step_id.';
