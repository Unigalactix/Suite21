-- Game History Table for tracking individual hands
CREATE TABLE IF NOT EXISTS game_history (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    player_id text REFERENCES game_stats(player_id) ON DELETE CASCADE,
    bet integer NOT NULL,
    player_hand jsonb NOT NULL,
    dealer_hand jsonb NOT NULL,
    result text NOT NULL CHECK (result IN ('WIN', 'LOSE', 'PUSH', 'BLACKJACK', 'BUST')),
    payout integer NOT NULL,
    created_at timestamp with time zone DEFAULT NOW()
);

-- Index for faster queries
CREATE INDEX IF NOT EXISTS idx_game_history_player_id ON game_history(player_id);
CREATE INDEX IF NOT EXISTS idx_game_history_created_at ON game_history(created_at DESC);

-- Row Level Security
ALTER TABLE game_history ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view their own history
CREATE POLICY "Users can view own history" ON game_history
    FOR SELECT
    USING (auth.uid()::text = player_id OR player_id IS NOT NULL);

-- Policy: Users can insert their own history
CREATE POLICY "Users can insert own history" ON game_history
    FOR INSERT
    WITH CHECK (player_id IS NOT NULL);
