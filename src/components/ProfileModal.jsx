import React, { useState } from 'react';
import { soundManager } from '../engine/SoundManager';
import { getProfile } from '../supabaseClient';
import './ProfileModal.css';

const ProfileModal = ({ onJoin }) => {
    const [step, setStep] = useState(1); // 1: Phone, 2: Username (if new)
    const [phone, setPhone] = useState('');
    const [username, setUsername] = useState('');
    const [avatar, setAvatar] = useState('😎');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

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
                soundManager.playClick();
                onJoin(cleanPhone, null); // Null username means "use existing" or "skip creation"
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

    const handleRegister = async (e) => {
        e.preventDefault();
        if (username.length < 2) {
            setError("Username too short");
            return;
        }
        const cleanPhone = phone.replace(/\D/g, '');

        setLoading(true);
        try {
            soundManager.playClick();
            await onJoin(cleanPhone, username, avatar);
        } catch (err) {
            console.error("Login Error:", err);
            setError(`Error: ${err.message} ${err.details || ''} ${err.hint || ''}`);
            setLoading(false);
        }
    };


    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <h2>{step === 1 ? 'Login / Sign Up' : 'Create Persona'}</h2>
                <p>{step === 1 ? 'Enter phone number to identify yourself.' : 'Choose a display name for the table.'}</p>

                {step === 1 ? (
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
                    </form>
                ) : (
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
                        <button type="submit" disabled={loading} className="big-btn">
                            {loading ? 'CREATING...' : 'JOIN TABLE'}
                        </button>
                    </form>
                )}

                {error && <div className="error-msg">{error}</div>}
            </div>
        </div>
    );
};

export default ProfileModal;
