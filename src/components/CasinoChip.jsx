import React from 'react';
import PropTypes from 'prop-types';
import './CasinoChip.css';

/**
 * Real casino-style chip, drawn as SVG:
 * colored body, white edge spots around the rim, recessed inner inlay
 * with a dashed ring, denomination in the center, soft bevel shading.
 */
const CasinoChip = ({ value, color, size = 84, className = '' }) => {
    const spots = Array.from({ length: 8 }).map((_, i) => i * 45);
    const uid = React.useId().replace(/[^a-zA-Z0-9]/g, '');
    return (
        <span
            className={`casino-chip ${className}`}
            style={{ width: size, height: size }}
            aria-hidden="true"
        >
            <svg viewBox="0 0 100 100" width={size} height={size}>
                <defs>
                    <radialGradient id={`chip-shade-${uid}`} cx="38%" cy="32%" r="80%">
                        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.28" />
                        <stop offset="45%" stopColor="#ffffff" stopOpacity="0" />
                        <stop offset="100%" stopColor="#000000" stopOpacity="0.3" />
                    </radialGradient>
                </defs>
                {/* body */}
                <circle cx="50" cy="50" r="49" fill={color} />
                {/* white edge spots */}
                {spots.map((angle) => (
                    <rect
                        key={angle}
                        x="44.5"
                        y="1.5"
                        width="11"
                        height="15"
                        rx="2.5"
                        fill="#f7f5ef"
                        transform={`rotate(${angle} 50 50)`}
                    />
                ))}
                {/* rim ring */}
                <circle cx="50" cy="50" r="35.5" fill="none" stroke="#f7f5ef" strokeWidth="2.6" />
                {/* inner inlay */}
                <circle cx="50" cy="50" r="33" fill={color} />
                <circle
                    cx="50"
                    cy="50"
                    r="29.5"
                    fill="none"
                    stroke="#f7f5ef"
                    strokeWidth="1.6"
                    strokeDasharray="4.5 3.5"
                    opacity="0.85"
                />
                {/* bevel shading */}
                <circle cx="50" cy="50" r="49" fill={`url(#chip-shade-${uid})`} />
                {/* denomination */}
                <text
                    x="50"
                    y="51"
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="#ffffff"
                    fontWeight="700"
                    fontSize={String(value).length > 2 ? 21 : 25}
                    fontFamily="system-ui, sans-serif"
                    style={{ textShadow: '0 1px 3px rgba(0,0,0,0.45)' }}
                >
                    {value}
                </text>
            </svg>
        </span>
    );
};

CasinoChip.propTypes = {
    value: PropTypes.number.isRequired,
    color: PropTypes.string.isRequired,
    size: PropTypes.number,
    className: PropTypes.string,
};

export default CasinoChip;
