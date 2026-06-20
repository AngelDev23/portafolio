-- Renombra la tool 'transiciones-inmobiliarias' →
-- 'movimientos-camara-inmobiliarias' (slug) y su nombre visible a
-- 'Movimientos de cámara para inmobiliarias'.
--
-- Problema: tool_presets.tool_slug referencia academy_tools(slug) con
-- ON DELETE CASCADE pero SIN ON UPDATE CASCADE, así que renombrar el
-- slug padre daría error de FK. Solución: añadimos ON UPDATE CASCADE
-- (idempotente: recreamos el constraint) y un único UPDATE del padre
-- arrastra automáticamente los presets. tool_generations.tool_slug es
-- texto suelto (no FK) → se actualiza a mano.

begin;

-- 1. FK con ON UPDATE CASCADE (mantiene el ON DELETE CASCADE existente).
--    El nombre por defecto del constraint inline es <tabla>_<col>_fkey.
alter table public.tool_presets
  drop constraint if exists tool_presets_tool_slug_fkey;
alter table public.tool_presets
  add constraint tool_presets_tool_slug_fkey
  foreign key (tool_slug) references public.academy_tools(slug)
  on update cascade on delete cascade;

-- 2. Rename slug + nombre visible. La cascada actualiza
--    tool_presets.tool_slug de los 5 presets de esta tool.
update public.academy_tools
set slug = 'movimientos-camara-inmobiliarias',
    name = 'Movimientos de cámara para inmobiliarias'
where slug = 'transiciones-inmobiliarias';

-- 3. Historial de jobs (no es FK): actualizar para consistencia.
update public.tool_generations
set tool_slug = 'movimientos-camara-inmobiliarias'
where tool_slug = 'transiciones-inmobiliarias';

commit;
