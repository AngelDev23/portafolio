-- Academy prompt library: prompts curated by teachers for enrolled students
create table if not exists academy_prompts (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  description text,
  content     text not null,
  category    text not null default 'general',
  model_tag   text,           -- e.g. 'ChatGPT', 'Claude', 'Cursor', 'Make'
  is_published boolean not null default false,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Keep updated_at in sync
create or replace function update_academy_prompts_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_academy_prompts_updated_at
  before update on academy_prompts
  for each row execute procedure update_academy_prompts_updated_at();

-- RLS: only published prompts are readable by authenticated users
alter table academy_prompts enable row level security;

create policy "authenticated users can read published prompts"
  on academy_prompts for select
  to authenticated
  using (is_published = true);

-- Admins manage via service-role client (bypasses RLS), no extra policy needed
