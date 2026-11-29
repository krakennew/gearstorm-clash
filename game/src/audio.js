// Gearstorm Clash — synthesized sound effects (WebAudio, no assets).
// One clear job: every sound the game makes, built from oscillators and
// filtered noise so the entry needs no audio files at all.

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  // Browsers only allow audio after a user gesture; call from keydown.
  unlock() {
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        this.ctx = new AC();
      }
      if (this.ctx.state === 'suspended') void this.ctx.resume();
    } catch {
      this.ctx = null;
    }
  }

  _tone(freq, dur, type, vol, slideTo) {
    if (!this.ctx || !this.enabled) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
      gain.gain.setValueAtTime(vol, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    } catch { /* sound is cosmetic; never break the game */ }
  }

  _noise(dur, vol, filterFreq) {
    if (!this.ctx || !this.enabled) return;
    try {
      const t = this.ctx.currentTime;
      const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = filterFreq;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(vol, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
      src.connect(filter).connect(gain).connect(this.ctx.destination);
      src.start(t);
    } catch { /* cosmetic */ }
  }

  jab() { this._noise(0.07, 0.5, 900); this._tone(160, 0.08, 'sine', 0.4, 70); }
  sweep() { this._noise(0.16, 0.45, 500); this._tone(120, 0.14, 'triangle', 0.35, 60); }
  uppercut() { this._tone(220, 0.18, 'sawtooth', 0.25, 520); this._noise(0.12, 0.4, 1400); }
  projectile() { this._tone(880, 0.22, 'square', 0.16, 180); this._noise(0.2, 0.25, 2400); }
  super() { this._tone(110, 0.5, 'sawtooth', 0.35, 880); this._noise(0.45, 0.4, 3000); }
  block() { this._tone(1400, 0.06, 'square', 0.2, 900); this._noise(0.05, 0.3, 3200); }
  jump() { this._tone(300, 0.1, 'sine', 0.18, 520); }
  ko() { this._tone(70, 0.7, 'sine', 0.6, 28); this._noise(0.5, 0.5, 300); }
  round() { this._tone(523, 0.12, 'triangle', 0.3); this._tone(784, 0.2, 'triangle', 0.3); }
}
