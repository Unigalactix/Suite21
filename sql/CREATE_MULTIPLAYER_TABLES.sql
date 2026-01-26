-- Multiplayer Private Rooms Schema
-- Run this in your Supabase SQL Editor after creating game_stats table

-- Friends relationship table
CREATE TABLE IF NOT EXISTS friends (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text REFERENCES game_stats(player_id) ON DELETE CASCADE,
  friend_id text REFERENCES game_stats(player_id) ON DELETE CASCADE,
  status text CHECK (status IN ('pending', 'accepted', 'blocked')) DEFAULT 'pending',
  created_at timestamp DEFAULT now(),
  CONSTRAINT unique_friendship UNIQUE(user_id, friend_id)
);

CREATE INDEX IF NOT EXISTS idx_friends_user ON friends(user_id);
CREATE INDEX IF NOT EXISTS idx_friends_status ON friends(user_id, status);

COMMENT ON TABLE friends IS 'Stores friend relationships between players';
COMMENT ON COLUMN friends.status IS 'pending: request sent, accepted: friends, blocked: user blocked';

-- Game rooms table
CREATE TABLE IF NOT EXISTS rooms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  host_id text REFERENCES game_stats(player_id) ON DELETE CASCADE,
  min_bet integer DEFAULT 5,
  max_players integer DEFAULT 4,
  is_private boolean DEFAULT false,
  status text CHECK (status IN ('waiting', 'playing', 'finished')) DEFAULT 'waiting',
  created_at timestamp DEFAULT now(),
  updated_at timestamp DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_rooms_host ON rooms(host_id);
CREATE INDEX IF NOT EXISTS idx_rooms_status ON rooms(status);
CREATE INDEX IF NOT EXISTS idx_rooms_private ON rooms(is_private, status);

COMMENT ON TABLE rooms IS 'Game rooms for multiplayer sessions';
COMMENT ON COLUMN rooms.is_private IS 'If true, only invited friends can join';

-- Room players junction table
CREATE TABLE IF NOT EXISTS room_players (
  room_id uuid REFERENCES rooms(id) ON DELETE CASCADE,
  player_id text REFERENCES game_stats(player_id) ON DELETE CASCADE,
  seat_position integer NOT NULL,
  bankroll integer DEFAULT 1000,
  current_bet integer DEFAULT 0,
  joined_at timestamp DEFAULT now(),
  PRIMARY KEY (room_id, player_id)
);

CREATE INDEX IF NOT EXISTS idx_room_players_room ON room_players(room_id);

COMMENT ON TABLE room_players IS 'Tracks which players are in which rooms';

-- Enable Row Level Security (RLS)
ALTER TABLE friends ENABLE ROW LEVEL SECURITY;
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE room_players ENABLE ROW LEVEL SECURITY;

-- RLS Policies for friends table
CREATE POLICY "Users can view their own friends"
  ON friends FOR SELECT
  USING (auth.uid()::text = user_id OR auth.uid()::text = friend_id);

CREATE POLICY "Users can send friend requests"
  ON friends FOR INSERT
  WITH CHECK (auth.uid()::text = user_id);

CREATE POLICY "Users can update friend status"
  ON friends FOR UPDATE
  USING (auth.uid()::text = friend_id);

-- RLS Policies for rooms
CREATE POLICY "Anyone can view public rooms"
  ON rooms FOR SELECT
  USING (is_private = false OR host_id = auth.uid()::text);

CREATE POLICY "Users can create rooms"
  ON rooms FOR INSERT
  WITH CHECK (auth.uid()::text = host_id);

CREATE POLICY "Host can update their rooms"
  ON rooms FOR UPDATE
  USING (auth.uid()::text = host_id);

-- RLS Policies for room_players
CREATE POLICY "Anyone can view room players"
  ON room_players FOR SELECT
  USING (true);

CREATE POLICY "Users can join rooms"
  ON room_players FOR INSERT
  WITH CHECK (auth.uid()::text = player_id);
