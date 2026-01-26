import React, { useEffect, useState } from 'react';
import { useUser } from '../context/UserContext';
import { supabase } from '../supabaseClient';
import Heatmap from '../components/Heatmap';
import './Profile.css';

const Profile = () => {
    const { user } = useUser();
    const [history, setHistory] = useState([]);

    useEffect(() => {
        if (user && supabase) {
            // Mocking history for now as we didn't strictly set up a history table yet
            // In a real app we would fetch from 'game_history'
            // For demo: Show dummy data based on user id seeds
            setHistory([
                { result: 'WIN', net: +50, hand: 'K♥ J♠', dealer: '9♦ Q♣' },
                { result: 'LOSS', net: -25, hand: '8♠ 2♦ 5♣', dealer: 'K♦ 10♣' },
                { result: 'WIN', net: +150, hand: 'A♠ K♠', dealer: '7♥ 8♣' },
                { result: 'PUSH', net: 0, hand: '10♥ 8♦', dealer: '9♠ 9♣' },
            ]);
        }
    }, [user]);

    if (!user) return <div>Connect Wallet to view.</div>;

    return (
        <div className="profile-container">
            <div className="profile-header">
                <div className="avatar-large">{user.avatar || '😎'}</div>
                <h2>{user.username}</h2>
                <div className="uid">ID: {user.player_id}</div>
            </div>

            <div className="stats-grid">
                <div className="stat-box">
                    <label>Bankroll</label>
                    <div className="val">₮{user.bankroll}</div>
                </div>
                <div className="stat-box">
                    <label>Hands</label>
                    <div className="val">{user.hands_played}</div>
                </div>
                <div className="stat-box">
                    <label>Win Rate</label>
                    <div className="val">48%</div>
                </div>
            </div>

            <Heatmap />

            <div className="history-section">
                <h3>Last Hands</h3>
                <div className="history-list">
                    {history.map((h, i) => (
                        <div key={i} className={`history-item ${h.result.toLowerCase()}`}>
                            <div className="result-badge">{h.result[0]}</div>
                            <div className="hand-details">
                                <div>You: {h.hand}</div>
                                <div>Dlr: {h.dealer}</div>
                            </div>
                            <div className="net-amt">{h.net > 0 ? '+' : ''}₮{h.net}</div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Profile;
