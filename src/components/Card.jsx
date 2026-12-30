import React from 'react';
import PropTypes from 'prop-types';
import './Card.css';

/**
 * Big, clean playing card in the style of modern mobile blackjack:
 * rank top-left, suit bottom-left, soft shadow, generous corner radius.
 * Face/back designs come from the player's customization prefs.
 */
const Card = ({ rank, suit, hidden = false, face, back }) => {
    if (hidden) {
        return (
            <div
                className="card card-back"
                style={{ background: back?.bg || '#e5484d', '--back-accent': back?.accent || '#fff' }}
                aria-label="Hidden card"
            >
                <svg className="card-back-art" viewBox="0 0 100 140" aria-hidden="true">
                    <circle cx="50" cy="70" r="26" fill="none" strokeWidth="2" />
                    <circle cx="50" cy="70" r="17" fill="none" strokeWidth="1.6" />
                    <circle cx="50" cy="30" r="7" fill="none" strokeWidth="1.6" />
                    <circle cx="50" cy="110" r="7" fill="none" strokeWidth="1.6" />
                    {Array.from({ length: 12 }).map((_, i) => {
                        const a = (i / 12) * Math.PI * 2;
                        return (
                            <line
                                key={i}
                                x1={50 + Math.cos(a) * 6}
                                y1={70 + Math.sin(a) * 6}
                                x2={50 + Math.cos(a) * 15}
                                y2={70 + Math.sin(a) * 15}
                                strokeWidth="2.4"
                                strokeLinecap="round"
                            />
                        );
                    })}
                </svg>
            </div>
        );
    }

    const isRed = suit === '♥' || suit === '♦';
    const color = isRed ? (face?.red || '#e5484d') : (face?.black || '#17181c');
    return (
        <div
            className="card card-face"
            style={{ background: face?.bg || '#fff', fontFamily: face?.font || 'Georgia, serif' }}
            aria-label={`${rank} of ${suit}`}
        >
            <div className="card-rank" style={{ color }}>{rank}</div>
            <div className="card-suit" style={{ color }}>{suit}</div>
        </div>
    );
};

Card.propTypes = {
    rank: PropTypes.string,
    suit: PropTypes.string,
    hidden: PropTypes.bool,
    face: PropTypes.object,
    back: PropTypes.object,
};

export default Card;
