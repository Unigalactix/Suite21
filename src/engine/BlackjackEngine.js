export const SUITS = ['♠', '♥', '♣', '♦'];
export const RANKS = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];

export class BlackjackEngine {
    constructor() {
        this.deck = [];
        this.seats = [
            { id: 'player', type: 'human', hand: [], bet: 0, bankroll: 1000, status: 'IDLE' }, // You
            { id: 'bot1', type: 'bot', name: 'Bot 1', hand: [], bet: 0, bankroll: 1000, status: 'IDLE' },
            { id: 'bot2', type: 'bot', name: 'Bot 2', hand: [], bet: 0, bankroll: 1000, status: 'IDLE' }
        ];
        this.dealerHand = [];
        this.turnIndex = 0; // 0 = Player, 1 = Bot1, etc.
        this.gameState = 'BETTING'; // BETTING, DEALING, PLAYING, DEALER_TURN, RESOLUTION
    }

    setupDeck() {
        let deck = [];
        for (const suit of SUITS) {
            for (const rank of RANKS) {
                let value = parseInt(rank);
                if (['J', 'Q', 'K'].includes(rank)) value = 10;
                if (rank === 'A') value = 11;
                deck.push({ suit, rank, value, id: `${rank}${suit}-${Math.random()}` });
            }
        }
        // Simple shuffle
        for (let i = deck.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [deck[i], deck[j]] = [deck[j], deck[i]];
        }
        this.deck = deck;
    }

    drawCard(hidden = false) {
        if (this.deck.length === 0) this.setupDeck();
        const card = this.deck.pop();
        return { ...card, hidden };
    }

    // Calculate value
    calculateHandValue(hand) {
        let total = 0;
        let aces = 0;
        for (const card of hand) {
            if (card.hidden) continue;
            total += card.value;
            if (card.rank === 'A') aces++;
        }
        while (total > 21 && aces > 0) {
            total -= 10;
            aces--;
        }
        const isSoft = aces > 0;
        const isBust = total > 21;
        const isBlackjack = hand.length === 2 && total === 21;
        return { total, isSoft, isBust, isBlackjack };
    }

    // Bot Logic
    getBotAction(hand, dealerUpCard) {
        const { total } = this.calculateHandValue(hand);
        if (total < 17) return 'HIT';
        return 'STAND';
    }
}
