-- Ascension Pal — one row of app state per Supabase user.
-- Run this once in the Supabase SQL editor on a fresh project.

create table if not exists public.ascension_state (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.ascension_state enable row level security;

drop policy if exists "ascension_state_select_own" on public.ascension_state;
create policy "ascension_state_select_own"
  on public.ascension_state for select
  using (auth.uid() = user_id);

drop policy if exists "ascension_state_insert_own" on public.ascension_state;
create policy "ascension_state_insert_own"
  on public.ascension_state for insert
  with check (auth.uid() = user_id);

drop policy if exists "ascension_state_update_own" on public.ascension_state;
create policy "ascension_state_update_own"
  on public.ascension_state for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

grant select, insert, update on public.ascension_state to authenticated;
