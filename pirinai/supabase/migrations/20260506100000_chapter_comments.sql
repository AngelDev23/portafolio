create table if not exists public.chapter_comments (
  id           uuid        primary key default gen_random_uuid(),
  user_id      uuid        not null references auth.users(id) on delete cascade,
  chapter_id   uuid        not null references public.academy_chapters(id) on delete cascade,
  course_id    uuid        not null references public.academy_courses(id) on delete cascade,
  author_email text        not null,
  content      text        not null,
  created_at   timestamptz not null default now()
);

create index if not exists chapter_comments_chapter_idx
  on public.chapter_comments(chapter_id, created_at);

create index if not exists chapter_comments_user_idx
  on public.chapter_comments(user_id);

alter table public.chapter_comments enable row level security;

-- All authenticated users can read all comments (public within the academy)
create policy "Authenticated users can view all chapter comments"
  on public.chapter_comments for select
  to authenticated
  using (true);

-- Users can only insert their own comments
create policy "Users can post own comments"
  on public.chapter_comments for insert
  to authenticated
  with check (user_id = auth.uid());

-- Users can only delete their own comments
create policy "Users can delete own comments"
  on public.chapter_comments for delete
  to authenticated
  using (user_id = auth.uid());
