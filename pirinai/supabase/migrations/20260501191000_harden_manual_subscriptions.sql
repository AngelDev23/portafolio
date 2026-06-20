-- Harden manual subscriptions access
--
-- Context:
-- Purchases are paid by bank transfer, so signing up or logging in must never
-- grant access automatically. A user is considered subscribed only when an
-- admin/service role manually creates or updates a row in user_subscriptions
-- with is_active = true and a valid expires_at.
--
-- Run this after 20260501_user_subscriptions.sql in the Supabase SQL editor.
--
-- Important: this migration prevents future automatic/self-service activation.
-- It does not blindly revoke existing active rows because the database cannot
-- know which users have already paid by transfer. After running it, audit the
-- active rows with the query near the bottom and revoke only the users that were
-- not manually approved.

-- Keep safe defaults for any future manual inserts.
alter table public.user_subscriptions
  alter column is_active set default false;

-- Remove any trigger on auth.users whose trigger function touches
-- user_subscriptions. This neutralizes old/experimental signup automation if it
-- exists in the live database, while leaving unrelated auth user triggers alone.
do $$
declare
  trigger_record record;
begin
  for trigger_record in
    select
      trigger_namespace.nspname as trigger_schema,
      trigger_table.relname as trigger_table,
      trigger_definition.tgname as trigger_name,
      function_namespace.nspname as function_schema,
      trigger_function.proname as function_name,
      pg_get_functiondef(trigger_function.oid) as function_definition
    from pg_trigger trigger_definition
    join pg_class trigger_table
      on trigger_table.oid = trigger_definition.tgrelid
    join pg_namespace trigger_namespace
      on trigger_namespace.oid = trigger_table.relnamespace
    join pg_proc trigger_function
      on trigger_function.oid = trigger_definition.tgfoid
    join pg_namespace function_namespace
      on function_namespace.oid = trigger_function.pronamespace
    where not trigger_definition.tgisinternal
      and trigger_namespace.nspname = 'auth'
      and trigger_table.relname = 'users'
      and pg_get_functiondef(trigger_function.oid) ilike '%user_subscriptions%'
  loop
    execute format(
      'drop trigger if exists %I on %I.%I',
      trigger_record.trigger_name,
      trigger_record.trigger_schema,
      trigger_record.trigger_table
    );

    raise notice
      'Dropped auth.users trigger %.% because function %.% references user_subscriptions',
      trigger_record.trigger_schema || '.' || trigger_record.trigger_table,
      trigger_record.trigger_name,
      trigger_record.function_schema,
      trigger_record.function_name;
  end loop;
end;
$$;

-- Drop every existing RLS policy on user_subscriptions and recreate only the
-- read-own policy. This removes any stale insert/update/delete policy that may
-- have allowed users to self-activate.
do $$
declare
  policy_record record;
begin
  for policy_record in
    select policyname
    from pg_policies
    where schemaname = 'public'
      and tablename = 'user_subscriptions'
  loop
    execute format(
      'drop policy if exists %I on public.user_subscriptions',
      policy_record.policyname
    );
  end loop;
end;
$$;

alter table public.user_subscriptions enable row level security;
alter table public.user_subscriptions force row level security;

create policy "users_read_own_subscription"
  on public.user_subscriptions
  for select
  to authenticated
  using (auth.uid() = user_id);

-- Defense-in-depth: even if a permissive policy is accidentally added later,
-- authenticated browser/API clients do not have direct DML privileges.
revoke insert, update, delete on public.user_subscriptions from anon;
revoke insert, update, delete on public.user_subscriptions from authenticated;
grant select on public.user_subscriptions to authenticated;

-- Audit current access after running this migration:
-- select
--   users.email,
--   subscriptions.user_id,
--   subscriptions.plan,
--   subscriptions.is_active,
--   subscriptions.starts_at,
--   subscriptions.expires_at,
--   subscriptions.notes,
--   subscriptions.created_at,
--   subscriptions.updated_at
-- from public.user_subscriptions subscriptions
-- join auth.users users on users.id = subscriptions.user_id
-- where subscriptions.is_active = true
--   and (subscriptions.expires_at is null or subscriptions.expires_at > now())
-- order by subscriptions.created_at desc;
--
-- If a row was auto-created or should not have access, revoke it manually:
-- update public.user_subscriptions
-- set is_active = false,
--     notes = coalesce(notes || E'\n', '') || 'Access revoked: no confirmed bank transfer'
-- where user_id = 'USER_UUID_HERE';

-- Manual activation examples. These must be executed by an admin in the SQL
-- editor or through the service role, not by client-side code.
--
-- Lifetime access after confirming transfer:
-- insert into public.user_subscriptions (user_id, plan, is_active, starts_at, expires_at, notes)
-- values ('USER_UUID_HERE', 'lifetime', true, now(), null, 'Paid by bank transfer')
-- on conflict (user_id) do update set
--   plan = excluded.plan,
--   is_active = true,
--   starts_at = excluded.starts_at,
--   expires_at = excluded.expires_at,
--   notes = excluded.notes;
--
-- Monthly access for 30 days:
-- insert into public.user_subscriptions (user_id, plan, is_active, starts_at, expires_at, notes)
-- values ('USER_UUID_HERE', 'monthly', true, now(), now() + interval '30 days', 'Paid by bank transfer')
-- on conflict (user_id) do update set
--   plan = excluded.plan,
--   is_active = true,
--   starts_at = excluded.starts_at,
--   expires_at = excluded.expires_at,
--   notes = excluded.notes;
--
-- Revoke access:
-- update public.user_subscriptions
-- set is_active = false,
--     notes = coalesce(notes || E'\n', '') || 'Access revoked manually'
-- where user_id = 'USER_UUID_HERE';
