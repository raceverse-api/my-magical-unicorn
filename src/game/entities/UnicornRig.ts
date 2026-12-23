import Phaser from 'phaser';
import type { BodyRegion, UnicornAppearance, UnicornExpression } from '@/data/types';
import {
  buildUnicornTextureSet,
  type UnicornTextureSet,
} from '@/assets/unicorns/unicornLayerFactory';
import { UnicornAnimator } from '@/game/animations/unicornAnimator';

export interface RegionHitEllipse {
  region: BodyRegion;
  /** Local coordinates relative to UnicornRig center */
  x: number;
  y: number;
  rx: number;
  ry: number;
}

/**
 * Modular, layered, interactive Phaser 3 Unicorn character.
 * Supports dynamic appearance customization, organic idle & reaction animations,
 * and anatomical body-region hit detection for the Spa washing system.
 */
export class UnicornRig extends Phaser.GameObjects.Container {
  private texturesSet: UnicornTextureSet;
  private animator = new UnicornAnimator();
  private appearance: UnicornAppearance;
  private rigId: string;

  private groundShadow: Phaser.GameObjects.Ellipse;
  private characterRoot: Phaser.GameObjects.Container;
  private torsoGroup: Phaser.GameObjects.Container;
  private headPivot: Phaser.GameObjects.Container;

  private tailImg: Phaser.GameObjects.Image;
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
    { region: 'head', x: 78, y: -96, rx: 72, ry: 66 },
    { region: 'mane', x: 34, y: -110, rx: 68, ry: 74 },
    { region: 'neck', x: 46, y: -22, rx: 46, ry: 44 },
    { region: 'body', x: -16, y: 12, rx: 94, ry: 62 },
    { region: 'legs', x: -12, y: 108, rx: 92, ry: 52 },
    { region: 'tail', x: -136, y: 38, rx: 56, ry: 82 },
  ];

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    appearance: UnicornAppearance,
    rigId = 'unicorn-main',
    interactive = true,
  ) {
    super(scene, x, y);
    this.rigId = rigId;
    this.appearance = { ...appearance };
    this.texturesSet = buildUnicornTextureSet(scene, rigId, this.appearance);

    // Soft ground contact shadow
    this.groundShadow = scene.add.ellipse(-6, 162, 236, 44, 0x3b245c, 0.2);
    this.add(this.groundShadow);

    this.characterRoot = scene.add.container(0, 0);
    this.add(this.characterRoot);

    // Tail anchored at rump
    this.tailImg = scene.add
      .image(-92, 6, this.texturesSet.tail)
      .setScale(0.5)
      .setOrigin(0.86, 0.2);

    // Legs
    this.backLegsImg = scene.add
      .image(-12, 92, this.texturesSet.backLegs)
      .setScale(0.5)
      .setOrigin(0.5, 0.5);

    this.frontLegsImg = scene.add
      .image(-12, 94, this.texturesSet.frontLegs)
      .setScale(0.5)
      .setOrigin(0.5, 0.5);

    // Breathing torso group
    this.torsoGroup = scene.add.container(0, 0);
    this.bodyImg = scene.add
      .image(-4, 6, this.texturesSet.body)
      .setScale(0.5)
      .setOrigin(0.5, 0.5);

    this.neckAccessoryImg = scene.add
      .image(56, -24, this.texturesSet.neckAccessory)
      .setScale(0.5)
      .setOrigin(0.5, 0.5);

    this.torsoGroup.add([this.bodyImg, this.neckAccessoryImg]);

    // Articulated head pivot anchored at top of neck
    this.headPivot = scene.add.container(64, -56);

    this.backManeImg = scene.add
      .image(-44, 4, this.texturesSet.backMane)
      .setScale(0.5)
      .setOrigin(0.75, 0.18);

    this.earBackImg = scene.add
      .image(34, -84, this.texturesSet.earBack)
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
      .image(-16, -78, this.texturesSet.earFront)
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
      this.on('pointerdown', () => {
        this.playHappyReaction();
      });
    }

    scene.add.existing(this);
  }

  public setAppearance(next: UnicornAppearance): void {
    this.appearance = { ...next };
    this.texturesSet = buildUnicornTextureSet(this.scene, this.rigId, this.appearance);
    this.tailImg.setTexture(this.texturesSet.tail);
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

  public setExpression(expr: UnicornExpression): void {
    this.animator.setBaseExpression(expr);
  }

  public playHappyReaction(): void {
    this.animator.triggerHappyBounce(1);
    this.emit('petted');
  }

  public playSurprisedReaction(): void {
    this.animator.triggerSurprised();
  }

  /**
   * Maps a world-space pointer position to an anatomical body region
   * (used by the Spa washing, foaming, drying, and brushing systems).
   */
  public hitTestBodyRegion(worldX: number, worldY: number): BodyRegion | null {
    const localX = (worldX - this.x) / this.scaleX;
    const localY = (worldY - this.y) / this.scaleY;

    for (const r of UnicornRig.BODY_REGIONS) {
      const dx = (localX - r.x) / r.rx;
      const dy = (localY - r.y) / r.ry;
      if (dx * dx + dy * dy <= 1) {
        return r.region;
      }
    }
    return null;
  }

  public updateAnimation(deltaMs: number): void {
    const state = this.animator.step(deltaMs);

    this.characterRoot.y = state.bounceY;
    this.characterRoot.setScale(state.bounceScaleX, state.bounceScaleY);

    // Ground shadow narrows subtly when unicorn jumps
    const shadowScale = Math.max(0.75, 1 + state.bounceY * 0.004);
    this.groundShadow.setScale(shadowScale, shadowScale);

    // Torso breathing
    this.torsoGroup.y = state.breathY;
    this.torsoGroup.setScale(state.breathScaleX, state.breathScaleY);

    // Head tilt & gentle nod
    this.headPivot.y = -56 + state.headNodY;
    this.headPivot.rotation = state.headTiltRad;

    // Ears, tail & mane secondary motion
    this.earFrontImg.rotation = -0.22 + state.earFrontRotRad;
    this.earBackImg.rotation = 0.22 + state.earBackRotRad;
    this.tailImg.rotation = state.tailRotRad;
    this.backManeImg.rotation = state.maneRotRad;
    this.frontManeImg.rotation = state.maneRotRad * 0.5;

    // Expression texture swap
    if (state.activeExpression !== this.lastExpression) {
      this.lastExpression = state.activeExpression;
      this.eyesImg.setTexture(this.texturesSet.eyes[state.activeExpression]);
    }
  }
}
