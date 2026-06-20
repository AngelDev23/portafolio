-- supabase/migrations/20260511210000_chapter_content_html.sql
-- academy_chapters.content_html
-- Almacena el contenido HTML de la lección (renderizado en <iframe srcDoc>).
-- Sustituye el patrón anterior de leer HTML del filesystem en
-- `content/academy/.../*.html`. La nueva fuente de verdad es esta columna.

alter table public.academy_chapters
  add column if not exists content_html text;

comment on column public.academy_chapters.content_html is
  'HTML completo del capítulo. Renderizado en iframe srcDoc desde app/dashboard/cursos/[slug]. Generado por el agent dojo o editado en admin.';
