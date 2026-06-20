-- Añade output_type a tool_presets para que el agente externo pueda
-- distinguir entre presets que generan vídeo y los que generan imagen
-- (foto). Backfill por defecto a 'video' porque los presets actuales son
-- todos transiciones / hooks de vídeo.

alter table public.tool_presets
  add column if not exists output_type text not null default 'video'
  check (output_type in ('video','image'));

comment on column public.tool_presets.output_type is
  'Tipo de output que produce el preset. ''video'' (transiciones, hooks, dolly-in) o ''image'' (still frames, composiciones). Lo usa la UI pública para decidir qué metadata mostrar (duración, intensidad de movimiento, etc).';
