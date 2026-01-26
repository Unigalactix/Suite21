import React, { useState, useEffect } from 'react';
import { useDrag } from '@use-gesture/react';
import { useUser } from '../context/UserContext';
import { useBlackjack } from '../hooks/useBlackjack';
import Hand from './Hand';
import Controls from './Controls';
import Chip from './Chip';
import GameResultOverlay from './GameResultOverlay';
import HelpModal from './HelpModal';
import GestureHints from './GestureHints';
import './Table.css';

const Table = ({ minBet = 5 }) => {
    const { user, updateBankroll } = useUser();
    const [showHelp, setShowHelp] = useState(false);
    const [gameResult, setGameResult] = useState(null);
    const {
        gameState,
        playerSeat,
        dealerHand,
        dealerScore,
        message,
        stats,
        actions
    } = useBlackjack(user, updateBankroll);

    const accuracy = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 100;

    // Enhanced Swipe Gestures
    const bind = useDrag(({ movement: [mx, my], active, cancel, velocity: [vx] }) => {
        if (!active && gameState === 'PLAYING') {
            // Swipe Left = Stand
            if (mx < -80 || vx < -0.5) {
                actions.stand();
                cancel();
            }
            // Swipe Right = Hit
            else if (mx > 80 || vx > 0.5) {
                actions.hit();
                cancel();
            }
        }
    });

    // Keyboard Shortcuts
    useEffect(() => {
        const handleKeyPress = (e) => {
            if (gameState !== 'PLAYING') return;

            // Hit: H key or Space
            if (e.key === 'h' || e.key === 'H' || e.key === ' ') {
                e.preventDefault();
                actions.hit();
            }
            // Stand: S key or Enter
            else if (e.key === 's' || e.key === 'S' || e.key === 'Enter') {
                e.preventDefault();
                actions.stand();
            }
        };

        window.addEventListener('keydown', handleKeyPress);
        return () => window.removeEventListener('keydown', handleKeyPress);
    }, [gameState, actions]);

    return (
        <div className="table-container" {...bind()}>
            <div className="table-header">
                <div style={{ position: 'absolute', left: 20, fontSize: '0.8rem', color: '#666' }}>
                    ACCURACY: <span style={{ color: accuracy > 90 ? '#4CEDA7' : '#FFF' }}>{accuracy}%</span>
                </div>
                <div className="message-area">{message}</div>
                <button
                    className="help-btn"
                    onClick={() => setShowHelp(true)}
                    title="Game Rules"
                >
                    ?
                </button>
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

            {/* Player Seat - Centered (No Bots) */}
            <div className="player-area-centered">
                <div className="seat player-seat-main">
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
                        ✏️
                    </div>
                    <div className="player-stats">
                        <div className="bankroll">TOKENS: ₮{playerSeat.bankroll}</div>
                        <div className="current-bet">WAGER: ₮{playerSeat.bet}</div>
                    </div>
                </div>
            </div>

            {/* Controls */}
            <div className="controls-area">
                {gameState === 'BETTING' ? (
                    <div className="betting-ui">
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
                        onDeal={() => actions.deal()}
                        onReset={() => actions.resetRound()}
                    />
                )}

                {gameState === 'RESOLUTION' && (
                    <button className="big-btn" style={{ marginTop: '20px' }} onClick={() => actions.resetRound()}>
                        NEW HAND
                    </button>
                )}
            </div>

            {/* Help Modal */}
            {showHelp && <HelpModal onClose={() => setShowHelp(false)} />}

            {/* Gesture Hints */}
            <GestureHints />

            {/* Game Result Overlay */}
            {gameResult && (
                <GameResultOverlay
                    result={gameResult}
                    onClose={() => setGameResult(null)}
                />
            )}
        </div>
    );
};

export default Table;
