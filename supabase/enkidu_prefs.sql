create table if not exists public.enkidu_prefs (
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, name)
);

alter table public.enkidu_prefs enable row level security;

create policy "prefs_select_own" on public.enkidu_prefs for select using (auth.uid() = user_id);
create policy "prefs_insert_own" on public.enkidu_prefs for insert with check (auth.uid() = user_id);
create policy "prefs_update_own" on public.enkidu_prefs for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "prefs_delete_own" on public.enkidu_prefs for delete using (auth.uid() = user_id);
