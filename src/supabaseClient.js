import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_KEY

// Initialize Supabase only if config exists
export const supabase = (supabaseUrl && supabaseKey)
    ? createClient(supabaseUrl, supabaseKey)
    : null;

// Local Storage Keys
const LS_PREFIX = 'suite21_';

// --- Helper for Local Storage ---
export const getLocalParams = (phone) => {
    const data = localStorage.getItem(LS_PREFIX + phone);
    return data ? JSON.parse(data) : null;
}

export const saveLocalParams = (phone, data) => {
    localStorage.setItem(LS_PREFIX + phone, JSON.stringify(data));
    return data;
}

// --- Unified Data API ---

// 1. Get Profile
export const getProfile = async (phone) => {
    // Try Supabase first
    if (supabase) {
        try {
            const { data, error } = await supabase
                .from('game_stats')
                .select('*')
                .eq('player_id', phone)
                .maybeSingle(); // Use maybeSingle to avoid 406 errors on 0 rows

            if (!error && data) return data;
            if (error) console.warn("Supabase Fetch Error (falling back to local):", error.message);
        } catch (err) {
            console.warn("Supabase Network Error:", err);
        }
    }

    // Fallback to Local Storage
    return getLocalParams(phone);
}

// 2. Create New Profile
export const createProfile = async (phone, username, avatar) => {
    const newProfile = {
        player_id: phone,
        username: username || `Player ${phone.slice(-4)}`,
        avatar: avatar || '😎',
        bankroll: 1000,
        hands_played: 0,
        updated_at: new Date().toISOString()
    };

    // Try Supabase
    if (supabase) {
        try {
            const { data, error } = await supabase
                .from('game_stats')
                .insert([newProfile])
                .select()
                .single();

            if (!error && data) {
                // Also save local as backup cache
                saveLocalParams(phone, data);
                return data;
            }
            console.warn("Supabase Create Error (using local):", error.message);
        } catch (err) {
            console.warn("Supabase Network Error:", err);
        }
    }

    // Fallback Local
    return saveLocalParams(phone, newProfile);
}

// 3. Update Username
export const updateUsername = async (phone, newName) => {
    const changes = { username: newName, updated_at: new Date().toISOString() };

    // Try Supabase
    if (supabase) {
        try {
            const { data, error } = await supabase
                .from('game_stats')
                .update(changes)
                .eq('player_id', phone)
                .select()
                .single();

            if (!error && data) {
                saveLocalParams(phone, data);
                return data;
            }
        } catch (err) {
            console.warn(err);
        }
    }

    // Fallback Local
    const local = getLocalParams(phone);
    if (local) {
        const updated = { ...local, ...changes };
        return saveLocalParams(phone, updated);
    }
    return null;
}

// 4. Save Session (Bankroll sync)
export const saveGameSession = async (phone, bankroll) => {
    if (!phone) return;

    // Always update local for speed/offline support
    const local = getLocalParams(phone) || {};
    const updated = { ...local, player_id: phone, bankroll, updated_at: new Date().toISOString() };
    saveLocalParams(phone, updated);

    // Try Async Sync to Cloud
    if (supabase) {
        supabase
            .from('game_stats')
            .upsert({
                player_id: phone,
                bankroll: bankroll,
                // We prefer to keep username if it exists, otherwise ignore
                updated_at: new Date()
            }, { onConflict: 'player_id' })
            .then(({ error }) => {
                if (error) console.warn("Cloud Sync Error:", error.message);
            });
    }
}
