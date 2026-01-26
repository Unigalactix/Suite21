import React from 'react';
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

    return (
        <div className="controls-container">
            {/* Smart Actions */}
            <button className="btn-action btn-hit" onClick={onHit}>
                <span>HIT</span>
            </button>
            <button className="btn-action btn-stand" onClick={onStand}>
                <span>STAND</span>
            </button>
        </div>
    );
};

export default Controls;
