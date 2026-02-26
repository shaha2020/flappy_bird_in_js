export class SoundManager {
  constructor(config) {
    this.config = config;
    this.sounds = {};
    this.enabled = true;
    this.audioContext = null;
  }

  async load() {
    const audioConfig = this.config.audio || {};
    const keys = ['flap', 'point', 'hit', 'swoosh', 'die'];

    await Promise.all(keys.map(async (key) => {
      const src = audioConfig[key];
      if (!src) return;
      const audio = new Audio();
      audio.preload = 'auto';
      try {
        await new Promise((resolve, reject) => {
          audio.oncanplaythrough = () => resolve();
          audio.onerror = () => reject();
          audio.src = src;
        });
        this.sounds[key] = audio;
      } catch {
        this.sounds[key] = null;
      }
    }));
  }

  play(key) {
    if (!this.enabled) return;
    const audio = this.sounds[key];
    if (audio) {
      audio.currentTime = 0;
      audio.play().catch(() => {});
    } else {
      this.playFallback(key);
    }
  }

  playFallback(key) {
    try {
      if (!this.audioContext) {
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      }
      const ctx = this.audioContext;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.connect(gain);
      gain.connect(ctx.destination);

      const presets = {
        flap: { freq: 400, duration: 0.05 },
        point: { freq: 600, duration: 0.1 },
        hit: { freq: 150, duration: 0.2 },
        swoosh: { freq: 300, duration: 0.15 },
        die: { freq: 200, duration: 0.3 },
      };
      const p = presets[key] || presets.flap;

      osc.frequency.value = p.freq;
      osc.type = 'square';
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + p.duration);

      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + p.duration);
    } catch {}
  }

  toggle() {
    this.enabled = !this.enabled;
    return this.enabled;
  }
}
