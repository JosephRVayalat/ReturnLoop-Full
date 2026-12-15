-- ReturnLoop database setup.
-- Paste this whole file into Supabase: SQL Editor > New query > Run.
-- It is safe to run more than once.

-- 1. Profiles: one row per user, holding the extra signup details.
--    Logins and passwords live in Supabase's own auth.users table.
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null,
  phone text,
  gender text check (gender in ('male', 'female', 'other', 'prefer_not_to_say')),
  created_at timestamptz not null default now()
);

-- 2. Rides booked on the "Get a Ride" page.
create table if not exists public.rides (
  id bigint generated always as identity primary key,
  user_id uuid references public.profiles (id) on delete set null, -- empty when not logged in
  start_location text not null,
  destination text not null,
  created_at timestamptz not null default now()
);

-- 3. Pool posts on the "Pooling" page.
create table if not exists public.pooling (
  id bigint generated always as identity primary key,
  user_id uuid references public.profiles (id) on delete set null, -- empty when not logged in
  pickup text not null,
  destination text not null,
  date date not null,
  created_at timestamptz not null default now()
);

-- 4. When someone signs up, copy their name/phone/gender into profiles.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, name, phone, gender)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'name', ''),
    new.raw_user_meta_data ->> 'phone',
    new.raw_user_meta_data ->> 'gender'
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 5. Security rules (Row Level Security). Without these, anyone holding the
--    public key could read or change every row.
alter table public.profiles enable row level security;
alter table public.rides enable row level security;
alter table public.pooling enable row level security;

-- Profiles: everyone may see a user's name (shown on pool posts), but
-- phone numbers and gender stay private.
drop policy if exists "Names are public" on public.profiles;
create policy "Names are public" on public.profiles
  for select using (true);
revoke select on public.profiles from anon, authenticated;
grant select (id, name) on public.profiles to anon, authenticated;

-- Rides: anyone can request one (like the Flask app). Logged-in users are
-- saved as themselves; nobody can save a ride under someone else's name.
-- You can only read your own rides.
drop policy if exists "Users read own rides" on public.rides;
create policy "Users read own rides" on public.rides
  for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Anyone can request a ride" on public.rides;
create policy "Anyone can request a ride" on public.rides
  for insert to anon, authenticated
  with check (user_id is null or (select auth.uid()) = user_id);

-- Pooling: everyone can browse and post pools (like the Flask app).
-- Logged-in users are saved as themselves.
drop policy if exists "Pools are public" on public.pooling;
create policy "Pools are public" on public.pooling
  for select using (true);
drop policy if exists "Anyone can post a pool" on public.pooling;
create policy "Anyone can post a pool" on public.pooling
  for insert to anon, authenticated
  with check (user_id is null or (select auth.uid()) = user_id);
