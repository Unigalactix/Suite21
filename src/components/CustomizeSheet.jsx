import React, { useState } from 'react';
import PropTypes from 'prop-types';
import {
    FACE_STYLES, BACK_STYLES, THEMES, CHIP_STYLES, CHIP_VALUES,
} from '../utils/stylePrefs';
import './CustomizeSheet.css';

/**
 * Customization sheet in the style of modern mobile blackjack menus:
 * a tile grid (Faces / Backs / Themes / Chips) opening option grids
 * with live previews. Choices persist on-device.
 */
const TILES = [
    { id: 'faces', name: 'Faces', icon: '🂡' },
    { id: 'backs', name: 'Backs', icon: '🂠' },
    { id: 'themes', name: 'Themes', icon: '●' },
    { id: 'chips', name: 'Chips', icon: '◉' },
];

const CustomizeSheet = ({ prefs, onChange, onClose }) => {
    const [section, setSection] = useState(null);

    const pick = (key, id) => onChange({ ...prefs, [key]: id });

    return (
        <div className="customize-backdrop" onClick={onClose} role="presentation">
            <div
                className="customize-sheet"
                onClick={(e) => e.stopPropagation()}
                role="dialog"
                aria-label="Customize cards and chips"
            >
                <div className="customize-header">
                    {section ? (
                        <button type="button" className="customize-back" onClick={() => setSection(null)} aria-label="Back">‹</button>
                    ) : (
                        <span className="customize-spacer" />
                    )}
                    <div className="customize-title">
                        {section ? TILES.find((t) => t.id === section).name : 'Customize'}
                    </div>
                    <button type="button" className="customize-close" onClick={onClose} aria-label="Close">✕</button>
                </div>

                {!section && (
                    <div className="customize-tiles">
                        {TILES.map((tile) => (
                            <button
                                key={tile.id}
                                type="button"
                                className="customize-tile"
                                onClick={() => setSection(tile.id)}
                            >
                                <span className="customize-tile-icon" aria-hidden="true">{tile.icon}</span>
                                <span>{tile.name}</span>
                            </button>
                        ))}
                    </div>
                )}

                {section === 'faces' && (
                    <div className="customize-grid">
                        {FACE_STYLES.map((face) => (
                            <button
                                key={face.id}
                                type="button"
                                className={`customize-option${prefs.face === face.id ? ' is-selected' : ''}`}
                                onClick={() => pick('face', face.id)}
                            >
                                <span className="preview-card" style={{ background: face.bg, fontFamily: face.font }}>
                                    <span style={{ color: face.black }}>K</span>
                                    <span style={{ color: face.red }}>♥</span>
                                </span>
                                <span className="customize-option-name">{face.name}</span>
                            </button>
                        ))}
                    </div>
                )}

                {section === 'backs' && (
                    <div className="customize-grid">
                        {BACK_STYLES.map((back) => (
                            <button
                                key={back.id}
                                type="button"
                                className={`customize-option${prefs.back === back.id ? ' is-selected' : ''}`}
                                onClick={() => pick('back', back.id)}
                            >
                                <span className="preview-card preview-back" style={{ background: back.bg }}>
                                    <span style={{ color: back.accent }}>✳</span>
                                </span>
                                <span className="customize-option-name">{back.name}</span>
                            </button>
                        ))}
                    </div>
                )}

                {section === 'themes' && (
                    <div className="customize-grid">
                        {THEMES.map((theme) => (
                            <button
                                key={theme.id}
                                type="button"
                                className={`customize-option${prefs.theme === theme.id ? ' is-selected' : ''}`}
                                onClick={() => pick('theme', theme.id)}
                            >
                                <span className="preview-theme" style={{ background: theme.bg }}>
                                    <span className="preview-theme-panel" style={{ background: theme.panel }} />
                                </span>
                                <span className="customize-option-name">{theme.name}</span>
                            </button>
                        ))}
                    </div>
                )}

                {section === 'chips' && (
                    <div className="customize-grid customize-grid-wide">
                        {CHIP_STYLES.map((style) => (
                            <button
                                key={style.id}
                                type="button"
                                className={`customize-option${prefs.chips === style.id ? ' is-selected' : ''}`}
                                onClick={() => pick('chips', style.id)}
                            >
                                <span className="preview-chips">
                                    {CHIP_VALUES.slice(0, 4).map((value) => (
                                        <span
                                            key={value}
                                            className="preview-chip"
                                            style={{ background: style.colors[value] }}
                                        >
                                            {value}
                                        </span>
                                    ))}
                                </span>
                                <span className="customize-option-name">{style.name}</span>
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

CustomizeSheet.propTypes = {
    prefs: PropTypes.object.isRequired,
    onChange: PropTypes.func.isRequired,
    onClose: PropTypes.func.isRequired,
};

export default CustomizeSheet;
