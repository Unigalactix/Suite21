import React from 'react';
import { soundManager } from '../engine/SoundManager';
import './Controls.css';

const Controls = ({ gameState, onHit, onStand, onDeal }) => {
    if (gameState === 'IDLE' || gameState === 'RESOLUTION') {
        return (
            <div className="controls-container">
                <button className="btn-primary big-btn" onClick={onDeal}>
                    {gameState === 'IDLE' ? 'DEAL' : 'REBET & DEAL'}
                </button>
            </div>
        );
    }

    const handleClick = (action) => {
        // Assuming soundManager is globally available or imported
        if (typeof soundManager !== 'undefined' && soundManager.playClick) {
            soundManager.playClick();
        }
        action();
    }

    return (
        <div className="controls-container">
            {/* Smart Actions */}
            <button className="btn-action btn-hit" onClick={() => handleClick(onHit)}>
                <span>HIT</span>
            </button>
            <button className="btn-action btn-stand" onClick={() => handleClick(onStand)}>
                <span>STAND</span>
            </button>
        </div>
    );
};

export default Controls;
