import React from 'react';
import { useUser } from '../context/UserContext';
import './Store.css';

const Store = () => {
    const { user } = useUser();

    const dailyRewards = [
        { day: 1, locked: false, icon: '🎁' },
        { day: 2, locked: false, icon: '🎁' },
        { day: 3, locked: false, icon: '🎁' },
        { day: 4, locked: true, icon: '🔒' },
        { day: 5, locked: true, icon: '🔒' },
    ];

    const chests = [
        { name: 'Wooden', price: '50', color: '#8b4513', icon: '📦' },
        { name: 'Silver', price: '250', color: '#c0c0c0', icon: '📦' },
        { name: 'Golden', price: '1000', color: '#ffd700', icon: '📦' },
    ];

    const chips = [
        { amount: '100k', price: '0.99', color: '#3b82f6' },
        { amount: '1M', price: '4.99', color: '#f59e0b' },
        { amount: '4M', price: '9.99', color: '#ec4899' },
    ];

    return (
        <div className="store-page">
            {/* Daily Rewards */}
            <div className="daily-rewards-section">
                <div className="reward-banner">
                    <div className="banner-icons">
                        {dailyRewards.map((reward, i) => (
                            <div key={i} className={`reward-day ${reward.locked ? 'locked' : ''}`}>
                                {reward.icon}
                            </div>
                        ))}
                    </div>
                    <div className="banner-text">Unlock daily rewards and perks.</div>
                </div>
            </div>

            {/* Chests */}
            <div className="store-section">
                <div className="section-header">Chests</div>
                <div className="items-grid chests-grid">
                    {chests.map((chest, i) => (
                        <div key={i} className="store-item chest-item" style={{ background: `linear-gradient(135deg, ${chest.color}20, var(--bg-elevated))` }}>
                            <div className="item-icon" style={{ fontSize: '3rem' }}>{chest.icon}</div>
                            <div className="item-name">{chest}</div>
                            <div className="item-price">₮{chest.price}</div>
                            <div className="item-badge">🔥</div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Chips */}
            <div className="store-section">
                <div className="section-header">Chips</div>
                <div className="items-grid chips-grid">
                    {chips.map((chip, i) => (
                        <div key={i} className="store-item chip-item">
                            <div className="item-icon" style={{ fontSize: '2.5rem' }}>🪙</div>
                            <div className="item-amount">{chip.amount}</div>
                            <div className="item-price">${chip.price}</div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Store;
