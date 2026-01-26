import React from 'react';
import PropTypes from 'prop-types';
import './Card.css';

const Card = ({ rank, suit, hidden = false }) => {
    const getSuitColor = () => {
        return (suit === '♥' || suit === '♦') ? '#ef4444' : '#000000';
    };

    if (hidden) {
        return (
            <div className="card card-back">
                <div className="card-pattern"></div>
            </div>
        );
    }

    // Super minimal - just number and suit centered
    return (
        <div className="card card-face">
            <div className="card-content">
                <div className="card-rank-large" style={{ color: getSuitColor() }}>
                    {rank}
                </div>
                <div className="card-suit-large" style={{ color: getSuitColor() }}>
                    {suit}
                </div>
            </div>
        </div>
    );
};

Card.propTypes = {
    rank: PropTypes.string,
    suit: PropTypes.string,
    hidden: PropTypes.bool,
};

export default Card;
