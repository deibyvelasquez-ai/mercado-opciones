-- OPTIONS ACADEMY · Supabase PostgreSQL Schema & RLS Policies
-- Run this in your Supabase SQL Editor (https://supabase.com/dashboard)

create extension if not exists "pgcrypto";

-- 1. Profiles (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text default '',
  role text not null default 'student' check (role in ('student', 'instructor', 'admin')),
  preferred_lang text not null default 'es' check (preferred_lang in ('es', 'en')),
  preferred_theme text not null default 'dark' check (preferred_theme in ('dark', 'light')),
  level text not null default 'beginner' check (level in ('beginner', 'intermediate', 'advanced')),
  plan text not null default 'free' check (plan in ('free', 'premium', 'community')),
  virtual_balance numeric(12,2) not null default 10000.00,
  referral_code text unique,
  referred_by text,
  gdpr_accepted boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Helper function to check admin/instructor role without infinite RLS recursion
create or replace function public.current_user_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

create policy "Users can view own profile or admins/instructors view all"
  on public.profiles for select
  using (auth.uid() = id or public.current_user_role() in ('admin', 'instructor'));

create policy "Users can update own profile (non-privilege fields) or admins update all"
  on public.profiles for update
  using (auth.uid() = id or public.current_user_role() = 'admin')
  with check (auth.uid() = id or public.current_user_role() = 'admin');

create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

-- Prevent non-admins from escalating their own role or plan
create or replace function public.protect_profile_privileges()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null and public.current_user_role() is distinct from 'admin' then
    new.role := old.role;
    new.plan := old.plan;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_protect_profile_privileges on public.profiles;
create trigger trg_protect_profile_privileges
  before update on public.profiles
  for each row execute function public.protect_profile_privileges();

-- Trigger to auto-create profile on sign up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  gen_code text;
begin
  gen_code := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
  insert into public.profiles (
    id, email, full_name, preferred_lang, referral_code, referred_by
  )
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'preferred_lang', 'es'),
    gen_code,
    new.raw_user_meta_data->>'referred_by'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. Custom / CMS Lessons (Instructors & Admins can publish dynamic lessons)
create table if not exists public.custom_lessons (
  id text primary key,
  level text not null check (level in ('beginner', 'intermediate', 'advanced')),
  order_index int not null default 100,
  duration_min int not null default 15,
  title_es text not null,
  title_en text not null,
  summary_es text not null,
  summary_en text not null,
  body_es text not null,
  body_en text not null,
  published boolean not null default true,
  author_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.custom_lessons enable row level security;

create policy "Anyone authenticated can read published custom lessons"
  on public.custom_lessons for select
  using (published = true or public.current_user_role() in ('admin', 'instructor'));

create policy "Instructors and admins can manage custom lessons"
  on public.custom_lessons for all
  using (public.current_user_role() in ('admin', 'instructor'))
  with check (public.current_user_role() in ('admin', 'instructor'));

-- 3. Lesson Progress
create table if not exists public.lesson_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  lesson_id text not null,
  completed boolean not null default true,
  completed_at timestamptz not null default now(),
  unique (user_id, lesson_id)
);

alter table public.lesson_progress enable row level security;

create policy "Users manage own lesson progress; staff can read"
  on public.lesson_progress for select
  using (auth.uid() = user_id or public.current_user_role() in ('admin', 'instructor'));

create policy "Users insert own lesson progress"
  on public.lesson_progress for insert
  with check (auth.uid() = user_id);

create policy "Users update own lesson progress"
  on public.lesson_progress for update
  using (auth.uid() = user_id);

create policy "Users delete own lesson progress"
  on public.lesson_progress for delete
  using (auth.uid() = user_id);

-- 4. Assessment Attempts & Internal Certificates
create table if not exists public.assessment_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  level text not null check (level in ('beginner', 'intermediate', 'advanced')),
  score int not null,
  total_questions int not null,
  passed boolean not null default false,
  certificate_code text,
  created_at timestamptz not null default now()
);

alter table public.assessment_attempts enable row level security;

create policy "Users view own assessments; staff view all"
  on public.assessment_attempts for select
  using (auth.uid() = user_id or public.current_user_role() in ('admin', 'instructor'));

create policy "Users insert own assessments"
  on public.assessment_attempts for insert
  with check (auth.uid() = user_id);

-- 5. Paper-Trading Simulator Trades (Educational / Hypothetical Only)
create table if not exists public.simulator_trades (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  symbol text not null,
  option_type text not null check (option_type in ('CALL', 'PUT')),
  side text not null check (side in ('BUY', 'SELL')),
  strike numeric(12,2) not null,
  expiry_date date not null,
  premium numeric(12,2) not null,
  contracts int not null check (contracts > 0),
  entry_spot numeric(12,2) not null,
  exit_spot numeric(12,2),
  pnl_demo numeric(12,2) default 0,
  status text not null default 'open' check (status in ('open', 'closed')),
  created_at timestamptz not null default now(),
  closed_at timestamptz
);

alter table public.simulator_trades enable row level security;

create policy "Users view own simulated trades; staff view all"
  on public.simulator_trades for select
  using (auth.uid() = user_id or public.current_user_role() in ('admin', 'instructor'));

create policy "Users manage own simulated trades"
  on public.simulator_trades for insert
  with check (auth.uid() = user_id);

create policy "Users update own simulated trades"
  on public.simulator_trades for update
  using (auth.uid() = user_id);

-- 6. Community Posts & Educational Discussions
create table if not exists public.community_posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  author_name text not null,
  group_slug text not null default 'beginners',
  title text not null,
  body text not null,
  created_at timestamptz not null default now()
);

alter table public.community_posts enable row level security;

create policy "Authenticated users read community posts"
  on public.community_posts for select
  using (auth.role() = 'authenticated');

create policy "Authenticated users create own posts"
  on public.community_posts for insert
  with check (auth.uid() = user_id);

create policy "Users delete own posts or admins delete any"
  on public.community_posts for delete
  using (auth.uid() = user_id or public.current_user_role() = 'admin');

-- 7. Live Educational Sessions Calendar
create table if not exists public.live_sessions (
  id uuid primary key default gen_random_uuid(),
  title_es text not null,
  title_en text not null,
  instructor_name text not null,
  level text not null check (level in ('beginner', 'intermediate', 'advanced')),
  scheduled_at timestamptz not null,
  tier_required text not null default 'free' check (tier_required in ('free', 'premium', 'community')),
  created_at timestamptz not null default now()
);

alter table public.live_sessions enable row level security;

create policy "Anyone authenticated can read live sessions"
  on public.live_sessions for select
  using (auth.role() = 'authenticated');

create policy "Instructors and admins manage live sessions"
  on public.live_sessions for all
  using (public.current_user_role() in ('admin', 'instructor'))
  with check (public.current_user_role() in ('admin', 'instructor'));
