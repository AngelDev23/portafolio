-- Pirinai Academy courses
-- Dynamic courses, chapters, attachments and user progress.

create extension if not exists pgcrypto;

create table if not exists public.academy_courses (
  id              uuid        primary key default gen_random_uuid(),
  slug            text        not null unique,
  name            text        not null,
  description     text,
  cover_image_url text,
  is_published    boolean     not null default false,
  sort_order      integer     not null default 0,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),

  constraint academy_courses_slug_format
    check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$')
);

create table if not exists public.academy_chapters (
  id                   uuid        primary key default gen_random_uuid(),
  course_id            uuid        not null references public.academy_courses(id) on delete cascade,
  name                 text        not null,
  description          text,
  video_storage_path   text,
  is_published         boolean     not null default true,
  sort_order           integer     not null default 0,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);

create table if not exists public.academy_chapter_files (
  id           uuid        primary key default gen_random_uuid(),
  chapter_id   uuid        not null references public.academy_chapters(id) on delete cascade,
  name         text        not null,
  file_url     text,
  storage_path text,
  mime_type    text,
  file_size    bigint,
  sort_order   integer     not null default 0,
  created_at   timestamptz not null default now(),

  constraint academy_chapter_files_source_check
    check (file_url is not null or storage_path is not null)
);

create table if not exists public.user_course_progress (
  user_id         uuid        not null references auth.users(id) on delete cascade,
  course_id       uuid        not null references public.academy_courses(id) on delete cascade,
  last_chapter_id uuid        references public.academy_chapters(id) on delete set null,
  completed_at    timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  primary key (user_id, course_id)
);

create table if not exists public.user_chapter_progress (
  user_id         uuid        not null references auth.users(id) on delete cascade,
  chapter_id      uuid        not null references public.academy_chapters(id) on delete cascade,
  course_id       uuid        not null references public.academy_courses(id) on delete cascade,
  completed_at    timestamptz,
  last_watched_at timestamptz not null default now(),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  primary key (user_id, chapter_id)
);

create index if not exists academy_chapters_course_sort_idx
  on public.academy_chapters(course_id, sort_order, created_at);

create index if not exists academy_chapter_files_chapter_sort_idx
  on public.academy_chapter_files(chapter_id, sort_order, created_at);

create index if not exists user_course_progress_user_updated_idx
  on public.user_course_progress(user_id, updated_at desc);

create index if not exists user_chapter_progress_user_course_idx
  on public.user_chapter_progress(user_id, course_id, completed_at);

create or replace function public.academy_touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists academy_courses_touch_updated_at on public.academy_courses;
create trigger academy_courses_touch_updated_at
  before update on public.academy_courses
  for each row execute function public.academy_touch_updated_at();

drop trigger if exists academy_chapters_touch_updated_at on public.academy_chapters;
create trigger academy_chapters_touch_updated_at
  before update on public.academy_chapters
  for each row execute function public.academy_touch_updated_at();

drop trigger if exists user_course_progress_touch_updated_at on public.user_course_progress;
create trigger user_course_progress_touch_updated_at
  before update on public.user_course_progress
  for each row execute function public.academy_touch_updated_at();

drop trigger if exists user_chapter_progress_touch_updated_at on public.user_chapter_progress;
create trigger user_chapter_progress_touch_updated_at
  before update on public.user_chapter_progress
  for each row execute function public.academy_touch_updated_at();

alter table public.academy_courses enable row level security;
alter table public.academy_chapters enable row level security;
alter table public.academy_chapter_files enable row level security;
alter table public.user_course_progress enable row level security;
alter table public.user_chapter_progress enable row level security;

drop policy if exists "authenticated_read_published_courses" on public.academy_courses;
drop policy if exists "authenticated_read_published_chapters" on public.academy_chapters;
drop policy if exists "authenticated_read_published_chapter_files" on public.academy_chapter_files;
drop policy if exists "users_read_own_course_progress" on public.user_course_progress;
drop policy if exists "users_read_own_chapter_progress" on public.user_chapter_progress;

create policy "authenticated_read_published_courses"
  on public.academy_courses
  for select
  to authenticated
  using (is_published = true);

create policy "authenticated_read_published_chapters"
  on public.academy_chapters
  for select
  to authenticated
  using (
    is_published = true
    and exists (
      select 1 from public.academy_courses courses
      where courses.id = academy_chapters.course_id
        and courses.is_published = true
    )
  );

create policy "authenticated_read_published_chapter_files"
  on public.academy_chapter_files
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.academy_chapters chapters
      join public.academy_courses courses on courses.id = chapters.course_id
      where chapters.id = academy_chapter_files.chapter_id
        and chapters.is_published = true
        and courses.is_published = true
    )
  );

create policy "users_read_own_course_progress"
  on public.user_course_progress
  for select
  to authenticated
  using (auth.uid() = user_id);

create policy "users_read_own_chapter_progress"
  on public.user_chapter_progress
  for select
  to authenticated
  using (auth.uid() = user_id);

revoke insert, update, delete on public.academy_courses from anon, authenticated;
revoke insert, update, delete on public.academy_chapters from anon, authenticated;
revoke insert, update, delete on public.academy_chapter_files from anon, authenticated;
revoke insert, update, delete on public.user_course_progress from anon, authenticated;
revoke insert, update, delete on public.user_chapter_progress from anon, authenticated;

grant select on public.academy_courses to authenticated;
grant select on public.academy_chapters to authenticated;
grant select on public.academy_chapter_files to authenticated;
grant select on public.user_course_progress to authenticated;
grant select on public.user_chapter_progress to authenticated;

-- Attachment files bucket (50 MB per file)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('academy-files', 'academy-files', false, 52428800, null)
on conflict (id) do nothing;

-- Video bucket (500 MB per file, web-compatible formats)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'academy-videos',
  'academy-videos',
  false,
  524288000,
  array[
    'video/mp4',
    'video/webm',
    'video/ogg',
    'video/quicktime',
    'video/x-msvideo',
    'video/x-matroska'
  ]
)
on conflict (id) do nothing;
