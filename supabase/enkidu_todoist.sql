create table if not exists public.enkidu_todoist_links (
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('task','project','section')),
  local_key text not null,
  todoist_id text not null,
  snapshot jsonb not null default '{}'::jsonb,
  synced_at timestamptz not null default now(),
  primary key (user_id, kind, local_key)
);

create index if not exists enkidu_todoist_links_remote_idx on public.enkidu_todoist_links (user_id, kind, todoist_id);

alter table public.enkidu_todoist_links enable row level security;

create policy "todoist_links_select_own" on public.enkidu_todoist_links for select using (auth.uid() = user_id);
create policy "todoist_links_insert_own" on public.enkidu_todoist_links for insert with check (auth.uid() = user_id);
create policy "todoist_links_update_own" on public.enkidu_todoist_links for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "todoist_links_delete_own" on public.enkidu_todoist_links for delete using (auth.uid() = user_id);
