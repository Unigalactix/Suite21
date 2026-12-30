import React, { useState, useEffect, Suspense, lazy } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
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
import GestureHints from './GestureHints';
import './Table.css';

const TableScene3D = lazy(() => import('./TableScene3D'));

const Table = ({ minBet = 5 }) => {
    const navigate = useNavigate();
    const { minBet: minBetParam } = useParams();
    const resolvedMinBet = Number(minBetParam) || minBet;
    const { user, updateBankroll } = useUser();
    const { settings, updateSetting } = useSettings();
    const [showHelp, setShowHelp] = useState(false);
    const [gameResult, setGameResult] = useState(null);
    const [showSessionSummary, setShowSessionSummary] = useState(false);
    const [sessionSummary, setSessionSummary] = useState(null);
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
    const [showGuidedHand, setShowGuidedHand] = useState(!settings?.hasSeenGuidedHand);

    const handleLeaveTable = () => {
        if (!roundHistory || roundHistory.length === 0) {
            navigate('/');
            return;
        }

        let wins = 0;
        let losses = 0;
        let pushes = 0;
        let net = 0;

        roundHistory.forEach((h) => {
            if (h.result === 'WIN' || h.result === 'BLACKJACK') wins++;
            else if (h.result === 'PUSH') pushes++;
            else losses++;
            if (typeof h.delta === 'number') net += h.delta;
        });

        setSessionSummary({
            hands: roundHistory.length,
            wins,
            losses,
            pushes,
            net,
        });
        setShowSessionSummary(true);
    };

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

    useEffect(() => {
        if (showGuidedHand && gameState === 'PLAYING') {
            updateSetting('hasSeenGuidedHand', true);
            setShowGuidedHand(false);
        }
    }, [showGuidedHand, gameState, updateSetting]);

    return (
        <div className="table-container" {...bind()}>
            <Suspense fallback={null}><TableScene3D /></Suspense>
            <div className="table-top-bar">
                <button
                    className="leave-table-btn"
                    onClick={handleLeaveTable}
                >
                    Leave table
                </button>
            </div>
            <div className="table-header">
                <div style={{ position: 'absolute', left: 20, fontSize: '0.8rem', color: '#666' }}>
                    ACCURACY: <span style={{ color: accuracy > 90 ? '#4CEDA7' : '#FFF' }}>{accuracy}%</span>
                </div>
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

                {gameState === 'RESOLUTION' && (
                    <button className="big-btn" onClick={() => actions.resetRound()}>
                        NEW HAND
                    </button>
                )}
            </div>

            {/* Round History Drawer */}
            {roundHistory && roundHistory.length > 0 && (
                <div className="round-history-drawer">
                    <div className="round-history-header">Recent Hands</div>
                    <div className="round-history-list">
                        {roundHistory.map((h) => (
                            <div key={h.id} className="round-history-item">
                                <span className={`result-tag result-${h.result.toLowerCase()}`}>{h.result}</span>
                                <span className="round-meta">Bet ₮{h.bet}</span>
                                {typeof h.delta === 'number' && (
                                    <span className="round-delta">
                                        {h.delta > 0 ? `+₮${h.delta}` : h.delta < 0 ? `-₮${Math.abs(h.delta)}` : '₮0'}
                                    </span>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}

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

            {/* Guided Hand Overlay */}
            {showGuidedHand && gameState === 'BETTING' && (
                <div className="guided-hand-overlay">
                    <div className="guided-hand-card">
                        <div className="guided-title">Try your first hand</div>
                        <div className="guided-body">Place a bet, then use HIT (H) and STAND (S). We9ll show basic strategy tips as you play.</div>
                        <button className="big-btn" onClick={() => setShowGuidedHand(false)}>Got it</button>
                    </div>
                </div>
            )}

            {/* Achievement Toast */}
            {latestAchievement && (
                <div className="achievement-toast">
                    <div className="achievement-title">{latestAchievement.title}</div>
                    <div className="achievement-desc">{latestAchievement.description}</div>
                </div>
            )}

            {/* Session Summary Modal */}
            {showSessionSummary && sessionSummary && (
                <div className="session-summary-backdrop">
                    <div className="session-summary-card">
                        <div className="session-summary-title">Session summary</div>
                        <div className="session-summary-row">
                            <span>Hands played</span>
                            <span>{sessionSummary.hands}</span>
                        </div>
                        <div className="session-summary-row">
                            <span>Wins</span>
                            <span>{sessionSummary.wins}</span>
                        </div>
                        <div className="session-summary-row">
                            <span>Losses</span>
                            <span>{sessionSummary.losses}</span>
                        </div>
                        <div className="session-summary-row">
                            <span>Pushes</span>
                            <span>{sessionSummary.pushes}</span>
                        </div>
                        <div className="session-summary-row session-summary-net">
                            <span>Net tokens</span>
                            <span className={sessionSummary.net >= 0 ? 'positive' : 'negative'}>
                                {sessionSummary.net >= 0 ? `+₮${sessionSummary.net}` : `-₮${Math.abs(sessionSummary.net)}`}
                            </span>
                        </div>
                        <button
                            className="big-btn session-summary-close"
                            onClick={() => {
                                setShowSessionSummary(false);
                                navigate('/');
                            }}
                        >
                            Close & leave table
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Table;
