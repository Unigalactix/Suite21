import { useState, useCallback, useEffect } from 'react';
import { BlackjackEngine } from '../engine/BlackjackEngine';

const engine = new BlackjackEngine(); // Singleton for now

export const useBlackjack = () => {
    const [gameState, setGameState] = useState('IDLE');
    const [playerHand, setPlayerHand] = useState([]);
    const [dealerHand, setDealerHand] = useState([]);
    const [playerScore, setPlayerScore] = useState({ total: 0 });
    const [dealerScore, setDealerScore] = useState({ total: 0 });
    const [message, setMessage] = useState('');

    const syncState = useCallback(() => {
        // Sync React state with Engine state (if we were storing state in engine)
        // For now we manage state here and generic engine just gives rules/cards
    }, []);

    const deal = useCallback(() => {
        // Reset
        engine.setupDeck();
        const pHand = [engine.drawCard(), engine.drawCard()];
        const dHand = [engine.drawCard(), { ...engine.drawCard(), hidden: true }]; // One hidden

        setPlayerHand(pHand);
        setDealerHand(dHand);

        setPlayerScore(engine.calculateHandValue(pHand));
        setDealerScore(engine.calculateHandValue([dHand[0]])); // Only show upcard value

        setGameState('PLAYER_TURN');
        setMessage('Your turn');

        // Check for blackjack immediately (simplified)
        const pScore = engine.calculateHandValue(pHand);
        if (pScore.isBlackjack) {
            // Dealer peek would go here
            handleStand(pHand, dHand);
        }

    }, []);

    const hit = useCallback(() => {
        const newCard = engine.drawCard();
        const newHand = [...playerHand, newCard];
        setPlayerHand(newHand);

        const score = engine.calculateHandValue(newHand);
        setPlayerScore(score);

        if (score.isBust) {
            setGameState('RESOLUTION');
            setMessage('Bust! Dealer Wins.');
            revealDealer(dealerHand);
        }
    }, [playerHand, dealerHand]);

    const revealDealer = (currentDealerHand) => {
        // Reveal hidden card
        const revealed = currentDealerHand.map(c => ({ ...c, hidden: false }));
        setDealerHand(revealed);
        setDealerScore(engine.calculateHandValue(revealed));
        return revealed;
    };

    const handleStand = useCallback((pHand = playerHand, dHand = dealerHand) => {
        let currentDealerHand = revealDealer(dHand);
        let dScore = engine.calculateHandValue(currentDealerHand);

        // Dealer draws to 17
        while (dScore.total < 17) {
            currentDealerHand = [...currentDealerHand, engine.drawCard()];
            dScore = engine.calculateHandValue(currentDealerHand);
        }

        setDealerHand(currentDealerHand);
        setDealerScore(dScore);
        setGameState('RESOLUTION');

        const pScore = engine.calculateHandValue(pHand || playerHand);

        if (dScore.isBust) {
            setMessage('Dealer Busted! You Win!');
        } else if (dScore.total > pScore.total) {
            setMessage('Dealer Wins.');
        } else if (dScore.total < pScore.total) {
            setMessage('You Win!');
        } else {
            setMessage('Push.');
        }

    }, [playerHand, dealerHand]);

    return {
        gameState,
        playerHand,
        dealerHand,
        playerScore,
        dealerScore,
        message,
        actions: { deal, hit, stand: handleStand }
    };
};
