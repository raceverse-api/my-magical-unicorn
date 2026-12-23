import Phaser from 'phaser';
import { UnicornRig } from '@/game/entities/UnicornRig';
import { audioEngine } from '@/game/systems/audioEngine';
import { gameEvents } from '@/game/systems/eventBus';
import type { PhaserSharedState } from './BootScene';
import { addCoverBackground, spawnSparkleBurst } from './TitleScene';

export class ValleyHubScene extends Phaser.Scene {
  private unicorn: UnicornRig | null = null;
  private sparkles: Array<{ img: Phaser.GameObjects.Image; speedY: number; phase: number }> = [];
  private unsubPreview: (() => void) | null = null;

  constructor() {
    super({ key: 'ValleyHubScene' });
  }

  public create(): void {
    addCoverBackground(this, 'bg-valley');

    const shared = this.registry.get('sharedState') as PhaserSharedState;

    // Ambient meadow sparkles
    this.sparkles = [];
    for (let i = 0; i < 16; i++) {
      const img = this.add
        .image(Math.random() * 1280, Math.random() * 720, 'fx-sparkle')
        .setScale(0.2 + Math.random() * 0.3)
        .setAlpha(0.35)
        .setDepth(5);
      this.sparkles.push({
        img,
        speedY: 7 + Math.random() * 11,
        phase: Math.random() * Math.PI * 2,
      });
    }

    // Player's unicorn standing happily in the central sunlit Rainbow Valley meadow
    this.unicorn = new UnicornRig(this, 560, 520, shared.appearance, 'valley-unicorn', true);
    this.unicorn.setScale(0.95);
    this.unicorn.setDepth(20);

    this.unicorn.on('petted', () => {
      audioEngine.unlockAndStartMusic();
      audioEngine.playHappyReaction();
      if (this.unicorn) {
        spawnSparkleBurst(this, this.unicorn.x + 15, this.unicorn.y - 36, 12);
      }
      gameEvents.emit('unicorn:petted', { expression: 'delighted' });
    });

    this.unsubPreview = gameEvents.on('unicorn:preview', ({ appearance }) => {
      if (this.unicorn) {
        this.unicorn.setAppearance(appearance);
        this.unicorn.playHappyReaction();
      }
    });

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.unsubPreview?.();
      this.unsubPreview = null;
    });
  }

  public update(time: number, delta: number): void {
    this.unicorn?.updateAnimation(delta);

    const dt = delta / 1000;
    for (const sp of this.sparkles) {
      sp.img.y -= sp.speedY * dt;
      sp.img.alpha = 0.2 + 0.45 * (0.5 + 0.5 * Math.sin(time * 0.0022 + sp.phase));
      if (sp.img.y < -20) {
        sp.img.y = 760;
        sp.img.x = Math.random() * 1280;
      }
    }
  }
}
