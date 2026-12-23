import Phaser from 'phaser';
import { UnicornRig } from '@/game/entities/UnicornRig';
import { audioEngine } from '@/game/systems/audioEngine';
import { gameEvents } from '@/game/systems/eventBus';
import type { PhaserSharedState } from './BootScene';

export function addCoverBackground(scene: Phaser.Scene, textureKey: string): Phaser.GameObjects.Image {
  const { width, height } = scene.scale;
  const bg = scene.add.image(width * 0.5, height * 0.5, textureKey);
  const scaleX = width / bg.width;
  const scaleY = height / bg.height;
  bg.setScale(Math.max(scaleX, scaleY));
  bg.setDepth(0);
  return bg;
}

export function spawnSparkleBurst(scene: Phaser.Scene, x: number, y: number, count = 12): void {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
    const dist = 48 + Math.random() * 88;
    const s = scene.add
      .image(x, y, 'fx-sparkle')
      .setScale(0.35 + Math.random() * 0.45)
      .setDepth(50)
      .setAlpha(0.95);

    scene.tweens.add({
      targets: s,
      x: x + Math.cos(angle) * dist,
      y: y + Math.sin(angle) * dist - 28,
      scale: 0.08,
      alpha: 0,
      rotation: Math.PI * (Math.random() > 0.5 ? 1 : -1),
      duration: 620 + Math.random() * 340,
      ease: 'Cubic.easeOut',
      onComplete: () => s.destroy(),
    });
  }
}

export class TitleScene extends Phaser.Scene {
  private unicorn: UnicornRig | null = null;
  private sparkles: Array<{ img: Phaser.GameObjects.Image; speedY: number; phase: number }> = [];
  private unsubPreview: (() => void) | null = null;

  constructor() {
    super({ key: 'TitleScene' });
  }

  public create(): void {
    addCoverBackground(this, 'bg-title');

    const shared = this.registry.get('sharedState') as PhaserSharedState;

    // Gentle floating sunlit fairy-dust sparkles
    this.sparkles = [];
    for (let i = 0; i < 20; i++) {
      const img = this.add
        .image(Math.random() * 1280, Math.random() * 680, 'fx-sparkle')
        .setScale(0.22 + Math.random() * 0.36)
        .setAlpha(0.25 + Math.random() * 0.55)
        .setDepth(5);
      this.sparkles.push({
        img,
        speedY: 8 + Math.random() * 14,
        phase: Math.random() * Math.PI * 2,
      });
    }

    // Featured Unicorn centered in the sunlit meadow below the title banner
    const startX = shared.activeScene === 'adopt' ? 845 : 640;
    this.unicorn = new UnicornRig(this, startX, 500, shared.appearance, 'title-unicorn', true);
    this.unicorn.setScale(1.06);
    this.unicorn.setDepth(15);

    this.unicorn.on('petted', () => {
      audioEngine.unlockAndStartMusic();
      audioEngine.playHappyReaction();
      if (this.unicorn) {
        spawnSparkleBurst(this, this.unicorn.x + 20, this.unicorn.y - 40, 14);
      }
      gameEvents.emit('unicorn:petted', { expression: 'delighted' });
    });

    const onLayoutShift = (ev: Event) => {
      const mode = (ev as CustomEvent<string>).detail;
      if (!this.unicorn) return;
      const targetX = mode === 'adopt' ? 845 : 640;
      const targetScale = mode === 'adopt' ? 1.12 : 1.06;
      this.tweens.add({
        targets: this.unicorn,
        x: targetX,
        scaleX: targetScale,
        scaleY: targetScale,
        duration: 360,
        ease: 'Cubic.easeOut',
      });
    };
    window.addEventListener('rv:title-layout', onLayoutShift);

    this.unsubPreview = gameEvents.on('unicorn:preview', ({ appearance }) => {
      if (this.unicorn) {
        this.unicorn.setAppearance(appearance);
        this.unicorn.playHappyReaction();
        spawnSparkleBurst(this, this.unicorn.x, this.unicorn.y - 40, 10);
      }
    });

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.unsubPreview?.();
      this.unsubPreview = null;
      window.removeEventListener('rv:title-layout', onLayoutShift);
    });
  }

  public update(time: number, delta: number): void {
    this.unicorn?.updateAnimation(delta);

    const dt = delta / 1000;
    for (const sp of this.sparkles) {
      sp.img.y -= sp.speedY * dt;
      sp.img.alpha = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(time * 0.002 + sp.phase));
      if (sp.img.y < -30) {
        sp.img.y = 780;
        sp.img.x = Math.random() * 1280;
      }
    }
  }
}
