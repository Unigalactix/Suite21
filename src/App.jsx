import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { UserProvider, useUser } from './context/UserContext';
import Navbar from './components/Navbar';
import ProfileModal from './components/ProfileModal';
import Table from './components/Table';
import Lobby from './pages/Lobby';
import Store from './pages/Store';
import Profile from './pages/Profile';
import Friends from './pages/Friends';
import Rooms from './pages/Rooms';
import Settings from './pages/Settings';
import RoomLobby from './components/RoomLobby';
import MultiplayerTable from './pages/MultiplayerTable';
import ErrorBoundary from './components/ErrorBoundary';
import { createProfile, getProfile } from './supabaseClient';

const AuthWrapper = () => {
    const { user, login } = useUser();

    const handleJoin = async (phone, username, avatar, password) => {
        let profile;
        if (username) {
            profile = await createProfile(phone, username, avatar, password);
        } else {
            profile = await getProfile(phone);
        }

        if (profile) {
            if (!profile.avatar) profile.avatar = avatar || '😎';
            login(profile);
        }
    };

    if (!user) {
        return <ProfileModal onJoin={handleJoin} />;
    }

    return (
        <>
            <Routes>
                <Route path="/" element={<Lobby />} />
                <Route path="/table/:minBet" element={<Table />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/friends" element={<Friends />} />
                <Route path="/rooms" element={<Rooms />} />
                <Route path="/room/:roomId/lobby" element={<RoomLobby />} />
                <Route path="/room/:roomId/play" element={<MultiplayerTable />} />
                <Route path="/store" element={<Store />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            <Navbar />
        </>
    );
};

function App() {
    return (
        <Router>
            <UserProvider>
                <AuthWrapper />
            </UserProvider>
        </Router>
    );
}

export default App;
