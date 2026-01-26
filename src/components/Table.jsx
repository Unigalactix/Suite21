import React from 'react';
import { useBlackjack } from '../hooks/useBlackjack';
import Hand from './Hand';
import Controls from './Controls';
import './Table.css';

const Table = () => {
    const {
        gameState,
        playerHand,
        dealerHand,
        playerScore,
        dealerScore,
        message,
        actions
    } = useBlackjack();

    return (
        <div className="table-container">
            {/* HUD Area (Top) */}
            <div className="table-header">
                <div className="message-area">{message}</div>
            </div>

            {/* Dealer Area */}
            <div className="dealer-zone">
                <Hand
                    cards={dealerHand}
                    score={dealerScore}
                    label="Dealer"
                    isDealer
                />
            </div>

            {/* Player Area */}
            <div className="player-zone">
                <Hand
                    cards={playerHand}
                    score={playerScore}
                    label="You"
                />
            </div>

            {/* Controls */}
            <Controls
                gameState={gameState}
                onHit={actions.hit}
                onStand={actions.stand}
                onDeal={actions.deal}
            />
        </div>
    );
};

export default Table;
