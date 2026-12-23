import Phaser from 'phaser';
import type { GameSceneId, UnicornExpression } from '@/data/types';
import { AnimalRig } from '@/game/entities/AnimalRig';
import { audioEngine } from '@/game/systems/audioEngine';
import { gameEvents } from '@/game/systems/eventBus';
import type { PhaserSharedState } from './BootScene';
import { fitCoverBackground, spawnSparkleBurst } from './TitleScene';

const BG_BY_SCENE: Partial<Record<GameSceneId, string>> = {
  stable: 'bg-stable',
  garden: 'bg-title',
  castle: 'bg-castle',
  photo: 'bg-valley',
  aalsmeer: 'bg-aalsmeer',
  minigames: 'bg-valley',
};

/**
 * Full-body animated interactive stage shared by Cozy Stable, Magic Garden,
 * Rainbow Castle, Photo Studio, Mini-Games, and Magical Aalsmeer: Flower Village.
 * Always renders the complete animated AnimalRig (never a circular portrait).
 */
export class DestinationStageScene extends Phaser.Scene {
  private bg: Phaser.GameObjects.Image | null = null;
  private animal: AnimalRig | null = null;
  private unsubUpdate: (() => void) | null = null;
  private currentSceneId: GameSceneId = 'stable';

  constructor() {
    super({ key: 'DestinationStageScene' });
  }

  public create(): void {
    const { width, height } = this.scale;
    const shared = this.registry.get('sharedState') as PhaserSharedState;
    this.currentSceneId = shared.activeScene;

    const bgKey = BG_BY_SCENE[this.currentSceneId] ?? 'bg-valley';
    this.bg = this.add.image(width * 0.5, height * 0.5, bgKey).setDepth(0);

    this.animal = new AnimalRig(
      this,
      width * 0.5,
      height * 0.62,
      shared.species,
      shared.appearance,
      'dest-animal',
      true,
    );
    this.animal.setDepth(20);

    this.animal.on('petted', () => {
      audioEngine.unlockAndStartMusic();
      if (this.animal) {
        audioEngine.playSpeciesReaction(this.animal.species, 'happy');
        spawnSparkleBurst(this, this.animal.x, this.animal.y - 36, 12);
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

    // Custom events from Stable / Garden / Castle / Photo Studio / Aalsmeer HUDs
    const onDestinationAction = (ev: Event) => {
      const detail = (ev as CustomEvent<{
        type: 'feed' | 'water' | 'sleep' | 'wake' | 'pose' | 'celebrate' | 'bg';
        expression?: UnicornExpression;
        bgKey?: string;
      }>).detail;
      if (!this.animal || !detail) return;

      if (detail.type === 'bg' && detail.bgKey && this.bg) {
        this.bg.setTexture(detail.bgKey);
        fitCoverBackground(this.bg, this.scale.width, this.scale.height);
        return;
      }
      if (detail.type === 'pose' && detail.expression) {
        this.animal.setExpression(detail.expression);
        if (detail.expression === 'delighted') this.animal.playHappyReaction();
        if (detail.expression === 'silly') this.animal.playNoseBoop();
        return;
      }
      if (detail.type === 'sleep') {
        this.animal.setExpression('sleepy');
        return;
      }
      if (detail.type === 'wake') {
        this.animal.setExpression('happy');
        this.animal.playHappyReaction();
        return;
      }
      if (detail.type === 'feed') {
        audioEngine.playTreatMunch();
        this.animal.playHappyReaction();
        spawnSparkleBurst(this, this.animal.x + 50, this.animal.y - 40, 12);
        return;
      }
      if (detail.type === 'water') {
        audioEngine.playWaterSplash();
        this.animal.playHappyReaction();
        spawnSparkleBurst(this, this.animal.x, this.animal.y - 24, 10);
        return;
      }
      if (detail.type === 'celebrate') {
        audioEngine.playCelebration();
        this.animal.playHappyReaction();
        spawnSparkleBurst(this, this.animal.x, this.animal.y - 45, 22);
      }
    };
    window.addEventListener('rv:dest-action', onDestinationAction);

    this.unsubUpdate = gameEvents.on('animal:update', ({ species, appearance }) => {
      if (this.animal) {
        this.animal.setAnimal(species, appearance);
        this.animal.playHappyReaction();
        spawnSparkleBurst(this, this.animal.x, this.animal.y - 36, 10);
      }
    });

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off('resize', onResize);
      window.removeEventListener('rv:dest-action', onDestinationAction);
      this.unsubUpdate?.();
      this.unsubUpdate = null;
    });
  }

  private layoutScene(width: number, height: number): void {
    if (this.bg) fitCoverBackground(this.bg, width, height);
    if (!this.animal) return;
    const baseScale = Math.min(width / 1280, height / 800);
    const isCompact = height < 480;

    if (this.currentSceneId === 'minigames') {
      this.animal.setVisible(false);
      return;
    }

    this.animal.setVisible(true);
    const xRatio =
      this.currentSceneId === 'aalsmeer' || this.currentSceneId === 'garden' ? 0.28 : 0.5;
    const yRatio = isCompact ? 0.56 : 0.6;
    const scaleMult =
      this.currentSceneId === 'stable' || this.currentSceneId === 'photo'
        ? isCompact
          ? 1.1
          : 1.24
        : isCompact
          ? 0.92
          : 1.05;

    this.animal.setPosition(width * xRatio, height * yRatio).setScale(baseScale * scaleMult);
  }

  public update(_time: number, delta: number): void {
    if (this.animal?.visible) {
      this.animal.updateAnimation(delta);
    }
  }
}
