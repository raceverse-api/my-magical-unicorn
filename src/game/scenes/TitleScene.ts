import Phaser from 'phaser';
import { AnimalRig } from '@/game/entities/AnimalRig';
import { audioEngine } from '@/game/systems/audioEngine';
import { gameEvents } from '@/game/systems/eventBus';
import type { PhaserSharedState } from './BootScene';
import {
  computeGroundedFromBgImage,
  SCENE_GROUND_PLACEMENTS,
} from './scenePlacementConfig';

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
  private layoutMode: 'profiles' | 'title' | 'adopt' = 'profiles';

  constructor() {
    super({ key: 'TitleScene' });
  }

  public create(): void {
    const { width, height } = this.scale;
    const shared = this.registry.get('sharedState') as PhaserSharedState;
    this.layoutMode =
      shared.activeScene === 'adopt'
        ? 'adopt'
        : shared.activeScene === 'title'
          ? 'title'
          : 'profiles';

    const bgKey = this.layoutMode === 'title' ? 'bg-home-kv' : 'bg-title';
    this.bg = this.add.image(width * 0.5, height * 0.5, bgKey).setDepth(0);

    this.sparkles = [];
    for (let i = 0; i < 16; i++) {
      const img = this.add
        .image(Math.random() * width, Math.random() * height, 'fx-sparkle')
        .setScale(0.2 + Math.random() * 0.34)
        .setAlpha(0.3 + Math.random() * 0.45)
        .setDepth(5);
      this.sparkles.push({
        img,
        speedY: 8 + Math.random() * 14,
        phase: Math.random() * Math.PI * 2,
      });
    }

    // Full-body animated animal shown during Adopt preview (Title uses the approved multi-character Key Visual)
    this.animal = new AnimalRig(
      this,
      width * 0.72,
      height * 0.6,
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
        if (this.bg) {
          this.bg.setTexture(mode === 'title' ? 'bg-home-kv' : 'bg-title');
        }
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
    this.cameras.main.setViewport(0, 0, width, height);
    if (this.bg) fitCoverBackground(this.bg, width, height);
    if (!this.animal) return;

    const showRig = this.layoutMode === 'adopt';
    this.animal.setVisible(showRig);
    if (!showRig) return;

    const t = computeGroundedFromBgImage(
      this.bg,
      width,
      height,
      SCENE_GROUND_PLACEMENTS.adopt,
      this.animal.getFootOffsetLocalY(),
    );

    if (animate) {
      this.tweens.add({
        targets: this.animal,
        x: t.x,
        y: t.y,
        scaleX: t.scale,
        scaleY: t.scale,
        duration: 300,
        ease: 'Cubic.easeOut',
      });
    } else {
      this.animal.setPosition(t.x, t.y).setScale(t.scale, t.scale);
    }
  }

  public update(time: number, delta: number): void {
    if (this.animal?.visible) {
      this.animal.updateAnimation(delta);
    }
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
