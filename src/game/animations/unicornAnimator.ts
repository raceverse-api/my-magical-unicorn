import type { UnicornExpression } from '@/data/types';
import type { RigArchetype } from '@/game/entities/speciesRigConfig';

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
  wingRotRad: number;
  frontLegY: number;
  backLegY: number;
  nearFrontLimbRotRad: number;
  farFrontLimbRotRad: number;
  nearHindLimbRotRad: number;
  farHindLimbRotRad: number;
  wiggleX: number;
  bounceY: number;
  bounceScaleX: number;
  bounceScaleY: number;
  activeExpression: UnicornExpression;
}

/**
 * Organic animation controller supporting all 6 animal species:
 * breathing, randomized natural blinking, ear movement, tail swishing,
 * dragon wing fluttering, tickle wiggles, cold-water shivers, nose boops,
 * and damped happy-bounce impulses.
 */
export class UnicornAnimator {
  private elapsedSec = 0;
  private nextBlinkAt = 2.4;
  private blinkRemaining = 0;
  private nextEarTwitchAt = 3.6;
  private earTwitchRemaining = 0;
  private bounceVelocity = 0;
  private bounceOffset = 0;
  private wiggleRemaining = 0;
  private wiggleIntensity = 0;
  private baseExpression: UnicornExpression = 'happy';
  private overrideExpression: UnicornExpression | null = null;
  private overrideTimer = 0;
  private archetype: RigArchetype = 'quadruped-equine';

  public setArchetype(archetype: RigArchetype): void {
    this.archetype = archetype;
  }

  public setBaseExpression(expr: UnicornExpression): void {
    this.baseExpression = expr;
  }

  public triggerTemporaryExpression(expr: UnicornExpression, durationSec = 1.4): void {
    this.overrideExpression = expr;
    this.overrideTimer = durationSec;
  }

  public triggerHappyBounce(strength = 1): void {
    this.bounceVelocity = -215 * strength;
    this.triggerTemporaryExpression('delighted', 1.35);
  }

  public triggerSurprised(): void {
    this.bounceVelocity = -135;
    this.triggerTemporaryExpression('surprised', 0.95);
  }

  public triggerTickleWiggle(): void {
    this.wiggleRemaining = 1.1;
    this.wiggleIntensity = 12;
    this.bounceVelocity = -140;
    this.triggerTemporaryExpression('giggling', 1.25);
  }

  public triggerColdShiver(): void {
    this.wiggleRemaining = 1.0;
    this.wiggleIntensity = 9;
    this.triggerTemporaryExpression('shivering', 1.1);
  }

  public triggerNoseBoop(): void {
    this.bounceVelocity = -110;
    this.triggerTemporaryExpression('silly', 1.2);
  }

  public triggerSneeze(): void {
    this.bounceVelocity = -240;
    this.wiggleRemaining = 0.5;
    this.wiggleIntensity = 14;
    this.triggerTemporaryExpression('surprised', 1.0);
  }

  public step(deltaMs: number): UnicornAnimationState {
    const dt = Math.min(deltaMs / 1000, 0.05);
    this.elapsedSec += dt;

    if (this.blinkRemaining > 0) {
      this.blinkRemaining -= dt;
    } else if (this.elapsedSec >= this.nextBlinkAt) {
      this.blinkRemaining = 0.14;
      this.nextBlinkAt = this.elapsedSec + 2.4 + Math.random() * 3.1;
    }

    if (this.earTwitchRemaining > 0) {
      this.earTwitchRemaining -= dt;
    } else if (this.elapsedSec >= this.nextEarTwitchAt) {
      this.earTwitchRemaining = 0.32;
      this.nextEarTwitchAt = this.elapsedSec + 3.0 + Math.random() * 4.0;
    }

    if (this.overrideTimer > 0) {
      this.overrideTimer -= dt;
      if (this.overrideTimer <= 0) {
        this.overrideExpression = null;
      }
    }

    if (this.wiggleRemaining > 0) {
      this.wiggleRemaining = Math.max(0, this.wiggleRemaining - dt);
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

    const breathPhase = Math.sin(this.elapsedSec * 2.25);
    const breathY = breathPhase * 2.6;
    const breathScaleX = 1 + breathPhase * 0.014;
    const breathScaleY = 1 - breathPhase * 0.012;

    const headTiltRad =
      Math.sin(this.elapsedSec * 1.15) * 0.042 +
      Math.sin(this.elapsedSec * 0.47) * 0.022 +
      (this.wiggleRemaining > 0 ? Math.sin(this.elapsedSec * 28) * 0.09 : 0);
    const headNodY = Math.sin(this.elapsedSec * 2.25 - 0.5) * 2.2;

    const twitchPulse =
      this.earTwitchRemaining > 0 ? Math.sin((this.earTwitchRemaining / 0.32) * Math.PI) * 0.24 : 0;
    const earFrontRotRad = Math.sin(this.elapsedSec * 1.6) * 0.05 - twitchPulse;
    const earBackRotRad = Math.sin(this.elapsedSec * 1.3 + 1.1) * 0.045 + twitchPulse * 0.45;

    const tailRotRad =
      Math.sin(this.elapsedSec * 2.05) * 0.095 + Math.sin(this.elapsedSec * 0.85) * 0.035;
    const maneRotRad = Math.sin(this.elapsedSec * 1.75 - 0.4) * 0.032;
    const wingRotRad = Math.sin(this.elapsedSec * 4.5) * 0.16;
    const stepWave = Math.sin(this.elapsedSec * 2.1);
    const frontLegY = Math.min(0, this.bounceOffset * 0.18) + (stepWave > 0.65 ? (stepWave - 0.65) * -6 : 0);
    const backLegY = Math.min(0, this.bounceOffset * 0.14) + (stepWave < -0.65 ? (-stepWave - 0.65) * -5 : 0);

    // Species-aware limb rotation channels (gentle idle shift + lively bounce/trot swing)
    const bounceLift = Math.max(0, -this.bounceOffset / 45);
    const gaitWave = Math.sin(this.elapsedSec * 2.4);
    const wiggleWave = this.wiggleRemaining > 0 ? Math.sin(this.elapsedSec * 26) * 0.16 : 0;

    let nearFrontLimbRotRad = gaitWave * 0.035 - bounceLift * 0.24 + wiggleWave * 0.5;
    let farFrontLimbRotRad = -gaitWave * 0.035 + bounceLift * 0.18 - wiggleWave * 0.5;
    let nearHindLimbRotRad = -gaitWave * 0.03 + bounceLift * 0.16;
    let farHindLimbRotRad = gaitWave * 0.03 - bounceLift * 0.12;

    if (this.archetype === 'bipedal-toddler') {
      // Barnaby: playful arm wave on bounce/tickle, sturdy alternating stomp
      nearFrontLimbRotRad = Math.sin(this.elapsedSec * 2.2) * 0.08 - bounceLift * 0.52 + wiggleWave;
      farFrontLimbRotRad = -Math.sin(this.elapsedSec * 2.2) * 0.08 - bounceLift * 0.45 - wiggleWave;
      nearHindLimbRotRad = Math.max(0, gaitWave - 0.45) * -0.1 + bounceLift * 0.14;
      farHindLimbRotRad = Math.max(0, -gaitWave - 0.45) * -0.1 - bounceLift * 0.14;
    } else if (this.archetype === 'compact-panda') {
      // Mochi: cuddly arm sway + toddler waddle step
      nearFrontLimbRotRad = Math.sin(this.elapsedSec * 2.0) * 0.07 + bounceLift * 0.42 + wiggleWave;
      farFrontLimbRotRad = -Math.sin(this.elapsedSec * 2.0) * 0.07 - bounceLift * 0.42 - wiggleWave;
      nearHindLimbRotRad = Math.max(0, gaitWave - 0.5) * 0.09 - bounceLift * 0.12;
      farHindLimbRotRad = Math.max(0, -gaitWave - 0.5) * -0.09 + bounceLift * 0.12;
    } else if (this.archetype === 'winged-dragon') {
      // Ember: bouncy dragon arm flutter + eager hop
      nearFrontLimbRotRad = Math.sin(this.elapsedSec * 2.5) * 0.09 - bounceLift * 0.48 + wiggleWave;
      farFrontLimbRotRad = -Math.sin(this.elapsedSec * 2.5) * 0.09 - bounceLift * 0.42 - wiggleWave;
      nearHindLimbRotRad = Math.max(0, gaitWave - 0.5) * -0.09 + bounceLift * 0.16;
      farHindLimbRotRad = Math.max(0, -gaitWave - 0.5) * -0.09 - bounceLift * 0.14;
    } else if (this.archetype === 'compact-hopper') {
      // Clover: springy bunny hop with front paw tuck & hind haunch push
      nearFrontLimbRotRad = Math.sin(this.elapsedSec * 2.3) * 0.05 - bounceLift * 0.36;
      farFrontLimbRotRad = -Math.sin(this.elapsedSec * 2.3) * 0.05 - bounceLift * 0.32;
      nearHindLimbRotRad = bounceLift * 0.22;
      farHindLimbRotRad = bounceLift * 0.18;
    } else if (this.archetype === 'quadruped-feline') {
      // Pip: agile feline step & playful pounce
      nearFrontLimbRotRad = gaitWave * 0.045 - bounceLift * 0.28 + wiggleWave * 0.5;
      farFrontLimbRotRad = -gaitWave * 0.045 + bounceLift * 0.2 - wiggleWave * 0.5;
      nearHindLimbRotRad = -gaitWave * 0.04 + bounceLift * 0.18;
      farHindLimbRotRad = gaitWave * 0.04 - bounceLift * 0.14;
    }

    const wiggleX =
      this.wiggleRemaining > 0
        ? Math.sin(this.elapsedSec * 36) * this.wiggleIntensity * Math.min(1, this.wiggleRemaining * 2)
        : 0;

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
      wingRotRad,
      frontLegY,
      backLegY,
      nearFrontLimbRotRad,
      farFrontLimbRotRad,
      nearHindLimbRotRad,
      farHindLimbRotRad,
      wiggleX,
      bounceY: this.bounceOffset,
      bounceScaleX,
      bounceScaleY,
      activeExpression,
    };
  }
}
