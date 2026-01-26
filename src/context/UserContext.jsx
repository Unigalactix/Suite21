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

    // Restore session on mount
    useEffect(() => {
        const phone = localStorage.getItem('suite21_last_user');
        if (phone) {
            const saved = getLocalParams(phone);
            if (saved) setUser(saved);
        }
        setLoading(false);
    }, []);

    const login = (profile) => {
        setUser(profile);
        saveLocalParams(profile.player_id, profile); // sync local
        localStorage.setItem('suite21_last_user', profile.player_id);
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
        // Async sync to Supabase
        if (supabase) {
            supabase.from('game_stats')
                .update({ bankroll: newBankroll })
                .eq('player_id', user.player_id)
                .then();
        }
    };

    return (
        <UserContext.Provider value={{ user, login, logout, updateBankroll, loading }}>
            {children}
        </UserContext.Provider>
    );
};
