import type { UnicornExpression } from '@/data/types';

export interface UnicornAnimationState {
  breathY: number;
  breathScaleX: number;
  breathScaleY: number;
  headTiltRad: number;
  headNodY: number;
  earFrontRotRad: number;
  earBackRotRad: number;
  tailRotRad: number;
  maneRotRad: number;
  bounceY: number;
  bounceScaleX: number;
  bounceScaleY: number;
  activeExpression: UnicornExpression;
}

/**
 * Organic, non-mechanical animation controller for the modular UnicornRig.
 * Combines incommensurate frequencies, randomized natural blinking,
 * gentle ear twitches, and damped happy-bounce impulses.
 */
export class UnicornAnimator {
  private elapsedSec = 0;
  private nextBlinkAt = 2.4;
  private blinkRemaining = 0;
  private nextEarTwitchAt = 3.8;
  private earTwitchRemaining = 0;
  private bounceVelocity = 0;
  private bounceOffset = 0;
  private baseExpression: UnicornExpression = 'happy';
  private overrideExpression: UnicornExpression | null = null;
  private overrideTimer = 0;

  public setBaseExpression(expr: UnicornExpression): void {
    this.baseExpression = expr;
  }

  public triggerTemporaryExpression(expr: UnicornExpression, durationSec = 1.4): void {
    this.overrideExpression = expr;
    this.overrideTimer = durationSec;
  }

  public triggerHappyBounce(strength = 1): void {
    this.bounceVelocity = -210 * strength;
    this.triggerTemporaryExpression('delighted', 1.35);
  }

  public triggerSurprised(): void {
    this.bounceVelocity = -130;
    this.triggerTemporaryExpression('surprised', 0.95);
  }

  public step(deltaMs: number): UnicornAnimationState {
    const dt = Math.min(deltaMs / 1000, 0.05);
    this.elapsedSec += dt;

    // Natural randomized blinking
    if (this.blinkRemaining > 0) {
      this.blinkRemaining -= dt;
    } else if (this.elapsedSec >= this.nextBlinkAt) {
      this.blinkRemaining = 0.14;
      this.nextBlinkAt = this.elapsedSec + 2.4 + Math.random() * 3.1;
    }

    // Subtle ear twitch
    if (this.earTwitchRemaining > 0) {
      this.earTwitchRemaining -= dt;
    } else if (this.elapsedSec >= this.nextEarTwitchAt) {
      this.earTwitchRemaining = 0.32;
      this.nextEarTwitchAt = this.elapsedSec + 3.2 + Math.random() * 4.2;
    }

    // Expression override timer
    if (this.overrideTimer > 0) {
      this.overrideTimer -= dt;
      if (this.overrideTimer <= 0) {
        this.overrideExpression = null;
      }
    }

    // Damped spring physics for happy bouncing
    const springK = 190;
    const damping = 13.5;
    const accel = -springK * this.bounceOffset - damping * this.bounceVelocity;
    this.bounceVelocity += accel * dt;
    this.bounceOffset += this.bounceVelocity * dt;
    if (Math.abs(this.bounceOffset) < 0.1 && Math.abs(this.bounceVelocity) < 0.5) {
      this.bounceOffset = 0;
      this.bounceVelocity = 0;
    }

    // Soft breathing (gentle ~2.8s cycle)
    const breathPhase = Math.sin(this.elapsedSec * 2.25);
    const breathY = breathPhase * 2.6;
    const breathScaleX = 1 + breathPhase * 0.014;
    const breathScaleY = 1 - breathPhase * 0.012;

    // Soft head tilt using two gentle non-repeating waves
    const headTiltRad =
      Math.sin(this.elapsedSec * 1.15) * 0.042 + Math.sin(this.elapsedSec * 0.47) * 0.022;
    const headNodY = Math.sin(this.elapsedSec * 2.25 - 0.5) * 2.2;

    // Ear motion + occasional playful twitch
    const twitchPulse =
      this.earTwitchRemaining > 0 ? Math.sin((this.earTwitchRemaining / 0.32) * Math.PI) * 0.22 : 0;
    const earFrontRotRad = Math.sin(this.elapsedSec * 1.6) * 0.045 - twitchPulse;
    const earBackRotRad = Math.sin(this.elapsedSec * 1.3 + 1.1) * 0.04 + twitchPulse * 0.45;

    // Flowing tail swish & mane sway
    const tailRotRad =
      Math.sin(this.elapsedSec * 2.05) * 0.085 + Math.sin(this.elapsedSec * 0.85) * 0.035;
    const maneRotRad = Math.sin(this.elapsedSec * 1.75 - 0.4) * 0.032;

    // Squash & stretch linked to bounce
    const stretch = Math.max(-0.07, Math.min(0.07, -this.bounceOffset * 0.0022));
    const bounceScaleX = 1 - stretch * 0.7;
    const bounceScaleY = 1 + stretch;

    const currentBase = this.overrideExpression ?? this.baseExpression;
    const activeExpression: UnicornExpression =
      this.blinkRemaining > 0 && currentBase === 'happy' ? 'blinking' : currentBase;

    return {
      breathY,
      breathScaleX,
      breathScaleY,
      headTiltRad,
      headNodY,
      earFrontRotRad,
      earBackRotRad,
      tailRotRad,
      maneRotRad,
      bounceY: this.bounceOffset,
      bounceScaleX,
      bounceScaleY,
      activeExpression,
    };
  }
}
