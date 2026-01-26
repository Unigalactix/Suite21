import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import './Friends.css';

const Friends = () => {
    const { user } = useUser();
    const navigate = useNavigate();

    // Mock friends data - replace with real data from Supabase
    const friends = [
        { id: 1, username: 'wendy_fox', avatar: '🦊', online: true, bankroll: 9300 },
        { id: 2, username: 'aragondjoc', avatar: '🎮', online: true, bankroll: 8700 },
        { id: 3, username: 'whywig', avatar: '👾', online: false, bankroll: 7200 },
    ];

    const handleAddFriend = () => {
        const username = prompt('Enter friend username:');
        if (username) {
            alert(`Friend request sent to ${username}!`);
            // TODO: Implement actual friend request
        }
    };

    return (
        <div className="friends-page">
            <div className="friends-header">
                <h1>Friends</h1>
                <button className="add-friend-btn" onClick={handleAddFriend}>
                    + Add Friend
                </button>
            </div>

            <div className="friends-stats">
                <div className="stat-box">
                    <div className="stat-value">{friends.length}</div>
                    <div className="stat-label">Friends</div>
                </div>
                <div className="stat-box">
                    <div className="stat-value">{friends.filter(f => f.online).length}</div>
                    <div className="stat-label">Online</div>
                </div>
            </div>

            <div className="friends-list">
                <div className="list-header">All Friends</div>
                {friends.map(friend => (
                    <div key={friend.id} className="friend-card">
                        <div className="friend-avatar">
                            <div className="avatar-circle">{friend.avatar}</div>
                            {friend.online && <div className="online-dot"></div>}
                        </div>
                        <div className="friend-info">
                            <div className="friend-name">{friend.username}</div>
                            <div className="friend-bankroll">₮{friend.bankroll.toLocaleString()}</div>
                        </div>
                        <div className="friend-actions">
                            {friend.online && (
                                <button
                                    className="challenge-btn"
                                    onClick={() => alert('Challenge feature coming soon!')}
                                >
                                    Challenge
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {friends.length === 0 && (
                <div className="empty-state">
                    <div className="empty-icon">👥</div>
                    <div className="empty-text">No friends yet</div>
                    <button className="add-friend-btn" onClick={handleAddFriend}>
                        Add your first friend
                    </button>
                </div>
            )}
        </div>
    );
};

export default Friends;
