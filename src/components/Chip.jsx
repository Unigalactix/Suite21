import React from 'react';
import PropTypes from 'prop-types';
import './Chip.css';

const Chip = ({ value, onClick, selected = false }) => {
    const styles = {
        5: {
            bg: '#000',
            border: '2px solid #333',
            text: '#666'
        },
        25: {
            bg: '#000',
            border: '2px solid #555',
            text: '#888'
        },
        100: {
            bg: '#111',
            border: '2px solid #fff',
            text: '#fff'
        },
        500: {
            bg: 'var(--brand-gold)',
            border: '2px solid #fbbf24',
            text: '#000'
        }
    }[value] || {
        bg: '#000',
        border: '2px solid #333',
        text: '#fff'
    };

    const handleClick = () => {
        if (typeof navigator !== 'undefined' && navigator.vibrate) {
            navigator.vibrate(10);
        }
        onClick(value);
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
                transition: 'all var(--speed-base) cubic-bezier(0.4, 0, 0.2, 1)',
                textShadow: value === 500 ? 'none' : '0 1px 1px rgba(0,0,0,0.5)',
                willChange: 'transform',
            }}
        >
            ₮{value}
        </div>
    );
};

Chip.propTypes = {
    value: PropTypes.oneOf([5, 25, 100, 500]).isRequired,
    onClick: PropTypes.func.isRequired,
    selected: PropTypes.bool,
};

export default Chip;
