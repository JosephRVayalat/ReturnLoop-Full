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

-- ---------------------------------------------------------------------------
-- Part 2 changes. Everything above is from part 1; this section updates it.
-- Safe to run on a fresh project or on one already set up with part 1.
-- ---------------------------------------------------------------------------

-- Rides remember the shortest-route distance.
alter table public.rides add column if not exists distance_km numeric;

-- Pools: how many seats are offered, and the route distance.
alter table public.pooling add column if not exists seats smallint not null default 3
  check (seats between 1 and 6);
alter table public.pooling add column if not exists distance_km numeric;

-- People who joined a pool.
create table if not exists public.pool_members (
  pool_id bigint not null references public.pooling (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (pool_id, user_id)
);
alter table public.pool_members enable row level security;

-- Indexes keep the pages fast as the tables grow.
create index if not exists rides_user_id_idx on public.rides (user_id, created_at desc);
create index if not exists pooling_date_idx on public.pooling (date);
create index if not exists pooling_user_id_idx on public.pooling (user_id);
create index if not exists pool_members_user_id_idx on public.pool_members (user_id);

-- You must now be logged in to request a ride or post a pool.
drop policy if exists "Anyone can request a ride" on public.rides;
drop policy if exists "Users create own rides" on public.rides;
create policy "Users create own rides" on public.rides
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "Anyone can post a pool" on public.pooling;
drop policy if exists "Users create own pools" on public.pooling;
create policy "Users create own pools" on public.pooling
  for insert to authenticated with check ((select auth.uid()) = user_id);

-- You can delete your own pools.
drop policy if exists "Users delete own pools" on public.pooling;
create policy "Users delete own pools" on public.pooling
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Pool members: everyone can see who joined (for seat counts); you can only
-- join or leave as yourself, not join your own pool, and not join a full pool.
create or replace function public.pool_has_room(p_pool_id bigint)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select count(m.user_id) < max(p.seats)
  from public.pooling p
  left join public.pool_members m on m.pool_id = p.id
  where p.id = p_pool_id;
$$;

drop policy if exists "Members are public" on public.pool_members;
create policy "Members are public" on public.pool_members
  for select using (true);

drop policy if exists "Users join pools" on public.pool_members;
create policy "Users join pools" on public.pool_members
  for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and public.pool_has_room(pool_id)
    and not exists (
      select 1 from public.pooling p
      where p.id = pool_id and p.user_id = (select auth.uid())
    )
  );

drop policy if exists "Users leave pools" on public.pool_members;
create policy "Users leave pools" on public.pool_members
  for delete to authenticated using ((select auth.uid()) = user_id);
