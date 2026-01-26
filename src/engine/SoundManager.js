export class SoundManager {
    constructor() {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        this.enabled = true;
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.3; // Lower master volume for subtlety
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
        gain.gain.linearRampToValueAtTime(vol, this.ctx.currentTime + 0.01); // Attack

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
        gain.gain.setValueAtTime(vol, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);

        // Lowpass filter for "swish" sound
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1000, this.ctx.currentTime);
        filter.frequency.linearRampToValueAtTime(100, this.ctx.currentTime + duration);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);
        noise.start();
    }

    playClick() {
        // "Glassy" high-end click
        this.playTone(2000, 'sine', 0.05, 0.05);
    }

    playChip() {
        // Ceramic chip clack
        this.playTone(1800, 'sine', 0.03, 0.05);
        setTimeout(() => this.playTone(2200, 'sine', 0.03, 0.03), 10);
    }

    playDeal() {
        // Card slide friction
        this.playNoise(0.2, 0.2);
    }

    playWin() {
        // Casino Chime (Major Triad)
        const now = this.ctx.currentTime;
        [523.25, 659.25, 783.99, 1046.50].forEach((freq, i) => { // C Major 7
            setTimeout(() => this.playTone(freq, 'sine', 0.6, 0.1), i * 80);
        });
    }

    playBust() {
        // Low "Womp"
        this.playTone(100, 'sawtooth', 0.4, 0.15);
        this.playTone(98, 'sine', 0.4, 0.2);
    }
}

export const soundManager = new SoundManager();
