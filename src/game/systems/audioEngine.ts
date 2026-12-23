import type { AnimalSpecies, AudioSettings } from '@/data/types';

/**
 * Child-friendly procedural Web Audio synthesizer for music, Spa SFX,
 * and species-specific animal reactions (including funny Baby Dinosaur sounds!).
 */
class MagicalAudioEngine {
  private ctx: AudioContext | null = null;
  private musicTimer: number | null = null;
  private stepIndex = 0;
  private lastContinuousSfxAt = 0;
  private settings: AudioSettings = {
    musicVolume: 0.42,
    sfxVolume: 0.78,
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
    return this.settings.muted ? 0 : this.settings.musicVolume * 0.13;
  }

  private get effectiveSfxGain(): number {
    return this.settings.muted ? 0 : this.settings.sfxVolume * 0.24;
  }

  private playTone(
    freq: number,
    durationSec: number,
    gainAmount: number,
    type: OscillatorType = 'sine',
    delaySec = 0,
    endFreq?: number,
  ): void {
    if (gainAmount <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + durationSec);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainAmount, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + durationSec + 0.04);
  }

  private startGentleLullaby(): void {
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
    this.playTone(587.33, 0.11, g * 0.85, 'triangle', 0);
    this.playTone(880, 0.14, g * 0.65, 'sine', 0.04);
  }

  public playSparkleChime(): void {
    const g = this.effectiveSfxGain;
    [659.25, 783.99, 1046.5, 1318.5].forEach((n, i) => {
      this.playTone(n, 0.26, g * 0.7, 'sine', i * 0.06);
    });
  }

  public playBubblePop(): void {
    const g = this.effectiveSfxGain;
    this.playTone(420, 0.09, g * 0.9, 'sine', 0, 960);
  }

  public playWaterSplash(): void {
    const now = performance.now();
    if (now - this.lastContinuousSfxAt < 120) return;
    this.lastContinuousSfxAt = now;
    const g = this.effectiveSfxGain;
    const base = 520 + Math.random() * 260;
    this.playTone(base, 0.09, g * 0.45, 'sine', 0, base * 0.65);
  }

  public playScrubBubble(): void {
    const now = performance.now();
    if (now - this.lastContinuousSfxAt < 140) return;
    this.lastContinuousSfxAt = now;
    const g = this.effectiveSfxGain;
    const base = 360 + Math.random() * 180;
    this.playTone(base, 0.08, g * 0.5, 'triangle', 0, base * 1.45);
  }

  public playBrushSwish(): void {
    const now = performance.now();
    if (now - this.lastContinuousSfxAt < 150) return;
    this.lastContinuousSfxAt = now;
    const g = this.effectiveSfxGain;
    this.playTone(680, 0.12, g * 0.45, 'sine', 0, 1040);
  }

  public playNoseBoop(): void {
    const g = this.effectiveSfxGain;
    this.playTone(320, 0.14, g * 0.95, 'triangle', 0, 620);
  }

  public playTreatMunch(): void {
    const g = this.effectiveSfxGain;
    this.playTone(340, 0.08, g * 0.8, 'triangle', 0, 260);
    this.playTone(390, 0.08, g * 0.8, 'triangle', 0.11, 290);
    this.playTone(659, 0.18, g * 0.7, 'sine', 0.22, 880);
  }

  public playSpeciesReaction(species: AnimalSpecies, kind: 'happy' | 'giggle' | 'sneeze' | 'cold'): void {
    const g = this.effectiveSfxGain;
    if (species === 'dinosaur') {
      if (kind === 'sneeze') {
        // Silly ah-choo bubble sneeze!
        this.playTone(280, 0.14, g * 0.85, 'triangle', 0, 440);
        this.playTone(540, 0.18, g * 0.95, 'sawtooth', 0.15, 190);
        this.playTone(720, 0.12, g * 0.7, 'sine', 0.28, 1180);
        return;
      }
      if (kind === 'cold') {
        // Brrr dramatic dino shiver!
        for (let i = 0; i < 4; i++) {
          this.playTone(240 + (i % 2) * 55, 0.07, g * 0.7, 'triangle', i * 0.075);
        }
        return;
      }
      // Cute friendly baby dino "rawwr-giggle"
      this.playTone(230, 0.14, g * 0.85, 'triangle', 0, 340);
      this.playTone(360, 0.15, g * 0.85, 'triangle', 0.12, 480);
      return;
    }

    if (species === 'kitten') {
      this.playTone(620, 0.14, g * 0.8, 'sine', 0, 860);
      this.playTone(840, 0.18, g * 0.75, 'sine', 0.12, 700);
      return;
    }

    if (species === 'bunny') {
      this.playTone(540, 0.09, g * 0.8, 'sine', 0, 920);
      this.playTone(620, 0.09, g * 0.8, 'sine', 0.1, 1020);
      return;
    }

    if (species === 'dragon') {
      this.playTone(380, 0.15, g * 0.8, 'triangle', 0, 590);
      this.playTone(780, 0.22, g * 0.7, 'sine', 0.1, 1120);
      return;
    }

    // Unicorn / Panda happy chime
    this.playTone(523.25, 0.13, g * 0.8, 'triangle', 0);
    this.playTone(659.25, 0.14, g * 0.85, 'triangle', 0.08);
    this.playTone(783.99, 0.22, g * 0.85, 'sine', 0.16);
  }

  public playHappyReaction(): void {
    this.playSpeciesReaction('unicorn', 'happy');
  }

  public playCelebration(): void {
    const g = this.effectiveSfxGain;
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((n, i) => {
      this.playTone(n, 0.34, g * 0.85, 'triangle', i * 0.085);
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
