import React from 'react';
import PropTypes from 'prop-types';
import Card from './Card';
import './Hand.css';

const Hand = ({ cards = [], score, label, isDealer = false }) => {
    const getScoreDisplay = () => {
        if (!score) return null;
        if (score.bust) return <span className="bust">BUST ({score.value})</span>;
        if (score.blackjack) return <span className="blackjack">BLACKJACK!</span>;
        if (score.soft && score.value <= 21) return <span className="soft">{score.value}</span>;
        return <span>{score.value}</span>;
    };

    return (
        <div className="hand-container">
            {label && <div className="hand-label">{label}</div>}
            <div className="hand-cards">
                {cards.map((card, index) => (
                    <div key={index} className="card-wrapper" style={{ zIndex: index }}>
                        <Card rank={card.rank} suit={card.suit} hidden={card.hidden} />
                    </div>
                ))}
            </div>
            {score && <div className="hand-score">{getScoreDisplay()}</div>}
        </div>
    );
};

Hand.propTypes = {
    cards: PropTypes.arrayOf(PropTypes.shape({
        rank: PropTypes.string,
        suit: PropTypes.string,
        hidden: PropTypes.bool,
    })),
    score: PropTypes.shape({
        value: PropTypes.number,
        soft: PropTypes.bool,
        bust: PropTypes.bool,
        blackjack: PropTypes.bool,
    }),
    label: PropTypes.string,
    isDealer: PropTypes.bool,
};

export default Hand;
