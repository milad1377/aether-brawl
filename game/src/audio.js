// Aether Brawl — every sound is synthesised with WebAudio: no sound files.
// A tiny bass-and-hat loop runs under the fight; hits, blocks, jumps and
// specials are short oscillator/noise bursts. Audio starts on the first
// user gesture, as browsers require.

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.musicGain = null;
    this.muted = false;
    this.musicTimer = null;
    this.step = 0;
  }

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return;
    }
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    this.ctx = new Ctx();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = 0.16;
    this.musicGain.connect(this.master);
    this.startMusic();
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.5;
    return this.muted;
  }

  tone(freq, dur, type, vol, slideTo) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  noise(dur, vol, lowpass) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const g = this.ctx.createGain();
    g.gain.value = vol;
    src.connect(filter);
    filter.connect(g);
    g.connect(this.master);
    src.start(t);
  }

  play(name) {
    if (!this.ctx) return;
    switch (name) {
      case 'punch':
        this.noise(0.09, 0.5, 900);
        this.tone(170, 0.1, 'sine', 0.5, 70);
        break;
      case 'kick':
        this.noise(0.14, 0.55, 600);
        this.tone(120, 0.16, 'sine', 0.55, 45);
        break;
      case 'block':
        this.tone(620, 0.07, 'square', 0.16, 420);
        this.noise(0.05, 0.2, 3200);
        break;
      case 'jump':
        this.noise(0.12, 0.14, 1400);
        this.tone(300, 0.12, 'sine', 0.12, 620);
        break;
      case 'fireball':
        this.tone(520, 0.28, 'sawtooth', 0.16, 180);
        this.noise(0.2, 0.16, 1800);
        break;
      case 'ko':
        this.noise(0.5, 0.7, 420);
        this.tone(90, 0.5, 'sine', 0.7, 28);
        break;
      case 'fight':
        this.tone(440, 0.09, 'square', 0.22);
        this.tone(660, 0.16, 'square', 0.22);
        break;
      case 'win':
        [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => this.tone(f, 0.22, 'triangle', 0.25), i * 110));
        break;
      case 'select':
        this.tone(740, 0.07, 'triangle', 0.2);
        break;
      case 'denied':
        this.tone(180, 0.12, 'square', 0.16, 120);
        break;
      default:
        break;
    }
  }

  // A slow dusk groove: root notes on the bass, a hat tick, a high sparkle.
  startMusic() {
    if (this.musicTimer || !this.ctx) return;
    const roots = [110, 98, 87.3, 130.8];
    this.musicTimer = setInterval(() => {
      if (!this.ctx || this.muted) return;
      const root = roots[this.step % roots.length];
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = root;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.5, t + 0.05);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.7);
      osc.connect(g);
      g.connect(this.musicGain);
      osc.start(t);
      osc.stop(t + 0.75);
      if (this.step % 2 === 1) {
        const hat = this.ctx.createBufferSource();
        const len = Math.floor(this.ctx.sampleRate * 0.03);
        const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
        hat.buffer = buf;
        const hp = this.ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 6000;
        const hg = this.ctx.createGain();
        hg.gain.value = 0.25;
        hat.connect(hp);
        hp.connect(hg);
        hg.connect(this.musicGain);
        hat.start(t);
      }
      if (this.step % 8 === 6) {
        const osc2 = this.ctx.createOscillator();
        const g2 = this.ctx.createGain();
        osc2.type = 'sine';
        osc2.frequency.value = root * 4;
        g2.gain.setValueAtTime(0.0001, t);
        g2.gain.exponentialRampToValueAtTime(0.14, t + 0.04);
        g2.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
        osc2.connect(g2);
        g2.connect(this.musicGain);
        osc2.start(t);
        osc2.stop(t + 0.55);
      }
      this.step += 1;
    }, 340);
  }
}
