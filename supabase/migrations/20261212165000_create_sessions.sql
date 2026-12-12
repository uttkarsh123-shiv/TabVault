create table public.sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null default 'Untitled session'
    check (char_length(btrim(title)) between 1 and 120),
  created_at timestamptz not null default now(),
  tabs jsonb not null default '[]'::jsonb
    check (jsonb_typeof(tabs) = 'array')
);

create index sessions_user_created_at_idx
  on public.sessions (user_id, created_at desc);

alter table public.sessions enable row level security;

create policy "Users can view their own sessions"
  on public.sessions for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can create their own sessions"
  on public.sessions for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own sessions"
  on public.sessions for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own sessions"
  on public.sessions for delete to authenticated
  using ((select auth.uid()) = user_id);

revoke all on public.sessions from anon;
grant select, insert, update, delete on public.sessions to authenticated;
