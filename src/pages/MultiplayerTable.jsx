import React, { Suspense, lazy } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import { getRoomPlayers } from '../supabaseClient';
import { useMultiplayerBlackjack } from '../hooks/useMultiplayerBlackjack';
import Hand from '../components/Hand';
import Card from '../components/Card';
import { addRecentOpponents } from '../utils/recentActivity';
import './MultiplayerTable.css';

const TableScene3D = lazy(() => import('../components/TableScene3D'));

const MultiplayerTable = () => {
    const { roomId } = useParams();
    const { user } = useUser();
    const navigate = useNavigate();
    const [players, setPlayers] = React.useState([]);

    React.useEffect(() => {
        loadPlayers();
    }, [roomId]);

    const loadPlayers = async () => {
        const playersData = await getRoomPlayers(roomId);
        setPlayers(playersData);
    };

    const {
        gameState,
        dealerHand,
        dealerScore,
        playerHands,
        currentTurnPlayerId,
        message,
        isMyTurn,
        connectionStatus,
        actions
    } = useMultiplayerBlackjack(roomId, players, user?.player_id);

    if (!user) return <div>Please log in.</div>;

    const isHost = players[0]?.player_id === user.player_id;

    React.useEffect(() => {
        if (gameState === 'RESOLUTION' && user && user.player_id && players && players.length > 1) {
            const others = players.filter(p => p.player_id !== user.player_id);
            try {
                addRecentOpponents(user.player_id, others);
            } catch (e) {
                console.warn('Failed to update recent opponents', e);
            }
        }
    }, [gameState, user?.player_id, players]);
    const myHand = playerHands[user.player_id];

    return (
        <div className="multiplayer-table">
            <Suspense fallback={null}><TableScene3D /></Suspense>
            <header className="game-header">
                <button className="back-btn" onClick={() => navigate(`/room/${roomId}`)}>
                     Leave
                </button>
                <div className="game-message">{message}</div>
                <div className={`connection-pill ${connectionStatus}`}>
                    {connectionStatus === 'live' ? 'Live' : connectionStatus === 'error' ? 'Offline' : 'Connecting...'}
                </div>
            </header>

            {/* Dealer Zone */}
            <div className="dealer-zone">
                <div className="dealer-label">DEALER</div>
                <div className="dealer-cards">
                    {dealerHand.map(card => (
                        <Card key={card.id} {...card} />
                    ))}
                </div>
                <div className="dealer-score">{dealerScore.total}</div>
            </div>

            {/* Players Grid */}
            <div className="players-grid">
                {players.map(player => {
                    const hand = playerHands[player.player_id];
                    const isCurrentTurn = currentTurnPlayerId === player.player_id;
                    const isMe = player.player_id === user.player_id;

                    return (
                        <div
                            key={player.player_id}
                            className={`player-spot ${isMe ? 'me' : ''} ${isCurrentTurn ? 'active-turn' : ''}`}
                        >
                            <div className="player-header">
                                <span className="player-avatar">{player.game_stats?.avatar || '😎'}</span>
                                <span className="player-name">
                                    {player.game_stats?.username}
                                    {isMe && ' (You)'}
                                </span>
                                {isCurrentTurn && <span className="turn-indicator">⏱️</span>}
                            </div>
                            <div className="player-hand-cards">
                                {hand?.cards.map(card => (
                                    <Card key={card.id} {...card} />
                                ))}
                            </div>
                            <div className="player-stats">
                                <div>Bet: ₮{hand?.bet || 0}</div>
                                <div>Status: {hand?.status || 'WAITING'}</div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Controls */}
            <div className="game-controls">
                {gameState === 'WAITING' && isHost && (
                    <button className="big-btn" onClick={actions.startGame}>
                        START GAME
                    </button>
                )}

                {gameState === 'PLAYING' && isMyTurn && (
                    <div className="action-buttons">
                        <button className="action-btn hit-btn" onClick={actions.hit}>
                            HIT
                        </button>
                        <button className="action-btn stand-btn" onClick={actions.stand}>
                            STAND
                        </button>
                    </div>
                )}

                {gameState === 'RESOLUTION' && isHost && (
                    <>
                        <button className="big-btn" onClick={actions.startGame}>
                            REMATCH
                        </button>
                        <button className="big-btn" onClick={() => navigate(`/room/${roomId}`)}>
                            BACK TO LOBBY
                        </button>
                    </>
                )}

                {gameState === 'PLAYING' && !isMyTurn && (
                    <div className="waiting-message">
                        Waiting for {players.find(p => p.player_id === currentTurnPlayerId)?.game_stats?.username}...
                    </div>
                )}
            </div>
        </div>
    );
};

export default MultiplayerTable;
