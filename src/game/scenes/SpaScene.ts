import Phaser from 'phaser';
import type { BodyRegion, SpaToolId } from '@/data/types';
import { getLevelById } from '@/data/levels';
import { AnimalRig } from '@/game/entities/AnimalRig';
import { SafeDragController } from '@/game/interactions/dragSystem';
import {
  ALL_BODY_REGIONS,
  applySpaToolToRegion,
  createDirtySpaState,
  evaluateSpaLevelProgress,
  type SpaActivityProgress,
} from '@/game/systems/spaState';
import { audioEngine } from '@/game/systems/audioEngine';
import { gameEvents } from '@/game/systems/eventBus';
import type { PhaserSharedState } from './BootScene';
import { fitCoverBackground, spawnSparkleBurst } from './TitleScene';
import {
  computeGroundedFromBgImage,
  SCENE_GROUND_PLACEMENTS,
} from './scenePlacementConfig';

interface FloatingBubble {
  img: Phaser.GameObjects.Image;
  speedY: number;
  sway: number;
  baseX: number;
}

/**
 * Full Interactive Unicorn & Animal Spa Scene:
 * - Localized leaves & mud patches attached to body regions
 * - Draggable Shower, Shampoo, Sponge, Towel, Brush, Tickle, Treat, Dress-Up
 * - Poppable floating bubbles, nose boops, belly rubs, Dino bubble sneezes & cold-water shiver
 * - Real objective tracking & celebration for Levels 1 through 6
 */
export class SpaScene extends Phaser.Scene {
  private bg: Phaser.GameObjects.Image | null = null;
  private animal: AnimalRig | null = null;
  private activeTool: SpaToolId = 'hand';
  private dragController: SafeDragController | null = null;

  private mudSprites = new Map<BodyRegion, Phaser.GameObjects.Image>();
  private foamSprites = new Map<BodyRegion, Phaser.GameObjects.Image>();
  private wetSprites = new Map<BodyRegion, Phaser.GameObjects.Image>();
  private leafSprites: Phaser.GameObjects.Image[] = [];
  private bubbles: FloatingBubble[] = [];

  private progress!: SpaActivityProgress;
  private levelCompletedEmitted = false;
  private dinoShivered = false;
  private lastDinoSneezeAt = 0;
  private lastBroadcastAt = 0;

  private unsubs: Array<() => void> = [];

  constructor() {
    super({ key: 'SpaScene' });
  }

  public create(): void {
    const { width, height } = this.scale;
    this.bg = this.add.image(width * 0.5, height * 0.5, 'bg-spa').setDepth(0);

    const shared = this.registry.get('sharedState') as PhaserSharedState;
    const levelDef = getLevelById(shared.activeLevelId);
    this.levelCompletedEmitted = false;
    this.dinoShivered = false;
    this.activeTool = 'hand';

    this.animal = new AnimalRig(
      this,
      width * 0.5,
      height * 0.56,
      shared.species,
      shared.appearance,
      'spa-animal',
      false,
    );
    this.animal.setDepth(20);

    this.progress = {
      levelId: levelDef.id,
      leavesRemaining: levelDef.goals.leavesCount,
      leavesTotal: levelDef.goals.leavesCount,
      bubblesPopped: 0,
      treatsFed: 0,
      playfulInteractions: 0,
      hasAppliedAccessory: shared.appearance.hairAccessory !== 'none',
      hasUsedSoap: false,
      hasUsedWater: false,
      regions: createDirtySpaState(levelDef.goals.initialDirt),
    };

    this.layoutScene(width, height);
    this.buildRegionOverlays();
    this.spawnLeaves(levelDef.goals.leavesCount);
    this.spawnAmbientBubbles(levelDef.goals.bubblesToPop > 0 ? 10 : 6);

    this.setupInteractions();
    this.broadcastProgress(true);

    const onResize = (gameSize: Phaser.Structs.Size) => {
      this.layoutScene(gameSize.width, gameSize.height);
      this.syncOverlayPositions();
      this.syncLeafPositions();
    };
    this.scale.on('resize', onResize);

    this.unsubs = [
      gameEvents.on('spa:tool-change', ({ tool }) => {
        this.activeTool = tool;
        if (tool === 'treat') {
          this.tossTreat();
        }
      }),
      gameEvents.on('spa:trigger-treat', () => {
        this.tossTreat();
      }),
      gameEvents.on('spa:trigger-accessory', () => {
        this.progress.hasAppliedAccessory = true;
        if (this.animal) {
          this.animal.playHappyReaction();
          spawnSparkleBurst(this, this.animal.x, this.animal.y - 60, 16);
        }
        this.broadcastProgress(true);
      }),
      gameEvents.on('spa:replay', ({ levelId }) => {
        const s = this.registry.get('sharedState') as PhaserSharedState;
        this.registry.set('sharedState', { ...s, activeLevelId: levelId });
        this.scene.restart();
      }),
      gameEvents.on('animal:update', ({ species, appearance }) => {
        if (this.animal) {
          this.animal.setAnimal(species, appearance);
          this.layoutScene(this.scale.width, this.scale.height);
          this.syncOverlayPositions();
          this.syncLeafPositions();
          this.animal.playHappyReaction();
          if (appearance.hairAccessory !== 'none') {
            this.progress.hasAppliedAccessory = true;
            this.broadcastProgress(true);
          }
        }
      }),
    ];

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off('resize', onResize);
      this.dragController?.end();
      this.unsubs.forEach((u) => u());
      this.unsubs = [];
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
      SCENE_GROUND_PLACEMENTS.spa,
      this.animal.getFootOffsetLocalY(),
    );
    this.animal.setPosition(t.x, t.y).setScale(t.scale, t.scale);
  }

  private syncLeafPositions(): void {
    if (!this.animal) return;
    const anchors = this.animal.getActiveLeafAnchors();
    const sc = this.animal.scaleX;
    this.leafSprites.forEach((leaf, idx) => {
      const a = anchors[idx];
      if (a && leaf.active && !leaf.getData('plucked')) {
        leaf.setPosition(this.animal!.x + a.dx * sc, this.animal!.y + a.dy * sc).setScale(sc * 0.85);
      }
    });
  }

  private buildRegionOverlays(): void {
    this.mudSprites.clear();
    this.foamSprites.clear();
    this.wetSprites.clear();

    for (const region of ALL_BODY_REGIONS) {
      const mud = this.add.image(0, 0, 'fx-mud').setDepth(28).setAlpha(0.85);
      const foam = this.add.image(0, 0, 'fx-foam').setDepth(32).setAlpha(0);
      const wet = this.add.image(0, 0, 'fx-droplet').setDepth(30).setAlpha(0);

      this.mudSprites.set(region, mud);
      this.foamSprites.set(region, foam);
      this.wetSprites.set(region, wet);
    }

    this.syncOverlayPositions();
    this.syncRegionVisuals();
  }

  private syncOverlayPositions(): void {
    if (!this.animal) return;
    const sc = this.animal.scaleX;
    for (const region of ALL_BODY_REGIONS) {
      const pos = this.animal.getRegionWorldCenter(region);
      const mud = this.mudSprites.get(region);
      const foam = this.foamSprites.get(region);
      const wet = this.wetSprites.get(region);
      const regionScale = region === 'body' ? 1.25 : region === 'legs' ? 1.05 : 0.9;
      mud?.setPosition(pos.x, pos.y).setScale(sc * regionScale);
      foam?.setPosition(pos.x, pos.y - 6 * sc).setScale(sc * regionScale * 1.1);
      wet?.setPosition(pos.x + 12 * sc, pos.y + 8 * sc).setScale(sc * 0.85);
    }
  }

  private syncRegionVisuals(): void {
    for (const region of ALL_BODY_REGIONS) {
      const state = this.progress.regions[region];
      const mud = this.mudSprites.get(region);
      const foam = this.foamSprites.get(region);
      const wet = this.wetSprites.get(region);
      if (mud) {
        mud.setAlpha(state.dirt > 0.08 ? Math.min(0.92, state.dirt) : 0);
      }
      if (foam) {
        foam.setAlpha(state.soap > 0.06 ? Math.min(0.95, state.soap) : 0);
      }
      if (wet) {
        wet.setAlpha(state.wetness > 0.2 ? Math.min(0.85, state.wetness * 0.85) : 0);
      }
    }
  }

  private spawnLeaves(count: number): void {
    if (!this.animal) return;
    this.leafSprites = [];
    const anchors = this.animal.getLeafWorldAnchors();

    const sc = this.animal.scaleX;
    for (let i = 0; i < Math.min(count, anchors.length); i++) {
      const a = anchors[i];
      const leaf = this.add
        .image(a.x, a.y, 'fx-leaf')
        .setDepth(36)
        .setScale(sc * 0.85)
        .setRotation(a.rot)
        .setInteractive({ useHandCursor: true });

      leaf.on('pointerdown', () => this.pluckLeaf(leaf));
      this.leafSprites.push(leaf);
    }
  }

  private pluckLeaf(leaf: Phaser.GameObjects.Image): void {
    if (!leaf.active || leaf.getData('plucked')) return;
    leaf.setData('plucked', true);
    audioEngine.unlockAndStartMusic();
    audioEngine.playBubblePop();
    spawnSparkleBurst(this, leaf.x, leaf.y, 6);

    this.progress.leavesRemaining = Math.max(0, this.progress.leavesRemaining - 1);
    this.tweens.add({
      targets: leaf,
      y: leaf.y - 70,
      x: leaf.x + (Math.random() - 0.5) * 90,
      rotation: leaf.rotation + 2.4,
      alpha: 0,
      duration: 420,
      ease: 'Cubic.easeOut',
      onComplete: () => leaf.destroy(),
    });
    this.broadcastProgress(true);
  }

  private spawnTappableBubble(x: number, y: number, scale = 0.6): void {
    const img = this.add
      .image(x, y, 'fx-bubble')
      .setScale(scale)
      .setAlpha(0.88)
      .setDepth(42)
      .setInteractive({ useHandCursor: true });

    const entry: FloatingBubble = {
      img,
      speedY: 18 + Math.random() * 20,
      sway: Math.random() * Math.PI * 2,
      baseX: x,
    };
    this.bubbles.push(entry);

    img.on('pointerdown', () => {
      audioEngine.unlockAndStartMusic();
      audioEngine.playBubblePop();
      spawnSparkleBurst(this, img.x, img.y, 7);
      this.progress.bubblesPopped += 1;
      this.animal?.playHappyReaction();
      img.destroy();
      this.bubbles = this.bubbles.filter((b) => b !== entry);
      this.broadcastProgress(true);
    });
  }

  private spawnAmbientBubbles(count: number): void {
    const { width, height } = this.scale;
    for (let i = 0; i < count; i++) {
      this.spawnTappableBubble(
        width * (0.16 + Math.random() * 0.68),
        height * (0.22 + Math.random() * 0.58),
        0.48 + Math.random() * 0.34,
      );
    }
  }

  private setupInteractions(): void {
    this.dragController = new SafeDragController({
      onStart: (pt) => {
        audioEngine.unlockAndStartMusic();
        if (!this.animal) return;

        // Direct tap nose boop!
        if (
          (this.activeTool === 'hand' || this.activeTool === 'tickle') &&
          this.animal.isNoseHit(pt.x, pt.y)
        ) {
          this.animal.playNoseBoop();
          audioEngine.playNoseBoop();
          this.progress.playfulInteractions += 1;
          this.spawnHeartPop(pt.x, pt.y);
          this.broadcastProgress(true);
          return;
        }

        // Direct tickle / belly rub tap
        if (this.activeTool === 'tickle') {
          this.triggerTickleOrBelly(pt.x, pt.y);
        }
      },
      onMoveSample: (pt, deltaMs) => {
        if (!this.animal) return;

        // Swiping leaves with hand/brush plucks them too!
        if (this.activeTool === 'hand' || this.activeTool === 'brush') {
          for (const leaf of this.leafSprites) {
            if (leaf.active && !leaf.getData('plucked') && Phaser.Math.Distance.Between(pt.x, pt.y, leaf.x, leaf.y) < 38) {
              this.pluckLeaf(leaf);
            }
          }
        }

        const region = this.animal.hitTestBodyRegion(pt.x, pt.y);
        if (!region) return;

        const dtSec = deltaMs / 1000;

        if (this.activeTool === 'tickle' || this.activeTool === 'hand') {
          if (this.animal.isBellyHit(pt.x, pt.y) && Math.random() < 0.16) {
            this.triggerTickleOrBelly(pt.x, pt.y);
          }
          return;
        }

        if (
          this.activeTool === 'shower' ||
          this.activeTool === 'shampoo' ||
          this.activeTool === 'sponge' ||
          this.activeTool === 'towel' ||
          this.activeTool === 'brush'
        ) {
          this.progress.regions = applySpaToolToRegion(
            this.progress.regions,
            region,
            this.activeTool,
            dtSec * 2.2,
          );
          if (this.activeTool === 'shower') this.progress.hasUsedWater = true;
          if (this.activeTool === 'shampoo') this.progress.hasUsedSoap = true;

          this.emitToolFx(this.activeTool, pt.x, pt.y, region);
          this.syncRegionVisuals();
          this.broadcastProgress(false);
        }
      },
      onEnd: () => {
        this.animal?.setExpression('happy');
        this.broadcastProgress(true);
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
  }

  private triggerTickleOrBelly(x: number, y: number): void {
    if (!this.animal) return;
    this.animal.playTickleReaction();
    audioEngine.playSpeciesReaction(this.animal.species, 'giggle');
    this.progress.playfulInteractions += 1;
    this.spawnHeartPop(x, y);
    this.broadcastProgress(true);
  }

  private spawnHeartPop(x: number, y: number): void {
    for (let i = 0; i < 3; i++) {
      const h = this.add
        .image(x + (Math.random() - 0.5) * 34, y, 'fx-heart')
        .setScale(0.45)
        .setDepth(55);
      this.tweens.add({
        targets: h,
        y: y - 75 - Math.random() * 30,
        alpha: 0,
        scale: 0.72,
        duration: 680,
        ease: 'Cubic.easeOut',
        onComplete: () => h.destroy(),
      });
    }
  }

  private tossTreat(): void {
    if (!this.animal) return;
    audioEngine.unlockAndStartMusic();
    const { width, height } = this.scale;
    const treat = this.add.image(width * 0.16, height * 0.82, 'fx-treat').setDepth(50).setScale(0.9);
    const mouth = this.animal.getMouthWorldPos();
    const mouthX = mouth.x;
    const mouthY = mouth.y;

    this.tweens.add({
      targets: treat,
      x: mouthX,
      y: mouthY,
      rotation: Math.PI * 2,
      scale: 0.45,
      duration: 520,
      ease: 'Quad.easeOut',
      onComplete: () => {
        treat.destroy();
        if (!this.animal) return;
        audioEngine.playTreatMunch();
        this.animal.playHappyReaction();
        this.spawnHeartPop(mouthX, mouthY - 12);
        this.progress.treatsFed += 1;
        this.broadcastProgress(true);
      },
    });
  }

  private emitToolFx(tool: SpaToolId, x: number, y: number, region: BodyRegion): void {
    if (!this.animal) return;

    if (tool === 'shower') {
      audioEngine.playWaterSplash();
      // Funny Baby Dinosaur reacts dramatically to the first splash of cold water!
      if (this.animal.species === 'dinosaur' && !this.dinoShivered) {
        this.dinoShivered = true;
        this.animal.playColdShiver();
        audioEngine.playSpeciesReaction('dinosaur', 'cold');
      } else {
        this.animal.setExpression('enjoying');
      }

      if (Math.random() < 0.55) {
        const drop = this.add
          .image(x + (Math.random() - 0.5) * 24, y - 24, 'fx-droplet')
          .setScale(0.55)
          .setDepth(46);
        this.tweens.add({
          targets: drop,
          y: y + 52,
          alpha: 0,
          duration: 340,
          onComplete: () => drop.destroy(),
        });
      }
      return;
    }

    if (tool === 'shampoo') {
      audioEngine.playScrubBubble();
      this.animal.setExpression('enjoying');
      if (Math.random() < 0.25 && this.bubbles.length < 18) {
        this.spawnTappableBubble(x + (Math.random() - 0.5) * 30, y - 10, 0.5);
      }
      // Funny Baby Dinosaur occasionally sneezes a burst of bubbles when soaped near head!
      const now = performance.now();
      if (
        this.animal.species === 'dinosaur' &&
        region === 'head' &&
        now - this.lastDinoSneezeAt > 4500
      ) {
        this.lastDinoSneezeAt = now;
        this.animal.playSneeze();
        audioEngine.playSpeciesReaction('dinosaur', 'sneeze');
        for (let i = 0; i < 4; i++) {
          this.spawnTappableBubble(x + 24 + i * 26, y - 10 - i * 12, 0.68);
        }
      }
      return;
    }

    if (tool === 'sponge') {
      audioEngine.playScrubBubble();
      this.animal.setExpression('enjoying');
      if (Math.random() < 0.35) {
        const f = this.add
          .image(x + (Math.random() - 0.5) * 20, y, 'fx-foam')
          .setScale(0.36)
          .setDepth(46);
        this.tweens.add({
          targets: f,
          y: y - 30,
          alpha: 0,
          scale: 0.6,
          duration: 420,
          onComplete: () => f.destroy(),
        });
      }
      return;
    }

    if (tool === 'towel') {
      audioEngine.playBrushSwish();
      this.animal.setExpression('enjoying');
      if (Math.random() < 0.3) {
        spawnSparkleBurst(this, x, y, 3);
      }
      return;
    }

    if (tool === 'brush') {
      audioEngine.playBrushSwish();
      this.animal.setExpression('enjoying');
      if (Math.random() < 0.38) {
        spawnSparkleBurst(this, x, y, 4);
      }
    }
  }

  private broadcastProgress(force: boolean): void {
    const now = performance.now();
    if (!force && now - this.lastBroadcastAt < 140) return;
    this.lastBroadcastAt = now;

    const levelDef = getLevelById(this.progress.levelId);
    const status = evaluateSpaLevelProgress(this.progress, levelDef);

    gameEvents.emit('spa:progress', {
      levelId: this.progress.levelId,
      status,
      bubblesPopped: this.progress.bubblesPopped,
      treatsFed: this.progress.treatsFed,
    });

    if (status.isComplete && !this.levelCompletedEmitted) {
      this.levelCompletedEmitted = true;
      audioEngine.playCelebration();
      if (this.animal) {
        this.animal.playHappyReaction();
        spawnSparkleBurst(this, this.animal.x, this.animal.y - 40, 26);
      }
      gameEvents.emit('spa:completed', {
        levelId: levelDef.id,
        rewardStars: levelDef.rewardStars,
      });
    }
  }

  public update(time: number, delta: number): void {
    this.animal?.updateAnimation(delta);
    const { width, height } = this.scale;
    const dt = delta / 1000;

    for (const b of this.bubbles) {
      if (!b.img.active) continue;
      b.img.y -= b.speedY * dt;
      b.img.x = b.baseX + Math.sin(time * 0.0022 + b.sway) * 18;
      if (b.img.y < -36) {
        b.img.y = height + 32;
        b.baseX = width * (0.15 + Math.random() * 0.7);
      }
    }
  }
}
