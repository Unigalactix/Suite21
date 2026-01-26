import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Controls from '../components/Controls';

describe('Controls Component', () => {
    it('renders DEAL button when gameState is IDLE', () => {
        render(
            <Controls
                gameState="IDLE"
                onDeal={() => { }}
                onHit={() => { }}
                onStand={() => { }}
            />
        );

        expect(screen.getByText('DEAL')).toBeInTheDocument();
    });

    it('renders AGAIN button when gameState is RESOLUTION', () => {
        render(
            <Controls
                gameState="RESOLUTION"
                onDeal={() => { }}
                onReset={() => { }}
                onHit={() => { }}
                onStand={() => { }}
            />
        );

        expect(screen.getByText('AGAIN')).toBeInTheDocument();
    });

    it('renders HIT and STAND buttons when gameState is PLAYING', () => {
        render(
            <Controls
                gameState="PLAYING"
                onHit={() => { }}
                onStand={() => { }}
                onDeal={() => { }}
            />
        );

        expect(screen.getByText('HIT')).toBeInTheDocument();
        expect(screen.getByText('STAND')).toBeInTheDocument();
    });

    it('calls onHit when HIT button is clicked', async () => {
        const handleHit = vi.fn();
        const user = userEvent.setup();

        render(
            <Controls
                gameState="PLAYING"
                onHit={handleHit}
                onStand={() => { }}
                onDeal={() => { }}
            />
        );

        await user.click(screen.getByText('HIT'));
        expect(handleHit).toHaveBeenCalledTimes(1);
    });

    it('calls onReset when AGAIN button is clicked', async () => {
        const handleReset = vi.fn();
        const user = userEvent.setup();

        render(
            <Controls
                gameState="RESOLUTION"
                onReset={handleReset}
                onDeal={() => { }}
                onHit={() => { }}
                onStand={() => { }}
            />
        );

        await user.click(screen.getByText('AGAIN'));
        expect(handleReset).toHaveBeenCalledTimes(1);
    });

    it('shows DOUBLE button when canDouble is true', () => {
        render(
            <Controls
                gameState="PLAYING"
                onHit={() => { }}
                onStand={() => { }}
                onDeal={() => { }}
                onDouble={() => { }}
                canDouble={true}
            />
        );

        expect(screen.getByText('DOUBLE')).toBeInTheDocument();
    });
});
