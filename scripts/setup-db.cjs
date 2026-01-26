const { Client } = require('pg');

const password = encodeURIComponent('Wj7%%&3$!MU#j_d');
const connectionString = `postgresql://postgres:${password}@db.cgnrkbnxkkudsvrwikpw.supabase.co:5432/postgres`;

const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false }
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

        // Enable RLS
        await client.query(`ALTER TABLE game_stats ENABLE ROW LEVEL SECURITY;`);

        // Policies
        const policies = [
            { name: 'Enable read access for all users', cmd: 'SELECT', using: 'true', check: '' },
            { name: 'Enable insert for all users', cmd: 'INSERT', using: '', check: 'true' },
            { name: 'Enable update for all users', cmd: 'UPDATE', using: 'true', check: '' }
        ];

        for (const p of policies) {
            // Check existence
            const check = await client.query(`SELECT 1 FROM pg_policies WHERE policyname = $1`, [p.name]);
            if (check.rowCount === 0) {
                let q = `CREATE POLICY "${p.name}" ON "public"."game_stats" AS PERMISSIVE FOR ${p.cmd} TO public`;
                if (p.using) q += ` USING (${p.using})`;
                if (p.check) q += ` WITH CHECK (${p.check})`;
                await client.query(q);
                console.log(`Created policy: ${p.name}`);
            } else {
                console.log(`Policy ${p.name} already exists.`);
            }
        }

        console.log("✅ All policies configured.");

    } catch (err) {
        console.error("❌ Database Setup Error:", err);
    } finally {
        await client.end();
    }
}

setup();
