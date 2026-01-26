import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import { supabase } from '../supabaseClient';
import { getDailyGoals, claimDailyGoal } from '../utils/dailyGoals';
import './Lobby.css';

const Lobby = () => {
    const { user, updateBankroll } = useUser();
    const [dailyGoals, setDailyGoals] = useState([]);

    useEffect(() => {
        if (user && user.player_id) {
            try {
                setDailyGoals(getDailyGoals(user.player_id));
            } catch (e) {
                console.warn('Failed to load daily goals', e);
                setDailyGoals([]);
            }
        } else {
            setDailyGoals([]);
        }
    }, [user?.player_id]);

    const handleClaimGoal = (goalId) => {
        if (!user || !user.player_id) return;
        const result = claimDailyGoal(user.player_id, goalId);
        if (!result) return;
        setDailyGoals(result.goals || []);
        if (result.reward && result.reward > 0) {
            updateBankroll(result.reward);
        }
    };

    const tables = [
        { id: 1, name: 'Cash Games', desc: 'Play against real opponents', minBet: 5, color: '#4ade80' },
        { id: 2, name: 'Tournaments', desc: 'Compete for big prizes', minBet: 25, color: '#3b82f6' },
        { id: 3, name: 'High Stakes', desc: 'For experienced players', minBet: 100, color: '#f59e0b' },
    ];

    return (
        <div className="lobby-page">
            {!supabase && (
                <div className="offline-banner">
                    Playing in offline mode – multiplayer and friends are disabled.
                </div>
            )}
            {/* Balance Header */}
            <div className="balance-header">
                <div className="balance-icon">🪙</div>
                <div className="balance-amount">{user?.bankroll?.toLocaleString() || '0'}</div>
                <div className="balance-label">Tokens</div>
            </div>

            {/* Daily Goals */}
            {user && dailyGoals && dailyGoals.length > 0 && (
                <div className="daily-goals">
                    <div className="section-header">
                        <span>Daily goals</span>
                    </div>
                    <div className="daily-goals-list">
                        {dailyGoals.map((goal) => {
                            const isClaimable = goal.completed && !goal.claimed;
                            const progressValue = Math.min(goal.progress || 0, goal.target || 0);
                            const isNet = goal.type === 'net';
                            return (
                                <div key={goal.id} className="daily-goal-card">
                                    <div className="daily-goal-main">
                                        <div className="daily-goal-title">{goal.title}</div>
                                        <div className="daily-goal-progress-text">
                                            {isNet
                                                ? `₮${progressValue} / ₮${goal.target}`
                                                : `${progressValue} / ${goal.target}`}
                                        </div>
                                        <div className="daily-goal-reward">Reward: ₮{goal.reward}</div>
                                    </div>
                                    <div className="daily-goal-actions">
                                        {isClaimable ? (
                                            <button
                                                className="daily-goal-claim-btn"
                                                onClick={() => handleClaimGoal(goal.id)}
                                            >
                                                Claim
                                            </button>
                                        ) : goal.claimed ? (
                                            <span className="daily-goal-claimed">Claimed</span>
                                        ) : (
                                            <span className="daily-goal-status">In progress</span>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Game Modes */}
            <div className="game-modes">
                {tables.map(table => (
                    <Link key={table.id} to={`/table/${table.minBet}`} className="game-card" style={{ borderLeft: `4px solid ${table.color}` }}>
                        <div className="game-icon" style={{ background: `${table.color}20`, color: table.color }}>
                            🃏
                        </div>
                        <div className="game-info">
                            <div className="game-name">{table.name}</div>
                            <div className="game-desc">{table.desc}</div>
                        </div>
                        <div className="game-meta">
                            <div className="min-bet">Min ₮{table.minBet}</div>
                        </div>
                    </Link>
                ))}
            </div>

            {/* Recent Rewards */}
            <div className="section-rewards">
                <div className="section-header">Rewards</div>
                <div className="reward-card">
                    <div className="reward-text">
                        <div>You placed 4th!</div>
                        <div className="reward-sub">Claim your reward</div>
                    </div>
                    <div className="reward-icon">🏆</div>
                </div>
            </div>

            {/* Weekly Leaderboard */}
            <div className="section-leaderboard">
                <div className="section-header">
                    <span>Weekly leaderboard</span>
                    <span className="header-action">39 →</span>
                </div>
                <div className="leaderboard-list">
                    <div className="leaderboard-item">
                        <div className="rank">1</div>
                        <div className="player-avatar">👤</div>
                        <div className="player-info">
                            <div className="player-name">wendy_fox</div>
                            <div className="player-score">₮ 9.3K</div>
                        </div>
                    </div>
                    <div className="leaderboard-item">
                        <div className="rank">2</div>
                        <div className="player-avatar">👤</div>
                        <div className="player-info">
                            <div className="player-name">aragondjoc</div>
                            <div className="player-score">₮ 8.7K</div>
                        </div>
                    </div>
                    <div className="leaderboard-item">
                        <div className="rank">3</div>
                        <div className="player-avatar">👤</div>
                        <div className="player-info">
                            <div className="player-name">whywig</div>
                            <div className="player-score">₮ 7.2K</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Lobby;
