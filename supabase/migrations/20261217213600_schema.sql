-- Run once in the Supabase SQL editor.

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  title text not null,
  brief text not null check (char_length(brief) between 3 and 200)
);

create table public.names (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  project_id uuid not null references public.projects(id) on delete cascade,
  name text not null,
  story text not null,
  slot text not null,
  traits jsonb not null default '[]',
  status text not null default 'new' check (status in ('new','starred','killed','crowned')),
  parent_a uuid,
  parent_b uuid,
  origin jsonb,
  decided_at timestamptz
);

create table public.rules (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  project_id uuid not null references public.projects(id) on delete cascade,
  kind text not null,
  value text not null,
  label text not null
);

create table public.feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  project_id uuid not null references public.projects(id) on delete cascade,
  name_id uuid,
  question text,
  answer text check (char_length(answer) <= 300)
);

create table public.ai_calls (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  kind text not null
);

-- Row-level security alone is not enough: without the grant, every query fails with 42501.

alter table public.projects enable row level security;
revoke all on table public.projects from anon, authenticated;
grant select, insert, update, delete on table public.projects to authenticated;
create policy "own rows" on public.projects for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

alter table public.names enable row level security;
revoke all on table public.names from anon, authenticated;
grant select, insert, update, delete on table public.names to authenticated;
create policy "own rows" on public.names for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

alter table public.rules enable row level security;
revoke all on table public.rules from anon, authenticated;
grant select, insert, update, delete on table public.rules to authenticated;
create policy "own rows" on public.rules for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

alter table public.feedback enable row level security;
revoke all on table public.feedback from anon, authenticated;
grant select, insert, update, delete on table public.feedback to authenticated;
create policy "own rows" on public.feedback for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Insert and read only, so nobody can clear their own rate limit.
alter table public.ai_calls enable row level security;
revoke all on table public.ai_calls from anon, authenticated;
grant select, insert on table public.ai_calls to authenticated;
create policy "own rows" on public.ai_calls for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create index on public.names (project_id);
create index on public.rules (project_id);
create index on public.feedback (project_id);
create index on public.ai_calls (user_id, created_at);
