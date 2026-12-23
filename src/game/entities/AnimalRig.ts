import Phaser from 'phaser';
import type {
  AnimalAppearance,
  AnimalSpecies,
  BodyRegion,
  UnicornExpression,
} from '@/data/types';
import {
  buildAnimalTextureSet,
  type AnimalTextureSet,
} from '@/assets/unicorns/animalLayerFactory';
import { UnicornAnimator } from '@/game/animations/unicornAnimator';

export interface RegionHitEllipse {
  region: BodyRegion;
  x: number;
  y: number;
  rx: number;
  ry: number;
}

export class AnimalRig extends Phaser.GameObjects.Container {
  private texturesSet: AnimalTextureSet;
  private animator = new UnicornAnimator();
  private appearance: AnimalAppearance;
  public species: AnimalSpecies;
  private rigId: string;

  private groundShadow: Phaser.GameObjects.Ellipse;
  private characterRoot: Phaser.GameObjects.Container;
  private torsoGroup: Phaser.GameObjects.Container;
  private headPivot: Phaser.GameObjects.Container;

  private tailImg: Phaser.GameObjects.Image;
  private wingImg: Phaser.GameObjects.Image;
  private backLegsImg: Phaser.GameObjects.Image;
  private bodyImg: Phaser.GameObjects.Image;
  private frontLegsImg: Phaser.GameObjects.Image;
  private neckAccessoryImg: Phaser.GameObjects.Image;
  private backManeImg: Phaser.GameObjects.Image;
  private earBackImg: Phaser.GameObjects.Image;
  private headImg: Phaser.GameObjects.Image;
  private eyesImg: Phaser.GameObjects.Image;
  private earFrontImg: Phaser.GameObjects.Image;
  private hornImg: Phaser.GameObjects.Image;
  private hornDecorationImg: Phaser.GameObjects.Image;
  private frontManeImg: Phaser.GameObjects.Image;
  private hairAccessoryImg: Phaser.GameObjects.Image;

  private lastExpression: UnicornExpression = 'happy';

  public static readonly BODY_REGIONS: RegionHitEllipse[] = [
    { region: 'head', x: 78, y: -96, rx: 74, ry: 68 },
    { region: 'mane', x: 34, y: -110, rx: 70, ry: 74 },
    { region: 'neck', x: 46, y: -22, rx: 48, ry: 44 },
    { region: 'body', x: -16, y: 12, rx: 98, ry: 64 },
    { region: 'legs', x: -12, y: 108, rx: 94, ry: 54 },
    { region: 'tail', x: -136, y: 38, rx: 60, ry: 84 },
  ];

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    species: AnimalSpecies,
    appearance: AnimalAppearance,
    rigId = 'animal-main',
    interactive = true,
  ) {
    super(scene, x, y);
    this.rigId = rigId;
    this.species = species;
    this.appearance = { ...appearance };
    this.texturesSet = buildAnimalTextureSet(scene, rigId, species, this.appearance);

    // Warm integrated ambient ground shadow
    this.groundShadow = scene.add.ellipse(-6, 158, 250, 46, 0x3b2654, 0.24);
    this.add(this.groundShadow);

    this.characterRoot = scene.add.container(0, 0);
    this.add(this.characterRoot);

    this.tailImg = scene.add
      .image(-92, 8, this.texturesSet.tail)
      .setScale(0.5)
      .setOrigin(0.86, 0.24);

    this.wingImg = scene.add
      .image(-28, -28, this.texturesSet.wingBack)
      .setScale(0.5)
      .setOrigin(0.84, 0.85);

    this.backLegsImg = scene.add
      .image(-12, 92, this.texturesSet.backLegs)
      .setScale(0.5)
      .setOrigin(0.5, 0.5);

    this.frontLegsImg = scene.add
      .image(-12, 94, this.texturesSet.frontLegs)
      .setScale(0.5)
      .setOrigin(0.5, 0.5);

    this.torsoGroup = scene.add.container(0, 0);
    this.bodyImg = scene.add
      .image(-4, 6, this.texturesSet.body)
      .setScale(0.5)
      .setOrigin(0.5, 0.5);

    this.neckAccessoryImg = scene.add
      .image(56, -24, this.texturesSet.neckAccessory)
      .setScale(0.5)
      .setOrigin(0.5, 0.5);

    this.torsoGroup.add([this.wingImg, this.bodyImg, this.neckAccessoryImg]);

    this.headPivot = scene.add.container(64, -56);

    this.backManeImg = scene.add
      .image(-44, 4, this.texturesSet.backMane)
      .setScale(0.5)
      .setOrigin(0.75, 0.18);

    this.earBackImg = scene.add
      .image(34, -82, this.texturesSet.earBack)
      .setScale(0.5)
      .setOrigin(0.45, 0.88)
      .setRotation(0.22);

    this.headImg = scene.add
      .image(20, -34, this.texturesSet.head)
      .setScale(0.5)
      .setOrigin(0.5, 0.5);

    this.eyesImg = scene.add
      .image(20, -34, this.texturesSet.eyes.happy)
      .setScale(0.5)
      .setOrigin(0.5, 0.5);

    this.hornImg = scene.add
      .image(34, -108, this.texturesSet.horn)
      .setScale(0.5)
      .setOrigin(0.5, 0.92)
      .setRotation(0.32);

    this.hornDecorationImg = scene.add
      .image(34, -108, this.texturesSet.hornDecoration)
      .setScale(0.5)
      .setOrigin(0.5, 0.92)
      .setRotation(0.32);

    this.frontManeImg = scene.add
      .image(-6, -74, this.texturesSet.frontMane)
      .setScale(0.5)
      .setOrigin(0.5, 0.42);

    this.earFrontImg = scene.add
      .image(-16, -76, this.texturesSet.earFront)
      .setScale(0.5)
      .setOrigin(0.55, 0.88)
      .setRotation(-0.22);

    this.hairAccessoryImg = scene.add
      .image(4, -100, this.texturesSet.hairAccessory)
      .setScale(0.5)
      .setOrigin(0.5, 0.5);

    this.headPivot.add([
      this.backManeImg,
      this.earBackImg,
      this.headImg,
      this.eyesImg,
      this.hornImg,
      this.hornDecorationImg,
      this.frontManeImg,
      this.earFrontImg,
      this.hairAccessoryImg,
    ]);

    this.characterRoot.add([
      this.tailImg,
      this.backLegsImg,
      this.torsoGroup,
      this.frontLegsImg,
      this.headPivot,
    ]);

    if (interactive) {
      this.setSize(340, 340);
      this.setInteractive({ useHandCursor: true });
      this.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        if (this.isNoseHit(pointer.worldX, pointer.worldY)) {
          this.playNoseBoop();
          this.emit('nose-booped');
        } else {
          this.playHappyReaction();
        }
      });
    }

    scene.add.existing(this);
  }

  public setAnimal(species: AnimalSpecies, next: AnimalAppearance): void {
    this.species = species;
    this.appearance = { ...next };
    this.texturesSet = buildAnimalTextureSet(this.scene, this.rigId, species, this.appearance);
    this.tailImg.setTexture(this.texturesSet.tail);
    this.wingImg.setTexture(this.texturesSet.wingBack);
    this.backLegsImg.setTexture(this.texturesSet.backLegs);
    this.bodyImg.setTexture(this.texturesSet.body);
    this.frontLegsImg.setTexture(this.texturesSet.frontLegs);
    this.neckAccessoryImg.setTexture(this.texturesSet.neckAccessory);
    this.backManeImg.setTexture(this.texturesSet.backMane);
    this.earBackImg.setTexture(this.texturesSet.earBack);
    this.headImg.setTexture(this.texturesSet.head);
    this.eyesImg.setTexture(this.texturesSet.eyes[this.lastExpression]);
    this.hornImg.setTexture(this.texturesSet.horn);
    this.hornDecorationImg.setTexture(this.texturesSet.hornDecoration);
    this.frontManeImg.setTexture(this.texturesSet.frontMane);
    this.earFrontImg.setTexture(this.texturesSet.earFront);
    this.hairAccessoryImg.setTexture(this.texturesSet.hairAccessory);
  }

  public setAppearance(next: AnimalAppearance): void {
    this.setAnimal(this.species, next);
  }

  public setExpression(expr: UnicornExpression): void {
    this.animator.setBaseExpression(expr);
  }

  public playHappyReaction(): void {
    this.animator.triggerHappyBounce(1);
    this.emit('petted');
  }

  public playTickleReaction(): void {
    this.animator.triggerTickleWiggle();
  }

  public playColdShiver(): void {
    this.animator.triggerColdShiver();
  }

  public playNoseBoop(): void {
    this.animator.triggerNoseBoop();
  }

  public playSneeze(): void {
    this.animator.triggerSneeze();
  }

  public isNoseHit(worldX: number, worldY: number): boolean {
    const localX = (worldX - this.x) / this.scaleX;
    const localY = (worldY - this.y) / this.scaleY;
    const dx = localX - 114;
    const dy = localY - -72;
    return dx * dx + dy * dy <= 34 * 34;
  }

  public isBellyHit(worldX: number, worldY: number): boolean {
    const localX = (worldX - this.x) / this.scaleX;
    const localY = (worldY - this.y) / this.scaleY;
    const dx = (localX - 24) / 62;
    const dy = (localY - 38) / 42;
    return dx * dx + dy * dy <= 1;
  }

  public hitTestBodyRegion(worldX: number, worldY: number): BodyRegion | null {
    const localX = (worldX - this.x) / this.scaleX;
    const localY = (worldY - this.y) / this.scaleY;

    for (const r of AnimalRig.BODY_REGIONS) {
      const dx = (localX - r.x) / r.rx;
      const dy = (localY - r.y) / r.ry;
      if (dx * dx + dy * dy <= 1) {
        return r.region;
      }
    }
    return null;
  }

  public getRegionWorldCenter(region: BodyRegion): { x: number; y: number } {
    const def = AnimalRig.BODY_REGIONS.find((r) => r.region === region) ?? AnimalRig.BODY_REGIONS[3];
    return {
      x: this.x + def.x * this.scaleX,
      y: this.y + def.y * this.scaleY,
    };
  }

  public updateAnimation(deltaMs: number): void {
    const state = this.animator.step(deltaMs);

    this.characterRoot.x = state.wiggleX;
    this.characterRoot.y = state.bounceY;
    this.characterRoot.setScale(state.bounceScaleX, state.bounceScaleY);

    const shadowScale = Math.max(0.75, 1 + state.bounceY * 0.004);
    this.groundShadow.setScale(shadowScale, shadowScale);

    this.torsoGroup.y = state.breathY;
    this.torsoGroup.setScale(state.breathScaleX, state.breathScaleY);
    this.frontLegsImg.y = 94 + state.frontLegY;
    this.backLegsImg.y = 92 + state.backLegY;

    this.wingImg.rotation = state.wingRotRad;

    this.headPivot.y = -56 + state.headNodY;
    this.headPivot.rotation = state.headTiltRad;

    this.earFrontImg.rotation = -0.22 + state.earFrontRotRad;
    this.earBackImg.rotation = 0.22 + state.earBackRotRad;
    this.tailImg.rotation = state.tailRotRad;
    this.backManeImg.rotation = state.maneRotRad;
    this.frontManeImg.rotation = state.maneRotRad * 0.5;

    if (state.activeExpression !== this.lastExpression) {
      this.lastExpression = state.activeExpression;
      this.eyesImg.setTexture(this.texturesSet.eyes[state.activeExpression]);
    }
  }
}
