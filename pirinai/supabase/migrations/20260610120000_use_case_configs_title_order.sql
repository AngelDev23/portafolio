-- Texto editable + orden para la cuadrícula de casos de uso de la landing.
-- Hasta ahora el título y el orden de cada tarjeta estaban hardcodeados en
-- components/academia/use-case-grid.tsx; ahora viven en la tabla para poder
-- editarlos y reordenarlos desde /admin/marketing.

alter table public.use_case_configs
  add column if not exists title      text,
  add column if not exists sort_order integer not null default 999;

-- Backfill con los títulos + orden visual actuales del UseCaseGrid
update public.use_case_configs as u
set title = v.title, sort_order = v.ord
from (values
  ('real-estate',      'Videos Inmobiliaria',    1),
  ('architecture',     'Reels Arquitectura',     2),
  ('product-model',    'Producto en Modelo IA',  3),
  ('ugc',              'Anuncios UGC',           4),
  ('avatar',           'Avatar de Marca',        5),
  ('influencer',       'Influencer IA',          6),
  ('invoices',         'Automatizar Facturas',   7),
  ('virtual-employee', 'Empleado Virtual',       8),
  ('dashboard',        'Dashboard Interno',      9),
  ('app',              'App con IA',            10),
  ('website',          'Web de Negocio',        11),
  ('system',           'Sistema IA Negocio',    12)
) as v(id, title, ord)
where u.id = v.id;

create index if not exists use_case_configs_sort_order_idx
  on public.use_case_configs (sort_order);
