import React from 'react';
import { soundManager } from '../engine/SoundManager';
import './Controls.css';

const Controls = ({ gameState, onHit, onStand, onDeal, onDouble, canDouble }) => {
    if (gameState === 'IDLE' || gameState === 'RESOLUTION') {
        return (
            <div className="controls-container">
                <button className="btn-primary big-btn" onClick={onDeal}>
                    {gameState === 'IDLE' ? 'DEAL' : 'AGAIN'}
                </button>
            </div>
        );
    }

    const handleClick = (action) => {
        if (typeof soundManager !== 'undefined' && soundManager.playClick) {
            soundManager.playClick();
        }
        action();
    }

    return (
        <div className="controls-container">
            {/* Primary Actions */}
            <button className="btn-action btn-hit" onClick={() => handleClick(onHit)}>
                <span>HIT</span>
                <kbd>H</kbd>
            </button>
            <button className="btn-action btn-stand" onClick={() => handleClick(onStand)}>
                <span>STAND</span>
                <kbd>S</kbd>
            </button>
            {/* Double Down (only on first 2 cards) */}
            {canDouble && (
                <button className="btn-action btn-double" onClick={() => handleClick(onDouble)}>
                    <span>DOUBLE</span>
                    <kbd>D</kbd>
                </button>
            )}
        </div>
    );
};

export default Controls;
