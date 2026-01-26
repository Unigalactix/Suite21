import { describe, it, expect } from 'vitest';
import { BlackjackEngine } from '../engine/BlackjackEngine';

describe('BlackjackEngine', () => {
    it('should create a shuffled deck of 52 cards', () => {
        const engine = new BlackjackEngine();
        expect(engine.deck.length).toBe(52);
    });

    it('should correctly identify blackjack', () => {
        const engine = new BlackjackEngine();
        const blackjackHand = [
            { rank: 'A', suit: '♠' },
            { rank: 'K', suit: '♥' }
        ];

        expect(engine.checkBlackjack(blackjackHand)).toBe(true);
    });

    it('should not identify regular 21 as blackjack', () => {
        const engine = new BlackjackEngine();
        const regularHand = [
            { rank: '7', suit: '♠' },
            { rank: '7', suit: '♥' },
            { rank: '7', suit: '♦' }
        ];

        expect(engine.checkBlackjack(regularHand)).toBe(false);
    });

    it('should calculate score correctly for Ace (soft 17)', () => {
        const engine = new BlackjackEngine();
        const hand = [
            { rank: 'A', suit: '♠' },
            { rank: '6', suit: '♥' }
        ];

        const score = engine.calculateScore(hand);
        expect(score.total).toBe(17);
        expect(score.soft).toBe(true); // Ace counted as 11
    });

    it('should calculate score correctly when busting', () => {
        const engine = new BlackjackEngine();
        const hand = [
            { rank: 'K', suit: '♠' },
            { rank: 'Q', suit: '♥' },
            { rank: '5', suit: '♦' }
        ];

        const score = engine.calculateScore(hand);
        expect(score.total).toBeGreaterThan(21);
    });

    it('should handle Ace as 1 when 11 would bust', () => {
        const engine = new BlackjackEngine();
        const hand = [
            { rank: 'K', suit: '♠' },
            { rank: '9', suit: '♥' },
            { rank: 'A', suit: '♦' }
        ];

        const score = engine.calculateScore(hand);
        expect(score.total).toBe(20); // K(10) + 9 + A(1)
    });
});
