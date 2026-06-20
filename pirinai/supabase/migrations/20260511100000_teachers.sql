-- Teacher/professor profiles
-- Teachers are distinct from admins: they can create and manage only their own courses.

create table if not exists public.teachers (
  user_id      uuid        primary key references auth.users(id) on delete cascade,
  display_name text        not null,
  bio          text,
  avatar_url   text,
  is_active    boolean     not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- Teachers can read their own row (for auth check in the teacher panel)
alter table public.teachers enable row level security;

create policy "teachers_read_own"
  on public.teachers for select
  to authenticated
  using (auth.uid() = user_id);

-- Revoke direct DML from app roles; use service role (admin client) for mutations
revoke insert, update, delete on public.teachers from anon;
revoke insert, update, delete on public.teachers from authenticated;
grant select on public.teachers to authenticated;

-- Link courses to a teacher (null = managed by any academy admin)
alter table public.academy_courses
  add column if not exists teacher_id uuid references public.teachers(user_id) on delete set null;

create index if not exists academy_courses_teacher_id_idx on public.academy_courses(teacher_id);
