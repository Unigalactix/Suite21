import pkg from 'pg';
const { Client } = pkg;

const connectionString = 'postgresql://postgres:Wj7%%&3$!MU#j_d@db.cgnrkbnxkkudsvrwikpw.supabase.co:5432/postgres';

const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false } // Required for Supabase
});

async function setup() {
    try {
        await client.connect();
        console.log("Connected to Database...");

        const createTableQuery = `
      CREATE TABLE IF NOT EXISTS game_stats (
        player_id TEXT PRIMARY KEY,
        username TEXT,
        bankroll INTEGER DEFAULT 1000,
        hands_played INTEGER DEFAULT 0,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `;

        await client.query(createTableQuery);
        console.log("✅ Table 'game_stats' verified/created.");

        console.log("Setting up public policies...");

        // Enable RLS
        await client.query(`ALTER TABLE game_stats ENABLE ROW LEVEL SECURITY;`);

        // Create Policy: Allow Anon Select
        await client.query(`
      DO $$ 
      BEGIN
          IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Enable read access for all users') THEN
              CREATE POLICY "Enable read access for all users" ON "public"."game_stats"
              AS PERMISSIVE FOR SELECT
              TO public
              USING (true);
          END IF;
      END $$;
    `);

        // Create Policy: Allow Anon Insert
        await client.query(`
      DO $$ 
      BEGIN
          IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Enable insert for all users') THEN
              CREATE POLICY "Enable insert for all users" ON "public"."game_stats"
              AS PERMISSIVE FOR INSERT
              TO public
              WITH CHECK (true);
          END IF;
      END $$;
    `);

        // Create Policy: Allow Anon Update
        await client.query(`
      DO $$ 
      BEGIN
          IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Enable update for all users') THEN
              CREATE POLICY "Enable update for all users" ON "public"."game_stats"
              AS PERMISSIVE FOR UPDATE
              TO public
              USING (true);
          END IF;
      END $$;
    `);

        console.log("✅ Policies configured. Frontend should be able to write.");

    } catch (err) {
        console.error("❌ Database Setup Error:", err);
    } finally {
        await client.end();
    }
}

setup();
