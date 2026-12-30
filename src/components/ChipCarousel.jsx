import React, { useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import { CHIP_VALUES } from '../utils/stylePrefs';
import CasinoChip from './CasinoChip';
import './ChipCarousel.css';

/**
 * Swipeable chip selector: scroll-snap row where the centered chip is
 * enlarged (the selected bet). Tapping the centered chip adds it to the
 * wager; tapping a side chip scrolls it to the center.
 */
const ChipCarousel = ({ colors, selected, onSelect, onAdd }) => {
    const trackRef = useRef(null);
    const itemRefs = useRef({});

    const scrollToValue = (value, smooth = true) => {
        itemRefs.current[value]?.scrollIntoView({
            behavior: smooth ? 'smooth' : 'auto',
            inline: 'center',
            block: 'nearest',
        });
    };

    useEffect(() => {
        scrollToValue(selected, false);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleScroll = () => {
        const track = trackRef.current;
        if (!track) return;
        const center = track.scrollLeft + track.clientWidth / 2;
        let best = selected;
        let bestDistance = Infinity;
        CHIP_VALUES.forEach((value) => {
            const el = itemRefs.current[value];
            if (!el) return;
            const elCenter = el.offsetLeft + el.offsetWidth / 2;
            const distance = Math.abs(elCenter - center);
            if (distance < bestDistance) {
                bestDistance = distance;
                best = value;
            }
        });
        if (best !== selected) onSelect(best);
    };

    return (
        <div className="chip-carousel-wrap">
            <div className="chip-carousel-pointer" aria-hidden="true">▾</div>
            <div className="chip-carousel" ref={trackRef} onScroll={handleScroll}>
                {CHIP_VALUES.map((value) => (
                    <button
                        key={value}
                        ref={(el) => { itemRefs.current[value] = el; }}
                        type="button"
                        className={`carousel-chip${value === selected ? ' is-selected' : ''}`}
                        aria-label={value === selected ? `Add ${value} to bet` : `Select ${value} chip`}
                        onClick={() => {
                            if (value === selected) {
                                if (navigator.vibrate) navigator.vibrate(10);
                                onAdd(value);
                            } else {
                                onSelect(value);
                                scrollToValue(value);
                            }
                        }}
                    >
                        <CasinoChip value={value} color={colors[value]} size={96} />
                    </button>
                ))}
            </div>
            <div className="chip-carousel-hint">Swipe to choose · tap chip to add to bet</div>
        </div>
    );
};

ChipCarousel.propTypes = {
    colors: PropTypes.object.isRequired,
    selected: PropTypes.number.isRequired,
    onSelect: PropTypes.func.isRequired,
    onAdd: PropTypes.func.isRequired,
};

export default ChipCarousel;
