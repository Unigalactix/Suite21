import React, { useState } from 'react';
import { useDrag } from '@use-gesture/react';
import { useUser } from '../context/UserContext';
import { useBlackjack } from '../hooks/useBlackjack';
import Hand from './Hand';
import Controls from './Controls';
import Chip from './Chip';
import GameResultOverlay from './GameResultOverlay';
import HelpModal from './HelpModal';
import './Table.css';

const Table = ({ minBet = 5 }) => {
    const { user, updateBankroll } = useUser();
    const [showHelp, setShowHelp] = useState(false);
    const [gameResult, setGameResult] = useState(null);
    const {
        gameState,
        playerSeat,
        bots,
        dealerHand,
        dealerScore,
        message,
        stats,
        actions
    } = useBlackjack(user, updateBankroll);

    const accuracy = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 100;

    // Gestures
    const bind = useDrag(({ movement: [mx, my], active, cancel }) => {
        if (!active && Math.abs(mx) > 50 && gameState === 'PLAYING') {
            if (mx > 50 || mx < -50) actions.stand(); // Swipe Horizontal = Stand
            cancel();
        }
    });

    return (
        <div className="table-container" {...bind()}>
            <div className="table-header">
                <div style={{ position: 'absolute', left: 20, fontSize: '0.8rem', color: '#666' }}>
                    ACCURACY: <span style={{ color: accuracy > 90 ? '#4CEDA7' : '#FFF' }}>{accuracy}%</span>
                </div>
                <div className="message-area">{message}</div>
            </div>

            {/* Dealer Zone */}
            <div className="dealer-zone">
                <Hand
                    cards={dealerHand}
                    score={dealerScore}
                    label="Dealer"
                    isDealer
                />
            </div>

            {/* Middle Row: Bots + Player */}
            <div className="seats-row">
                {/* Bot 1 */}
                <div className="seat bot-seat">
                    <Hand cards={bots[0].hand} label={bots[0].name} score={{ total: '?' }} />
                    <div className="bot-chips">💰 {bots[0].bankroll}</div>
                </div>

                {/* Player (Center) */}
                <div
                    className="seat player-seat-main"
                    onClick={() => {
                        if (gameState === 'PLAYING') actions.hit();
                    }}
                    style={{ cursor: gameState === 'PLAYING' ? 'pointer' : 'default' }}
                >
                    <Hand
                        cards={playerSeat.hand}
                        score={null}
                        label={playerSeat.name || "You"}
                    />
                    <div
                        className="change-name-btn"
                        onClick={(e) => {
                            e.stopPropagation();
                            const newName = prompt("Enter new display name:", playerSeat.name);
                            if (newName) actions.changeName(newName);
                        }}
                    >
                        ✎ Edit Name
                    </div>
                    <div className="player-stats">
                        <div className="bankroll">TOKENS: ₮{playerSeat.bankroll}</div>
                        <div className="current-bet">WAGER: ₮{playerSeat.bet}</div>
                    </div>
                </div>

                {/* Bot 2 */}
                <div className="seat bot-seat">
                    <Hand cards={bots[1].hand} label={bots[1].name} score={{ total: '?' }} />
                    <div className="bot-chips">💰 {bots[1].bankroll}</div>
                </div>
            </div>

            {/* Bottom Controls Area */}
            <div className="controls-area">
                {gameState === 'BETTING' ? (
                    <div className="betting-controls">
                        <div className="chips-row">
                            <Chip value={5} onClick={actions.placeBet} />
                            <Chip value={25} onClick={actions.placeBet} />
                            <Chip value={100} onClick={actions.placeBet} />
                            <Chip value={500} onClick={actions.placeBet} />
                        </div>
                        <div className="bet-actions">
                            <button className="btn-text" onClick={actions.clearBet}>CLEAR</button>
                            <button className="big-btn" onClick={actions.deal} disabled={playerSeat.bet === 0}>
                                DEAL CARDS
                            </button>
                        </div>
                    </div>
                ) : (
                    <Controls
                        gameState={gameState}
                        onHit={actions.hit}
                        onStand={actions.stand}
                        onDeal={() => actions.deal()} // Fixed double 'actions' from original ref
                    />
                )}

                {gameState === 'RESOLUTION' && (
                    <button className="big-btn" style={{ marginTop: '20px' }} onClick={() => actions.resetRound()}>
                        NEW HAND
                    </button>
                )}
            </div>
        </div>
    );
};

export default Table;
