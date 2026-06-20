-- Manual academy subscriptions
-- Run this in Supabase SQL editor after the prompt_chats migration.
-- Purchases are confirmed manually after bank transfer.

create table if not exists user_subscriptions (
  user_id    uuid        primary key references auth.users(id) on delete cascade,
  plan       text        not null check (plan in ('monthly', 'lifetime')),
  is_active  boolean     not null default false,
  starts_at  timestamptz not null default now(),
  expires_at timestamptz,
  notes      text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint user_subscriptions_expiry_check
    check (expires_at is null or expires_at > starts_at)
);

create index if not exists user_subscriptions_active_idx
  on user_subscriptions(user_id, is_active, expires_at);

create or replace function update_user_subscriptions_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists user_subscriptions_update_ts on user_subscriptions;
create trigger user_subscriptions_update_ts
  before update on user_subscriptions
  for each row execute function update_user_subscriptions_updated_at();

alter table user_subscriptions enable row level security;

drop policy if exists "users_read_own_subscription" on user_subscriptions;

create policy "users_read_own_subscription"
  on user_subscriptions for select
  using (auth.uid() = user_id);

-- No insert/update/delete policies are created intentionally.
-- Users can only read their own subscription row.
-- Admins should grant/revoke access manually from the SQL editor/service role.

-- Example: activate lifetime access manually after confirming a transfer.
-- insert into user_subscriptions (user_id, plan, is_active, starts_at, expires_at, notes)
-- values ('USER_UUID_HERE', 'lifetime', true, now(), null, 'Paid by bank transfer')
-- on conflict (user_id) do update set
--   plan = excluded.plan,
--   is_active = excluded.is_active,
--   starts_at = excluded.starts_at,
--   expires_at = excluded.expires_at,
--   notes = excluded.notes;

-- Example: activate monthly access for 30 days.
-- insert into user_subscriptions (user_id, plan, is_active, starts_at, expires_at, notes)
-- values ('USER_UUID_HERE', 'monthly', true, now(), now() + interval '30 days', 'Paid by bank transfer')
-- on conflict (user_id) do update set
--   plan = excluded.plan,
--   is_active = excluded.is_active,
--   starts_at = excluded.starts_at,
--   expires_at = excluded.expires_at,
--   notes = excluded.notes;

-- Example: revoke access.
-- update user_subscriptions
-- set is_active = false, notes = 'Access revoked manually'
-- where user_id = 'USER_UUID_HERE';