import React from 'react';
import PropTypes from 'prop-types';
import { soundManager } from '../engine/SoundManager';
import './Controls.css';

/** Circular Stand / Hit / Double buttons, mobile-blackjack style. */
const Controls = ({ gameState, onHit, onStand, onDeal, onDouble, canDouble, onReset }) => {
    const handleClick = (action) => {
        if (soundManager.playClick) soundManager.playClick();
        if (navigator.vibrate) navigator.vibrate(10);
        action();
    };

    if (gameState === 'IDLE' || gameState === 'RESOLUTION') {
        return (
            <div className="controls-container">
                <button
                    type="button"
                    className="btn-deal btn-deal-wide"
                    onClick={() => handleClick(gameState === 'RESOLUTION' ? onReset : onDeal)}
                >
                    {gameState === 'IDLE' ? 'DEAL' : 'NEW HAND'}
                </button>
            </div>
        );
    }

    const playing = gameState === 'PLAYING';
    return (
        <div className="controls-container">
            <button
                type="button"
                className="btn-circle"
                onClick={() => handleClick(onStand)}
                disabled={!playing}
                aria-label="Stand"
            >
                <span className="btn-circle-icon" aria-hidden="true">✋</span>
                <span>Stand</span>
            </button>
            <button
                type="button"
                className="btn-circle"
                onClick={() => handleClick(onHit)}
                disabled={!playing}
                aria-label="Hit"
            >
                <span className="btn-circle-icon" aria-hidden="true">+</span>
                <span>Hit</span>
            </button>
            {canDouble && (
                <button
                    type="button"
                    className="btn-circle"
                    onClick={() => handleClick(onDouble)}
                    disabled={!playing}
                    aria-label="Double down"
                >
                    <span className="btn-circle-icon" aria-hidden="true">⌃⌃</span>
                    <span>Double</span>
                </button>
            )}
        </div>
    );
};

Controls.propTypes = {
    gameState: PropTypes.oneOf(['IDLE', 'BETTING', 'PLAYING', 'DEALING', 'BOT_TURN', 'DEALER_TURN', 'RESOLUTION']).isRequired,
    onHit: PropTypes.func,
    onStand: PropTypes.func,
    onDeal: PropTypes.func,
    onDouble: PropTypes.func,
    canDouble: PropTypes.bool,
    onReset: PropTypes.func,
};

export default Controls;
