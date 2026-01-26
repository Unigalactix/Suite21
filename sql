-- Add password support to game_stats
ALTER TABLE public.game_stats 
ADD COLUMN IF NOT EXISTS password_hash text;

-- Optional: Add a comment
COMMENT ON COLUMN public.game_stats.password_hash IS 'Simple hash for basic PIN/Password protection';
