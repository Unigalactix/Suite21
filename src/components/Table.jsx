import React, { useState, useEffect, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { useDrag } from '@use-gesture/react';
import { useUser } from '../context/UserContext';
import { useBlackjack } from '../hooks/useBlackjack';
import { soundManager } from '../utils/soundManager';
import {
    loadStylePrefs, saveStylePrefs, faceById, backById, themeById, chipsById,
} from '../utils/stylePrefs';
import Hand from './Hand';
import Controls from './Controls';
import ChipCarousel from './ChipCarousel';
import CasinoChip from './CasinoChip';
import CustomizeSheet from './CustomizeSheet';
import HelpModal from './HelpModal';
import './Table.css';

/**
 * Dealer vs player, direct play, in the clean mobile-blackjack style:
 * balance up top, big overlapping cards, wager chip in the middle,
 * circular Stand/Hit/Double, swipeable chip carousel, and a
 * Faces/Backs/Themes/Chips customization sheet.
 * (The photoreal TableScene3D backdrop is kept in the repo for future use.)
 */

const CONFETTI_COLORS = ['#2ee6a8', '#ffd98a', '#ff7a7a', '#7ab8ff', '#c4a5f5', '#f5b97f'];

const Confetti = () => {
    const pieces = useMemo(() => Array.from({ length: 42 }).map((_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 0.35,
        duration: 1.5 + Math.random() * 1.1,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        rotate: Math.random() * 540 - 270,
        drift: Math.random() * 90 - 45,
        round: Math.random() > 0.55,
    })), []);
    return (
        <div className="confetti" aria-hidden="true">
            {pieces.map((p) => (
                <span
                    key={p.id}
                    className="confetti-piece"
                    style={{
                        left: `${p.left}%`,
                        background: p.color,
                        borderRadius: p.round ? '50%' : '2px',
                        animationDelay: `${p.delay}s`,
                        animationDuration: `${p.duration}s`,
                        '--confetti-drift': `${p.drift}px`,
                        '--confetti-rotate': `${p.rotate}deg`,
                    }}
                />
            ))}
        </div>
    );
};

const handScore = (cards) => {
    if (!cards || cards.length === 0) return null;
    let total = 0;
    let aces = 0;
    cards.forEach((card) => {
        if (card.hidden) return;
        total += card.value;
        if (card.rank === 'A') aces += 1;
    });
    while (total > 21 && aces > 0) {
        total -= 10;
        aces -= 1;
    }
    return {
        value: total,
        soft: aces > 0,
        bust: total > 21,
        blackjack: cards.length === 2 && total === 21,
    };
};

const Table = ({ minBet = 5 }) => {
    const { minBet: minBetParam } = useParams();
    const resolvedMinBet = Number(minBetParam) || minBet;
    const { user, updateBankroll } = useUser();
    const [showHelp, setShowHelp] = useState(false);
    const [showCustomize, setShowCustomize] = useState(false);
    const [prefs, setPrefs] = useState(loadStylePrefs);
    const [selectedChip, setSelectedChip] = useState(50);
    const {
        gameState,
        playerSeat,
        dealerHand,
        dealerScore,
        message,
        strategyHint,
        winStreak,
        actions,
    } = useBlackjack(user, updateBankroll, resolvedMinBet);

    const face = faceById(prefs.face);
    const back = backById(prefs.back);
    const theme = themeById(prefs.theme);
    const chipColors = chipsById(prefs.chips).colors;

    const updatePrefs = (next) => {
        setPrefs(next);
        saveStylePrefs(next);
    };

    const playerScore = handScore(playerSeat.hand);
    const balance = (playerSeat.bankroll || 0) + (playerSeat.bet || 0);
    const isWin = gameState === 'RESOLUTION' && /win|blackjack/i.test(message || '');
    const canDouble = gameState === 'PLAYING'
        && playerSeat.hand.length === 2
        && playerSeat.bankroll >= playerSeat.bet;

    // Swipe right = Hit, swipe left = Stand
    const bind = useDrag(({ movement: [mx], active, cancel, velocity: [vx] }) => {
        if (!active && gameState === 'PLAYING') {
            if (mx < -80 || vx < -0.5) {
                soundManager.play('buttonClick');
                soundManager.vibrate([10]);
                actions.stand();
                cancel();
            } else if (mx > 80 || vx > 0.5) {
                soundManager.play('cardFlip');
                soundManager.vibrate([10]);
                actions.hit();
                cancel();
            }
        }
    });

    useEffect(() => {
        const handleKeyPress = (e) => {
            if (gameState !== 'PLAYING') return;
            if (e.key === 'h' || e.key === 'H' || e.key === ' ') {
                e.preventDefault();
                actions.hit();
            } else if (e.key === 's' || e.key === 'S' || e.key === 'Enter') {
                e.preventDefault();
                actions.stand();
            } else if ((e.key === 'd' || e.key === 'D') && canDouble) {
                e.preventDefault();
                actions.doubleDown();
            }
        };
        window.addEventListener('keydown', handleKeyPress);
        return () => window.removeEventListener('keydown', handleKeyPress);
    }, [gameState, actions, canDouble]);

    const centerText = () => {
        if (gameState === 'BETTING') {
            if (winStreak >= 2) return `${winStreak} win streak!`;
            return playerSeat.bet > 0 ? 'Tap DEAL when ready' : 'Place your bet';
        }
        if (gameState === 'RESOLUTION') {
            if (isWin) return 'Win!';
            if (/push/i.test(message || '')) return 'Push';
            if (/bust/i.test(message || '')) return 'Bust';
            return 'Dealer wins';
        }
        return '';
    };

    return (
        <div
            className="table-container"
            style={{ background: theme.bg, color: theme.text, '--panel': theme.panel }}
            {...bind()}
        >
            <header className="table-header">
                <button
                    type="button"
                    className="header-circle"
                    onClick={() => setShowHelp(true)}
                    aria-label="Game rules"
                    title="Game rules"
                >
                    {winStreak > 0 ? `🔥${winStreak}` : '?'}
                </button>
                <div className="balance" aria-label={`Balance ${balance}`}>
                    {balance.toLocaleString()}
                </div>
                <button
                    type="button"
                    className="header-circle"
                    onClick={() => setShowCustomize(true)}
                    aria-label="Customize cards and chips"
                    title="Customize"
                >
                    <span className="menu-dots" aria-hidden="true">
                        <i /><i /><i /><i />
                    </span>
                </button>
            </header>

            <div className="dealer-zone">
                <Hand
                    cards={dealerHand}
                    score={dealerHand.length ? dealerScore : null}
                    face={face}
                    back={back}
                    scoreFirst
                    isDealer
                />
            </div>

            <div className="table-center">
                {isWin && <Confetti />}
                {centerText() && <div className="center-message">{centerText()}</div>}
                {playerSeat.bet > 0 && gameState !== 'BETTING' && (
                    <div className="wager-chip" aria-label={`Wager ${playerSeat.bet}`}>
                        <CasinoChip
                            value={playerSeat.bet}
                            color={chipColors[selectedChip] || '#d63384'}
                            size={64}
                        />
                    </div>
                )}
                {gameState === 'PLAYING' && strategyHint && (
                    <div className="strategy-hint">{strategyHint}</div>
                )}
            </div>

            <div className="player-zone">
                <Hand
                    cards={playerSeat.hand}
                    score={playerScore}
                    face={face}
                    back={back}
                />
            </div>

            <div className="controls-area">
                {gameState === 'BETTING' ? (
                    <>
                        <ChipCarousel
                            colors={chipColors}
                            selected={selectedChip}
                            onSelect={setSelectedChip}
                            onAdd={actions.placeBet}
                        />
                        <div className="bet-actions">
                            <button
                                type="button"
                                className="btn-ghost"
                                onClick={actions.clearBet}
                                disabled={playerSeat.bet === 0}
                            >
                                Clear{playerSeat.bet > 0 ? ` (${playerSeat.bet})` : ''}
                            </button>
                            <button
                                type="button"
                                className="btn-deal"
                                onClick={actions.deal}
                                disabled={playerSeat.bet === 0}
                            >
                                DEAL
                            </button>
                        </div>
                    </>
                ) : (
                    <Controls
                        gameState={gameState}
                        onHit={actions.hit}
                        onStand={actions.stand}
                        onDouble={actions.doubleDown}
                        canDouble={canDouble}
                        onDeal={() => actions.deal()}
                        onReset={() => actions.resetRound()}
                    />
                )}
            </div>

            {showHelp && <HelpModal onClose={() => setShowHelp(false)} />}
            {showCustomize && (
                <CustomizeSheet
                    prefs={prefs}
                    onChange={updatePrefs}
                    onClose={() => setShowCustomize(false)}
                />
            )}
        </div>
    );
};

export default Table;
