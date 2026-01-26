import React from 'react';

// Settings Manager - Persistent user preferences
class SettingsManager {
    constructor() {
        this.STORAGE_KEY = 'suite21_settings';
        this.defaults = {
            sound: true,
            vibration: true,
            soundPreset: 'balanced', // balanced | loud | subtle | silent
            theme: 'dark',
            hasSeenGuidedHand: false,
        };
        this.settings = this.load();
    }

    load() {
        try {
            const stored = localStorage.getItem(this.STORAGE_KEY);
            return stored ? { ...this.defaults, ...JSON.parse(stored) } : this.defaults;
        } catch (error) {
            console.error('Failed to load settings:', error);
            return this.defaults;
        }
    }

    save(newSettings) {
        try {
            this.settings = { ...this.settings, ...newSettings };
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.settings));
            return true;
        } catch (error) {
            console.error('Failed to save settings:', error);
            return false;
        }
    }

    get(key) {
        return this.settings[key];
    }

    set(key, value) {
        this.save({ [key]: value });
    }

    getAll() {
        return { ...this.settings };
    }
}

export const settingsManager = new SettingsManager();

// React hook for settings
export const useSettings = () => {
    const [settings, setSettings] = React.useState(settingsManager.getAll());

    const updateSetting = (key, value) => {
        settingsManager.set(key, value);
        setSettings(settingsManager.getAll());
    };

    return { settings, updateSetting };
};
