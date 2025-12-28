-- Core schema for AI Calorie Tracker
-- Run this in Supabase SQL editor.

create extension if not exists "pgcrypto";

-- USERS (app-specific billing/trial state)
create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  subscription_status text not null default 'trial',
  trial_ends_at timestamptz,
  created_at timestamptz not null default now()
);

-- USER PROFILES (onboarding)
create table if not exists public.user_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  sex text,
  age int,
  height_cm numeric,
  weight_kg numeric,
  activity_level text,
  goal text,
  dietary_preference text,
  daily_calorie_target int,
  daily_protein_target int,
  updated_at timestamptz not null default now()
);

-- MEALS
create table if not exists public.meals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  image_url text,
  meal_type text,
  calories int,
  protein numeric,
  carbs numeric,
  fat numeric,
  confidence text,
  consumed_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- RECIPES
create table if not exists public.recipes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  ingredients jsonb not null,
  recipe_name text,
  steps jsonb,
  calories int,
  protein numeric,
  carbs numeric,
  fat numeric,
  created_at timestamptz not null default now()
);

-- Keep email in sync when possible
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.users (id, email, subscription_status, trial_ends_at)
  values (new.id, new.email, 'trial', now() + interval '7 days')
  on conflict (id) do update set email = excluded.email;

  insert into public.user_profiles (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

-- updated_at helper
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists user_profiles_set_updated_at on public.user_profiles;
create trigger user_profiles_set_updated_at
before update on public.user_profiles
for each row execute procedure public.set_updated_at();

-- RLS
alter table public.users enable row level security;
alter table public.user_profiles enable row level security;
alter table public.meals enable row level security;
alter table public.recipes enable row level security;

-- Users table policies
drop policy if exists "users_select_own" on public.users;
create policy "users_select_own" on public.users
for select using (auth.uid() = id);

drop policy if exists "users_update_own" on public.users;
create policy "users_update_own" on public.users
for update using (auth.uid() = id);

-- Profiles policies
drop policy if exists "profiles_select_own" on public.user_profiles;
create policy "profiles_select_own" on public.user_profiles
for select using (auth.uid() = user_id);

drop policy if exists "profiles_update_own" on public.user_profiles;
create policy "profiles_update_own" on public.user_profiles
for update using (auth.uid() = user_id);

-- Meals policies
drop policy if exists "meals_select_own" on public.meals;
create policy "meals_select_own" on public.meals
for select using (auth.uid() = user_id);

drop policy if exists "meals_insert_own" on public.meals;
create policy "meals_insert_own" on public.meals
for insert with check (auth.uid() = user_id);

drop policy if exists "meals_update_own" on public.meals;
create policy "meals_update_own" on public.meals
for update using (auth.uid() = user_id);

drop policy if exists "meals_delete_own" on public.meals;
create policy "meals_delete_own" on public.meals
for delete using (auth.uid() = user_id);

-- Recipes policies
drop policy if exists "recipes_select_own" on public.recipes;
create policy "recipes_select_own" on public.recipes
for select using (auth.uid() = user_id);

drop policy if exists "recipes_insert_own" on public.recipes;
create policy "recipes_insert_own" on public.recipes
for insert with check (auth.uid() = user_id);

drop policy if exists "recipes_update_own" on public.recipes;
create policy "recipes_update_own" on public.recipes
for update using (auth.uid() = user_id);

drop policy if exists "recipes_delete_own" on public.recipes;
create policy "recipes_delete_own" on public.recipes
for delete using (auth.uid() = user_id);
