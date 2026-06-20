create table if not exists public.course_consultations (
  id          uuid        primary key default gen_random_uuid(),
  user_id     uuid        not null references auth.users(id) on delete cascade,
  course_id   uuid        not null references public.academy_courses(id) on delete cascade,
  chapter_id  uuid        references public.academy_chapters(id) on delete set null,
  question    text        not null,
  status      text        not null default 'pending' check (status in ('pending', 'answered')),
  answer      text,
  answered_at timestamptz,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists course_consultations_user_course_idx
  on public.course_consultations(user_id, course_id);

create index if not exists course_consultations_chapter_idx
  on public.course_consultations(chapter_id);

create index if not exists course_consultations_status_idx
  on public.course_consultations(status);

alter table public.course_consultations enable row level security;

create policy "Users can view own consultations"
  on public.course_consultations for select
  to authenticated
  using (user_id = auth.uid());

create policy "Users can insert own consultations"
  on public.course_consultations for insert
  to authenticated
  with check (user_id = auth.uid());
