-- Academy admins
--
-- This table is the manual allow-list for the academy admin panel.
-- Add your user here after creating/logging in with your Supabase account:
--
-- insert into public.admin_users (user_id)
-- values ('YOUR_AUTH_USER_UUID')
-- on conflict (user_id) do nothing;

create table if not exists public.admin_users (
  user_id    uuid        primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admin_users
  drop column if exists role;

alter table public.admin_users enable row level security;
alter table public.admin_users force row level security;

drop policy if exists "admins_read_own_admin_row" on public.admin_users;

create policy "admins_read_own_admin_row"
  on public.admin_users
  for select
  to authenticated
  using (auth.uid() = user_id);

revoke insert, update, delete on public.admin_users from anon;
revoke insert, update, delete on public.admin_users from authenticated;
grant select on public.admin_users to authenticated;