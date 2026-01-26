// Daily Goals utilities

const STORAGE_PREFIX = 'suite21_goals';

const getTodayKey = (playerId) => {
    const dateStr = new Date().toISOString().slice(0, 10);
    return `${STORAGE_PREFIX}_${playerId}_${dateStr}`;
};

const createDefaultGoals = () => {
    return [
        {
            id: 'hands_10',
            title: 'Play 10 hands',
            type: 'hands',
            target: 10,
            progress: 0,
            reward: 50,
            completed: false,
            claimed: false,
        },
        {
            id: 'wins_5',
            title: 'Win 5 hands',
            type: 'wins',
            target: 5,
            progress: 0,
            reward: 75,
            completed: false,
            claimed: false,
        },
        {
            id: 'profit_200',
            title: 'Win ₮200 total',
            type: 'net',
            target: 200,
            progress: 0,
            reward: 100,
            completed: false,
            claimed: false,
        },
    ];
};

const loadToday = (playerId) => {
    if (!playerId) return { goals: [] };
    const key = getTodayKey(playerId);
    try {
        const raw = localStorage.getItem(key);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed.goals)) {
                return { goals: parsed.goals };
            }
        }
    } catch (e) {
        console.warn('Failed to load daily goals', e);
    }
    const goals = createDefaultGoals();
    try {
        localStorage.setItem(key, JSON.stringify({ goals }));
    } catch (e) {
        console.warn('Failed to init daily goals', e);
    }
    return { goals };
};

const saveToday = (playerId, goals) => {
    if (!playerId) return;
    const key = getTodayKey(playerId);
    try {
        localStorage.setItem(key, JSON.stringify({ goals }));
    } catch (e) {
        console.warn('Failed to save daily goals', e);
    }
};

export const getDailyGoals = (playerId) => {
    const { goals } = loadToday(playerId);
    return goals;
};

export const updateDailyGoalsOnRound = (playerId, roundSummary) => {
    if (!playerId || !roundSummary) return;
    const { goals } = loadToday(playerId);
    let changed = false;

    const updated = goals.map((g) => {
        if (g.completed) return g;
        let progress = g.progress || 0;

        if (g.type === 'hands') {
            progress += 1;
        } else if (g.type === 'wins') {
            if (roundSummary.result === 'WIN' || roundSummary.result === 'BLACKJACK') {
                progress += 1;
            }
        } else if (g.type === 'net') {
            if (typeof roundSummary.delta === 'number' && roundSummary.delta > 0) {
                progress += roundSummary.delta;
            }
        }

        const next = { ...g, progress };
        if (progress >= g.target) {
            next.progress = g.target;
            next.completed = true;
        }
        if (next.progress !== g.progress || next.completed !== g.completed) {
            changed = true;
        }
        return next;
    });

    if (changed) {
        saveToday(playerId, updated);
    }
};

export const claimDailyGoal = (playerId, goalId) => {
    if (!playerId || !goalId) return null;
    const { goals } = loadToday(playerId);
    let reward = 0;
    const updated = goals.map((g) => {
        if (g.id !== goalId) return g;
        if (!g.completed || g.claimed) return g;
        reward = g.reward || 0;
        return { ...g, claimed: true };
    });

    if (reward > 0) {
        saveToday(playerId, updated);
        return { reward, goals: updated };
    }

    return { reward: 0, goals };
};
