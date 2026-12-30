import React, { Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { UserProvider } from './context/UserContext';
import Table from './components/Table';

/**
 * Direct-play mode: dealer vs player, no login, no profile, no lobby.
 *
 * The account/profile/multiplayer code is kept in the repo for future use
 * (pages/Lobby, Profile, Friends, Rooms, Store, Settings, RoomLobby,
 * MultiplayerTable, NavBar, ProfileModal and the Supabase auth helpers) —
 * it is simply not routed or rendered right now. To bring it back, restore
 * the AuthWrapper that gated routes behind ProfileModal + NavBar.
 */
function App() {
    return (
        <Router basename={import.meta.env.BASE_URL}>
            <UserProvider>
                <Suspense fallback={<div className="app-loading">Loading…</div>}>
                    <Routes>
                        <Route path="/" element={<Table />} />
                        <Route path="/table/:minBet" element={<Table />} />
                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                </Suspense>
            </UserProvider>
        </Router>
    );
}

export default App;
