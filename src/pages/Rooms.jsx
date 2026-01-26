import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import {
    createRoom,
    getAvailableRooms,
    joinRoom,
    getFriends
} from '../supabaseClient';
import './Rooms.css';

const Rooms = () => {
    const { user } = useUser();
    const navigate = useNavigate();
    const [rooms, setRooms] = useState([]);
    const [friends, setFriends] = useState([]);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [roomName, setRoomName] = useState('');
    const [minBet, setMinBet] = useState(5);
    const [isPrivate, setIsPrivate] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
        const interval = setInterval(loadData, 5000); // Refresh rooms every 5s
        return () => clearInterval(interval);
    }, [user]);

    const loadData = async () => {
        if (!user) return;
        const [roomsData, friendsData] = await Promise.all([
            getAvailableRooms(),
            getFriends(user.player_id)
        ]);
        setRooms(roomsData);
        setFriends(friendsData);
        setLoading(false);
    };

    const handleCreateRoom = async (e) => {
        e.preventDefault();
        if (!roomName.trim()) {
            alert('Please enter a room name');
            return;
        }

        const room = await createRoom(user.player_id, roomName, minBet, isPrivate);
        if (room) {
            navigate(`/room/${room.id}`);
        } else {
            alert('Failed to create room');
        }
    };

    const handleJoinRoom = async (roomId) => {
        // Check if already in room
        const alreadyJoined = rooms.find(r => r.id === roomId);

        try {
            const result = await joinRoom(roomId, user.player_id);
            if (result) {
                navigate(`/room/${roomId}`);
            } else {
                alert('Failed to join room. It may be full or closed.');
            }
        } catch (err) {
            console.error('Join room error:', err);
            alert('Network error. Please try again.');
        }
    };

    if (!user) return <div className="rooms-container">Please log in.</div>;

    return (
        <div className="rooms-container">
            <header className="rooms-header">
                <h1>Game Rooms</h1>
                <button className="create-room-btn" onClick={() => setShowCreateModal(true)}>
                    + Create Room
                </button>
            </header>

            {loading ? (
                <div className="loading">Loading rooms...</div>
            ) : rooms.length === 0 ? (
                <div className="empty-state">
                    <p>No active rooms</p>
                    <button className="big-btn" onClick={() => setShowCreateModal(true)}>
                        Create First Room
                    </button>
                </div>
            ) : (
                <div className="rooms-grid">
                    {rooms.map(room => (
                        <div key={room.id} className="room-card">
                            <div className="room-header">
                                <div>
                                    <h3>{room.name}</h3>
                                    <div className="room-meta">
                                        Min ₮{room.min_bet} • {room.is_private ? '🔒 Private' : '🌐 Public'}
                                    </div>
                                </div>
                                {room.is_private && <div className="private-badge">Private</div>}
                            </div>
                            <div className="room-host">
                                <span className="host-label">Host:</span>
                                <span className="host-info">
                                    {room.game_stats?.avatar || '😎'} {room.game_stats?.username}
                                </span>
                            </div>
                            <button
                                className="join-btn"
                                onClick={() => handleJoinRoom(room.id)}
                            >
                                Join Room →
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {showCreateModal && (
                <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <h2>Create Room</h2>
                        <form onSubmit={handleCreateRoom}>
                            <input
                                type="text"
                                placeholder="Room Name"
                                value={roomName}
                                onChange={(e) => setRoomName(e.target.value)}
                                className="room-input"
                            />
                            <div className="form-row">
                                <label>Min Bet:</label>
                                <select
                                    value={minBet}
                                    onChange={(e) => setMinBet(parseInt(e.target.value))}
                                    className="bet-select"
                                >
                                    <option value={5}>₮5</option>
                                    <option value={25}>₮25</option>
                                    <option value={100}>₮100</option>
                                    <option value={500}>₮500</option>
                                </select>
                            </div>
                            <div className="form-row checkbox-row">
                                <label>
                                    <input
                                        type="checkbox"
                                        checked={isPrivate}
                                        onChange={(e) => setIsPrivate(e.target.checked)}
                                    />
                                    <span>Private (Friends Only)</span>
                                </label>
                            </div>
                            <div className="modal-actions">
                                <button type="button" className="btn-cancel" onClick={() => setShowCreateModal(false)}>
                                    Cancel
                                </button>
                                <button type="submit" className="btn-create">
                                    Create
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Rooms;
