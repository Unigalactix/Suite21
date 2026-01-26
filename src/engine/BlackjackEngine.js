export const SUITS = ['♠', '♥', '♣', '♦'];
export const RANKS = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];

export class BlackjackEngine {
    constructor() {
        this.deck = [];
        this.serverSeed = this.generateSeed();
        this.clientSeed = this.generateSeed();
    }

    generateSeed() {
        return Math.random().toString(36).substring(2, 15);
    }

    // Fisher-Yates shuffle with seeding (simplified for now, full PRNG in real impl)
    setupDeck() {
        let deck = [];
        for (const suit of SUITS) {
            for (const rank of RANKS) {
                let value = parseInt(rank);
                if (['J', 'Q', 'K'].includes(rank)) value = 10;
                if (rank === 'A') value = 11;
                deck.push({ suit, rank, value, id: `${rank}${suit}` });
            }
        }

        // Shuffle
        for (let i = deck.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [deck[i], deck[j]] = [deck[j], deck[i]];
        }

        this.deck = deck;
        return deck;
    }

    drawCard() {
        if (this.deck.length === 0) {
            this.setupDeck(); // Reshuffle if empty
        }
        return this.deck.pop();
    }

    calculateHandValue(hand) {
        let total = 0;
        let aces = 0;

        for (const card of hand) {
            total += card.value;
            if (card.rank === 'A') aces++;
        }

        // Adjust for aces
        while (total > 21 && aces > 0) {
            total -= 10;
            aces--;
        }

        const isSoft = aces > 0;
        const isBust = total > 21;
        const isBlackjack = hand.length === 2 && total === 21;

        return { total, isSoft, isBust, isBlackjack };
    }

    getBestAction(playerHand, dealerUpCard) {
        const { total, isSoft } = this.calculateHandValue(playerHand);

        // Very Basic Strategy Implementation
        if (total >= 17) return 'STAND';
        if (total <= 11) return 'HIT';
        if (dealerUpCard.value >= 7) return 'HIT'; // Dealer shows strength

        return 'STAND';
    }
}
