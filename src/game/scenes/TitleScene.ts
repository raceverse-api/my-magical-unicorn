import Phaser from 'phaser';
import { AnimalRig } from '@/game/entities/AnimalRig';
import { audioEngine } from '@/game/systems/audioEngine';
import { gameEvents } from '@/game/systems/eventBus';
import type { PhaserSharedState } from './BootScene';

export function fitCoverBackground(
  bg: Phaser.GameObjects.Image,
  width: number,
  height: number,
): void {
  bg.setPosition(width * 0.5, height * 0.5);
  const scaleX = width / bg.width;
  const scaleY = height / bg.height;
  bg.setScale(Math.max(scaleX, scaleY));
}

export function spawnSparkleBurst(scene: Phaser.Scene, x: number, y: number, count = 12): void {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
    const dist = 42 + Math.random() * 78;
    const s = scene.add
      .image(x, y, 'fx-sparkle')
      .setScale(0.32 + Math.random() * 0.42)
      .setDepth(60)
      .setAlpha(0.95);

    scene.tweens.add({
      targets: s,
      x: x + Math.cos(angle) * dist,
      y: y + Math.sin(angle) * dist - 26,
      scale: 0.08,
      alpha: 0,
      rotation: Math.PI * (Math.random() > 0.5 ? 1 : -1),
      duration: 600 + Math.random() * 300,
      ease: 'Cubic.easeOut',
      onComplete: () => s.destroy(),
    });
  }
}

export class TitleScene extends Phaser.Scene {
  private bg: Phaser.GameObjects.Image | null = null;
  private animal: AnimalRig | null = null;
  private sparkles: Array<{ img: Phaser.GameObjects.Image; speedY: number; phase: number }> = [];
  private unsubUpdate: (() => void) | null = null;
  private layoutMode: 'profiles' | 'title' | 'adopt' = 'title';

  constructor() {
    super({ key: 'TitleScene' });
  }

  public create(): void {
    const { width, height } = this.scale;
    this.bg = this.add.image(width * 0.5, height * 0.5, 'bg-title').setDepth(0);

    const shared = this.registry.get('sharedState') as PhaserSharedState;
    this.layoutMode =
      shared.activeScene === 'adopt'
        ? 'adopt'
        : shared.activeScene === 'profiles'
          ? 'profiles'
          : 'title';

    this.sparkles = [];
    for (let i = 0; i < 18; i++) {
      const img = this.add
        .image(Math.random() * width, Math.random() * height, 'fx-sparkle')
        .setScale(0.2 + Math.random() * 0.34)
        .setAlpha(0.3 + Math.random() * 0.5)
        .setDepth(5);
      this.sparkles.push({
        img,
        speedY: 8 + Math.random() * 14,
        phase: Math.random() * Math.PI * 2,
      });
    }

    this.animal = new AnimalRig(
      this,
      width * 0.5,
      height * 0.62,
      shared.species,
      shared.appearance,
      'title-animal',
      true,
    );
    this.animal.setDepth(15);

    this.animal.on('petted', () => {
      audioEngine.unlockAndStartMusic();
      if (this.animal) {
        audioEngine.playSpeciesReaction(this.animal.species, 'happy');
        spawnSparkleBurst(this, this.animal.x + 18, this.animal.y - 36, 14);
      }
      gameEvents.emit('animal:petted', { expression: 'delighted' });
    });

    this.animal.on('nose-booped', () => {
      audioEngine.unlockAndStartMusic();
      audioEngine.playNoseBoop();
      if (this.animal) {
        spawnSparkleBurst(this, this.animal.x + 70 * this.animal.scaleX, this.animal.y - 46 * this.animal.scaleY, 8);
      }
    });

    this.layoutScene(width, height, false);

    const onResize = (gameSize: Phaser.Structs.Size) => {
      this.layoutScene(gameSize.width, gameSize.height, false);
    };
    this.scale.on('resize', onResize);

    const onLayoutShift = (ev: Event) => {
      const mode = (ev as CustomEvent<string>).detail;
      if (mode === 'adopt' || mode === 'title' || mode === 'profiles') {
        this.layoutMode = mode;
        this.layoutScene(this.scale.width, this.scale.height, true);
      }
    };
    window.addEventListener('rv:title-layout', onLayoutShift);

    this.unsubUpdate = gameEvents.on('animal:update', ({ species, appearance }) => {
      if (this.animal) {
        this.animal.setAnimal(species, appearance);
        this.animal.playHappyReaction();
        spawnSparkleBurst(this, this.animal.x, this.animal.y - 35, 10);
      }
    });

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off('resize', onResize);
      window.removeEventListener('rv:title-layout', onLayoutShift);
      this.unsubUpdate?.();
      this.unsubUpdate = null;
    });
  }

  private layoutScene(width: number, height: number, animate: boolean): void {
    if (this.bg) fitCoverBackground(this.bg, width, height);
    if (!this.animal) return;

    const baseScale = Math.min(width / 1280, height / 800);
    const isCompact = height < 500;

    let targetX = width * 0.5;
    let targetY = height * (isCompact ? 0.6 : 0.62);
    let targetScale = baseScale * (isCompact ? 0.96 : 1.04);

    if (this.layoutMode === 'adopt') {
      targetX = width * 0.72;
      targetY = height * 0.6;
      targetScale = baseScale * (isCompact ? 0.92 : 1.05);
    } else if (this.layoutMode === 'profiles') {
      targetX = width * 0.5;
      targetY = height * 0.72;
      targetScale = baseScale * 0.78;
    }

    if (animate) {
      this.tweens.add({
        targets: this.animal,
        x: targetX,
        y: targetY,
        scaleX: targetScale,
        scaleY: targetScale,
        duration: 320,
        ease: 'Cubic.easeOut',
      });
    } else {
      this.animal.setPosition(targetX, targetY).setScale(targetScale);
    }
  }

  public update(time: number, delta: number): void {
    this.animal?.updateAnimation(delta);
    const { width, height } = this.scale;
    const dt = delta / 1000;
    for (const sp of this.sparkles) {
      sp.img.y -= sp.speedY * dt;
      sp.img.alpha = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(time * 0.002 + sp.phase));
      if (sp.img.y < -30) {
        sp.img.y = height + 20;
        sp.img.x = Math.random() * width;
      }
    }
  }
}
