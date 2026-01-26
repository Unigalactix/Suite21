import React, { useState, useEffect } from 'react';
import { useUser } from '../context/UserContext';
import {
    searchPlayers,
    sendFriendRequest,
    getFriends,
    getPendingRequests,
    acceptFriendRequest
} from '../supabaseClient';
import './Friends.css';

const PlayerSearch = ({ currentUserId, onAddFriend }) => {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);

    const handleSearch = async (q) => {
        setQuery(q);
        if (q.length >= 2) {
            setLoading(true);
            const players = await searchPlayers(q);
            // Filter out current user
            setResults(players.filter(p => p.player_id !== currentUserId));
            setLoading(false);
        } else {
            setResults([]);
        }
    };

    return (
        <div className="player-search">
            <input
                type="text"
                placeholder="Search by name or phone..."
                value={query}
                onChange={(e) => handleSearch(e.target.value)}
                className="search-input"
            />
            {loading && <div className="search-loading">Searching...</div>}
            <div className="search-results">
                {results.map(player => (
                    <div key={player.player_id} className="player-result">
                        <div className="player-info">
                            <span className="player-avatar">{player.avatar || '😎'}</span>
                            <div>
                                <div className="player-name">{player.username}</div>
                                <div className="player-id">ID: {player.player_id.slice(-4)}</div>
                            </div>
                        </div>
                        <button
                            className="add-btn"
                            onClick={() => onAddFriend(player.player_id)}
                        >
                            + Add
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};

const TopPlayers = ({ currentUserId, onAddFriend }) => {
    const [topPlayers, setTopPlayers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadTopPlayers();
    }, []);

    const loadTopPlayers = async () => {
        const { supabase } = await import('../supabaseClient');
        if (!supabase) {
            setLoading(false);
            return;
        }

        const { data, error } = await supabase
            .from('game_stats')
            .select('player_id, username, avatar, bankroll')
            .order('bankroll', { ascending: false })
            .limit(5);

        if (!error && data) {
            // Filter out current user
            setTopPlayers(data.filter(p => p.player_id !== currentUserId));
        }
        setLoading(false);
    };

    if (loading) return null;
    if (topPlayers.length === 0) return null;

    return (
        <section className="top-players-section">
            <h2>🏆 Top Players</h2>
            <div className="top-players-list">
                {topPlayers.map((player, index) => (
                    <div key={player.player_id} className="player-result top-player">
                        <div className="rank-badge">#{index + 1}</div>
                        <div className="player-info">
                            <span className="player-avatar">{player.avatar || '😎'}</span>
                            <div>
                                <div className="player-name">{player.username}</div>
                                <div className="player-bankroll">₮{player.bankroll}</div>
                            </div>
                        </div>
                        <button
                            className="add-btn"
                            onClick={() => onAddFriend(player.player_id)}
                        >
                            + Add
                        </button>
                    </div>
                ))}
            </div>
        </section>
    );
};

const Friends = () => {
    const { user } = useUser();
    const [friends, setFriends] = useState([]);
    const [pendingRequests, setPendingRequests] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, [user]);

    const loadData = async () => {
        if (!user) return;
        setLoading(true);
        const [friendsData, requestsData] = await Promise.all([
            getFriends(user.player_id),
            getPendingRequests(user.player_id)
        ]);
        setFriends(friendsData);
        setPendingRequests(requestsData);
        setLoading(false);
    };

    const handleAddFriend = async (friendId) => {
        const result = await sendFriendRequest(user.player_id, friendId);
        if (result) {
            alert('Friend request sent!');
        } else {
            alert('Failed to send request. They may already be your friend.');
        }
    };

    const handleAcceptRequest = async (friendId) => {
        const success = await acceptFriendRequest(user.player_id, friendId);
        if (success) {
            loadData(); // Refresh lists
        }
    };

    if (!user) return <div className="friends-container">Please log in.</div>;

    return (
        <div className="friends-container">
            <header className="friends-header">
                <h1>Friends</h1>
                <p>Find players and play together</p>
            </header>

            <section className="search-section">
                <h2>Find Players</h2>
                <PlayerSearch
                    currentUserId={user.player_id}
                    onAddFriend={handleAddFriend}
                />
            </section>

            {pendingRequests.length > 0 && (
                <section className="requests-section">
                    <h2>Pending Requests ({pendingRequests.length})</h2>
                    <div className="requests-list">
                        {pendingRequests.map(req => (
                            <div key={req.id} className="friend-card request-card">
                                <div className="player-info">
                                    <span className="player-avatar">
                                        {req.game_stats?.avatar || '😎'}
                                    </span>
                                    <div>
                                        <div className="player-name">
                                            {req.game_stats?.username}
                                        </div>
                                        <div className="player-id">
                                            wants to connect
                                        </div>
                                    </div>
                                </div>
                                <button
                                    className="accept-btn"
                                    onClick={() => handleAcceptRequest(req.user_id)}
                                >
                                    Accept
                                </button>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            <section className="friends-section">
                <h2>Your Friends ({friends.length})</h2>
                {loading ? (
                    <div className="loading">Loading...</div>
                ) : friends.length === 0 ? (
                    <div className="empty-state">
                        No friends yet. Search above to add some!
                    </div>
                ) : (
                    <div className="friends-list">
                        {friends.map(friend => (
                            <div key={friend.id} className="friend-card">
                                <div className="player-info">
                                    <span className="player-avatar">
                                        {friend.game_stats?.avatar || '😎'}
                                    </span>
                                    <div>
                                        <div className="player-name">
                                            {friend.game_stats?.username}
                                        </div>
                                        <div className="player-id">
                                            ID: {friend.game_stats?.player_id.slice(-4)}
                                        </div>
                                    </div>
                                </div>
                                <div className="online-indicator"></div>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
};

export default Friends;
