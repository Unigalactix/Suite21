import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import './Rooms.css';

const Rooms = () => {
    const { user } = useUser();
    const navigate = useNavigate();

    const rooms = [
        { id: 'casual-1', name: 'Casual Table 1', players: 3, maxPlayers: 5, minBet: 5 },
        { id: 'competitive-1', name: 'Competitive Room', players: 2, maxPlayers: 4, minBet: 25 },
        { id: 'high-stakes', name: 'High Stakes VIP', players: 1, maxPlayers: 3, minBet: 100 },
    ];

    return (
        <div className="rooms-page">
            <div className="rooms-header">
                <h1>Game Rooms</h1>
                <p>Join a multiplayer table</p>
            </div>

            <div className="rooms-list">
                {rooms.map(room => (
                    <div
                        key={room.id}
                        className="room-card"
                        onClick={() => navigate(`/room/${room.id}/lobby`)}
                    >
                        <div className="room-info">
                            <div className="room-name">{room.name}</div>
                            <div className="room-meta">
                                <span className="player-count">
                                    👥 {room.players}/{room.maxPlayers}
                                </span>
                                <span className="min-bet">
                                    Min ₮{room.minBet}
                                </span>
                            </div>
                        </div>
                        <div className="room-action">
                            <button className="join-btn">Join →</button>
                        </div>
                    </div>
                ))}
            </div>

            <div className="create-room-section">
                <button
                    className="create-room-btn"
                    onClick={() => alert('Create room feature coming soon!')}
                >
                    + Create Private Room
                </button>
            </div>
        </div>
    );
};

export default Rooms;
