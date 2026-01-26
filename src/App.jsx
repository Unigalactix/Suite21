import React from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate, useParams, Navigate } from 'react-router-dom';
import { UserProvider, useUser } from './context/UserContext';
import NavBar from './components/NavBar';
import ProfileModal from './components/ProfileModal';
import Table from './components/Table';
import Lobby from './pages/Lobby';
import Store from './pages/Store';
import Profile from './pages/Profile';
import Friends from './pages/Friends';
import Rooms from './pages/Rooms';
import RoomLobby from './components/RoomLobby';
import MultiplayerTable from './pages/MultiplayerTable';
import ErrorBoundary from './components/ErrorBoundary';
import { createProfile, getProfile } from './supabaseClient'; // Ensure imports

// Wrapper to handle auth check before rendering routes
const AuthWrapper = () => {
    const { user, login } = useUser();

    // Pass the login handler to modal
    // Note: login function in UserContext updates state, 
    // but we need to do the async fetch first.
    // Let's implement a wrapper handler.

    const handleJoin = async (phone, username, avatar, password) => {
        // Logic similar to useBlackjack's login but global
        let profile;
        if (username) {
            // New user with password
            profile = await createProfile(phone, username, avatar, password);
        } else {
            profile = await getProfile(phone);
        }

        if (profile) {
            // if avatar missing in profile, default it
            if (!profile.avatar) profile.avatar = avatar || '😎';
            login(profile);
        }
    };

    if (!user) {
        return <ProfileModal onJoin={handleJoin} />;
    }

    return (
        <>
            <NavBar />
            <Routes>
                <Route path="/" element={<Lobby />} />
                <Route path="/store" element={<Store />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/friends" element={<Friends />} />
                <Route path="/rooms" element={<Rooms />} />
                <Route path="/room/:roomId" element={<RoomLobby />} />
                <Route path="/multiplayer/:roomId" element={<MultiplayerTable />} />
                <Route path="/table/:minBet" element={<TableWrapper />} />
                <Route path="*" element={<Navigate to="/" />} />
            </Routes>
        </>
    );
};

// Table wrapper to inject params
const TableWrapper = () => {
    const { minBet } = useParams();
    return <Table minBet={parseInt(minBet)} />;
}

function App() {
    return (
        <ErrorBoundary>
            <UserProvider>
                <Router>
                    <AuthWrapper />
                </Router>
            </UserProvider>
        </ErrorBoundary>
    )
}

export default App
