// Sound Manager - Handle game sounds
import { settingsManager } from './settingsManager';

class SoundManager {
    constructor() {
        this.sounds = {};
        this.loadSounds();
    }

    loadSounds() {
        // Define sound effects
        this.soundPaths = {
            cardFlip: '/sounds/card-flip.mp3',
            chipPlace: '/sounds/chip-place.mp3',
            win: '/sounds/win.mp3',
            lose: '/sounds/lose.mp3',
            buttonClick: '/sounds/click.mp3',
        };

        // Preload sounds (optional - can load on demand)
        // For now, we'll create Audio objects on demand
    }

    play(soundName) {
        if (!settingsManager.get('sound')) return; // Respect settings

        try {
            const path = this.soundPaths[soundName];
            if (!path) {
                console.warn(`Sound "${soundName}" not found`);
                return;
            }

            const audio = new Audio(path);
            audio.volume = 0.5; // Adjust volume
            audio.play().catch(err => {
                console.warn('Audio play failed:', err);
            });
        } catch (error) {
            console.error('Failed to play sound:', error);
        }
    }

    vibrate(pattern = [10]) {
        if (!settingsManager.get('vibration')) return;

        if ('vibrate' in navigator) {
            navigator.vibrate(pattern);
        }
    }
}

export const soundManager = new SoundManager();
