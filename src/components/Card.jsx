import React from 'react';

const Card = ({ suit, rank, hidden = false }) => {
    const isRed = suit === '♥' || suit === '♦';
    const color = isRed ? 'var(--brand-danger)' : 'black';

    if (hidden) {
        return (
            <div className="card hidden-card" style={{
                background: `repeating-linear-gradient(
          45deg,
          #30343A,
          #30343A 10px,
          #25282D 10px,
          #25282D 20px
        )`,
                border: '1px solid #444'
            }} />
        );
    }

    return (
        <div className="card" style={{ color }}>
            <div className="card-top-left">
                <div className="rank">{rank}</div>
                <div className="suit">{suit}</div>
            </div>
            <div className="big-center-suit">{suit}</div>
            <div className="card-bottom-right">
                <div className="rank">{rank}</div>
                <div className="suit">{suit}</div>
            </div>
        </div>
    );
};

export default Card;
