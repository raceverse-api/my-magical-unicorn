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

/**
 * Interactive Beauty Salon Scene: places the animal clearly on the left/center
 * sunlit stage so the right-side customization panel updates the live character
 * immediately with sparkle bursts and happy reactions!
 */
export class SalonScene extends Phaser.Scene {
  private bg: Phaser.GameObjects.Image | null = null;
  private animal: AnimalRig | null = null;
  private unsubUpdate: (() => void) | null = null;

  constructor() {
    super({ key: 'SalonScene' });
  }

  public create(): void {
    const { width, height } = this.scale;
    this.bg = this.add.image(width * 0.5, height * 0.5, 'bg-title').setDepth(0);

    const shared = this.registry.get('sharedState') as PhaserSharedState;
    this.animal = new AnimalRig(
      this,
      width * 0.34,
      height * 0.6,
      shared.species,
      shared.appearance,
      'salon-animal',
      true,
    );
    this.animal.setDepth(20);

    this.animal.on('petted', () => {
      audioEngine.unlockAndStartMusic();
      if (this.animal) {
        audioEngine.playSpeciesReaction(this.animal.species, 'happy');
        spawnSparkleBurst(this, this.animal.x, this.animal.y - 40, 12);
      }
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
        spawnSparkleBurst(this, this.animal.x, this.animal.y - 36, 10);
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
      SCENE_GROUND_PLACEMENTS.salon,
      this.animal.getFootOffsetLocalY(),
    );
    this.animal.setPosition(t.x, t.y).setScale(t.scale, t.scale);
  }

  public update(_time: number, delta: number): void {
    this.animal?.updateAnimation(delta);
  }
}
