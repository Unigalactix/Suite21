import React from 'react';
import { Link } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import { supabase } from '../supabaseClient';
import './Lobby.css';

const Lobby = () => {
    const { user } = useUser();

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
