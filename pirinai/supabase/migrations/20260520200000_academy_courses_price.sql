-- supabase/migrations/20260520200000_academy_courses_price.sql
-- Precio individual por curso. Guardado en céntimos para evitar floats.
-- Null = curso sin precio definido (no se vende suelto / parte de pack).

alter table public.academy_courses
  add column if not exists price_cents integer
    check (price_cents is null or price_cents >= 0);

comment on column public.academy_courses.price_cents is
  'Precio en céntimos de euro (€19.99 = 1999). Null = no se vende suelto.';
