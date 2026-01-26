import React from 'react';
import { soundManager } from '../engine/SoundManager';

const Chip = ({ value, onClick, selected }) => {
    const handleClick = () => {
        soundManager.playChip();
        // Haptic feedback
        if (navigator.vibrate) {
            navigator.vibrate(10);
        }
        onClick(value);
    }

    //Metallic Gradient Chips
    const styles = {
        5: {
            bg: 'radial-gradient(circle at 30% 30%, #333, #111, #000)',
            border: '2px solid #222',
            text: '#666',
            shadow: '0 2px 4px rgba(0,0,0,0.5)'
        },
        25: {
            bg: 'radial-gradient(circle at 30% 30%, #555, #333, #111)',
            border: '2px solid #444',
            text: '#888',
            shadow: '0 2px 4px rgba(0,0,0,0.5)'
        },
        100: {
            bg: 'radial-gradient(circle at 30% 30%, #777, #444, #222)',
            border: '2px solid #666',
            text: '#FFF',
            shadow: '0 2px 6px rgba(0,0,0,0.6)'
        },
        500: {
            bg: 'radial-gradient(circle at 30% 30%, #FFD700, #FFA500, #FF8C00)',
            border: '3px solid #FFD700',
            text: '#000',
            shadow: '0 4px 12px rgba(255,215,0,0.4)'
        }
    }[value] || {
        bg: 'radial-gradient(circle at 30% 30%, #444, #222, #000)',
        border: '2px solid #333',
        text: '#FFF',
        shadow: '0 2px 4px rgba(0,0,0,0.5)'
    };

    return (
        <div
            className="chip"
            onClick={handleClick}
            style={{
                width: '60px',
                height: '60px',
                borderRadius: '50%',
                background: styles.bg,
                border: styles.border,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: styles.text,
                fontWeight: '700',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.9rem',
                cursor: 'pointer',
                transform: selected ? 'translateY(-10px) scale(1.1)' : 'scale(1)',
                marginBottom: selected ? '10px' : '0',
                transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                boxShadow: styles.shadow,
                textShadow: value === 500 ? 'none' : '0 1px 2px rgba(0,0,0,0.8)',
                willChange: 'transform',
            }}
        >
            ₮{value}
        </div>
    );
};

export default Chip;
