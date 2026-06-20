-- supabase/migrations/20260511220000_dojo_writer_role.sql
-- Role dojo_writer + permisos limitados a tablas academy_* y buckets academy-*.
-- Dojo en Anna firmará JWT con `role: "dojo_writer"` para hablar con PostgREST.

-- 1. Role sin login (solo se asume via JWT)
create role dojo_writer nologin;

-- 2. Habilitar que el authenticator de PostgREST cambie a este role
grant dojo_writer to authenticator;

-- 3. Usage en schema public
grant usage on schema public to dojo_writer;

-- 4. Permisos de tabla (NO DELETE — dojo escribe, nunca borra)
grant select, insert, update on public.academy_courses       to dojo_writer;
grant select, insert, update on public.academy_chapters      to dojo_writer;
grant select, insert, update on public.academy_chapter_files to dojo_writer;

-- 5. Políticas RLS (las tablas tienen RLS activado)
create policy "dojo_writer_full_courses"
  on public.academy_courses for all
  to dojo_writer
  using (true) with check (true);

create policy "dojo_writer_full_chapters"
  on public.academy_chapters for all
  to dojo_writer
  using (true) with check (true);

create policy "dojo_writer_full_chapter_files"
  on public.academy_chapter_files for all
  to dojo_writer
  using (true) with check (true);

-- 6. Storage: dojo puede leer/subir/actualizar en buckets academy-*
create policy "dojo_writer_storage_academy_buckets"
  on storage.objects for all
  to dojo_writer
  using (bucket_id in ('academy-files','academy-videos'))
  with check (bucket_id in ('academy-files','academy-videos'));
