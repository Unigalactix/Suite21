export class SoundManager {
    constructor() {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        this.enabled = true;
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.15; // Much quieter master volume
        this.masterGain.connect(this.ctx.destination);
    }

    ensureContext() {
        if (this.ctx.state === 'suspended') this.ctx.resume();
    }

    playTone(freq, type, duration, vol = 0.1, ramp = true) {
        if (!this.enabled) return;
        this.ensureContext();

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

        gain.gain.setValueAtTime(0, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(vol, this.ctx.currentTime + 0.005); // Faster soft attack

        if (ramp) {
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration); // Decay
        } else {
            gain.gain.setValueAtTime(vol, this.ctx.currentTime + duration - 0.01);
            gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + duration);
        }

        osc.connect(gain);
        gain.connect(this.masterGain);

        osc.start();
        osc.stop(this.ctx.currentTime + duration);
    }

    playNoise(duration, vol = 0.1) {
        const bufferSize = this.ctx.sampleRate * duration;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(vol * 0.5, this.ctx.currentTime); // Softer noise
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);

        // Lowpass filter for "swish" sound
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(800, this.ctx.currentTime); // Lower filter for "heavier" card stock sound
        filter.frequency.linearRampToValueAtTime(100, this.ctx.currentTime + duration);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);
        noise.start();
    }

    playClick() {
        // Soft "Pop" (Wood block style)
        this.playTone(600, 'sine', 0.05, 0.2);
    }

    playChip() {
        // Heavier clay chip sound
        // Two tones, quick succession, lower pitch
        this.playTone(1200, 'sine', 0.02, 0.1);
        setTimeout(() => this.playTone(1400, 'sine', 0.02, 0.08), 15);
    }

    playDeal() {
        // Smooth card friction
        this.playNoise(0.15, 0.3);
    }

    playWin() {
        // Elegant chord (Major 9th), very soft
        const now = this.ctx.currentTime;
        // C4, E4, G4, B4, D5 (C Major 9)
        [261.63, 329.63, 392.00, 493.88, 587.33].forEach((freq, i) => {
            setTimeout(() => this.playTone(freq, 'sine', 0.8, 0.15), i * 60);
        });
    }

    playBust() {
        // Subtle low thud, not a cartoon "womp"
        this.playTone(60, 'triangle', 0.3, 0.4);
    }
}

export const soundManager = new SoundManager();
