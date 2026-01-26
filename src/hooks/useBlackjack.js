import { useState, useCallback, useEffect } from 'react';
import { BlackjackEngine } from '../engine/BlackjackEngine';
import { soundManager } from '../engine/SoundManager';
import { saveGameSession, getProfile, createProfile, updateUsername } from '../supabaseClient';
import { getOptimalMove, getFeedback } from '../engine/BasicStrategy';

const engine = new BlackjackEngine();

export const useBlackjack = (user, updateUserBankroll) => {
    const [currentUser, setCurrentUser] = useState(null); // Local fallback if needed
    const [gameState, setGameState] = useState('BETTING');

    // State maps
    const [playerSeat, setPlayerSeat] = useState(engine.seats[0]);

    // Auth Helper
    const login = async (phone, username) => {
        let profile;
        if (username) {
            // Registering new
            profile = await createProfile(phone, username);
        } else {
            // Existing
            profile = await getProfile(phone);
        }

        if (profile) {
            setCurrentUser(profile);
            // Update engine bankroll
            engine.seats[0].bankroll = profile.bankroll;
            engine.seats[0].id = profile.player_id; // Sync ID
            // Assuming seat has a name field now? Let's add it dynamically
            engine.seats[0].name = profile.username;
            updateState();
        }
        return profile;
    };

    const changeName = async (newName) => {
        if (!currentUser) return;
        const updated = await updateUsername(currentUser.player_id, newName);
        if (updated) {
            setCurrentUser(updated);
            engine.seats[0].name = updated.username;
            updateState();
        }
    };
    const [bots, setBots] = useState(engine.seats.slice(1));
    const [dealerHand, setDealerHand] = useState([]);
    const [dealerScore, setDealerScore] = useState({ total: 0 });
    const [message, setMessage] = useState('Place your bet');

    // Force update trigger
    const [tick, setTick] = useState(0);

    const updateState = () => {
        setPlayerSeat({ ...engine.seats[0] });
        setBots([...engine.seats.slice(1)]);
        setDealerHand([...engine.dealerHand]);

        // safe score calc
        const dScore = engine.calculateHandValue(engine.dealerHand);
        // Hide dealer score if card hidden
        if (engine.dealerHand.some(c => c.hidden)) {
            // approximate showing card
            const showing = engine.dealerHand.filter(c => !c.hidden);
            setDealerScore(engine.calculateHandValue(showing));
        } else {
            setDealerScore(dScore);
        }
        setTick(t => t + 1);
    };

    const placeBet = (amount) => {
        if (gameState !== 'BETTING') return;
        const player = engine.seats[0];
        if (player.bankroll >= amount) {
            player.bankroll -= amount;
            player.bet += amount;
            soundManager.playChip();
            updateState();
        }
    };

    const clearBet = () => {
        if (gameState !== 'BETTING') return;
        const player = engine.seats[0];
        player.bankroll += player.bet;
        player.bet = 0;
        updateState();
    }

    const dealGame = async () => {
        if (engine.seats[0].bet === 0) {
            setMessage("Place a bet first!");
            return;
        }

        // Reset Core Engine State
        setGameState('DEALING');
        setMessage('');
        engine.setupDeck();
        engine.dealerHand = [];
        engine.seats.forEach(s => {
            s.hand = [];
            s.status = 'PLAYING';
            // Auto-bet for bots (simple logic)
            if (s.type === 'bot' && s.bankroll > 0) {
                s.bet = 100;
                s.bankroll -= 100;
            }
        });

        // Deal cards animation sequence
        soundManager.playDeal();
        for (let i = 0; i < 2; i++) {
            for (const seat of engine.seats) {
                seat.hand.push(engine.drawCard());
                updateState();
                await new Promise(r => setTimeout(r, 200));
                soundManager.playDeal();
            }
            // Dealer card
            engine.dealerHand.push(engine.drawCard(i === 1)); // 2nd card hidden
            updateState();
            await new Promise(r => setTimeout(r, 200));
        }

        // Check Player Blackjack
        const pScore = engine.calculateHandValue(engine.seats[0].hand);
        if (pScore.isBlackjack) {
            setMessage("Blackjack!");
            soundManager.playWin();
            resolveGame();
        } else {
            setGameState('PLAYING');
            setMessage('Your Turn');
        }
    };

    const resetRound = () => {
        setGameState('BETTING');
        setMessage('Place your bet');
        engine.dealerHand = [];
        engine.seats.forEach(s => s.hand = []);
        updateState();
    };

    // Analytics State
    const [stats, setStats] = useState({ correct: 0, total: 0 });

    const handleStrategicAction = (action) => {
        if (!engine.dealerHand[0]) return; // Safety

        const optimal = getOptimalMove(engine.seats[0].hand, engine.dealerHand[0]); // Upcard
        const feedback = getFeedback(action, optimal);

        // Update Session Stats
        setStats(prev => ({
            correct: prev.correct + (feedback.correct ? 1 : 0),
            total: prev.total + 1
        }));

        if (!feedback.correct) {
            setMessage(`⚠️ ${feedback.msg}`);
            // Could add soundManager.playError()
            // setMessage("✓"); // Maybe too noisy?
        }

        // Save History for Heatmap
        // Format: { playerVal: number, dealerVal: number, correct: boolean, isSoft: boolean }
        const pScore = engine.calculateHandValue(engine.seats[0].hand);
        const dVal = ['J', 'Q', 'K'].includes(engine.dealerHand[0].rank) ? 10 : (engine.dealerHand[0].rank === 'A' ? 11 : parseInt(engine.dealerHand[0].rank));

        // This is simplified; accurate heatmap needs more detail, but this is a good start.
        if (currentUser) {
            const record = {
                p: pScore.total,
                d: dVal,
                correct: feedback.correct,
                s: pScore.hasAce && pScore.total <= 21 // Soft
            };
            saveDecision(record);
        }
    }

    // History State
    const [decisionHistory, setDecisionHistory] = useState([]);
    const saveDecision = (record) => {
        setDecisionHistory(prev => {
            const next = [...prev, record];
            return next;
        });
        // Also save to local storage immediately
        const existing = localStorage.getItem('suite21_decisions');
        const parsed = existing ? JSON.parse(existing) : [];
        parsed.push(record);
        localStorage.setItem('suite21_decisions', JSON.stringify(parsed));
    };

    const hit = () => {
        handleStrategicAction('H');
        soundManager.playDeal();
        const player = engine.seats[0];
        player.hand.push(engine.drawCard());

        const score = engine.calculateHandValue(player.hand);
        if (score.isBust) {
            player.status = 'BUST';
            soundManager.playBust();
            setMessage('Bust!');
            // Proceed to bots/dealer
            playBotsAndDealer();
        }
        updateState();
    };

    const stand = () => {
        handleStrategicAction('S');
        engine.seats[0].status = 'STAND';
        playBotsAndDealer();
    };

    const playBotsAndDealer = async () => {
        setGameState('BOT_TURN');

        // Bots Play
        for (const bot of engine.seats.slice(1)) {
            let botScore = engine.calculateHandValue(bot.hand);
            while (botScore.total < 17) {
                await new Promise(r => setTimeout(r, 600));
                bot.hand.push(engine.drawCard());
                soundManager.playDeal();
                updateState();
                botScore = engine.calculateHandValue(bot.hand);
            }
        }

        // Dealer Play
        setGameState('DEALER_TURN');
        // Reveal hole card
        engine.dealerHand[1].hidden = false;
        updateState();

        let dScore = engine.calculateHandValue(engine.dealerHand);
        while (dScore.total < 17) {
            await new Promise(r => setTimeout(r, 800));
            engine.dealerHand.push(engine.drawCard());
            soundManager.playDeal();
            updateState();
            dScore = engine.calculateHandValue(engine.dealerHand);
        }

        resolveGame();
    };

    const resolveGame = () => {
        const dScore = engine.calculateHandValue(engine.dealerHand);

        engine.seats.forEach(seat => {
            const pScore = engine.calculateHandValue(seat.hand);
            let won = false;
            let push = false;

            if (pScore.isBust) {
                won = false;
            } else if (dScore.isBust) {
                won = true;
            } else if (pScore.total > dScore.total) {
                won = true;
            } else if (pScore.total === dScore.total) {
                push = true;
            }

            if (won) {
                if (pScore.isBlackjack) seat.bankroll += seat.bet * 2.5;
                else seat.bankroll += seat.bet * 2;
            } else if (push) {
                seat.bankroll += seat.bet;
            }
            // Reset bet
            seat.bet = 0;
        });

        setGameState('RESOLUTION');

        // Determine Player Message
        const pScore = engine.calculateHandValue(engine.seats[0].hand);
        if (pScore.isBust) setMessage("You Busted.");
        else if (dScore.isBust) { soundManager.playWin(); setMessage("Dealer Busted! You Win!"); }
        else if (pScore.total > dScore.total) { soundManager.playWin(); setMessage("You Win!"); }
        else if (pScore.total < dScore.total) { soundManager.playBust(); setMessage("Dealer Wins."); }
        else setMessage("Push.");

        // Sync to Cloud via Context
        if (updateUserBankroll) {
            // Calculate net change? Or just sync absolute value?
            // Engine has the final bankroll. Context needs to know the difference or the absolute.
            // Our context `updateBankroll` takes delta.
            // Let's change context to accept absoluteSet or calculate delta.
            // Easier: Passed prop `updateUserBankroll` handles sync.
            // But wait, the engine ALREADY modified the bankroll in memory.
            // We just need to persist it.
            // Let's trigger a sync.

            // Actually, better pattern:
            // Calculate delta of this round
            const diff = engine.seats[0].bankroll - user.bankroll;
            if (diff !== 0) updateUserBankroll(diff);
        }

        updateState();
    };

    return {
        currentUser,
        gameState,
        playerSeat,
        bots,
        dealerHand,
        dealerScore,
        message,
        stats, // Export Accuracy
        actions: { deal: dealGame, hit, stand, placeBet, clearBet, login, changeName, resetRound }
    };
};
