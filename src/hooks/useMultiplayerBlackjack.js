import { useState, useCallback, useEffect } from 'react';
import { BlackjackEngine } from '../engine/BlackjackEngine';
import { soundManager } from '../engine/SoundManager';
import { supabase } from '../supabaseClient';

/**
 * Multiplayer Blackjack Hook
 * Manages turn-based multiplayer blackjack gameplay with real-time sync
 */
export const useMultiplayerBlackjack = (roomId, players, currentUserId) => {
    const [engine] = useState(() => new BlackjackEngine());
    const [gameState, setGameState] = useState('WAITING'); // WAITING, BETTING, DEALING, PLAYING, DEALER_TURN, RESOLUTION
    const [dealerHand, setDealerHand] = useState([]);
    const [dealerScore, setDealerScore] = useState({ total: 0 });
    const [playerHands, setPlayerHands] = useState({});
    const [currentTurnPlayerId, setCurrentTurnPlayerId] = useState(null);
    const [message, setMessage] = useState('Waiting for host to start...');
    const [connectionStatus, setConnectionStatus] = useState('connecting'); // connecting, live, error

    // Initialize player hands
    useEffect(() => {
        if (players.length > 0) {
            const hands = {};
            players.forEach(p => {
                hands[p.player_id] = {
                    cards: [],
                    bet: 0,
                    status: 'WAITING',
                    bankroll: p.bankroll || 1000
                };
            });
            setPlayerHands(hands);
        }
    }, [players]);

    // Subscribe to real-time game state updates
    useEffect(() => {
        if (!roomId || !supabase) {
            setConnectionStatus('error');
            return;
        }

        const channel = supabase.channel(`game:${roomId}`)
            .on('broadcast', { event: 'game_action' }, (payload) => {
                try {
                    handleGameAction(payload.payload);
                } catch (err) {
                    console.error('Error handling game action:', err);
                }
            })
            .subscribe((status) => {
                if (status === 'SUBSCRIBED') {
                    console.log('Connected to game room');
                    setConnectionStatus('live');
                } else if (status === 'CHANNEL_ERROR') {
                    console.error('Failed to connect to game room');
                    setConnectionStatus('error');
                    setMessage('Connection error. Please refresh.');
                }
            });

        return () => {
            setConnectionStatus('connecting');
            channel.unsubscribe();
        };
    }, [roomId]);

    const broadcastAction = useCallback((action) => {
        if (!supabase || !roomId) return;

        supabase
            .channel(`game:${roomId}`)
            .send({
                type: 'broadcast',
                event: 'game_action',
                payload: action
            });
    }, [roomId]);

    const handleGameAction = (action) => {
        switch (action.type) {
            case 'DEAL_START':
                startDeal(action.data);
                break;
            case 'PLAYER_HIT':
                handlePlayerHit(action.playerId, action.card);
                break;
            case 'PLAYER_STAND':
                handlePlayerStand(action.playerId);
                break;
            case 'DEALER_DRAW':
                handleDealerDraw(action.card);
                break;
            case 'GAME_END':
                handleGameEnd(action.results);
                break;
        }
    };

    const startGame = useCallback(async () => {
        setGameState('DEALING');
        setMessage('Dealing cards...');
        engine.setupDeck();

        // Initial deal - 2 cards to each player, 2 to dealer (one hidden)
        const initialHands = {};
        const dealSequence = [];

        players.forEach(p => {
            const card1 = engine.drawCard();
            const card2 = engine.drawCard();
            initialHands[p.player_id] = {
                cards: [card1, card2],
                bet: 100, // Fixed bet for now
                status: 'PLAYING',
                bankroll: (playerHands[p.player_id]?.bankroll || 1000) - 100
            };
        });

        const dealerCard1 = engine.drawCard();
        const dealerCard2 = engine.drawCard(true); // Hidden

        setPlayerHands(initialHands);
        setDealerHand([dealerCard1, dealerCard2]);

        // Broadcast to all players
        broadcastAction({
            type: 'DEAL_START',
            data: {
                playerHands: initialHands,
                dealerHand: [dealerCard1, dealerCard2]
            }
        });

        // Start first player's turn
        setCurrentTurnPlayerId(players[0].player_id);
        setGameState('PLAYING');
        setMessage(`${players[0].game_stats?.username}'s turn`);
    }, [players, engine, broadcastAction, playerHands]);

    const hit = useCallback(() => {
        if (currentTurnPlayerId !== currentUserId) return;

        const card = engine.drawCard();
        soundManager.playDeal();

        const updatedHand = {
            ...playerHands[currentUserId],
            cards: [...playerHands[currentUserId].cards, card]
        };

        const score = engine.calculateHandValue(updatedHand.cards);

        if (score.isBust) {
            updatedHand.status = 'BUST';
            setMessage('Bust!');
            soundManager.playBust();
            // Move to next player
            nextTurn();
        }

        setPlayerHands(prev => ({
            ...prev,
            [currentUserId]: updatedHand
        }));

        broadcastAction({
            type: 'PLAYER_HIT',
            playerId: currentUserId,
            card
        });
    }, [currentTurnPlayerId, currentUserId, engine, playerHands, broadcastAction]);

    const stand = useCallback(() => {
        if (currentTurnPlayerId !== currentUserId) return;

        soundManager.playClick();

        setPlayerHands(prev => ({
            ...prev,
            [currentUserId]: {
                ...prev[currentUserId],
                status: 'STAND'
            }
        }));

        broadcastAction({
            type: 'PLAYER_STAND',
            playerId: currentUserId
        });

        nextTurn();
    }, [currentTurnPlayerId, currentUserId, broadcastAction]);

    const nextTurn = useCallback(() => {
        const currentIndex = players.findIndex(p => p.player_id === currentTurnPlayerId);
        const nextIndex = currentIndex + 1;

        if (nextIndex >= players.length) {
            // All players done, dealer's turn
            playDealer();
        } else {
            setCurrentTurnPlayerId(players[nextIndex].player_id);
            setMessage(`${players[nextIndex].game_stats?.username}'s turn`);
        }
    }, [players, currentTurnPlayerId]);

    const playDealer = useCallback(async () => {
        setGameState('DEALER_TURN');
        setMessage("Dealer's turn");

        // Reveal hole card
        const revealedHand = dealerHand.map(c => ({ ...c, hidden: false }));
        setDealerHand(revealedHand);

        await new Promise(r => setTimeout(r, 800));

        let currentDealerHand = [...revealedHand];
        let score = engine.calculateHandValue(currentDealerHand);

        while (score.total < 17) {
            await new Promise(r => setTimeout(r, 800));
            const card = engine.drawCard();
            currentDealerHand.push(card);
            score = engine.calculateHandValue(currentDealerHand);
            setDealerHand([...currentDealerHand]);
            soundManager.playDeal();
        }

        resolveGame(currentDealerHand);
    }, [dealerHand, engine]);

    const resolveGame = (finalDealerHand) => {
        const dScore = engine.calculateHandValue(finalDealerHand);
        const results = {};

        Object.keys(playerHands).forEach(playerId => {
            const hand = playerHands[playerId];
            const pScore = engine.calculateHandValue(hand.cards);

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

            const payout = won ? (pScore.isBlackjack ? 2.5 : 2) : (push ? 1 : 0);
            results[playerId] = {
                won,
                push,
                payout: hand.bet * payout
            };
        });

        setGameState('RESOLUTION');

        if (dScore.isBust) {
            setMessage('Dealer busted!');
            soundManager.playWin();
        } else {
            setMessage('Round complete');
        }

        broadcastAction({
            type: 'GAME_END',
            results
        });

        // Update player bankrolls (this should also update DB)
        setPlayerHands(prev => {
            const updated = { ...prev };
            Object.keys(results).forEach(playerId => {
                if (updated[playerId]) {
                    updated[playerId].bankroll += results[playerId].payout;
                }
            });
            return updated;
        });
    };

    const startDeal = (data) => {
        setPlayerHands(data.playerHands);
        setDealerHand(data.dealerHand);
        setGameState('PLAYING');
    };

    const handlePlayerHit = (playerId, card) => {
        setPlayerHands(prev => ({
            ...prev,
            [playerId]: {
                ...prev[playerId],
                cards: [...prev[playerId].cards, card]
            }
        }));
    };

    const handlePlayerStand = (playerId) => {
        setPlayerHands(prev => ({
            ...prev,
            [playerId]: {
                ...prev[playerId],
                status: 'STAND'
            }
        }));
    };

    const handleDealerDraw = (card) => {
        setDealerHand(prev => [...prev, card]);
    };

    const handleGameEnd = (results) => {
        setGameState('RESOLUTION');
    };

    return {
        gameState,
        dealerHand,
        dealerScore: engine.calculateHandValue(dealerHand),
        playerHands,
        currentTurnPlayerId,
        message,
        isMyTurn: currentTurnPlayerId === currentUserId,
        connectionStatus,
        actions: {
            startGame,
            hit,
            stand
        }
    };
};
