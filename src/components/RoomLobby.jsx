import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import {
    getRoomPlayers,
    subscribeToRoom,
    getFriends
} from '../supabaseClient';
import './RoomLobby.css';

const RoomLobby = () => {
    const { roomId } = useParams();
    const { user } = useUser();
    const navigate = useNavigate();
    const [players, setPlayers] = useState([]);
    const [friends, setFriends] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadPlayers();
        loadFriends();

        // Subscribe to real-time updates
        const subscription = subscribeToRoom(roomId, (payload) => {
            console.log('Room update:', payload);
            loadPlayers(); // Reload players on any change
        });

        return () => {
            if (subscription) subscription.unsubscribe();
        };
    }, [roomId]);

    const loadPlayers = async () => {
        const playersData = await getRoomPlayers(roomId);
        setPlayers(playersData);
        setLoading(false);
    };

    const loadFriends = async () => {
        if (!user) return;
        const friendsData = await getFriends(user.player_id);
        setFriends(friendsData);
    };

    const isHost = players.length > 0 && players[0].player_id === user?.player_id;
    const [inGame, setInGame] = useState(false);

    const handleStartGame = () => {
        if (players.length < 2) {
            alert('Need at least 2 players to start');
            return;
        }
        setInGame(true);
        navigate(`/multiplayer/${roomId}`);
    };

    const handleInviteFriend = (friendId) => {
        // Copy invite link
        const inviteLink = `${window.location.origin}/room/${roomId}`;
        navigator.clipboard.writeText(inviteLink);
        alert(`Invite link copied! Share with your friend.`);
    };

    if (!user) return <div className="room-lobby-container">Please log in.</div>;

    return (
        <div className="room-lobby-container">
            <header className="lobby-header">
                <button className="back-btn" onClick={() => navigate('/rooms')}>
                    ← Back
                </button>
                <h1>Room Lobby</h1>
                {isHost && (
                    <button
                        className="start-btn"
                        onClick={handleStartGame}
                        disabled={players.length < 2}
                    >
                        Start Game
                    </button>
                )}
            </header>

            <section className="players-section">
                <h2>Players ({players.length}/4)</h2>
                {loading ? (
                    <div className="loading">Loading...</div>
                ) : (
                    <div className="players-grid">
                        {players.map((player, idx) => (
                            <div
                                key={player.player_id}
                                className={`player-card ${player.player_id === user.player_id ? 'you' : ''}`}
                            >
                                <div className="player-info">
                                    <span className="player-avatar">
                                        {player.game_stats?.avatar || '😎'}
                                    </span>
                                    <div>
                                        <div className="player-name">
                                            {player.game_stats?.username}
                                            {player.player_id === user.player_id && ' (You)'}
                                            {idx === 0 && ' 👑'}
                                        </div>
                                        <div className="player-bankroll">
                                            ₮{player.bankroll || 1000}
                                        </div>
                                    </div>
                                </div>
                                <div className="seat-indicator">Seat {player.seat_position + 1}</div>
                            </div>
                        ))}
                        {/* Empty seats */}
                        {[...Array(4 - players.length)].map((_, i) => (
                            <div key={`empty-${i}`} className="player-card empty">
                                <div className="empty-text">Waiting for player...</div>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            {isHost && friends.length > 0 && (
                <section className="invite-section">
                    <h2>Invite Friends</h2>
                    <div className="friends-list">
                        {friends.map(friend => (
                            <div key={friend.id} className="friend-invite-card">
                                <div className="player-info">
                                    <span className="player-avatar">
                                        {friend.game_stats?.avatar || '😎'}
                                    </span>
                                    <span className="friend-name">
                                        {friend.game_stats?.username}
                                    </span>
                                </div>
                                <button
                                    className="invite-btn"
                                    onClick={() => handleInviteFriend(friend.friend_id)}
                                >
                                    Invite
                                </button>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            <div className="room-code">
                <div className="room-code-main">
                    <span>Room ID:</span>
                    <code>{roomId.slice(0, 8)}</code>
                </div>
                <button
                    className="copy-link-btn"
                    onClick={() => {
                        const link = `${window.location.origin}/room/${roomId}`;
                        navigator.clipboard.writeText(link).catch(() => {});
                        alert('Invite link copied to clipboard');
                    }}
                >
                    Copy invite link
                </button>
            </div>
        </div>
    );
};

export default RoomLobby;
