import React, { useState, useEffect } from 'react';
import { useUser } from '../context/UserContext';
import CircularStat from '../components/CircularStat';
import './Profile.css';

const Profile = () => {
    const { user } = useUser();
    const [tab, setTab] = useState('stats');

    const friendStats = [
        { label: 'Friends', value: user?.games_won || 0, icon: '👥' },
        { label: 'Rank progress', value: '4/5', icon: '📈' },
        { label: 'Rank progress', value: '4/5', icon: '🎯' },
    ];

    return (
        <div className="profile-page">
            {/* User Header */}
            <div className="profile-header">
                <div className="profile-avatar">
                    <div className="avatar-circle">👤</div>
                    <div className="status-indicator"></div>
                </div>
                <div className="profile-name">{user?.username || 'Player'}</div>
            </div>

            {/* Friend Stats Cards */}
            <div className="stats-cards">
                {friendStats.map((stat, i) => (
                    <div key={i} className="stat-card">
                        <div className="stat-icon">{stat.icon}</div>
                        <div className="stat-value">{stat.value}</div>
                        <div className="stat-label">{stat.label}</div>
                        <div className="stat-arrow">→</div>
                    </div>
                ))}
            </div>

            {/* Add Friends Button */}
            <button className="btn-add-friends">
                <span>ADD FRIENDS</span>
            </button>

            {/* Statistics Section */}
            <div className="section-statistics">
                <div className="section-title">Statistics</div>

                {/* Style Diamond Chart */}
                <div className="style-chart">
                    <div className="chart-center">
                        <svg viewBox="0 0 200 200" width="200" height="200">
                            {/* Diamond shape with 4 vertices */}
                            <polygon
                                points="100,20 180,100 100,180 20,100"
                                fill="none"
                                stroke="var(--border-medium)"
                                strokeWidth="1"
                            />
                            {/* Colored fill based on stats */}
                            <polygon
                                points="100,60 140,100 100,140 60,100"
                                fill="url(#gradient)"
                                opacity="0.8"
                            />
                            <defs>
                                <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                    <stop offset="0%" stopColor="#f59e0b" />
                                    <stop offset="50%" stopColor="#3b82f6" />
                                    <stop offset="100%" stopColor="#4ade80" />
                                </linearGradient>
                            </defs>
                        </svg>

                        {/* Labels */}
                        <div className="chart-label chart-label-top">
                            <div className="label-title" style={{ color: '#ec4899' }}>TAG</div>
                            <div className="label-subtitle">Aggressive</div>
                            <div className="label-value">More risky & loose</div>
                        </div>
                        <div className="chart-label chart-label-right">
                            <div className="label-title" style={{ color: '#3b82f6' }}>LAG</div>
                            <div className="label-subtitle">Loose</div>
                            <div className="label-value">Many hands</div>
                        </div>
                        <div className="chart-label chart-label-bottom">
                            <div className="label-title" style={{ color: '#4ade80' }}>PRO</div>
                            <div className="label-subtitle">Passive</div>
                            <div className="label-value">Calling station</div>
                        </div>
                        <div className="chart-label chart-label-left">
                            <div className="label-title" style={{ color: '#f59e0b' }}>ROCK</div>
                            <div className="label-subtitle">Tight</div>
                            <div className="label-value">Least hands</div>
                        </div>
                    </div>
                </div>

                {/* Win Rate Stats */}
                <div className="circular-stats">
                    <CircularStat
                        label="Win"
                        percentage={user?.games_played > 0 ? Math.round((user.games_won / user.games_played) * 100) : 0}
                        size={100}
                    />
                    <CircularStat
                        label="Tie"
                        percentage={0}
                        size={100}
                    />
                </div>
            </div>
        </div>
    );
};

export default Profile;
