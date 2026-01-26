import React from 'react';

const Card = ({ suit, rank, hidden = false }) => {
    const isRed = suit === '♥' || suit === '♦';
    const color = isRed ? 'var(--brand-danger)' : 'var(--text-on-card)';

    if (hidden) {
        return <div className="card hidden-card" />;
    }

    return (
        <div className="card" style={{ color }}>
            <div className="card-top-left">
                <div className="rank">{rank}</div>
                <div className="suit" style={{ fontSize: '0.8em' }}>{suit}</div>
            </div>

            {/* Big Center Element - minimal look */}
            <div className="big-center-suit">
                {suit}
            </div>

            <div className="card-bottom-right">
                <div className="rank">{rank}</div>
                <div className="suit" style={{ fontSize: '0.8em' }}>{suit}</div>
            </div>
        </div>
    );
};

export default Card;
