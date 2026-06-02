-- ============================================================
-- CoachSpace Portal — Supabase Database Setup
-- Run this in your Supabase SQL Editor (one paste, then Run)
-- ============================================================

-- 1. PROFILES TABLE (extends Supabase auth.users)
create table public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  full_name text not null,
  email text not null,
  role text not null default 'coach' check (role in ('admin', 'coach')),
  created_at timestamptz default now()
);

-- Auto-create a profile when a user signs up
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.email,
    coalesce(new.raw_user_meta_data->>'role', 'coach')
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();


-- 2. CLIENTS TABLE
create table public.clients (
  id uuid default gen_random_uuid() primary key,
  full_name text not null,
  email text not null,
  coach_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz default now()
);


-- 3. NOTES TABLE
create table public.notes (
  id uuid default gen_random_uuid() primary key,
  client_id uuid references public.clients(id) on delete cascade not null,
  coach_id uuid references public.profiles(id) on delete cascade not null,
  content text not null,
  created_at timestamptz default now()
);


-- 4. TASKS TABLE
create table public.tasks (
  id uuid default gen_random_uuid() primary key,
  client_id uuid references public.clients(id) on delete cascade not null,
  coach_id uuid references public.profiles(id) on delete cascade not null,
  title text not null,
  due_date date,
  status text not null default 'pending' check (status in ('pending', 'in_progress', 'completed')),
  created_at timestamptz default now()
);


-- 5. GOALS TABLE
create table public.goals (
  id uuid default gen_random_uuid() primary key,
  client_id uuid references public.clients(id) on delete cascade not null,
  coach_id uuid references public.profiles(id) on delete cascade not null,
  title text not null,
  description text,
  status text not null default 'active' check (status in ('active', 'achieved', 'paused')),
  created_at timestamptz default now()
);


-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- This is what makes coaches only see their own clients!
-- ============================================================

alter table public.profiles enable row level security;
alter table public.clients  enable row level security;
alter table public.notes    enable row level security;
alter table public.tasks    enable row level security;
alter table public.goals    enable row level security;

-- PROFILES: anyone logged in can read profiles (needed for coach name display)
create policy "Profiles are viewable by authenticated users"
  on public.profiles for select
  using (auth.role() = 'authenticated');

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Helper function: is the current user an admin?
create or replace function public.is_admin()
returns boolean as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$ language sql security definer;

-- CLIENTS: admins see all, coaches see only theirs
create policy "Admins can do everything with clients"
  on public.clients for all
  using (public.is_admin());

create policy "Coaches can view their own clients"
  on public.clients for select
  using (coach_id = auth.uid());

-- NOTES: admins see all, coaches see only their own
create policy "Admins can do everything with notes"
  on public.notes for all
  using (public.is_admin());

create policy "Coaches can manage their own notes"
  on public.notes for all
  using (coach_id = auth.uid());

-- TASKS: admins see all, coaches see only their own
create policy "Admins can do everything with tasks"
  on public.tasks for all
  using (public.is_admin());

create policy "Coaches can manage their own tasks"
  on public.tasks for all
  using (coach_id = auth.uid());

-- GOALS: admins see all, coaches see only their own
create policy "Admins can do everything with goals"
  on public.goals for all
  using (public.is_admin());

create policy "Coaches can manage their own goals"
  on public.goals for all
  using (coach_id = auth.uid());


-- ============================================================
-- DONE! Your database is ready.
-- ============================================================
