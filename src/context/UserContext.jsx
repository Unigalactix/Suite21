import React, { createContext, useContext, useState, useEffect } from 'react';
import { getLocalParams, saveLocalParams, supabase } from '../supabaseClient'; // Ensure these are exported

// We need to slightly modify supabaseClient to export these or re-implement similar logic here
// For now, I'll assume we can import the helper functions we wrote or I will copy the logic 
// to ensure this is self-contained. 
// Actually, let's update supabaseClient to safe methods first.

const UserContext = createContext();

export const useUser = () => useContext(UserContext);

export const UserProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Direct-play mode: always start as a local guest player.
    // Bankroll persists on this device; no login or profile needed.
    // (login/logout/migrateAccount below are kept for a future accounts UI.)
    useEffect(() => {
        const guestId = 'guest_local';
        const saved = getLocalParams(guestId);
        setUser(saved || {
            player_id: guestId,
            username: 'Player',
            avatar: '🂡',
            bankroll: 1000,
            hands_played: 0,
        });
        setLoading(false);
    }, []);

    const login = (profile) => {
        // Merge with any local cached profile to avoid resetting bankroll/points
        const localCached = getLocalParams(profile.player_id) || {};
        const mergedBankroll = Math.max(
            profile.bankroll ?? 0,
            localCached.bankroll ?? 0
        );

        const mergedProfile = {
            ...localCached,
            ...profile,
            bankroll: mergedBankroll,
        };

        setUser(mergedProfile);
        saveLocalParams(mergedProfile.player_id, mergedProfile); // sync local
        localStorage.setItem('suite21_last_user', mergedProfile.player_id);

        // Ensure cloud copy also keeps highest bankroll, never down-resets
        if (supabase && !mergedProfile.player_id.startsWith('guest_')) {
            if (typeof profile.bankroll === 'number' && mergedBankroll > profile.bankroll) {
                supabase
                    .from('game_stats')
                    .update({ bankroll: mergedBankroll })
                    .eq('player_id', mergedProfile.player_id)
                    .then();
            }
        }
    };

    const logout = () => {
        setUser(null);
        // Clear local session if needed, but for now we keep it
    };

    const updateBankroll = (amount) => {
        if (!user) return;
        const newBankroll = user.bankroll + amount;
        const updated = { ...user, bankroll: newBankroll };
        setUser(updated);
        saveLocalParams(user.player_id, updated);
        if (supabase && !user.player_id.startsWith('guest_')) {
            supabase.from('game_stats')
                .update({ bankroll: newBankroll })
                .eq('player_id', user.player_id)
                .then();
        }
    };

    const updateUser = (updatedProfile) => {
        setUser(updatedProfile);
        saveLocalParams(updatedProfile.player_id, updatedProfile);
    };

    const isGuest = user && user.player_id.startsWith('guest_');

    const migrateAccount = async (phone, password) => {
        if (!isGuest) return;
        const { createProfile } = await import('../supabaseClient');
        const newProfile = await createProfile(phone, user.username, user.avatar, password, {
            bankroll: user.bankroll,
            hands_played: user.hands_played
        });
        if (newProfile) {
            login(newProfile);
            localStorage.removeItem('suite21_' + user.player_id);
            return true;
        }
        return false;
    };

    return (
        <UserContext.Provider value={{ user, login, logout, updateBankroll, updateUser, loading, isGuest, migrateAccount }}>
            {children}
        </UserContext.Provider>
    );
};
