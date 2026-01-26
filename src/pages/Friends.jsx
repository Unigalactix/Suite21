import React, { useEffect, useState } from 'react';
import { useUser } from '../context/UserContext';
import { supabase, searchPlayers, sendFriendRequest, getFriends, getPendingRequests, getSentRequests, acceptFriendRequest } from '../supabaseClient';
import FriendProfileModal from '../components/FriendProfileModal';
import './Friends.css';

const Friends = () => {
    const { user } = useUser();

    const [friends, setFriends] = useState([]);
    const [incomingRequests, setIncomingRequests] = useState([]);
    const [sentRequests, setSentRequests] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedFriendId, setSelectedFriendId] = useState(null);

    const hasOnline = friends.some(f => f.online);

    const loadData = async () => {
        if (!user?.player_id || !supabase) return;
        setLoading(true);
        try {
            const [friendsList, incoming, sent] = await Promise.all([
                getFriends(user.player_id),
                getPendingRequests(user.player_id),
                getSentRequests(user.player_id)
            ]);

            setFriends(
                (friendsList || []).map(f => ({
                    id: f.id,
                    username: f.friend_id,
                    avatar: '👤',
                    bankroll: 0,
                    online: true // TODO: hook up real presence later
                }))
            );

            setIncomingRequests(incoming || []);
            setSentRequests(sent || []);
        } catch (err) {
            console.warn('Friends load error', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user?.player_id]);

    const handleAddFriend = async () => {
        if (!user?.player_id || !supabase) {
            alert('Friends require online mode.');
            return;
        }
        const query = prompt('Enter friend username or phone:');
        if (!query) return;

        const results = await searchPlayers(query.trim());
        if (!results.length) {
            alert('No players found with that name/number.');
            return;
        }

        const target = results[0];
        if (target.player_id === user.player_id) {
            alert('You cannot add yourself.');
            return;
        }

        const created = await sendFriendRequest(user.player_id, target.player_id);
        if (created) {
            alert(`Friend request sent to ${target.username || target.player_id}!`);
            loadData();
        } else {
            alert('Failed to send friend request.');
        }
    };

    const handleAccept = async (req) => {
        if (!user?.player_id || !supabase) return;
        const ok = await acceptFriendRequest(user.player_id, req.user_id);
        if (ok) {
            await loadData();
        } else {
            alert('Could not accept request.');
        }
    };

    if (!user) {
        return (
            <div className="friends-page">
                <div className="empty-state">
                    <div className="empty-icon">👥</div>
                    <div className="empty-text">Login to manage friends</div>
                </div>
            </div>
        );
    }

    return (
        <div className="friends-page">
            <div className="friends-header">
                <h1>Friends</h1>
                <button className="add-friend-btn" onClick={handleAddFriend} disabled={loading || !supabase}>
                    + Add Friend
                </button>
            </div>

            {!supabase && (
                <div className="offline-banner">
                    Friends and requests are only available online.
                </div>
            )}

            <div className="friends-stats">
                <div className="stat-box">
                    <div className="stat-value">{friends.length}</div>
                    <div className="stat-label">Friends</div>
                </div>
                <div className="stat-box">
                    <div className="stat-value">{hasOnline ? friends.filter(f => f.online).length : 0}</div>
                    <div className="stat-label">Online</div>
                </div>
            </div>

            {/* Incoming Requests */}
            {incomingRequests.length > 0 && (
                <div className="friends-section">
                    <div className="list-header">Requests to You</div>
                    {incomingRequests.map(req => (
                        <div key={req.id} className="friend-card">
                            <div className="friend-avatar">
                                <div className="avatar-circle">👤</div>
                            </div>
                            <div className="friend-info">
                                <div className="friend-name">{req.user_id}</div>
                                <div className="friend-bankroll">Request · {req.status}</div>
                            </div>
                            <div className="friend-actions">
                                <button className="challenge-btn" onClick={() => handleAccept(req)}>
                                    Accept
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Sent Requests */}
            {sentRequests.length > 0 && (
                <div className="friends-section">
                    <div className="list-header">Requests You Sent</div>
                    {sentRequests.map(req => (
                        <div key={req.id} className="friend-card">
                            <div className="friend-avatar">
                                <div className="avatar-circle">👤</div>
                            </div>
                            <div className="friend-info">
                                <div className="friend-name">{req.friend_id}</div>
                                <div className="friend-bankroll">Status · {req.status}</div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Friends List */}
            <div className="friends-list">
                <div className="list-header">All Friends</div>
                {friends.map(friend => (
                    <div key={friend.id} className="friend-card" onClick={() => setSelectedFriendId(friend.username)}>
                        <div className="friend-avatar">
                            <div className="avatar-circle">{friend.avatar}</div>
                            {friend.online && <div className="online-dot"></div>}
                        </div>
                        <div className="friend-info">
                            <div className="friend-name">{friend.username}</div>
                            <div className="friend-bankroll">₮{friend.bankroll?.toLocaleString()}</div>
                        </div>
                    </div>
                ))}
            </div>

            {friends.length === 0 && incomingRequests.length === 0 && sentRequests.length === 0 && (
                <div className="empty-state">
                    <div className="empty-icon">👥</div>
                    <div className="empty-text">No friends or requests yet</div>
                    <button className="add-friend-btn" onClick={handleAddFriend} disabled={!supabase}>
                        Add your first friend
                    </button>
                </div>
            )}

            {/* Friend Profile Modal */}
            {selectedFriendId && (
                <FriendProfileModal
                    friendId={selectedFriendId}
                    onClose={() => setSelectedFriendId(null)}
                />
            )}
        </div>
    );
};

export default Friends;
