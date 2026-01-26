import React from 'react';
import Card from './Card';
import './Hand.css'; // We'll create this

const Hand = ({ cards, score, label, isDealer = false }) => {
    return (
        <div className={`hand-container ${isDealer ? 'dealer' : 'player'}`}>
            <div className="hand-info">
                <span className="hand-label">{label}</span>
                {score && <div className="hand-score">{score.total}</div>}
            </div>
            <div className="cards-area">
                {cards.map((card, i) => (
                    <div key={i} className="card-wrapper" style={{ transform: `translateX(${i * 25}px)` }}>
                        <Card {...card} />
                    </div>
                ))}
                {cards.length === 0 && <div className="empty-slot" />}
            </div>
        </div>
    );
};

export default Hand;
