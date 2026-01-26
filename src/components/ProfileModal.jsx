import React, { useState } from 'react';
import { soundManager } from '../engine/SoundManager';
import { getProfile } from '../supabaseClient';
import './ProfileModal.css';

const ProfileModal = ({ onJoin }) => {
    const [step, setStep] = useState(1); // 1: Phone, 2: Create, 3: Verify
    const [phone, setPhone] = useState('');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [avatar, setAvatar] = useState('😎');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleGuestJoin = () => {
        soundManager.playClick();
        const guestId = `guest_${Date.now()}`;
        onJoin(guestId, 'Guest ' + guestId.slice(-4), '👽', null);
    };

    const handlePhoneSubmit = async (e) => {
        e.preventDefault();
        const cleanPhone = phone.replace(/\D/g, '');
        if (cleanPhone.length < 10) {
            setError('Enter a valid 10-digit number');
            return;
        }

        setLoading(true);
        setError('');

        try {
            // Check if user exists
            const profile = await getProfile(cleanPhone);
            if (profile) {
                // If user has password, verify it
                if (profile.password_hash) {
                    setStep(3);
                    setLoading(false);
                } else {
                    // Legacy user without password - login directly
                    soundManager.playClick();
                    onJoin(cleanPhone, null);
                }
            } else {
                // New user -> Go to step 2/Create
                setStep(2);
                setLoading(false);
            }
        } catch (err) {
            setError("Connection failed. Try again.");
            setLoading(false);
        }
    };

    const handleVerify = async (e) => {
        e.preventDefault();
        setLoading(true);
        const cleanPhone = phone.replace(/\D/g, '');
        try {
            const { verifyPassword } = await import('../supabaseClient');
            const isValid = await verifyPassword(cleanPhone, password);
            if (isValid) {
                soundManager.playClick();
                onJoin(cleanPhone, null); // Login success
            } else {
                setError("Incorrect Password");
                setLoading(false);
            }
        } catch (err) {
            setError("Verification failed");
            setLoading(false);
        }
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        if (username.length < 2) {
            setError("Username too short");
            return;
        }
        if (password.length < 4) {
            setError("Password must be at least 4 chars");
            return;
        }
        const cleanPhone = phone.replace(/\D/g, '');

        setLoading(true);
        try {
            soundManager.playClick();
            // Pass password to createProfile
            await onJoin(cleanPhone, username, avatar, password);
        } catch (err) {
            console.error("Login Error:", err);
            setError(`Error: ${err.message || 'Failed to join'}`);
            setLoading(false);
        }
    };


    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <h2>
                    {step === 1 && 'Login / Sign Up'}
                    {step === 2 && 'Create Persona'}
                    {step === 3 && 'Welcome Back'}
                </h2>
                <p>
                    {step === 1 && 'Enter phone number to identify yourself.'}
                    {step === 2 && 'Set your name and secure password.'}
                    {step === 3 && 'Enter your password to login.'}
                </p>

                {step === 1 && (
                    <form onSubmit={handlePhoneSubmit}>
                        <input
                            type="tel"
                            placeholder="(555) 555-5555"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            maxLength={15}
                            autoFocus
                        />
                        <button type="submit" disabled={loading} className="big-btn">
                            {loading ? 'CHECKING...' : 'CONTINUE'}
                        </button>
                        <div style={{ marginTop: '1rem', borderTop: '1px solid #333', paddingTop: '1rem' }}>
                            <button type="button" onClick={handleGuestJoin} className="text-btn" style={{ color: '#888', textDecoration: 'none', fontSize: '0.9rem' }}>
                                Skip Login & Play as Guest
                            </button>
                        </div>
                    </form>
                )}

                {step === 2 && (
                    <form onSubmit={handleRegister}>
                        <div className="avatar-selector">
                            {['😎', '🤖', '🦊', '👽', '👻', '🐱'].map(emoji => (
                                <button
                                    type="button"
                                    key={emoji}
                                    className={`avatar-opt ${avatar === emoji ? 'selected' : ''}`}
                                    onClick={() => setAvatar(emoji)}
                                >
                                    {emoji}
                                </button>
                            ))}
                        </div>
                        <input
                            type="text"
                            placeholder="Display Name (e.g. Sharky)"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            maxLength={12}
                            autoFocus
                        />
                        <input
                            type="password"
                            placeholder="Create Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            maxLength={20}
                        />
                        <button type="submit" disabled={loading} className="big-btn">
                            {loading ? 'CREATING...' : 'JOIN TABLE'}
                        </button>
                    </form>
                )}

                {step === 3 && (
                    <form onSubmit={handleVerify}>
                        <input
                            type="password"
                            placeholder="Enter Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            autoFocus
                        />
                        <button type="submit" disabled={loading} className="big-btn">
                            {loading ? 'VERIFYING...' : 'LOGIN'}
                        </button>
                        <button type="button" className="text-btn" onClick={() => setStep(1)} style={{ marginTop: 10, background: 'none', border: 'none', color: '#666', cursor: 'pointer' }}>
                            Back check number
                        </button>
                    </form>
                )}

                {error && <div className="error-msg">{error}</div>}
            </div>
        </div>
    );
};

export default ProfileModal;
