import Phaser from 'phaser';
import { AnimalRig } from '@/game/entities/AnimalRig';
import { audioEngine } from '@/game/systems/audioEngine';
import { gameEvents } from '@/game/systems/eventBus';
import type { PhaserSharedState } from './BootScene';
import { fitCoverBackground, spawnSparkleBurst } from './TitleScene';
import {
  computeGroundedFromBgImage,
  SCENE_GROUND_PLACEMENTS,
} from './scenePlacementConfig';

export class ValleyHubScene extends Phaser.Scene {
  private bg: Phaser.GameObjects.Image | null = null;
  private animal: AnimalRig | null = null;
  private sparkles: Array<{ img: Phaser.GameObjects.Image; speedY: number; phase: number }> = [];
  private unsubUpdate: (() => void) | null = null;

  constructor() {
    super({ key: 'ValleyHubScene' });
  }

  public create(): void {
    const { width, height } = this.scale;
    this.bg = this.add.image(width * 0.5, height * 0.5, 'bg-valley').setDepth(0);

    const shared = this.registry.get('sharedState') as PhaserSharedState;

    this.sparkles = [];
    for (let i = 0; i < 16; i++) {
      const img = this.add
        .image(Math.random() * width, Math.random() * height, 'fx-sparkle')
        .setScale(0.2 + Math.random() * 0.3)
        .setAlpha(0.35)
        .setDepth(5);
      this.sparkles.push({
        img,
        speedY: 7 + Math.random() * 11,
        phase: Math.random() * Math.PI * 2,
      });
    }

    this.animal = new AnimalRig(
      this,
      width * 0.47,
      height * 0.65,
      shared.species,
      shared.appearance,
      'valley-animal',
      true,
    );
    this.animal.setDepth(20);

    this.animal.on('petted', () => {
      audioEngine.unlockAndStartMusic();
      if (this.animal) {
        audioEngine.playSpeciesReaction(this.animal.species, 'happy');
        spawnSparkleBurst(this, this.animal.x + 15, this.animal.y - 36, 12);
      }
    });

    this.animal.on('nose-booped', () => {
      audioEngine.unlockAndStartMusic();
      audioEngine.playNoseBoop();
    });

    this.layoutScene(width, height);

    const onResize = (gameSize: Phaser.Structs.Size) => {
      this.layoutScene(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', onResize);

    this.unsubUpdate = gameEvents.on('animal:update', ({ species, appearance }) => {
      if (this.animal) {
        this.animal.setAnimal(species, appearance);
        this.layoutScene(this.scale.width, this.scale.height);
        this.animal.playHappyReaction();
      }
    });

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off('resize', onResize);
      this.unsubUpdate?.();
      this.unsubUpdate = null;
    });
  }

  private layoutScene(width: number, height: number): void {
    this.cameras.main.setViewport(0, 0, width, height);
    if (this.bg) fitCoverBackground(this.bg, width, height);
    if (!this.animal) return;
    const t = computeGroundedFromBgImage(
      this.bg,
      width,
      height,
      SCENE_GROUND_PLACEMENTS.valley,
      this.animal.getFootOffsetLocalY(),
    );
    this.animal.setPosition(t.x, t.y).setScale(t.scale, t.scale);
  }

  public update(time: number, delta: number): void {
    this.animal?.updateAnimation(delta);
    const { width, height } = this.scale;
    const dt = delta / 1000;
    for (const sp of this.sparkles) {
      sp.img.y -= sp.speedY * dt;
      sp.img.alpha = 0.2 + 0.45 * (0.5 + 0.5 * Math.sin(time * 0.0022 + sp.phase));
      if (sp.img.y < -20) {
        sp.img.y = height + 20;
        sp.img.x = Math.random() * width;
      }
    }
  }
}
