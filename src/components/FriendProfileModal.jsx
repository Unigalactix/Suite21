import React, { useEffect, useState } from 'react';
import { supabase, getProfile, getTodayStats, isPlayerOnlineInRoom } from '../supabaseClient';
import './ProfileModal.css';

const FriendProfileModal = ({ friendId, onClose }) => {
    const [profile, setProfile] = useState(null);
    const [todayStats, setTodayStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isOnline, setIsOnline] = useState(false);

    useEffect(() => {
        if (!friendId || !supabase) {
            setLoading(false);
            return;
        }
        let cancelled = false;
        const load = async () => {
            setLoading(true);
            try {
                const [p, s, online] = await Promise.all([
                    getProfile(friendId),
                    getTodayStats(friendId),
                    isPlayerOnlineInRoom(friendId),
                ]);
                if (!cancelled) {
                    setProfile(p || { player_id: friendId });
                    setTodayStats(s);
                    setIsOnline(!!online);
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        };
        load();
        return () => { cancelled = true; };
    }, [friendId]);

    if (!friendId) return null;

    const displayName = profile?.username || friendId;
    const avatar = profile?.avatar || '👤';
    const bankroll = typeof profile?.bankroll === 'number' ? profile.bankroll : null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <h2>{displayName}</h2>
                <p>Friend profile</p>

                {isOnline && (
                    <div style={{
                        margin: '0.5rem 0 1rem',
                        padding: '6px 12px',
                        borderRadius: '999px',
                        background: 'rgba(74, 222, 128, 0.12)',
                        color: '#4ADE80',
                        fontSize: '0.8rem',
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em',
                    }}>
                        ● Online · At a table
                    </div>
                )}

                <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>{avatar}</div>
                {bankroll !== null && (
                    <div style={{ marginBottom: '1rem', color: '#ccc' }}>Bankroll: ₮{bankroll.toLocaleString()}</div>
                )}

                {loading && <div className="loading">Loading stats...</div>}

                {!loading && todayStats && (
                    <div className="friend-stats-grid">
                        <div className="stat-card">
                            <div className="stat-icon">🎮</div>
                            <div className="stat-value">{todayStats.handsPlayed}</div>
                            <div className="stat-label">Hands Today</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-icon">🏆</div>
                            <div className="stat-value">{todayStats.winRate}%</div>
                            <div className="stat-label">Win Rate</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-icon">📈</div>
                            <div className="stat-value">{todayStats.netProfit >= 0 ? '+' : '-'}₮{Math.abs(todayStats.netProfit)}</div>
                            <div className="stat-label">Net Profit (Today)</div>
                        </div>
                    </div>
                )}

                {!loading && !todayStats && supabase && (
                    <div style={{ marginTop: '1rem', color: '#777', fontSize: '0.85rem' }}>
                        No recent hands recorded for this player today.
                    </div>
                )}

                {!supabase && (
                    <div style={{ marginTop: '1rem', color: '#777', fontSize: '0.85rem' }}>
                        Online profile stats require Supabase to be configured.
                    </div>
                )}

                <button
                    type="button"
                    className="big-btn"
                    style={{ marginTop: '1.5rem' }}
                    onClick={onClose}
                >
                    Close
                </button>
            </div>
        </div>
    );
};

export default FriendProfileModal;
