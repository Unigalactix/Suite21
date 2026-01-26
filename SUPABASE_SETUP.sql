-- 1. Create the table for player stats
create table public.game_stats (
  player_id text primary key, -- acts as the unique ID (phone number)
  username text,
  avatar text default '😎',
  bankroll numeric default 1000,
  hands_played integer default 0,
  updated_at timestamp with time zone default timezone('utc'::text, now())
);

-- 2. Enable Row Level Security (RLS)
-- This is a best practice. Even if we allow everything for now, 
-- it's safer than leaving it completely disabled.
alter table public.game_stats enable row level security;

-- 3. Create a policy that allows EVERYONE (anon) to read/write/update
-- Since we are handling "auth" via just a phone number input in the frontend 
-- (and not using real Supabase Auth emails), we treat the public API key as trusted.
create policy "Enable all access for anon users" on public.game_stats
for all
using (true)
with check (true);

-- 4. Enable Realtime (Optional but recommended for syncing)
-- This allows the app to listen for bankroll changes.
alter publication supabase_realtime add table public.game_stats;
