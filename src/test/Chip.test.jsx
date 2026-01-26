import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Chip from '../components/Chip';

describe('Chip Component', () => {
    it('renders chip with correct value', () => {
        render(<Chip value={25} onClick={() => { }} />);
        expect(screen.getByText('₮25')).toBeInTheDocument();
    });

    it('calls onClick with correct value when clicked', async () => {
        const handleClick = vi.fn();
        const user = userEvent.setup();

        render(<Chip value={100} onClick={handleClick} />);

        await user.click(screen.getByText('₮100'));

        expect(handleClick).toHaveBeenCalledWith(100);
        expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it('applies selected styles when selected prop is true', () => {
        const { container } = render(<Chip value={5} onClick={() => { }} selected={true} />);
        const chip = container.querySelector('.chip');

        expect(chip).toHaveStyle({ transform: 'translateY(-10px) scale(1.1)' });
    });

    it('renders all chip values correctly', () => {
        const values = [5, 25, 100, 500];

        values.forEach(value => {
            const { unmount } = render(<Chip value={value} onClick={() => { }} />);
            expect(screen.getByText(`₮${value}`)).toBeInTheDocument();
            unmount();
        });
    });
});
