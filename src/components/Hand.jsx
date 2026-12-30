import React from 'react';
import PropTypes from 'prop-types';
import Card from './Card';
import './Hand.css';

const Hand = ({ cards = [], score, label, isDealer = false, face, back, scoreFirst = false }) => {
    const getScoreDisplay = () => {
        if (!score) return null;
        if (score.bust) return <span className="bust">BUST ({score.value})</span>;
        if (score.blackjack) return <span className="blackjack">BLACKJACK!</span>;
        if (score.soft && score.value <= 21) return <span className="soft">{score.value}</span>;
        return <span>{score.value}</span>;
    };

    return (
        <div className="hand-container">
            {scoreFirst && score && <div className="hand-score">{getScoreDisplay()}</div>}
            <div className="hand-cards">
                {cards.map((card, index) => (
                    <div key={index} className="card-wrapper" style={{ zIndex: index }}>
                        <Card rank={card.rank} suit={card.suit} hidden={card.hidden} face={face} back={back} />
                    </div>
                ))}
            </div>
            {!scoreFirst && score && <div className="hand-score">{getScoreDisplay()}</div>}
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
    face: PropTypes.object,
    back: PropTypes.object,
    scoreFirst: PropTypes.bool,
};

export default Hand;
