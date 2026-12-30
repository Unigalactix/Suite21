/**
 * Card / chip / theme customization, persisted on-device.
 * Options are original designs (names and artwork are our own).
 */

export const FACE_STYLES = [
    { id: 'classic', name: 'Classic', bg: '#ffffff', red: '#e5484d', black: '#17181c', font: 'Georgia, serif' },
    { id: 'minimal', name: 'Minimal', bg: '#f7f7f5', red: '#111111', black: '#111111', font: 'system-ui, sans-serif' },
    { id: 'royal', name: 'Royal Gold', bg: '#fffaf0', red: '#b8860b', black: '#3a2c07', font: 'Georgia, serif' },
    { id: 'neon', name: 'Neon', bg: '#10131c', red: '#ff4d8d', black: '#4dd8ff', font: 'system-ui, sans-serif' },
    { id: 'mint', name: 'Mint', bg: '#eefaf3', red: '#d6455a', black: '#14532d', font: 'Georgia, serif' },
    { id: 'midnight', name: 'Midnight', bg: '#171a26', red: '#ff7a7a', black: '#e8eaf2', font: 'Georgia, serif' },
];

export const BACK_STYLES = [
    { id: 'crimson', name: 'Crimson', bg: '#e5484d', accent: '#ffffff' },
    { id: 'sapphire', name: 'Sapphire', bg: '#2456d6', accent: '#ffffff' },
    { id: 'emerald', name: 'Emerald', bg: '#0e7a4d', accent: '#ffe9bd' },
    { id: 'onyx', name: 'Onyx Gold', bg: '#17181c', accent: '#d4af37' },
    { id: 'violet', name: 'Violet', bg: '#6d3bd1', accent: '#ffffff' },
    { id: 'sunset', name: 'Sunset', bg: '#e8730c', accent: '#fff3e0' },
];

export const THEMES = [
    { id: 'midnight', name: 'Midnight', bg: '#000000', panel: '#17181c', text: '#ffffff' },
    { id: 'casino', name: 'Casino Green', bg: '#062e1d', panel: '#0b3d27', text: '#ffffff' },
    { id: 'royal', name: 'Royal Purple', bg: '#1b1035', panel: '#27184d', text: '#ffffff' },
    { id: 'crimson', name: 'Crimson Room', bg: '#2b0a10', panel: '#3d1018', text: '#ffffff' },
    { id: 'slate', name: 'Slate', bg: '#14181d', panel: '#1f262e', text: '#ffffff' },
];

export const CHIP_STYLES = [
    {
        id: 'classic', name: 'Classic',
        colors: { 5: '#22a06b', 10: '#1c9bd8', 25: '#5b5bd6', 50: '#d63384', 100: '#e8730c', 500: '#7c3aed' },
    },
    {
        id: 'pastel', name: 'Pastel',
        colors: { 5: '#7fd8b4', 10: '#8ecdf0', 25: '#a5a5f5', 50: '#f2a0c4', 100: '#f5b97f', 500: '#c4a5f5' },
    },
    {
        id: 'neon', name: 'Neon',
        colors: { 5: '#00e676', 10: '#00b0ff', 25: '#651fff', 50: '#ff4081', 100: '#ff9100', 500: '#d500f9' },
    },
    {
        id: 'gold', name: 'Gold Rush',
        colors: { 5: '#8a6d1f', 10: '#a8842a', 25: '#c09a35', 50: '#d4af37', 100: '#e6c65c', 500: '#f5d97e' },
    },
];

export const CHIP_VALUES = [5, 10, 25, 50, 100, 500];

const KEY = 'suite21_style_prefs';
const DEFAULTS = { face: 'classic', back: 'crimson', theme: 'midnight', chips: 'classic' };

export function loadStylePrefs() {
    try {
        return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
    } catch {
        return { ...DEFAULTS };
    }
}

export function saveStylePrefs(prefs) {
    try {
        localStorage.setItem(KEY, JSON.stringify(prefs));
    } catch {
        // storage unavailable; prefs just won't persist
    }
}

export const faceById = (id) => FACE_STYLES.find((f) => f.id === id) || FACE_STYLES[0];
export const backById = (id) => BACK_STYLES.find((b) => b.id === id) || BACK_STYLES[0];
export const themeById = (id) => THEMES.find((t) => t.id === id) || THEMES[0];
export const chipsById = (id) => CHIP_STYLES.find((c) => c.id === id) || CHIP_STYLES[0];
