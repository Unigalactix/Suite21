import React, { useState, useEffect } from 'react';
import { useUser } from '../context/UserContext';
import CircularStat from '../components/CircularStat';
import './Profile.css';

const Profile = () => {
    const { user } = useUser();
    const [tab, setTab] = useState('stats');

    const friendStats = [
        { label: 'Games', value: user?.games_played || 0, icon: '🎮' },
        { label: 'Wins', value: user?.games_won || 0, icon: '🏆' },
        { label: 'Bankroll', value: `₮${user?.bankroll || 0}`, icon: '💰' },
    ];

    return (
        <div className="profile-page">
            {/* User Header */}
            <div className="profile-header">
                <div className="profile-avatar">
                    <div className="avatar-circle">{user?.avatar || '👤'}</div>
                    <div className="status-indicator"></div>
                </div>
                <div className="profile-name">{user?.username || 'Player'}</div>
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
                        percentage={user?.games_played > 0 ? Math.round((user.games_won / user.games_played) * 100) : 0}
                        size={120}
                    />
                    <CircularStat
                        label="Loss"
                        percentage={user?.games_played > 0 ? Math.round(((user.games_played - user.games_won) / user.games_played) * 100) : 0}
                        size={120}
                    />
                </div>
            </div>
        </div>
    );
};

export default Profile;
