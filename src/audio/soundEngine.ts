import { Howler } from 'howler';
import { LightingMode } from '../store/useWorldStore';

/**
 * Self-contained procedural Web Audio + Howler master audio engine.
 * Generates warm, zero-404 synthesized soundscapes (railway station ambience,
 * coastal waves, birds, night crickets, Mumbai local train horn, building select chimes,
 * UI taps) while keeping audio strictly disabled until explicitly enabled by the user.
 */
class WorldSoundEngine {
  private ctx: AudioContext | null = null;
  private ambienceGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private noiseSource: AudioBufferSourceNode | null = null;
  private ambienceFilter: BiquadFilterNode | null = null;
  private ambientInterval: number | null = null;
  private enabled = false;
  private ambienceMuted = false;
  private sfxMuted = false;
  private lighting: LightingMode = 'day';

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.ambienceGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.ambienceGain.gain.value = 0;
      this.sfxGain.gain.value = 0.55;
      this.ambienceGain.connect(this.ctx.destination);
      this.sfxGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public syncState(enabled: boolean, ambienceMuted: boolean, sfxMuted: boolean, lighting: LightingMode) {
    this.enabled = enabled;
    this.ambienceMuted = ambienceMuted;
    this.sfxMuted = sfxMuted;
    this.lighting = lighting;

    Howler.mute(!enabled);

    if (!enabled) {
      if (this.ambienceGain && this.ctx) {
        this.ambienceGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.25);
      }
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx) return;

    this.startAmbienceLoop();

    if (this.ambienceGain) {
      const targetGain = ambienceMuted ? 0 : 0.08;
      this.ambienceGain.gain.setTargetAtTime(targetGain, ctx.currentTime, 0.4);
    }
    if (this.sfxGain) {
      this.sfxGain.gain.setTargetAtTime(sfxMuted ? 0 : 0.55, ctx.currentTime, 0.1);
    }
    if (this.ambienceFilter) {
      // Day: airy coastal breeze; Sunset: warm low wash; Night: soft deep harbour wave
      const freq = lighting === 'day' ? 520 : lighting === 'sunset' ? 400 : 280;
      this.ambienceFilter.frequency.setTargetAtTime(freq, ctx.currentTime, 0.8);
    }
  }

  private startAmbienceLoop() {
    if (!this.ctx || !this.ambienceGain || this.noiseSource) return;

    // Gentle ocean wave + breeze filtered pink-ish noise
    const bufferSize = this.ctx.sampleRate * 4;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.95 * b2 + white * 0.048;
      // Subtle slow wave swell
      const swell = 0.72 + 0.28 * Math.sin((i / this.ctx.sampleRate) * Math.PI * 0.5);
      data[i] = (b0 + b1 + b2) * 0.45 * swell;
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 480;

    src.connect(filter);
    filter.connect(this.ambienceGain);
    src.start();

    this.noiseSource = src;
    this.ambienceFilter = filter;

    // Occasional distant birds (day/sunset) or soft cricket pulse (night)
    this.ambientInterval = window.setInterval(() => {
      if (!this.enabled || this.ambienceMuted) return;
      if (this.lighting === 'night') {
        this.playCricketChirp();
      } else {
        this.playBirdChirp();
      }
    }, 4800);
  }

  private playBirdChirp() {
    const ctx = this.ctx;
    if (!ctx || !this.ambienceGain || Math.random() > 0.65) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    const base = 1800 + Math.random() * 700;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.25, now + 0.07);
    osc.frequency.exponentialRampToValueAtTime(base * 0.9, now + 0.14);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.06, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    osc.connect(g);
    g.connect(this.ambienceGain);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  private playCricketChirp() {
    const ctx = this.ctx;
    if (!ctx || !this.ambienceGain || Math.random() > 0.7) return;
    const now = ctx.currentTime;
    for (let i = 0; i < 3; i++) {
      const t = now + i * 0.06;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(3400, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.025, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
      osc.connect(g);
      g.connect(this.ambienceGain);
      osc.start(t);
      osc.stop(t + 0.05);
    }
  }

  public playUiClick() {
    if (!this.enabled || this.sfxMuted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.05);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  public playBuildingSelect() {
    if (!this.enabled || this.sfxMuted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, idx) => {
      const t = now + idx * 0.055;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.16, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      osc.connect(g);
      g.connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + 0.26);
    });
  }

  public playTrainHorn() {
    if (!this.enabled || this.sfxMuted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    // Dual-tone EMU electric horn
    [311.13, 392.0].forEach((freq) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 1100;

      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.14, now + 0.06);
      g.gain.setValueAtTime(0.14, now + 0.42);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.65);

      osc.connect(filter);
      filter.connect(g);
      g.connect(this.sfxGain!);
      osc.start(now);
      osc.stop(now + 0.68);
    });
  }

  public playStationBell() {
    if (!this.enabled || this.sfxMuted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    [880, 1108.73].forEach((freq, i) => {
      const t = now + i * 0.14;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.15, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      osc.connect(g);
      g.connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + 0.48);
    });
  }

  public playSecretFound() {
    if (!this.enabled || this.sfxMuted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    [587.33, 739.99, 880, 1174.66].forEach((freq, i) => {
      const t = now + i * 0.065;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.14, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
      osc.connect(g);
      g.connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + 0.27);
    });
  }

  public dispose() {
    if (this.ambientInterval) clearInterval(this.ambientInterval);
    try {
      this.noiseSource?.stop();
    } catch {
      // ignore
    }
    this.ctx?.close().catch(() => {});
  }
}

export const soundEngine = new WorldSoundEngine();
