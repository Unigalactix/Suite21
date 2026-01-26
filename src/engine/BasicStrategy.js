// Basic Strategy Chart (H17 / S17 variants can be added, assuming S17 for now)
// H=Hit, S=Stand, D=Double, P=Split

export const getOptimalMove = (playerHand, dealerUpCard) => {
    // 1. Check for Pairs (Split logic)
    if (playerHand.length === 2 && playerHand[0].rank === playerHand[1].rank) {
        // ... (We can implement full split logic later if splits are supported in engine)
        // For simplified MVP without splits, we treat them as hard/soft totals.
        // But design report mentioned splits. Engine doesn't seem to support split yet actions.
        // We will stick to Hard/Soft/Double logic for now.
    }

    // Calculate totals
    let total = 0;
    let aces = 0;
    playerHand.forEach(c => {
        let val = 0;
        if (['J', 'Q', 'K'].includes(c.rank)) val = 10;
        else if (c.rank === 'A') { val = 11; aces++; }
        else val = parseInt(c.rank);
        total += val;
    });

    while (total > 21 && aces > 0) {
        total -= 10;
        aces--;
    }

    const isSoft = aces > 0;

    // Dealer Card Value
    let dVal = 0;
    if (['J', 'Q', 'K'].includes(dealerUpCard.rank)) dVal = 10;
    else if (dealerUpCard.rank === 'A') dVal = 11;
    else dVal = parseInt(dealerUpCard.rank);

    // --- LOGIC ---

    // Surrender? (Not supported yet)

    // Soft Totals
    if (isSoft) {
        if (total >= 20) return 'S'; // A,9+
        if (total === 19) { // A,8
            return (dVal === 6) ? 'D' : 'S';
        }
        if (total === 18) { // A,7
            if ([2, 7, 8].includes(dVal)) return 'S';
            if ([3, 4, 5, 6].includes(dVal)) return 'D';
            return 'H'; // 9, 10, A
        }
        if (total === 17) return ([3, 4, 5, 6].includes(dVal)) ? 'D' : 'H';
        if (total === 16 || total === 15) return ([4, 5, 6].includes(dVal)) ? 'D' : 'H';
        if (total === 14 || total === 13) return ([5, 6].includes(dVal)) ? 'D' : 'H';
    }

    // Hard Totals
    if (total >= 17) return 'S';
    if (total >= 13 && total <= 16) {
        return (dVal >= 2 && dVal <= 6) ? 'S' : 'H';
    }
    if (total === 12) {
        return (dVal >= 4 && dVal <= 6) ? 'S' : 'H';
    }
    if (total === 11) return 'D';
    if (total === 10) return (dVal < 10) ? 'D' : 'H';
    if (total === 9) return (dVal >= 3 && dVal <= 6) ? 'D' : 'H';

    return 'H'; // 8 or less
};

export const getFeedback = (playerMove, optimalMove) => {
    if (playerMove === optimalMove) return { correct: true, msg: "Perfect" };

    // Nuance: If optimal was Double but we Hit, it's a minor error.
    // If optimal was Stand and we Hit (and bust), it's a major error.

    if (optimalMove === 'D' && playerMove === 'H') return { correct: false, severity: 'minor', msg: "Missed Double" };
    if (optimalMove === 'S' && playerMove === 'H') return { correct: false, severity: 'major', msg: "Should have Stood" };
    if (optimalMove === 'H' && playerMove === 'S') return { correct: false, severity: 'major', msg: "Should have Hit" };

    return { correct: false, severity: 'major', msg: `Best play: ${optimalMove}` };
}
