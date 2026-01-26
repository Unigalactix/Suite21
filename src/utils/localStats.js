// Lightweight local per-stake stats (no schema changes)
// Stored per-player in localStorage: suite21_stakes_<playerId>

const KEY_PREFIX = 'suite21_stakes_';

export const addStakeResult = (playerId, minBet, { result, bet, delta }) => {
    if (!playerId || !minBet) return;
    try {
        const key = KEY_PREFIX + playerId;
        const raw = localStorage.getItem(key);
        const data = raw ? JSON.parse(raw) : {};
        const stakeKey = String(minBet);
        const current = data[stakeKey] || {
            hands: 0,
            wins: 0,
            losses: 0,
            pushes: 0,
            blackjacks: 0,
            totalBet: 0,
            netProfit: 0
        };

        current.hands += 1;
        current.totalBet += bet || 0;
        current.netProfit += delta || 0;

        if (result === 'WIN') current.wins += 1;
        else if (result === 'LOSE' || result === 'BUST') current.losses += 1;
        else if (result === 'PUSH') current.pushes += 1;
        else if (result === 'BLACKJACK') {
            current.blackjacks += 1;
            current.wins += 1;
        }

        data[stakeKey] = current;
        localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {
        console.warn('Failed to persist stake stats', e);
    }
};

export const getStakeSummary = (playerId) => {
    if (!playerId) return [];
    try {
        const raw = localStorage.getItem(KEY_PREFIX + playerId);
        if (!raw) return [];
        const data = JSON.parse(raw);
        return Object.entries(data).map(([stake, s]) => ({
            stake: Number(stake),
            ...s,
            winRate: s.hands > 0 ? Math.round((s.wins / s.hands) * 100) : 0
        })).sort((a, b) => a.stake - b.stake);
    } catch (e) {
        console.warn('Failed to read stake stats', e);
        return [];
    }
};
