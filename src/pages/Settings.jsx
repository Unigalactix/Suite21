import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import { settingsManager } from '../utils/settingsManager';
import './Settings.css';

const Settings = () => {
    const { user, logout } = useUser();
    const navigate = useNavigate();
    const [sound, setSound] = useState(settingsManager.get('sound'));
    const [vibration, setVibration] = useState(settingsManager.get('vibration'));

    // Save to localStorage when toggles change
    useEffect(() => {
        settingsManager.set('sound', sound);
    }, [sound]);

    useEffect(() => {
        settingsManager.set('vibration', vibration);
    }, [vibration]);

    const menuItems = [
        { label: 'Username', value: user?.username || 'Player', action: () => { } },
        { label: 'Send us an email', action: () => window.location.href = 'mailto:support@suite21.com' },
        { label: 'Join our Discord', action: () => window.open('https://discord.gg/suite21', '_blank') },
        {
            label: 'Share the app', action: () => {
                if (navigator.share) {
                    navigator.share({
                        title: 'Suite21 - Blackjack Game',
                        text: 'Play blackjack with me!',
                        url: window.location.origin,
                    });
                }
            }
        },
        {
            label: 'Hand rankings', action: () => {
                // TODO: Open help modal or navigate to help page
                alert('Hand rankings coming soon!');
            }
        },
        {
            label: 'Restore purchases', action: () => {
                alert('No purchases to restore');
            }
        },
        {
            label: 'Privacy', action: () => {
                alert('Privacy policy coming soon');
            }
        },
        {
            label: 'Credits', action: () => {
                alert('Made with ❤️ by Suite21 Team');
            }
        },
    ];

    const handleSignOut = () => {
        if (confirm('Are you sure you want to sign out?')) {
            logout();
            navigate('/');
        }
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
                    Suite21 v1.0
                </div>
            </div>
        </div>
    );
};

export default Settings;
