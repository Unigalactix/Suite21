import React from 'react';
import { soundManager } from '../engine/SoundManager';

const Chip = ({ value, onClick, selected }) => {
    const handleClick = () => {
        soundManager.playChip();
        onClick(value);
    }

    // Monochrome Chips
    const styles = {
        5: { border: '1px solid #333', bg: '#000', text: '#666' },
        25: { border: '1px solid #666', bg: '#000', text: '#888' },
        100: { border: '1px solid #FFF', bg: '#000', text: '#FFF' },
        500: { border: '4px solid #FFF', bg: '#FFF', text: '#000' }
    }[value] || { border: '1px solid #333', bg: '#000', text: '#FFF' };

    return (
        <div
            onClick={handleClick}
            style={{
                width: '50px',
                height: '50px',
                borderRadius: '50%',
                backgroundColor: styles.bg,
                border: styles.border,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: styles.text,
                fontWeight: '500',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.8rem',
                cursor: 'pointer',
                transform: selected ? 'translateY(-10px)' : 'none',
                marginBottom: selected ? '10px' : '0',
                transition: 'all 0.2s',
            }}
        >
            {value}
        </div>
    );
};

export default Chip;
