import React from 'react';
import PropTypes from 'prop-types';
import { soundManager } from '../engine/SoundManager';
import './Controls.css';

const Controls = ({ gameState, onHit, onStand, onDeal, onDouble, canDouble, onReset }) => {
    if (gameState === 'IDLE' || gameState === 'RESOLUTION') {
        return (
            <div className="controls-container">
                <button
                    className="btn-primary big-btn"
                    onClick={gameState === 'RESOLUTION' ? onReset : onDeal}
                >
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

Controls.propTypes = {
    gameState: PropTypes.oneOf(['IDLE', 'BETTING', 'PLAYING', 'DEALER_TURN', 'RESOLUTION']).isRequired,
    onHit: PropTypes.func,
    onStand: PropTypes.func,
    onDeal: PropTypes.func,
    onDouble: PropTypes.func,
    canDouble: PropTypes.bool,
    onReset: PropTypes.func,
};

export default Controls;
