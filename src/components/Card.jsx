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

    return (
        <div className="card card-face">
            <div className="card-rank" style={{ color: getSuitColor() }}>
                {rank}
            </div>
            <div className="card-suit" style={{ color: getSuitColor() }}>
                {suit}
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
