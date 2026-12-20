// Every sound is synthesised from the printer's vocabulary (brand book: Motion and sound).
// No audio files: nothing to download, nothing licensed.
type Name = 'tick' | 'click' | 'home' | 'layer' | 'done' | 'tumble' | 'pop';

class Sound {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private muted = false;
  private unlocked = false;
  private last: Record<string, number> = {};

  constructor() {
    if (typeof window === 'undefined') return;
    const unlock = () => {
      this.unlocked = true;
      this.ensure();
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);
    document.addEventListener('visibilitychange', () => {
      if (!this.ctx) return;
      if (document.hidden) this.ctx.suspend(); else this.ctx.resume();
    });
  }
  setMuted(m: boolean) { this.muted = m; }
  isMuted() { return this.muted; }

  private ensure() {
    if (this.ctx) return this.ctx;
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.063; // about -24 dB
    const comp = this.ctx.createDynamicsCompressor();
    this.master.connect(comp).connect(this.ctx.destination);
    return this.ctx;
  }

  private tone(freq: number, start: number, dur: number, type: OscillatorType, vol = 1, glideTo?: number) {
    const c = this.ctx!, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, start);
    if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, start + dur);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(vol, start + Math.min(0.006, dur / 4));
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    o.connect(g).connect(this.master!); o.start(start); o.stop(start + dur + 0.02);
  }
  private noise(start: number, dur: number, freq: number, vol = 1) {
    const c = this.ctx!, len = Math.max(1, Math.floor(c.sampleRate * dur));
    const buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const s = c.createBufferSource(); s.buffer = buf;
    const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 4;
    const g = c.createGain(); g.gain.value = vol;
    s.connect(f).connect(g).connect(this.master!); s.start(start);
  }

  play(name: Name) {
    if (this.muted || !this.unlocked) return;
    const now = performance.now();
    const gap = name === 'tick' ? 45 : name === 'layer' ? 30 : 60;
    if (now - (this.last[name] || 0) < gap) return;
    this.last[name] = now;
    const c = this.ensure(); if (!c) return;
    if (c.state === 'suspended') c.resume();
    const t = c.currentTime + 0.005;
    switch (name) {
      case 'tick': this.tone(2600 + Math.random() * 400, t, 0.018, 'square', 0.35); break; // stepper microstep
      case 'click': this.noise(t, 0.04, 900, 1.4); this.tone(180, t, 0.05, 'sine', 0.8); break; // extruder gear catching
      case 'home': this.tone(520, t, 0.09, 'triangle', 0.6, 780); this.tone(780, t + 0.08, 0.12, 'triangle', 0.5, 1040); break; // axes homing
      case 'layer': this.tone(1800 + Math.random() * 300, t, 0.012, 'square', 0.18); break;
      case 'done': [880, 1108.7, 1318.5].forEach((f, i) => this.tone(f, t + i * 0.11, 0.22, 'sine', 0.55)); break; // finish beep, musical
      case 'tumble': this.noise(t, 0.05, 420, 1.6); this.noise(t + 0.09, 0.05, 360, 1.2); break; // two wooden knocks
      case 'pop': this.tone(660, t, 0.07, 'sine', 0.6, 1320); break;
    }
  }
}

export const sound = new Sound();
