import React, { useState, useEffect } from 'react';
import './GestureHints.css';

const GestureHints = () => {
    const [show, setShow] = useState(false);

    useEffect(() => {
        const handsPlayed = parseInt(localStorage.getItem('suite21_hands_played') || '0');

        // Show hints for first 3 hands
        if (handsPlayed < 3) {
            setShow(true);

            // Auto-hide after 5 seconds
            const timer = setTimeout(() => {
                setShow(false);
            }, 5000);

            return () => clearTimeout(timer);
        }
    }, []);

    if (!show) return null;

    return (
        <div className="gesture-hints">
            <div className="hint hint-left">
                ← Swipe to Stand
            </div>
            <div className="hint hint-right">
                Swipe to Hit →
            </div>
        </div>
    );
};

export default GestureHints;
