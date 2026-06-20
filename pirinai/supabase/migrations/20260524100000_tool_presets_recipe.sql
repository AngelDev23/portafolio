-- 20260524100000_tool_presets_recipe.sql
--
-- Extiende tool_presets para que un preset sea una RECETA multi-paso que
-- el alumno ejecuta él mismo en Higgsfield / Freepik / Kling / Runway.
-- NO añade ejecución backend, NO crea tablas nuevas, NO toca créditos.
--
-- Cuatro columnas nuevas:
--   user_inputs    jsonb  — qué debe PREPARAR el alumno antes (no se sube).
--   steps          jsonb  — pasos ordenados de la receta.
--   output_step_id text   — qué step es el resultado final del tutorial.
--   faqs           jsonb  — array {question, answer} curado del hilo Discord.
--
-- Aditiva pura: todas nullable + IF NOT EXISTS. Backfill condicionado a
-- WHERE steps IS NULL → reaplicable sin daño. Presets legacy sin steps
-- siguen renderizando con la UI actual hasta que se migren uno a uno.

alter table public.tool_presets
  add column if not exists user_inputs    jsonb,
  add column if not exists steps          jsonb,
  add column if not exists output_step_id text,
  add column if not exists faqs           jsonb;

comment on column public.tool_presets.user_inputs is
  'Array de {key,label,type,required,accept?,options?}. type ∈ image|text|select. Describe qué debe preparar el alumno antes del tutorial (no se sube al servidor). NULL = preset legacy.';
comment on column public.tool_presets.steps is
  'Array ordenado de pasos del tutorial. Por step: {order, id, kind, model, prompt, prompt_explanation, placeholder_image_url, external_tool_url, params, inputs?}. NULL = preset legacy.';
comment on column public.tool_presets.output_step_id is
  'ID del step cuyo resultado es el output final del tutorial. NULL = preset legacy.';
comment on column public.tool_presets.faqs is
  'Array de {question, answer} curado por el extractor del hilo Discord. 2-3 entradas típicamente. NULL si el extractor no encontró dudas representativas.';

-- ─── Backfill: cada preset legacy → receta de 1 paso ────────────────────
update public.tool_presets p
set
  user_inputs = case
    when coalesce(p.input_count, 0) = 0 then '[]'::jsonb
    else (
      select coalesce(jsonb_agg(jsonb_build_object(
        'key',      'input_' || (idx + 1),
        'label',    coalesce(p.input_labels[idx + 1], 'Input ' || (idx + 1)),
        'type',     'image',
        'required', true,
        'accept',   'image/*'
      ) order by idx), '[]'::jsonb)
      from generate_series(0, p.input_count - 1) as idx
    )
  end,
  steps = jsonb_build_array(jsonb_build_object(
    'order',                 1,
    'id',                    'step1',
    'kind',                  case when p.output_type = 'video' then 'generate_video' else 'generate_image' end,
    'model',                 coalesce(p.external_tool_hint, 'Higgsfield'),
    'prompt',                p.prompt_template,
    'prompt_explanation',    null,
    'placeholder_image_url', coalesce(p.example_image_url, p.example_video_url, p.thumbnail_url),
    'external_tool_url',     null,
    'params', jsonb_strip_nulls(jsonb_build_object(
      'duration_seconds', case when p.output_type = 'video' then p.duration_seconds end,
      'aspect_ratio',     p.aspect_ratio,
      'motion_intensity', p.motion_intensity
    )),
    'inputs', (
      select coalesce(jsonb_agg('user.input_' || (idx + 1) order by idx), '[]'::jsonb)
      from generate_series(0, coalesce(p.input_count, 0) - 1) as idx
    )
  )),
  output_step_id = 'step1',
  faqs           = '[]'::jsonb
where p.steps is null;

-- ─── Index GIN para queries futuros (ej. presets que usan Kling) ────────
create index if not exists tool_presets_steps_gin_idx
  on public.tool_presets using gin (steps);

-- ─── tool_generations queda deprecada (estrategia descartada) ───────────
comment on table public.tool_generations is
  'DEPRECATED 2026-05-24. Mantenida para histórico, no insertar nuevas filas. La estrategia "ejecución backend" se descartó por costes API (Gemini/Kling) y riesgo GDPR (transferencia internacional). Los presets son ahora recetas que el alumno ejecuta él mismo.';
