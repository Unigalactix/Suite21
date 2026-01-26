import React, { useState, useEffect, useMemo } from 'react';
import { useUser } from '../context/UserContext';
import CircularStat from '../components/CircularStat';
import { getStakeSummary } from '../utils/localStats';
import { updateUsername, updateAvatar } from '../supabaseClient';
import Heatmap from '../components/Heatmap';
import { getRecentOpponents } from '../utils/recentActivity';
import './Profile.css';

const AVATAR_OPTIONS = ['😎', '🤖', '🦊', '👽', '👻', '🐱'];

const Profile = () => {
    const { user, updateUser, logout } = useUser();
    const [stakeStats, setStakeStats] = useState([]);
    const [isEditing, setIsEditing] = useState(false);
    const [editName, setEditName] = useState('');
    const [editAvatar, setEditAvatar] = useState('');
    const [saving, setSaving] = useState(false);
    const [recentOpponents, setRecentOpponents] = useState([]);

    // Load stake stats initially and when the underlying localStorage data changes
    useEffect(() => {
        if (!user?.player_id) return;
        setStakeStats(getStakeSummary(user.player_id));

        const handler = (evt) => {
            if (!evt.detail || evt.detail.playerId === user.player_id) {
                setStakeStats(getStakeSummary(user.player_id));
            }
        };
        window.addEventListener('suite21_stakes_updated', handler);
        return () => window.removeEventListener('suite21_stakes_updated', handler);
    }, [user?.player_id]);

    useEffect(() => {
        if (!user?.player_id) {
            setRecentOpponents([]);
            return;
        }
        try {
            setRecentOpponents(getRecentOpponents(user.player_id));
        } catch (e) {
            console.warn('Failed to load recent opponents', e);
            setRecentOpponents([]);
        }
    }, [user?.player_id]);

    const aggregateStats = useMemo(() => {
        let games = 0;
        let wins = 0;
        stakeStats.forEach((s) => {
            games += s.hands || 0;
            wins += s.wins || 0;
        });
        return { games, wins };
    }, [stakeStats]);

    useEffect(() => {
        if (!user) return;
        setEditName(user.username || '');
        setEditAvatar(user.avatar || AVATAR_OPTIONS[0]);
    }, [user]);

    const friendStats = [
        { label: 'Games', value: aggregateStats.games, icon: '🎮' },
        { label: 'Wins', value: aggregateStats.wins, icon: '🏆' },
        { label: 'Bankroll', value: `₮${user?.bankroll || 0}`, icon: '💰' },
    ];

    const handleSaveProfile = async () => {
        if (!user?.player_id) return;
        const cleanName = editName.trim() || 'Player';
        let latest = { ...user, username: cleanName, avatar: editAvatar };
        setSaving(true);
        try {
            if (cleanName !== user.username) {
                const updated = await updateUsername(user.player_id, cleanName);
                if (updated) latest = { ...latest, ...updated };
            }
            if (editAvatar !== user.avatar) {
                const updated = await updateAvatar(user.player_id, editAvatar);
                if (updated) latest = { ...latest, ...updated };
            }
        } catch (e) {
            console.warn('Profile update error', e);
        } finally {
            setSaving(false);
        }
        updateUser(latest);
        setIsEditing(false);
    };

    return (
        <div className="profile-page">
            {/* User Header */}
            <div className="profile-header">
                <div className="profile-avatar">
                    <div className="avatar-circle">{user?.avatar || '👤'}</div>
                    <div className="status-indicator"></div>
                </div>
                {!isEditing ? (
                    <>
                        <div className="profile-name">{user?.username || 'Player'}</div>
                        <div className="profile-header-actions">
                            <button
                                className="edit-profile-btn"
                                onClick={() => setIsEditing(true)}
                            >
                                Edit Profile
                            </button>
                            <button
                                className="logout-btn"
                                type="button"
                                onClick={logout}
                            >
                                Logout
                            </button>
                        </div>
                    </>
                ) : (
                    <div className="profile-edit-panel">
                        <input
                            type="text"
                            className="profile-name-input"
                            maxLength={20}
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            placeholder="Display name"
                        />
                        <div className="avatar-selector-inline">
                            {AVATAR_OPTIONS.map((emoji) => (
                                <button
                                    key={emoji}
                                    type="button"
                                    className={`avatar-opt ${editAvatar === emoji ? 'selected' : ''}`}
                                    onClick={() => setEditAvatar(emoji)}
                                >
                                    {emoji}
                                </button>
                            ))}
                        </div>
                        <div className="profile-edit-actions">
                            <button
                                className="btn-cancel-edit"
                                type="button"
                                onClick={() => {
                                    setIsEditing(false);
                                    setEditName(user?.username || '');
                                    setEditAvatar(user?.avatar || AVATAR_OPTIONS[0]);
                                }}
                            >
                                Cancel
                            </button>
                            <button
                                className="btn-save-edit"
                                type="button"
                                disabled={saving}
                                onClick={handleSaveProfile}
                            >
                                {saving ? 'Saving…' : 'Save'}
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Stats Cards */}
            <div className="stats-cards">
                {friendStats.map((stat, i) => (
                    <div key={i} className="stat-card">
                        <div className="stat-icon">{stat.icon}</div>
                        <div className="stat-value">{stat.value}</div>
                        <div className="stat-label">{stat.label}</div>
                    </div>
                ))}
            </div>

            {/* Statistics Section */}
            <div className="section-statistics">
                <div className="section-title">Win Rate</div>

                {/* Win Rate Stats */}
                <div className="circular-stats">
                    <CircularStat
                        label="Win"
                        percentage={aggregateStats.games > 0 ? Math.round((aggregateStats.wins / aggregateStats.games) * 100) : 0}
                        size={120}
                    />
                    <CircularStat
                        label="Loss"
                        percentage={aggregateStats.games > 0 ? Math.round(((aggregateStats.games - aggregateStats.wins) / aggregateStats.games) * 100) : 0}
                        size={120}
                    />
                </div>
            </div>

            {/* Decision Heatmap Preview */}
            <div className="section-statistics">
                <div className="section-title">Decision heatmap</div>
                <div className="heatmap-preview">
                    <Heatmap />
                </div>
            </div>

            {stakeStats.length > 0 && (
                <div className="section-statistics">
                    <div className="section-title">Stake Performance</div>
                    <div className="stake-stats-list">
                        {stakeStats.map((s) => (
                            <div key={s.stake} className="stake-stat-row">
                                <div className="stake-label">₮{s.stake} tables</div>
                                <div className="stake-metrics">
                                    <span>{s.hands} hands</span>
                                    <span>{s.winRate}% win</span>
                                    <span className="stake-profit">{s.netProfit >= 0 ? '+' : '-'}₮{Math.abs(s.netProfit)}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {recentOpponents.length > 0 && (
                <div className="section-statistics">
                    <div className="section-title">Recent opponents</div>
                    <div className="recent-opponents-list">
                        {recentOpponents.slice(0, 5).map((opponent) => (
                            <div key={opponent.id} className="recent-opponent-row">
                                <div className="recent-opponent-avatar">{opponent.avatar || '😎'}</div>
                                <div className="recent-opponent-info">
                                    <div className="recent-opponent-name">{opponent.name || 'Player'}</div>
                                    <div className="recent-opponent-meta">Recently played</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Profile;
