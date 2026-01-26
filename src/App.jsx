import React, { Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { UserProvider, useUser } from './context/UserContext';
import NavBar from './components/NavBar';
import ProfileModal from './components/ProfileModal';
import Table from './components/Table';
const Lobby = React.lazy(() => import('./pages/Lobby'));
const Store = React.lazy(() => import('./pages/Store'));
const Profile = React.lazy(() => import('./pages/Profile'));
const Friends = React.lazy(() => import('./pages/Friends'));
const Rooms = React.lazy(() => import('./pages/Rooms'));
const Settings = React.lazy(() => import('./pages/Settings'));
import RoomLobby from './components/RoomLobby';
import MultiplayerTable from './pages/MultiplayerTable';
import { createProfile, getProfile } from './supabaseClient';

const AuthWrapper = () => {
    const location = useLocation();
    const { user, login } = useUser();

    const hideNavBar = location.pathname.startsWith('/table');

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
            {!hideNavBar && <NavBar />}
        </>
    );
};

function App() {
    return (
        <Router basename={import.meta.env.BASE_URL}>
            <UserProvider>
                <Suspense fallback={<div className="app-loading">Loading...</div>}>
                    <AuthWrapper />
                </Suspense>
            </UserProvider>
        </Router>
    );
}

export default App;
