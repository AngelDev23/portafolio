-- Pirinai Academy exam system
-- Exams are optional per chapter. MC-only exams are auto-graded; exams with
-- text/file questions enter a pending_review state until an admin grades them.

create table if not exists public.academy_exams (
  id            uuid        primary key default gen_random_uuid(),
  chapter_id    uuid        not null unique references public.academy_chapters(id) on delete cascade,
  title         text        not null,
  description   text,
  passing_score integer     not null default 70,
  is_published  boolean     not null default false,
  sort_order    integer     not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),

  constraint academy_exams_passing_score_range
    check (passing_score >= 0 and passing_score <= 100)
);

create table if not exists public.academy_exam_questions (
  id                   uuid        primary key default gen_random_uuid(),
  exam_id              uuid        not null references public.academy_exams(id) on delete cascade,
  question_type        text        not null,
  question_text        text        not null,
  description          text,
  options              jsonb,
  correct_option_index integer,
  is_required          boolean     not null default true,
  sort_order           integer     not null default 0,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now(),

  constraint academy_exam_questions_type_check
    check (question_type in ('multiple_choice', 'text', 'file')),
  constraint academy_exam_questions_mc_options
    check (
      question_type != 'multiple_choice'
      or (options is not null and correct_option_index is not null)
    )
);

-- status: 'pending_review' = waiting for admin grade, 'graded' = final result set
create table if not exists public.user_exam_submissions (
  id           uuid        primary key default gen_random_uuid(),
  user_id      uuid        not null references auth.users(id) on delete cascade,
  exam_id      uuid        not null references public.academy_exams(id) on delete cascade,
  status       text        not null default 'pending_review',
  score        integer,
  passed       boolean,
  admin_notes  text,
  reviewed_at  timestamptz,
  submitted_at timestamptz not null default now(),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  unique (user_id, exam_id),

  constraint user_exam_submissions_status_check
    check (status in ('pending_review', 'graded')),
  constraint user_exam_submissions_score_range
    check (score is null or (score >= 0 and score <= 100))
);

create table if not exists public.user_exam_answers (
  id                   uuid        primary key default gen_random_uuid(),
  submission_id        uuid        not null references public.user_exam_submissions(id) on delete cascade,
  question_id          uuid        not null references public.academy_exam_questions(id) on delete cascade,
  selected_option_index integer,
  text_answer          text,
  file_storage_path    text,
  file_name            text,
  created_at           timestamptz not null default now(),
  unique (submission_id, question_id)
);

-- indexes
create index if not exists academy_exams_chapter_idx
  on public.academy_exams(chapter_id);

create index if not exists academy_exam_questions_exam_sort_idx
  on public.academy_exam_questions(exam_id, sort_order, created_at);

create index if not exists user_exam_submissions_status_idx
  on public.user_exam_submissions(status, submitted_at);

create index if not exists user_exam_submissions_user_exam_idx
  on public.user_exam_submissions(user_id, exam_id);

create index if not exists user_exam_answers_submission_idx
  on public.user_exam_answers(submission_id, question_id);

-- updated_at triggers (reuse function from courses migration)
drop trigger if exists academy_exams_touch_updated_at on public.academy_exams;
create trigger academy_exams_touch_updated_at
  before update on public.academy_exams
  for each row execute function public.academy_touch_updated_at();

drop trigger if exists academy_exam_questions_touch_updated_at on public.academy_exam_questions;
create trigger academy_exam_questions_touch_updated_at
  before update on public.academy_exam_questions
  for each row execute function public.academy_touch_updated_at();

drop trigger if exists user_exam_submissions_touch_updated_at on public.user_exam_submissions;
create trigger user_exam_submissions_touch_updated_at
  before update on public.user_exam_submissions
  for each row execute function public.academy_touch_updated_at();

-- RLS
alter table public.academy_exams enable row level security;
alter table public.academy_exam_questions enable row level security;
alter table public.user_exam_submissions enable row level security;
alter table public.user_exam_answers enable row level security;

drop policy if exists "authenticated_read_published_exams" on public.academy_exams;
create policy "authenticated_read_published_exams"
  on public.academy_exams for select to authenticated
  using (
    is_published = true
    and exists (
      select 1 from public.academy_chapters ch
      join public.academy_courses co on co.id = ch.course_id
      where ch.id = academy_exams.chapter_id
        and ch.is_published = true
        and co.is_published = true
    )
  );

drop policy if exists "authenticated_read_published_exam_questions" on public.academy_exam_questions;
create policy "authenticated_read_published_exam_questions"
  on public.academy_exam_questions for select to authenticated
  using (
    exists (
      select 1 from public.academy_exams ex
      join public.academy_chapters ch on ch.id = ex.chapter_id
      join public.academy_courses co on co.id = ch.course_id
      where ex.id = academy_exam_questions.exam_id
        and ex.is_published = true
        and ch.is_published = true
        and co.is_published = true
    )
  );

drop policy if exists "users_read_own_exam_submissions" on public.user_exam_submissions;
create policy "users_read_own_exam_submissions"
  on public.user_exam_submissions for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "users_read_own_exam_answers" on public.user_exam_answers;
create policy "users_read_own_exam_answers"
  on public.user_exam_answers for select to authenticated
  using (
    exists (
      select 1 from public.user_exam_submissions s
      where s.id = user_exam_answers.submission_id
        and s.user_id = auth.uid()
    )
  );

-- no direct write access; all writes go through service-role server actions
revoke insert, update, delete on public.academy_exams from anon, authenticated;
revoke insert, update, delete on public.academy_exam_questions from anon, authenticated;
revoke insert, update, delete on public.user_exam_submissions from anon, authenticated;
revoke insert, update, delete on public.user_exam_answers from anon, authenticated;

grant select on public.academy_exams to authenticated;
grant select on public.academy_exam_questions to authenticated;
grant select on public.user_exam_submissions to authenticated;
grant select on public.user_exam_answers to authenticated;

-- Bucket for user-uploaded file answers (50 MB limit)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('academy-exam-answers', 'academy-exam-answers', false, 52428800, null)
on conflict (id) do nothing;
