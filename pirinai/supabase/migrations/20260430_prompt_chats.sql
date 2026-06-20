-- Prompt Refiner: chat history tables
-- Run this in your Supabase SQL editor

create table if not exists prompt_chats (
  id          uuid        primary key default gen_random_uuid(),
  user_id     uuid        not null references auth.users(id) on delete cascade,
  title       text        not null default 'Sin título',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists prompt_messages (
  id             uuid        primary key default gen_random_uuid(),
  chat_id        uuid        not null references prompt_chats(id) on delete cascade,
  role           text        not null check (role in ('user', 'assistant', 'error')),
  content        text        not null,
  category       text,
  category_label text,
  model          text,
  created_at     timestamptz not null default now()
);

-- Indexes
create index if not exists prompt_chats_user_id_idx    on prompt_chats(user_id);
create index if not exists prompt_chats_updated_at_idx on prompt_chats(updated_at desc);
create index if not exists prompt_messages_chat_id_idx on prompt_messages(chat_id);

-- Auto-update updated_at on prompt_chats
create or replace function update_prompt_chat_updated_at()
returns trigger language plpgsql as $$
begin
  update prompt_chats set updated_at = now() where id = new.chat_id;
  return new;
end;
$$;

drop trigger if exists prompt_messages_update_chat_ts on prompt_messages;
create trigger prompt_messages_update_chat_ts
  after insert on prompt_messages
  for each row execute function update_prompt_chat_updated_at();

-- Row-level security
alter table prompt_chats    enable row level security;
alter table prompt_messages enable row level security;

drop policy if exists "owner_all_chats"    on prompt_chats;
drop policy if exists "owner_all_messages" on prompt_messages;

create policy "owner_all_chats"
  on prompt_chats for all
  using  (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "owner_all_messages"
  on prompt_messages for all
  using  (exists (
    select 1 from prompt_chats
    where prompt_chats.id = prompt_messages.chat_id
      and prompt_chats.user_id = auth.uid()
  ))
  with check (exists (
    select 1 from prompt_chats
    where prompt_chats.id = prompt_messages.chat_id
      and prompt_chats.user_id = auth.uid()
  ));
