import React, { useEffect } from 'react';
import './GameResultOverlay.css';

const GameResultOverlay = ({ result, onClose }) => {
    if (!result) return null;

    // Auto-dismiss after 2.5 seconds
    useEffect(() => {
        const timer = setTimeout(() => {
            onClose();
        }, 2500);
        return () => clearTimeout(timer);
    }, [result, onClose]);

    const getResultDisplay = () => {
        switch (result.type) {
            case 'WIN':
                return { emoji: '🎉', text: 'YOU WIN!', class: 'win', amount: `+₮${result.amount}` };
            case 'LOSE':
                return { emoji: '😢', text: 'YOU LOSE', class: 'lose', amount: `-₮${result.amount}` };
            case 'BUST':
                return { emoji: '💥', text: 'BUST!', class: 'bust', amount: `-₮${result.amount}` };
            case 'BLACKJACK':
                return { emoji: '♠️', text: 'BLACKJACK!', class: 'blackjack', amount: `+₮${result.amount}` };
            case 'PUSH':
                return { emoji: '🤝', text: 'PUSH', class: 'push', amount: '₮0' };
            default:
                return { emoji: '', text: '', class: '', amount: '' };
        }
    };

    const display = getResultDisplay();

    return (
        <div className="game-result-overlay" onClick={onClose}>
            <div className={`result-popup ${display.class}`}>
                <div className="result-emoji">{display.emoji}</div>
                <div className="result-text">{display.text}</div>
                <div className="result-amount">{display.amount}</div>
            </div>
        </div>
    );
};

export default GameResultOverlay;
