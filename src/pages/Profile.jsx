import React, { useEffect, useState } from 'react';
import { useUser } from '../context/UserContext';
import { supabase, getHandHistory, getTodayStats } from '../supabaseClient';
import Heatmap from '../components/Heatmap';
import './Profile.css';

const GuestConverter = () => {
    const { migrateAccount } = useUser();
    const [open, setOpen] = useState(false);
    const [phone, setPhone] = useState('');
    const [pass, setPass] = useState('');
    const [err, setErr] = useState('');

    const handleSave = async (e) => {
        e.preventDefault();
        try {
            if (phone.length < 10) throw new Error("Invalid Phone");
            if (pass.length < 4) throw new Error("Password too short");
            await migrateAccount(phone.replace(/\D/g, ''), pass);
            setOpen(false);
        } catch (e) {
            setErr(e.message);
        }
    };

    if (!open) return (
        <div className="Guest-banner" style={{ background: '#333', padding: 15, borderRadius: 10, margin: '1rem 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
                <strong style={{ display: 'block', color: '#fff' }}>Playing as Guest</strong>
                <span style={{ fontSize: '0.85em', color: '#aaa' }}>Save progress to keep your bankroll.</span>
            </div>
            <button className="small-btn" onClick={() => setOpen(true)}>SAVE PROGRESS</button>
        </div>
    );

    return (
        <div className="Guest-form" style={{ background: '#222', padding: 20, borderRadius: 10, margin: '1rem 0', border: '1px solid #444' }}>
            <h3 style={{ margin: '0 0 10px' }}>Create Account</h3>
            <p style={{ color: '#888', fontSize: '0.9em', marginBottom: 15 }}>Ensure you don't lose your chips.</p>
            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <input type="tel" placeholder="Phone Number" value={phone} onChange={e => setPhone(e.target.value)} style={{ background: '#111', border: '1px solid #444', padding: 10, color: '#fff', borderRadius: 5 }} />
                <input type="password" placeholder="Set Password" value={pass} onChange={e => setPass(e.target.value)} style={{ background: '#111', border: '1px solid #444', padding: 10, color: '#fff', borderRadius: 5 }} />
                {err && <div style={{ color: 'red', fontSize: '0.8em' }}>{err}</div>}
                <div style={{ display: 'flex', gap: 10 }}>
                    <button type="submit" className="small-btn" style={{ flex: 1 }}>SAVE</button>
                    <button type="button" onClick={() => setOpen(false)} style={{ background: 'none', border: 'none', color: '#666', cursor: 'pointer' }}>Cancel</button>
                </div>
            </form>
        </div>
    )
};

const ProfileEditModal = ({ user, onClose, onSave }) => {
    const [username, setUsername] = useState(user?.username || '');
    const [avatar, setAvatar] = useState(user?.avatar || '😎');
    const [loading, setLoading] = useState(false);

    const avatarOptions = ['😎', '🎮', '👤', '🃏', '💎', '🎯', '🔥', '⭐', '🎲', '👑'];

    const handleSave = async (e) => {
        e.preventDefault();
        if (!username.trim()) {
            alert('Username cannot be empty');
            return;
        }

        setLoading(true);
        const success = await onSave({ username: username.trim(), avatar });
        setLoading(false);

        if (success) {
            onClose();
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="edit-modal" onClick={(e) => e.stopPropagation()}>
                <h2>Edit Profile</h2>
                <form onSubmit={handleSave}>
                    <div className="form-group">
                        <label>Username</label>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="Your display name"
                            maxLength={20}
                            className="profile-input"
                        />
                    </div>

                    <div className="form-group">
                        <label>Avatar</label>
                        <div className="avatar-grid">
                            {avatarOptions.map(emoji => (
                                <button
                                    key={emoji}
                                    type="button"
                                    className={`avatar-option ${avatar === emoji ? 'selected' : ''}`}
                                    onClick={() => setAvatar(emoji)}
                                >
                                    {emoji}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="modal-actions">
                        <button type="button" className="btn-cancel" onClick={onClose}>
                            Cancel
                        </button>
                        <button type="submit" className="btn-save" disabled={loading}>
                            {loading ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const Profile = () => {
    const { user, updateUser } = useUser();
    const [showEditModal, setShowEditModal] = useState(false);
    const [tab, setTab] = useState('all-time'); // 'all-time' or 'today'
    const [todayStats, setTodayStats] = useState(null);
    const [handHistory, setHandHistory] = useState([]);

    useEffect(() => {
        if (user) {
            loadStats();
            loadHistory();
        }
    }, [user, tab]);

    const loadStats = async () => {
        if (tab === 'today' && user) {
            const stats = await getTodayStats(user.player_id);
            setTodayStats(stats);
        }
    };

    const loadHistory = async () => {
        if (user) {
            const history = await getHandHistory(user.player_id, 10);
            setHandHistory(history);
        }
    };

    const handleSaveProfile = async (updates) => {
        if (!user || !supabase) return false;

        try {
            const { error } = await supabase
                .from('game_stats')
                .update(updates)
                .eq('player_id', user.player_id);

            if (error) throw error;

            // Update local user context
            updateUser({ ...user, ...updates });
            return true;
        } catch (err) {
            console.error('Update profile error:', err);
            alert('Failed to update profile');
            return false;
        }
    };

    if (!user) {
        return <div className="profile-container">Loading...</div>;
    }

    const isGuest = user.player_id?.startsWith('guest_');

    return (
        <div className="profile-container">
            {isGuest && <GuestConverter />}

            <div className="profile-header">
                <div className="avatar-large">{user.avatar || '😎'}</div>
                <h2>{user.username || 'Player'}</h2>
                <p className="uid">ID: {user.player_id?.slice(-8)}</p>

                <button
                    className="edit-profile-btn"
                    onClick={() => setShowEditModal(true)}
                >
                    ✏️ Edit Profile
                </button>
            </div>

            {/* Stats Tabs */}
            <div className="stats-tabs">
                <button
                    className={`tab ${tab === 'all-time' ? 'active' : ''}`}
                    onClick={() => setTab('all-time')}
                >
                    All Time
                </button>
                <button
                    className={`tab ${tab === 'today' ? 'active' : ''}`}
                    onClick={() => setTab('today')}
                >
                    Today
                </button>
            </div>

            {tab === 'all-time' ? (
                <div className="stats-grid">
                    <div className="stat-box">
                        <label>Bankroll</label>
                        <div className="val">₮{user.bankroll || 0}</div>
                    </div>
                    <div className="stat-box">
                        <label>Games</label>
                        <div className="val">{user.games_played || 0}</div>
                    </div>
                    <div className="stat-box">
                        <label>Win Rate</label>
                        <div className="val">{user.games_played > 0 ? Math.round((user.games_won / user.games_played) * 100) : 0}%</div>
                    </div>
                </div>
            ) : (
                <div className="stats-grid">
                    <div className="stat-box">
                        <label>Hands</label>
                        <div className="val">{todayStats?.handsPlayed || 0}</div>
                    </div>
                    <div className="stat-box">
                        <label>Win Rate</label>
                        <div className="val">{todayStats?.winRate || 0}%</div>
                    </div>
                    <div className="stat-box">
                        <label>Net</label>
                        <div className="val" style={{ color: todayStats?.netProfit >= 0 ? 'var(--accent-emerald)' : 'var(--accent-ruby)' }}>
                            {todayStats?.netProfit >= 0 ? '+' : ''}₮{todayStats?.netProfit || 0}
                        </div>
                    </div>
                </div>
            )}

            {todayStats?.currentStreak > 3 && tab === 'today' && (
                <div className="streak-badge">
                    🔥 {todayStats.currentStreak} Win Streak
                </div>
            )}

            <div className="stats-grid">
                <div className="stat-box">
                    <label>Bankroll</label>
                    <div className="val">₮{user.bankroll || 0}</div>
                </div>
                <div className="stat-box">
                    <label>Games</label>
                    <div className="val">{user.games_played || 0}</div>
                </div>
                <div className="stat-box">
                    <label>Win Rate</label>
                    <div className="val">{user.games_played > 0 ? Math.round((user.games_won / user.games_played) * 100) : 0}%</div>
                </div>
            </div>

            <Heatmap playerId={user.player_id} />

            {showEditModal && (
                <ProfileEditModal
                    user={user}
                    onClose={() => setShowEditModal(false)}
                    onSave={handleSaveProfile}
                />
            )}
        </div>
    );
};

export default Profile;
