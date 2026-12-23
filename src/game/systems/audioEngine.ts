import type { AudioSettings } from '@/data/types';

/**
 * Gentle, child-friendly procedural Web Audio synthesizer.
 * Respects browser autoplay rules by unlocking strictly after user interaction.
 */
class MagicalAudioEngine {
  private ctx: AudioContext | null = null;
  private musicTimer: number | null = null;
  private stepIndex = 0;
  private settings: AudioSettings = {
    musicVolume: 0.45,
    sfxVolume: 0.75,
    muted: false,
  };

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => undefined);
    }
    return this.ctx;
  }

  public unlockAndStartMusic(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (this.musicTimer === null) {
      this.startGentleLullaby();
    }
  }

  public updateSettings(next: AudioSettings): void {
    this.settings = { ...next };
  }

  private get effectiveMusicGain(): number {
    return this.settings.muted ? 0 : this.settings.musicVolume * 0.14;
  }

  private get effectiveSfxGain(): number {
    return this.settings.muted ? 0 : this.settings.sfxVolume * 0.22;
  }

  private playTone(
    freq: number,
    durationSec: number,
    gainAmount: number,
    type: OscillatorType = 'sine',
    delaySec = 0,
  ): void {
    if (gainAmount <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainAmount, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + durationSec + 0.04);
  }

  private startGentleLullaby(): void {
    // Soft C-major / A-minor pentatonic harp arpeggio
    const melody = [523.25, 659.25, 783.99, 1046.5, 783.99, 659.25, 587.33, 880.0];
    this.musicTimer = window.setInterval(() => {
      if (document.hidden || this.effectiveMusicGain <= 0.001) return;
      const note = melody[this.stepIndex % melody.length];
      this.stepIndex += 1;
      this.playTone(note, 1.35, this.effectiveMusicGain, 'sine');
    }, 1150);
  }

  public playButtonPop(): void {
    const g = this.effectiveSfxGain;
    this.playTone(587.33, 0.12, g * 0.85, 'triangle', 0);
    this.playTone(880, 0.16, g * 0.65, 'sine', 0.045);
  }

  public playSparkleChime(): void {
    const g = this.effectiveSfxGain;
    const notes = [659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, i) => {
      this.playTone(n, 0.28, g * 0.7, 'sine', i * 0.065);
    });
  }

  public playHappyReaction(): void {
    const g = this.effectiveSfxGain;
    this.playTone(523.25, 0.14, g * 0.8, 'triangle', 0);
    this.playTone(659.25, 0.15, g * 0.85, 'triangle', 0.08);
    this.playTone(783.99, 0.24, g * 0.9, 'sine', 0.16);
  }

  public playCelebration(): void {
    const g = this.effectiveSfxGain;
    const fanfare = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    fanfare.forEach((n, i) => {
      this.playTone(n, 0.35, g * 0.85, 'triangle', i * 0.085);
    });
  }

  public dispose(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    if (this.ctx) {
      void this.ctx.close().catch(() => undefined);
      this.ctx = null;
    }
  }
}

export const audioEngine = new MagicalAudioEngine();
