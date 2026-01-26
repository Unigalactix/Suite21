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

// --- Helper: Simple Hash (SHA-256) ---
async function hashPassword(plainText) {
    if (!plainText) return null;
    const msgBuffer = new TextEncoder().encode(plainText);
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// --- Unified Data API ---

// 1. Get Profile (Verification)
export const getProfile = async (phone) => {
    // Try Supabase first (Skip for guests)
    if (supabase && !phone.startsWith('guest_')) {
        try {
            const { data, error } = await supabase
                .from('game_stats')
                .select('*')
                .eq('player_id', phone)
                .maybeSingle();

            if (!error && data) return data;
            if (error) console.warn("Supabase Fetch Error (falling back to local):", error.message);
        } catch (err) {
            console.warn("Supabase Network Error:", err);
        }
    }

    // Fallback to Local Storage
    return getLocalParams(phone);
}

// 1.5 Verify Password
export const verifyPassword = async (phone, inputPassword) => {
    const profile = await getProfile(phone);
    if (!profile) return false;

    // If no password set, allow entry (legacy users)
    if (!profile.password_hash) return true;

    const inputHash = await hashPassword(inputPassword);
    return inputHash === profile.password_hash;
}

// 2. Create New Profile
export const createProfile = async (phone, username, avatar, password, initialStats = {}) => {
    const pHash = await hashPassword(password);

    const newProfile = {
        player_id: phone,
        username: username || `Player ${phone.slice(-4)}`,
        avatar: avatar || '😎',
        bankroll: initialStats.bankroll || 1000,
        hands_played: initialStats.hands_played || 0,
        password_hash: pHash,
        updated_at: new Date().toISOString()
    };

    // Try Supabase (Skip for guests)
    if (supabase && !phone.startsWith('guest_')) {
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

// 3b. Update Avatar
export const updateAvatar = async (phone, newAvatar) => {
    const changes = { avatar: newAvatar, updated_at: new Date().toISOString() };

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

    // Try Async Sync to Cloud (Skip for Guests)
    if (supabase && !phone.startsWith('guest_')) {
        supabase
            .from('game_stats')
            .upsert({
                player_id: phone,
                bankroll: bankroll,
                // We prefer to keep username if it exists, otherwise ignore
                updated_at: new Date()
            }, { onConflict: 'player_id', ignoreDuplicates: false }) // Upsert properly
            .then(({ error }) => {
                if (error) console.warn("Cloud Sync Error:", error.message);
            });
    }
}

// ============================================
// MULTIPLAYER & FRIENDS FUNCTIONS
// ============================================

// Search for players by username or phone
export const searchPlayers = async (query) => {
    if (!query || query.length < 2) return [];

    try {
        const { data, error } = await supabase
            .from('game_stats')
            .select('player_id, username, avatar')
            .or(`username.ilike.%${query}%,player_id.ilike.%${query}%`)
            .limit(10);

        if (error) throw error;
        return data || [];
    } catch (err) {
        console.warn("Search error:", err);
        return [];
    }
};

// Send a friend request
export const sendFriendRequest = async (userId, friendId) => {
    if (!supabase) return null;

    try {
        const { data, error } = await supabase
            .from('friends')
            .insert({ user_id: userId, friend_id: friendId, status: 'pending' })
            .select()
            .single();

        if (error) throw error;
        return data;
    } catch (err) {
        console.warn("Friend request error:", err);
        return null;
    }
};

// Get user's friends list (accepted only)
// Keep query simple and independent of foreign key constraint names
export const getFriends = async (userId) => {
    if (!supabase) return [];

    try {
        const { data, error } = await supabase
            .from('friends')
            .select('id, user_id, friend_id, status')
            .eq('user_id', userId)
            .eq('status', 'accepted');

        if (error) throw error;
        return data || [];
    } catch (err) {
        console.warn("Get friends error:", err);
        return [];
    }
};

// Get outgoing (sent) friend requests that are still pending
export const getSentRequests = async (userId) => {
    if (!supabase) return [];

    try {
        const { data, error } = await supabase
            .from('friends')
            .select('id, user_id, friend_id, status')
            .eq('user_id', userId)
            .eq('status', 'pending');

        if (error) throw error;
        return data || [];
    } catch (err) {
        console.warn("Get sent requests error:", err);
        return [];
    }
};

// Get pending friend requests (incoming)
export const getPendingRequests = async (userId) => {
    if (!supabase) return [];

    try {
        const { data, error } = await supabase
            .from('friends')
            .select('id, user_id, friend_id, status')
            .eq('friend_id', userId)
            .eq('status', 'pending');

        if (error) throw error;
        return data || [];
    } catch (err) {
        console.warn("Get pending requests error:", err);
        return [];
    }
};

// Accept a friend request
export const acceptFriendRequest = async (userId, friendId) => {
    if (!supabase) return false;

    try {
        // Update the original request
        await supabase
            .from('friends')
            .update({ status: 'accepted' })
            .match({ user_id: friendId, friend_id: userId });

        // Create reciprocal friendship
        await supabase
            .from('friends')
            .insert({ user_id: userId, friend_id: friendId, status: 'accepted' });

        return true;
    } catch (err) {
        console.warn("Accept request error:", err);
        return false;
    }
};

// Create a new room
export const createRoom = async (hostId, roomName, minBet = 5, isPrivate = false) => {
    if (!supabase) return null;

    try {
        const { data: room, error } = await supabase
            .from('rooms')
            .insert({
                host_id: hostId,
                name: roomName,
                min_bet: minBet,
                is_private: isPrivate
            })
            .select()
            .single();

        if (error) throw error;

        // Auto-join host to room
        await supabase
            .from('room_players')
            .insert({
                room_id: room.id,
                player_id: hostId,
                seat_position: 0
            });

        return room;
    } catch (err) {
        console.warn("Create room error:", err);
        return null;
    }
};

// Get available rooms
export const getAvailableRooms = async () => {
    if (!supabase) return [];

    try {
        const { data, error } = await supabase
            .from('rooms')
            .select(`
                id,
                name,
                min_bet,
                max_players,
                is_private,
                status,
                game_stats!rooms_host_id_fkey(username, avatar)
            `)
            .eq('status', 'waiting')
            .order('created_at', { ascending: false })
            .limit(20);

        if (error) throw error;
        return data || [];
    } catch (err) {
        console.warn("Get rooms error:", err);
        return [];
    }
};

// Join a room
export const joinRoom = async (roomId, playerId) => {
    if (!supabase) return null;

    try {
        // Check current player count
        const { count } = await supabase
            .from('room_players')
            .select('*', { count: 'exact', head: true })
            .eq('room_id', roomId);

        // Check if room is full (max 4 players)
        if (count >= 4) {
            console.warn('Room is full');
            return null;
        }

        // Check if player already in room
        const { data: existing } = await supabase
            .from('room_players')
            .select('*')
            .eq('room_id', roomId)
            .eq('player_id', playerId)
            .single();

        if (existing) {
            return existing; // Already joined
        }

        const { data, error } = await supabase
            .from('room_players')
            .insert({
                room_id: roomId,
                player_id: playerId,
                seat_position: count || 0
            })
            .select()
            .single();

        if (error) throw error;
        return data;
    } catch (err) {
        console.warn("Join room error:", err);
        return null;
    }
};

// Get players in a room
export const getRoomPlayers = async (roomId) => {
    if (!supabase) return [];

    try {
        const { data, error } = await supabase
            .from('room_players')
            .select(`
                seat_position,
                player_id,
                bankroll,
                current_bet,
                game_stats(username, avatar)
            `)
            .eq('room_id', roomId)
            .order('seat_position');

        if (error) throw error;
        return data || [];
    } catch (err) {
        console.warn("Get room players error:", err);
        return [];
    }
};

// Subscribe to room updates (real-time)
export const subscribeToRoom = (roomId, callback) => {
    if (!supabase) return null;

    return supabase
        .channel(`room:${roomId}`)
        .on(
            'postgres_changes',
            {
                event: '*',
                schema: 'public',
                table: 'room_players',
                filter: `room_id=eq.${roomId}`
            },
            callback
        )
        .subscribe();
};

// ===== HAND HISTORY =====
export const saveHandHistory = async (playerId, betAmount, playerHand, dealerHand, result, payout) => {
    if (!supabase) return false;

    try {
        const { error } = await supabase
            .from('game_history')
            .insert({
                player_id: playerId,
                bet: betAmount,
                player_hand: JSON.stringify(playerHand),
                dealer_hand: JSON.stringify(dealerHand),
                result: result,
                payout: payout
            });

        return !error;
    } catch (err) {
        console.error('Save hand history error:', err);
        return false;
    }
};

export const getHandHistory = async (playerId, limit = 10) => {
    if (!supabase) return [];

    try {
        const { data, error } = await supabase
            .from('game_history')
            .select('*')
            .eq('player_id', playerId)
            .order('created_at', { ascending: false })
            .limit(limit);

        if (error) throw error;
        return data || [];
    } catch (err) {
        console.error('Get hand history error:', err);
        return [];
    }
};

export const getTodayStats = async (playerId) => {
    if (!supabase) return null;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    try {
        const { data, error } = await supabase
            .from('game_history')
            .select('*')
            .eq('player_id', playerId)
            .gte('created_at', today.toISOString());

        if (error) throw error;

        const handsPlayed = data.length;
        const wins = data.filter(h => h.result === 'WIN' || h.result === 'BLACKJACK').length;
        const totalPayout = data.reduce((sum, h) => sum + h.payout, 0);
        const totalBet = data.reduce((sum, h) => sum + h.bet, 0);
        const netProfit = totalPayout - totalBet;

        let currentStreak = 0;
        let bestStreak = 0;
        let tempStreak = 0;

        for (let i = 0; i < data.length; i++) {
            if (data[i].result === 'WIN' || data[i].result === 'BLACKJACK') {
                tempStreak++;
                bestStreak = Math.max(bestStreak, tempStreak);
            } else if (data[i].result === 'LOSE' || data[i].result === 'BUST') {
                tempStreak = 0;
            }
        }

        if (data.length > 0 && (data[0].result === 'WIN' || data[0].result === 'BLACKJACK')) {
            currentStreak = tempStreak;
        }

        return {
            handsPlayed,
            wins,
            winRate: handsPlayed > 0 ? Math.round((wins / handsPlayed) * 100) : 0,
            netProfit,
            currentStreak,
            bestStreak
        };
    } catch (err) {
        console.error('Get today stats error:', err);
        return null;
    }
};

// Simple presence check: is player currently seated in any active room?
export const isPlayerOnlineInRoom = async (playerId) => {
    if (!supabase || !playerId) return false;

    try {
        const { data, error } = await supabase
            .from('room_players')
            .select('room_id')
            .eq('player_id', playerId)
            .limit(1);

        if (error) throw error;
        return !!(data && data.length > 0);
    } catch (err) {
        console.warn('Presence check error', err);
        return false;
    }
};


