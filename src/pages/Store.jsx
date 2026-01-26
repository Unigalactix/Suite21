import React, { useState } from 'react';
import { useUser } from '../context/UserContext';
import { soundManager } from '../utils/soundManager';
import './Store.css';

const Store = () => {
    const { user, updateBankroll } = useUser();
    const [showPurchaseModal, setShowPurchaseModal] = useState(false);
    const [selectedItem, setSelectedItem] = useState(null);

    const dailyRewards = [
        { day: 1, locked: false, icon: '🎁', reward: 100 },
        { day: 2, locked: false, icon: '🎁', reward: 150 },
        { day: 3, locked: false, icon: '🎁', reward: 200 },
        { day: 4, locked: true, icon: '🔒', reward: 250 },
        { day: 5, locked: true, icon: '🔒', reward: 500 },
    ];

    const chests = [
        { name: 'Wooden', price: 50, tokens: 500, color: '#8b4513', icon: '📦' },
        { name: 'Silver', price: 250, tokens: 2500, color: '#c0c0c0', icon: '📦' },
        { name: 'Golden', price: 1000, tokens: 12000, color: '#ffd700', icon: '📦' },
    ];

    const chips = [
        { amount: '100K', price: 0.99, tokens: 100000, color: '#3b82f6' },
        { amount: '1M', price: 4.99, tokens: 1000000, color: '#f59e0b' },
        { amount: '4M', price: 9.99, tokens: 4000000, color: '#ec4899' },
    ];

    const handleClaimReward = (reward) => {
        if (reward.locked) return;
        updateBankroll(reward.reward);
        soundManager.play('win');
        soundManager.vibrate([50]);
        alert(`Claimed ₮${reward.reward}!`);
    };

    const handlePurchaseChest = (chest) => {
        if (user.bankroll < chest.price) {
            alert('Not enough tokens!');
            return;
        }
        setSelectedItem({ type: 'chest', ...chest });
        setShowPurchaseModal(true);
    };

    const confirmPurchase = () => {
        if (selectedItem.type === 'chest') {
            updateBankroll(-selectedItem.price);
            // Simulate opening chest - random reward
            const reward = Math.floor(Math.random() * selectedItem.tokens) + selectedItem.tokens;
            updateBankroll(reward);
            soundManager.play('win');
            soundManager.vibrate([50, 50, 50]);
            alert(`You got ₮${reward} from ${selectedItem.name} Chest!`);
        }
        setShowPurchaseModal(false);
        setSelectedItem(null);
    };

    return (
        <div className="store-page">
            {/* Daily Rewards */}
            <div className="daily-rewards-section">
                <div className="section-header">Daily Rewards</div>
                <div className="reward-banner">
                    <div className="banner-icons">
                        {dailyRewards.map((reward, i) => (
                            <div
                                key={i}
                                className={`reward-day ${reward.locked ? 'locked' : 'claimable'}`}
                                onClick={() => handleClaimReward(reward)}
                            >
                                <div className="reward-icon">{reward.icon}</div>
                                <div className="reward-amount">+₮{reward.reward}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Chests */}
            <div className="store-section">
                <div className="section-header">Chests ({user?.bankroll?.toLocaleString() || 0} tokens)</div>
                <div className="items-grid chests-grid">
                    {chests.map((chest, i) => (
                        <div
                            key={i}
                            className="store-item chest-item"
                            style={{ background: `linear-gradient(135deg, ${chest.color}20, var(--bg-elevated))` }}
                            onClick={() => handlePurchaseChest(chest)}
                        >
                            <div className="item-icon" style={{ fontSize: '3rem' }}>{chest.icon}</div>
                            <div className="item-name">{chest.name}</div>
                            <div className="item-price">₮{chest.price}</div>
                            <div className="item-badge">🔥</div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Chips (Real Money - Coming Soon) */}
            <div className="store-section">
                <div className="section-header">Buy Chips</div>
                <div className="items-grid chips-grid">
                    {chips.map((chip, i) => (
                        <div
                            key={i}
                            className="store-item chip-item"
                            onClick={() => alert('Real money purchases coming soon!')}
                        >
                            <div className="item-icon" style={{ fontSize: '2.5rem' }}>🪙</div>
                            <div className="item-amount">{chip.amount}</div>
                            <div className="item-price">${chip.price}</div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Purchase Confirmation Modal */}
            {showPurchaseModal && selectedItem && (
                <div className="modal-overlay" onClick={() => setShowPurchaseModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <h2>Purchase {selectedItem.name} Chest?</h2>
                        <p>Cost: ₮{selectedItem.price}</p>
                        <p>Contains: Up to ₮{selectedItem.tokens * 2}</p>
                        <div className="modal-actions">
                            <button className="btn-cancel" onClick={() => setShowPurchaseModal(false)}>
                                Cancel
                            </button>
                            <button className="btn-confirm" onClick={confirmPurchase}>
                                Buy Now
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Store;
