import Phaser from 'phaser';
import type { UnicornExpression } from '@/data/types';
import { UnicornRig } from '@/game/entities/UnicornRig';
import { SafeDragController } from '@/game/interactions/dragSystem';
import { createDirtySpaState } from '@/game/systems/spaState';
import { audioEngine } from '@/game/systems/audioEngine';
import { gameEvents } from '@/game/systems/eventBus';
import type { PhaserSharedState } from './BootScene';
import { addCoverBackground, spawnSparkleBurst } from './TitleScene';

/**
 * Unicorn Spa Scene — Phase 1/2 Foundation Architecture.
 * Positions the large central unicorn (~60% of stage height) directly on the
 * warm wooden bathing deck, wires up the spatial body-region hit-testing &
 * SafeDragController, and prepares the scene for the Phase 3 full washing vertical slice.
 */
export class SpaScene extends Phaser.Scene {
  private unicorn: UnicornRig | null = null;
  private bubbles: Array<{ img: Phaser.GameObjects.Image; speedY: number; sway: number }> = [];
  private dragController: SafeDragController | null = null;
  private unsubPreview: (() => void) | null = null;
  private spaState = createDirtySpaState();

  constructor() {
    super({ key: 'SpaScene' });
  }

  public create(): void {
    addCoverBackground(this, 'bg-spa');
    this.spaState = createDirtySpaState();

    const shared = this.registry.get('sharedState') as PhaserSharedState;

    // Gentle floating iridescent spa bubbles
    this.bubbles = [];
    for (let i = 0; i < 14; i++) {
      const img = this.add
        .image(140 + Math.random() * 1000, 120 + Math.random() * 620, 'fx-bubble')
        .setScale(0.32 + Math.random() * 0.45)
        .setAlpha(0.55)
        .setDepth(8);
      this.bubbles.push({
        img,
        speedY: 16 + Math.random() * 18,
        sway: Math.random() * Math.PI * 2,
      });
    }

    // Large central unicorn standing directly on the sunlit wooden deck (~60% height)
    this.unicorn = new UnicornRig(this, 635, 455, shared.appearance, 'spa-unicorn', true);
    this.unicorn.setScale(1.32);
    this.unicorn.setDepth(20);

    this.unicorn.on('petted', () => {
      audioEngine.unlockAndStartMusic();
      audioEngine.playSparkleChime();
      if (this.unicorn) {
        spawnSparkleBurst(this, this.unicorn.x + 20, this.unicorn.y - 50, 14);
      }
      gameEvents.emit('unicorn:petted', { expression: 'delighted' });
    });

    // Reusable pointer drag system wired to anatomical body regions (Phase 3 ready)
    this.dragController = new SafeDragController({
      onMoveSample: (pt) => {
        if (!this.unicorn) return;
        const region = this.unicorn.hitTestBodyRegion(pt.x, pt.y);
        if (region) {
          this.unicorn.setExpression('enjoying');
          if (Math.random() < 0.25) {
            const b = this.add
              .image(pt.x, pt.y, 'fx-bubble')
              .setScale(0.28 + Math.random() * 0.22)
              .setDepth(45);
            this.tweens.add({
              targets: b,
              y: pt.y - 55,
              alpha: 0,
              scale: 0.48,
              duration: 580,
              onComplete: () => b.destroy(),
            });
          }
        }
      },
      onEnd: () => {
        this.unicorn?.setExpression('happy');
      },
    });

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.dragController?.start(pointer.id, { x: pointer.worldX, y: pointer.worldY });
    });
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (pointer.isDown) {
        this.dragController?.move(pointer.id, { x: pointer.worldX, y: pointer.worldY });
      }
    });
    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      this.dragController?.end(pointer.id);
    });
    this.input.on('gameout', () => {
      this.dragController?.end();
    });

    // Listen for expression previews from the Spa HUD
    const onExpressionPreview = (ev: Event) => {
      const expr = (ev as CustomEvent<UnicornExpression>).detail;
      if (this.unicorn && expr) {
        this.unicorn.setExpression(expr);
        if (expr === 'delighted') this.unicorn.playHappyReaction();
        if (expr === 'surprised') this.unicorn.playSurprisedReaction();
      }
    };
    window.addEventListener('rv:preview-expression', onExpressionPreview);

    this.unsubPreview = gameEvents.on('unicorn:preview', ({ appearance }) => {
      if (this.unicorn) {
        this.unicorn.setAppearance(appearance);
        this.unicorn.playHappyReaction();
      }
    });

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.unsubPreview?.();
      this.unsubPreview = null;
      this.dragController?.end();
      window.removeEventListener('rv:preview-expression', onExpressionPreview);
    });

    // Keep spaState attached for Phase 3 tooling inspection
    this.registry.set('spaState', this.spaState);
  }

  public update(time: number, delta: number): void {
    this.unicorn?.updateAnimation(delta);

    const dt = delta / 1000;
    for (const b of this.bubbles) {
      b.img.y -= b.speedY * dt;
      b.img.x += Math.sin(time * 0.002 + b.sway) * 10 * dt;
      if (b.img.y < -40) {
        b.img.y = 820;
        b.img.x = 140 + Math.random() * 1000;
      }
    }
  }
}
