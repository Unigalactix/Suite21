// Recent opponents / activity helpers

const STORAGE_PREFIX = 'suite21_recent_opponents';

const getKey = (playerId) => `${STORAGE_PREFIX}_${playerId}`;

export const addRecentOpponents = (playerId, opponents) => {
    if (!playerId || !Array.isArray(opponents) || opponents.length === 0) return;
    const key = getKey(playerId);
    let existing = [];
    try {
        const raw = localStorage.getItem(key);
        if (raw) existing = JSON.parse(raw) || [];
    } catch (e) {
        console.warn('Failed to load recent opponents', e);
    }

    const byId = new Map();
    existing.forEach((e) => {
        if (e && e.id) byId.set(e.id, e);
    });

    const now = Date.now();
    opponents.forEach((op) => {
        if (!op || !op.player_id) return;
        const prev = byId.get(op.player_id) || {};
        byId.set(op.player_id, {
            id: op.player_id,
            name: op.game_stats?.username || prev.name || 'Player',
            avatar: op.game_stats?.avatar || prev.avatar || '😎',
            lastPlayed: now,
        });
    });

    const merged = Array.from(byId.values()).sort((a, b) => (b.lastPlayed || 0) - (a.lastPlayed || 0)).slice(0, 20);
    try {
        localStorage.setItem(key, JSON.stringify(merged));
    } catch (e) {
        console.warn('Failed to save recent opponents', e);
    }
};

export const getRecentOpponents = (playerId) => {
    if (!playerId) return [];
    const key = getKey(playerId);
    try {
        const raw = localStorage.getItem(key);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
        console.warn('Failed to read recent opponents', e);
        return [];
    }
};
