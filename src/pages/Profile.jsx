import React, { useEffect, useState } from 'react';
import { useUser } from '../context/UserContext';
import { supabase } from '../supabaseClient';
import Heatmap from '../components/Heatmap';
import './Profile.css';

import { replace } from 'react-router-dom';

const GuestConverter = () => {
    const { migrateAccount } = useUser();
    const [open, setOpen] = useState(false);
    const [phone, setPhone] = useState('');
    const [pass, setPass] = useState('');
    const [err, setErr] = useState('');

    const handleSave = async (e) => {
        e.preventDefault();
        try {
            // Basic validation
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
}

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

            {/* Guest Save Prompt */}
            {user.player_id.startsWith('guest_') && <GuestConverter />}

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
