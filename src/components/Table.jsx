import React, { useState, useEffect, Suspense, lazy } from 'react';
import { useParams } from 'react-router-dom';
import { useDrag } from '@use-gesture/react';
import { useUser } from '../context/UserContext';
import { useBlackjack } from '../hooks/useBlackjack';
import { useSettings } from '../utils/settingsManager';
import { soundManager } from '../utils/soundManager';
import Hand from './Hand';
import Controls from './Controls';
import Chip from './Chip';
import GameResultOverlay from './GameResultOverlay';
import HelpModal from './HelpModal';
import './Table.css';

const TableScene3D = lazy(() => import('./TableScene3D'));

const Table = ({ minBet = 5 }) => {
    const { minBet: minBetParam } = useParams();
    const resolvedMinBet = Number(minBetParam) || minBet;
    const { user, updateBankroll } = useUser();
    const { settings, updateSetting } = useSettings();
    const [showHelp, setShowHelp] = useState(false);
    const [gameResult, setGameResult] = useState(null);
    const {
        gameState,
        playerSeat,
        dealerHand,
        dealerScore,
        message,
        stats,
        strategyHint,
        roundHistory,
        latestAchievement,
        actions
    } = useBlackjack(user, updateBankroll, resolvedMinBet);

    const accuracy = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 100;


    // Detect game end and show result overlay
    useEffect(() => {
        if (message && (message.includes('WIN') || message.includes('LOSE') || message.includes('BUST') || message.includes('BLACKJACK') || message.includes('PUSH'))) {
            const resultType = message.includes('BLACKJACK') ? 'BLACKJACK' :
                message.includes('BUST') ? 'BUST' :
                    message.includes('WIN') ? 'WIN' :
                        message.includes('PUSH') ? 'PUSH' : 'LOSE';

            setGameResult({
                type: resultType,
                amount: playerSeat?.wager || 0
            });

            // Play sound effect
            if (resultType === 'WIN' || resultType === 'BLACKJACK') {
                soundManager.play('win');
                soundManager.vibrate([50, 50, 50]);
            } else if (resultType !== 'PUSH') {
                soundManager.play('lose');
                soundManager.vibrate([100]);
            }
        }
    }, [message, playerSeat]);

    // Enhanced Swipe Gestures with sound
    const bind = useDrag(({ movement: [mx, my], active, cancel, velocity: [vx] }) => {
        if (!active && gameState === 'PLAYING') {
            // Swipe Left = Stand
            if (mx < -80 || vx < -0.5) {
                soundManager.play('buttonClick');
                soundManager.vibrate([10]);
                actions.stand();
                cancel();
            }
            // Swipe Right = Hit
            else if (mx > 80 || vx > 0.5) {
                soundManager.play('cardFlip');
                soundManager.vibrate([10]);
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
                soundManager.play('cardFlip');
                actions.hit();
            }
            // Stand: S key or Enter
            else if (e.key === 's' || e.key === 'S' || e.key === 'Enter') {
                e.preventDefault();
                soundManager.play('buttonClick');
                actions.stand();
            }
        };

        window.addEventListener('keydown', handleKeyPress);
        return () => window.removeEventListener('keydown', handleKeyPress);
    }, [gameState, actions]);


    return (
        <div className="table-container" {...bind()}>
            <Suspense fallback={null}><TableScene3D /></Suspense>
            <header className="table-header">
                <div className="brand">SUITE&nbsp;21</div>
                <div className="accuracy-pill" title="Basic-strategy accuracy">
                    Accuracy <strong style={{ color: accuracy > 90 ? '#4CEDA7' : '#FFF' }}>{accuracy}%</strong>
                </div>
                <button
                    className="help-btn"
                    onClick={() => setShowHelp(true)}
                    title="Game Rules"
                    aria-label="Game rules"
                >
                    ?
                </button>
            </header>

            {/* Dealer Zone */}
            <div className="dealer-zone">
                <Hand
                    cards={dealerHand}
                    score={dealerScore}
                    label="Dealer"
                    isDealer
                />
            </div>

            {/* Center Message Banner */}
            {message && (
                <div className="table-message-banner">
                    {message}
                    {gameState === 'PLAYING' && strategyHint && (
                        <span className="table-message-hint"> · {strategyHint}</span>
                    )}
                </div>
            )}

            {/* Player Seat - Centered (No Bots) */}
            <div className="player-area-centered">
                <div className="seat player-seat-main">
                    <Hand
                        cards={playerSeat.hand}
                        score={null}
                        label="You"
                    />
                    <div className="player-stats">
                        <div className="bankroll">TOKENS: ₮{playerSeat.bankroll}</div>
                        <div className="current-bet">WAGER: ₮{playerSeat.bet}</div>
                    </div>
                    {gameState === 'PLAYING' && strategyHint && (
                        <div className="strategy-hint-inline">{strategyHint} (H = Hit, S = Stand)</div>
                    )}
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

            </div>

            {/* Help Modal */}
            {showHelp && <HelpModal onClose={() => setShowHelp(false)} />}

            {/* Game Result Overlay */}
            {gameResult && (
                <GameResultOverlay
                    result={gameResult}
                    onClose={() => setGameResult(null)}
                />
            )}

            {/* Achievement Toast */}
            {latestAchievement && (
                <div className="achievement-toast">
                    <div className="achievement-title">{latestAchievement.title}</div>
                    <div className="achievement-desc">{latestAchievement.description}</div>
                </div>
            )}

        </div>
    );
};

export default Table;
