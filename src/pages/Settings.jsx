import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import './Settings.css';

const Settings = () => {
    const { user, logout } = useUser();
    const navigate = useNavigate();
    const [sound, setSound] = useState(true);
    const [vibration, setVibration] = useState(true);

    const menuItems = [
        { label: 'Username', value: user?.username || 'krura', action: () => { } },
        { label: 'Send us an email', action: () => window.location.href = 'mailto:support@suite21.com' },
        { label: 'Join our Discord', action: () => window.open('https://discord.gg/suite21', '_blank') },
        { label: 'Share the app', action: () => { } },
        { label: 'Hand rankings', action: () => navigate('/help') },
        { label: 'Restore purchases', action: () => { } },
        { label: 'Privacy', action: () => { } },
        { label: 'Credits', action: () => { } },
    ];

    const handleSignOut = () => {
        logout();
        navigate('/');
    };

    return (
        <div className="settings-page">
            <div className="settings-header">
                <button className="back-btn" onClick={() => navigate(-1)}>←</button>
                <h1>Settings</h1>
            </div>

            <div className="settings-content">
                {/* Toggle Settings */}
                <div className="settings-section">
                    <div className="setting-item">
                        <span className="setting-label">Sound</span>
                        <label className="toggle-switch">
                            <input
                                type="checkbox"
                                checked={sound}
                                onChange={(e) => setSound(e.target.checked)}
                            />
                            <span className="toggle-slider"></span>
                        </label>
                    </div>

                    <div className="setting-item">
                        <span className="setting-label">Vibration</span>
                        <label className="toggle-switch">
                            <input
                                type="checkbox"
                                checked={vibration}
                                onChange={(e) => setVibration(e.target.checked)}
                            />
                            <span className="toggle-slider"></span>
                        </label>
                    </div>
                </div>

                {/* Menu Items */}
                <div className="settings-section">
                    {menuItems.map((item, i) => (
                        <div key={i} className="menu-item" onClick={item.action}>
                            <span className="menu-label">{item.label}</span>
                            {item.value ? (
                                <span className="menu-value">{item.value}</span>
                            ) : (
                                <span className="menu-chevron">›</span>
                            )}
                        </div>
                    ))}
                </div>

                {/* Sign Out */}
                <div className="settings-section">
                    <div className="menu-item" onClick={handleSignOut}>
                        <span className="menu-label">Sign out</span>
                        <span className="menu-chevron">›</span>
                    </div>
                </div>

                {/* Version */}
                <div className="settings-version">
                    CircuitB 2.21
                </div>
            </div>
        </div>
    );
};

export default Settings;
