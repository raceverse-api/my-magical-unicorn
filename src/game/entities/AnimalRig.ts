import Phaser from 'phaser';
import type {
  AnimalAppearance,
  AnimalId,
  AnimalSpecies,
  BodyRegion,
  UnicornExpression,
} from '@/data/types';
import {
  buildAnimalTextureSet,
  type AnimalTextureSet,
} from '@/assets/unicorns/animalLayerFactory';
import {
  buildPainterlyTextureBundle,
  hasPilotTexturesLoaded,
  type PainterlyTextureBundle,
} from '@/assets/unicorns/painterlySpriteFactory';
import {
  PILOT_RIG_CONFIGS,
  resolvePilotCharacterId,
  type PartPlacement,
  type RegionHitEllipse,
  type SpeciesRigConfig,
} from '@/game/entities/speciesRigConfig';
import { UnicornAnimator } from '@/game/animations/unicornAnimator';

export type { RegionHitEllipse };

interface SharedStateLike {
  animalId?: AnimalId;
}

export class AnimalRig extends Phaser.GameObjects.Container {
  private animator = new UnicornAnimator();
  private appearance: AnimalAppearance;
  public species: AnimalSpecies;
  private rigId: string;

  private groundShadow: Phaser.GameObjects.Ellipse;
  private characterRoot: Phaser.GameObjects.Container;

  // Mode toggle: painterly modular layered rig (pilot: Luna, Barnaby, Mochi) vs legacy procedural rig
  private pilotConfig: SpeciesRigConfig | null = null;
  private pilotBundle: PainterlyTextureBundle | null = null;
  private legacyTextures: AnimalTextureSet | null = null;

  // Legacy procedural layers
  private legacyGroup: Phaser.GameObjects.Container | null = null;
  private torsoGroup: Phaser.GameObjects.Container | null = null;
  private headPivot: Phaser.GameObjects.Container | null = null;
  private tailImg: Phaser.GameObjects.Image | null = null;
  private wingImg: Phaser.GameObjects.Image | null = null;
  private backLegsImg: Phaser.GameObjects.Image | null = null;
  private bodyImg: Phaser.GameObjects.Image | null = null;
  private frontLegsImg: Phaser.GameObjects.Image | null = null;
  private neckAccessoryImg: Phaser.GameObjects.Image | null = null;
  private backManeImg: Phaser.GameObjects.Image | null = null;
  private earBackImg: Phaser.GameObjects.Image | null = null;
  private headImg: Phaser.GameObjects.Image | null = null;
  private eyesImg: Phaser.GameObjects.Image | null = null;
  private earFrontImg: Phaser.GameObjects.Image | null = null;
  private hornImg: Phaser.GameObjects.Image | null = null;
  private hornDecorationImg: Phaser.GameObjects.Image | null = null;
  private frontManeImg: Phaser.GameObjects.Image | null = null;
  private hairAccessoryImg: Phaser.GameObjects.Image | null = null;

  // Painterly modular pilot layers
  private pilotGroup: Phaser.GameObjects.Container | null = null;
  private pTorsoGroup: Phaser.GameObjects.Container | null = null;
  private pHeadPivot: Phaser.GameObjects.Container | null = null;
  private pTail: Phaser.GameObjects.Image | null = null;
  private pFarHind: Phaser.GameObjects.Image | null = null;
  private pFarFront: Phaser.GameObjects.Image | null = null;
  private pTorso: Phaser.GameObjects.Image | null = null;
  private pNeckAcc: Phaser.GameObjects.Image | null = null;
  private pNearHind: Phaser.GameObjects.Image | null = null;
  private pNearFront: Phaser.GameObjects.Image | null = null;
  private pBackMane: Phaser.GameObjects.Image | null = null;
  private pEarBack: Phaser.GameObjects.Image | null = null;
  private pHead: Phaser.GameObjects.Image | null = null;
  private pEyes: Phaser.GameObjects.Image | null = null;
  private pHorn: Phaser.GameObjects.Image | null = null;
  private pHornDec: Phaser.GameObjects.Image | null = null;
  private pFrontMane: Phaser.GameObjects.Image | null = null;
  private pEarFront: Phaser.GameObjects.Image | null = null;
  private pHairAcc: Phaser.GameObjects.Image | null = null;

  private lastExpression: UnicornExpression = 'happy';

  public static readonly BODY_REGIONS: RegionHitEllipse[] = [
    { region: 'head', x: 78, y: -96, rx: 74, ry: 68 },
    { region: 'mane', x: 34, y: -110, rx: 70, ry: 74 },
    { region: 'neck', x: 46, y: -22, rx: 48, ry: 44 },
    { region: 'body', x: -16, y: 12, rx: 98, ry: 64 },
    { region: 'legs', x: -12, y: 108, rx: 94, ry: 54 },
    { region: 'tail', x: -136, y: 38, rx: 60, ry: 84 },
  ];

  private static readonly LEGACY_LEAF_ANCHORS = [
    { dx: 35, dy: -115, rot: -0.4 },
    { dx: -15, dy: -18, rot: 0.35 },
    { dx: -110, dy: 28, rot: -0.6 },
    { dx: 70, dy: -65, rot: 0.5 },
    { dx: -48, dy: 34, rot: 0.15 },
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

    this.groundShadow = scene.add.ellipse(-6, 158, 250, 46, 0x3b2654, 0.24);
    this.add(this.groundShadow);

    this.characterRoot = scene.add.container(0, 0);
    this.add(this.characterRoot);

    this.rebuildVisualRig();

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

  private getActiveAnimalId(): AnimalId | undefined {
    const shared = this.scene.registry.get('sharedState') as SharedStateLike | undefined;
    return shared?.animalId;
  }

  private clearExistingVisuals(): void {
    this.pilotGroup?.destroy(true);
    this.pilotGroup = null;
    this.pTorsoGroup = null;
    this.pHeadPivot = null;
    this.pTail = null;
    this.pFarHind = null;
    this.pFarFront = null;
    this.pTorso = null;
    this.pNeckAcc = null;
    this.pNearHind = null;
    this.pNearFront = null;
    this.pBackMane = null;
    this.pEarBack = null;
    this.pHead = null;
    this.pEyes = null;
    this.pHorn = null;
    this.pHornDec = null;
    this.pFrontMane = null;
    this.pEarFront = null;
    this.pHairAcc = null;

    this.legacyGroup?.destroy(true);
    this.legacyGroup = null;
    this.torsoGroup = null;
    this.headPivot = null;
    this.tailImg = null;
    this.wingImg = null;
    this.backLegsImg = null;
    this.bodyImg = null;
    this.frontLegsImg = null;
    this.neckAccessoryImg = null;
    this.backManeImg = null;
    this.earBackImg = null;
    this.headImg = null;
    this.eyesImg = null;
    this.earFrontImg = null;
    this.hornImg = null;
    this.hornDecorationImg = null;
    this.frontManeImg = null;
    this.hairAccessoryImg = null;
  }

  private createPartImage(texKey: string, p: PartPlacement): Phaser.GameObjects.Image {
    return this.scene.add
      .image(p.x, p.y, texKey)
      .setScale(p.scale)
      .setOrigin(p.originX, p.originY)
      .setRotation(p.baseRotRad);
  }

  private rebuildVisualRig(): void {
    this.clearExistingVisuals();

    const pilotId = resolvePilotCharacterId(this.species, this.getActiveAnimalId());
    const candidateConfig = pilotId ? PILOT_RIG_CONFIGS[pilotId] : null;

    if (candidateConfig && hasPilotTexturesLoaded(this.scene, candidateConfig)) {
      this.pilotConfig = candidateConfig;
      this.legacyTextures = null;
      this.animator.setArchetype(candidateConfig.archetype);
      this.buildPilotRig(candidateConfig);
      return;
    }

    // Fallback to existing legacy procedural rig for the remaining 7 production animals
    this.pilotConfig = null;
    this.pilotBundle = null;
    this.animator.setArchetype('quadruped-equine');
    this.buildLegacyRig();
  }

  private buildPilotRig(cfg: SpeciesRigConfig): void {
    const bundle = buildPainterlyTextureBundle(this.scene, this.rigId, cfg, this.appearance);
    this.pilotBundle = bundle;

    // Ground shadow tuned per species
    this.groundShadow
      .setPosition(cfg.shadow.x, cfg.shadow.y)
      .setSize(cfg.shadow.width, cfg.shadow.height)
      .setFillStyle(cfg.shadow.color, cfg.shadow.alpha);

    this.pilotGroup = this.scene.add.container(0, 0);
    this.characterRoot.add(this.pilotGroup);

    this.pTail = this.createPartImage(bundle.tail, cfg.tail);
    this.pFarFront = this.createPartImage(bundle.farFront, cfg.limbs.farFront);
    this.pFarHind = this.createPartImage(bundle.farHind, cfg.limbs.farHind);

    this.pTorsoGroup = this.scene.add.container(0, 0);
    this.pTorso = this.createPartImage(bundle.torso, cfg.torso);
    this.pTorsoGroup.add(this.pTorso);

    if (bundle.neckAccessory) {
      const a = cfg.accessories.neck;
      this.pNeckAcc = this.scene.add
        .image(a.x, a.y, bundle.neckAccessory)
        .setScale(a.scale)
        .setOrigin(0.5, 0.5)
        .setRotation(a.rotRad);
      this.pTorsoGroup.add(this.pNeckAcc);
    }

    this.pNearHind = this.createPartImage(bundle.nearHind, cfg.limbs.nearHind);
    this.pNearFront = this.createPartImage(bundle.nearFront, cfg.limbs.nearFront);

    this.pHeadPivot = this.scene.add.container(cfg.headPivot.x, cfg.headPivot.y);

    if (cfg.backMane && bundle.backMane) {
      this.pBackMane = this.createPartImage(bundle.backMane, cfg.backMane);
      this.pHeadPivot.add(this.pBackMane);
    }

    if (cfg.earBack && bundle.earBack) {
      this.pEarBack = this.createPartImage(bundle.earBack, cfg.earBack);
      this.pHeadPivot.add(this.pEarBack);
    }

    // For Mochi (panda), both ears sit snugly behind her fluffy head contour
    if (cfg.id === 'mochi' && cfg.earFront && bundle.earFront) {
      this.pEarFront = this.createPartImage(bundle.earFront, cfg.earFront);
      this.pHeadPivot.add(this.pEarFront);
    }

    this.pHead = this.createPartImage(bundle.head, cfg.head);
    this.pHeadPivot.add(this.pHead);

    this.pEyes = this.scene.add
      .image(
        cfg.faceOverlayOffset.x,
        cfg.faceOverlayOffset.y,
        bundle.expressions[this.lastExpression],
      )
      .setScale(cfg.faceOverlayOffset.scale * 0.5)
      .setOrigin(cfg.head.originX, cfg.head.originY);
    this.pHeadPivot.add(this.pEyes);

    if (cfg.horn && bundle.horn) {
      this.pHorn = this.createPartImage(bundle.horn, cfg.horn);
      this.pHeadPivot.add(this.pHorn);
    }

    if (bundle.hornDecoration && cfg.accessories.horn) {
      const h = cfg.accessories.horn;
      this.pHornDec = this.scene.add
        .image(h.x, h.y, bundle.hornDecoration)
        .setScale(h.scale)
        .setOrigin(0.5, 0.5)
        .setRotation(h.rotRad);
      this.pHeadPivot.add(this.pHornDec);
    }

    if (cfg.frontMane && bundle.frontMane) {
      this.pFrontMane = this.createPartImage(bundle.frontMane, cfg.frontMane);
      this.pHeadPivot.add(this.pFrontMane);
    }

    // For Luna (unicorn), front ear overlaps cleanly beside the front mane
    if (cfg.id !== 'mochi' && cfg.earFront && bundle.earFront) {
      this.pEarFront = this.createPartImage(bundle.earFront, cfg.earFront);
      this.pHeadPivot.add(this.pEarFront);
    }

    if (bundle.hairAccessory) {
      const ha = cfg.accessories.hair;
      this.pHairAcc = this.scene.add
        .image(ha.x, ha.y, bundle.hairAccessory)
        .setScale(ha.scale)
        .setOrigin(0.5, 0.5)
        .setRotation(ha.rotRad);
      this.pHeadPivot.add(this.pHairAcc);
    }

    // Back-to-front Z-order per archetype
    this.pilotGroup.add([
      this.pTail,
      this.pFarFront,
      this.pFarHind,
      this.pTorsoGroup,
      this.pNearHind,
      this.pNearFront,
      this.pHeadPivot,
    ]);
  }

  private buildLegacyRig(): void {
    this.legacyTextures = buildAnimalTextureSet(
      this.scene,
      this.rigId,
      this.species,
      this.appearance,
    );

    this.groundShadow
      .setPosition(-6, 158)
      .setSize(250, 46)
      .setFillStyle(0x3b2654, 0.24);

    this.legacyGroup = this.scene.add.container(0, 0);
    this.characterRoot.add(this.legacyGroup);

    this.tailImg = this.scene.add
      .image(-92, 8, this.legacyTextures.tail)
      .setScale(0.5)
      .setOrigin(0.86, 0.24);

    this.wingImg = this.scene.add
      .image(-28, -28, this.legacyTextures.wingBack)
      .setScale(0.5)
      .setOrigin(0.84, 0.85);

    this.backLegsImg = this.scene.add
      .image(-12, 92, this.legacyTextures.backLegs)
      .setScale(0.5)
      .setOrigin(0.5, 0.5);

    this.frontLegsImg = this.scene.add
      .image(-12, 94, this.legacyTextures.frontLegs)
      .setScale(0.5)
      .setOrigin(0.5, 0.5);

    this.torsoGroup = this.scene.add.container(0, 0);
    this.bodyImg = this.scene.add
      .image(-4, 6, this.legacyTextures.body)
      .setScale(0.5)
      .setOrigin(0.5, 0.5);

    this.neckAccessoryImg = this.scene.add
      .image(56, -24, this.legacyTextures.neckAccessory)
      .setScale(0.5)
      .setOrigin(0.5, 0.5);

    this.torsoGroup.add([this.wingImg, this.bodyImg, this.neckAccessoryImg]);

    this.headPivot = this.scene.add.container(64, -56);

    this.backManeImg = this.scene.add
      .image(-44, 4, this.legacyTextures.backMane)
      .setScale(0.5)
      .setOrigin(0.75, 0.18);

    this.earBackImg = this.scene.add
      .image(34, -82, this.legacyTextures.earBack)
      .setScale(0.5)
      .setOrigin(0.45, 0.88)
      .setRotation(0.22);

    this.headImg = this.scene.add
      .image(20, -34, this.legacyTextures.head)
      .setScale(0.5)
      .setOrigin(0.5, 0.5);

    this.eyesImg = this.scene.add
      .image(20, -34, this.legacyTextures.eyes[this.lastExpression])
      .setScale(0.5)
      .setOrigin(0.5, 0.5);

    this.hornImg = this.scene.add
      .image(34, -108, this.legacyTextures.horn)
      .setScale(0.5)
      .setOrigin(0.5, 0.92)
      .setRotation(0.32);

    this.hornDecorationImg = this.scene.add
      .image(34, -108, this.legacyTextures.hornDecoration)
      .setScale(0.5)
      .setOrigin(0.5, 0.92)
      .setRotation(0.32);

    this.frontManeImg = this.scene.add
      .image(-6, -74, this.legacyTextures.frontMane)
      .setScale(0.5)
      .setOrigin(0.5, 0.42);

    this.earFrontImg = this.scene.add
      .image(-16, -76, this.legacyTextures.earFront)
      .setScale(0.5)
      .setOrigin(0.55, 0.88)
      .setRotation(-0.22);

    this.hairAccessoryImg = this.scene.add
      .image(4, -100, this.legacyTextures.hairAccessory)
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

    this.legacyGroup.add([
      this.tailImg,
      this.backLegsImg,
      this.torsoGroup,
      this.frontLegsImg,
      this.headPivot,
    ]);
  }

  public setAnimal(species: AnimalSpecies, next: AnimalAppearance): void {
    this.species = species;
    this.appearance = { ...next };
    this.rebuildVisualRig();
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

  public isUsingPainterlyPilot(): boolean {
    return this.pilotConfig !== null;
  }

  public getActiveBodyRegions(): RegionHitEllipse[] {
    return this.pilotConfig ? this.pilotConfig.bodyRegions : AnimalRig.BODY_REGIONS;
  }

  public isNoseHit(worldX: number, worldY: number): boolean {
    const localX = (worldX - this.x) / this.scaleX;
    const localY = (worldY - this.y) / this.scaleY;
    const nose = this.pilotConfig ? this.pilotConfig.noseHit : { x: 114, y: -72, r: 34 };
    const dx = localX - nose.x;
    const dy = localY - nose.y;
    return dx * dx + dy * dy <= nose.r * nose.r;
  }

  public isBellyHit(worldX: number, worldY: number): boolean {
    const localX = (worldX - this.x) / this.scaleX;
    const localY = (worldY - this.y) / this.scaleY;
    const belly = this.pilotConfig
      ? this.pilotConfig.bellyHit
      : { x: 24, y: 38, rx: 62, ry: 42 };
    const dx = (localX - belly.x) / belly.rx;
    const dy = (localY - belly.y) / belly.ry;
    return dx * dx + dy * dy <= 1;
  }

  public hitTestBodyRegion(worldX: number, worldY: number): BodyRegion | null {
    const localX = (worldX - this.x) / this.scaleX;
    const localY = (worldY - this.y) / this.scaleY;

    for (const r of this.getActiveBodyRegions()) {
      const dx = (localX - r.x) / r.rx;
      const dy = (localY - r.y) / r.ry;
      if (dx * dx + dy * dy <= 1) {
        return r.region;
      }
    }
    return null;
  }

  public getRegionWorldCenter(region: BodyRegion): { x: number; y: number } {
    const regions = this.getActiveBodyRegions();
    const def = regions.find((r) => r.region === region) ?? regions[3];
    return {
      x: this.x + def.x * this.scaleX,
      y: this.y + def.y * this.scaleY,
    };
  }

  public getMouthWorldPos(): { x: number; y: number } {
    const m = this.pilotConfig ? this.pilotConfig.mouthAnchor : { x: 86, y: -44 };
    return {
      x: this.x + m.x * this.scaleX,
      y: this.y + m.y * this.scaleY,
    };
  }

  public getLeafWorldAnchors(): Array<{ x: number; y: number; rot: number }> {
    const anchors = this.pilotConfig
      ? this.pilotConfig.leafAnchors
      : AnimalRig.LEGACY_LEAF_ANCHORS;
    return anchors.map((a) => ({
      x: this.x + a.dx * this.scaleX,
      y: this.y + a.dy * this.scaleY,
      rot: a.rot,
    }));
  }

  public updateAnimation(deltaMs: number): void {
    const state = this.animator.step(deltaMs);

    this.characterRoot.x = state.wiggleX;
    this.characterRoot.y = state.bounceY;
    this.characterRoot.setScale(state.bounceScaleX, state.bounceScaleY);

    const shadowScale = Math.max(0.75, 1 + state.bounceY * 0.004);
    this.groundShadow.setScale(shadowScale, shadowScale);

    if (this.pilotConfig && this.pilotBundle) {
      const cfg = this.pilotConfig;

      if (this.pTorsoGroup) {
        this.pTorsoGroup.y = state.breathY;
        this.pTorsoGroup.setScale(state.breathScaleX, state.breathScaleY);
      }

      if (this.pHeadPivot) {
        this.pHeadPivot.y = cfg.headPivot.y + state.headNodY;
        this.pHeadPivot.rotation = state.headTiltRad;
      }

      if (this.pTail) {
        this.pTail.rotation = cfg.tail.baseRotRad + state.tailRotRad * (cfg.motion.tailSwingAmp / 0.11);
      }

      if (this.pNearFront) {
        this.pNearFront.rotation = cfg.limbs.nearFront.baseRotRad + state.nearFrontLimbRotRad;
        this.pNearFront.y =
          cfg.limbs.nearFront.y +
          (cfg.archetype === 'quadruped-equine' ? state.frontLegY * 0.65 : state.breathY * 0.85);
      }
      if (this.pFarFront) {
        this.pFarFront.rotation = cfg.limbs.farFront.baseRotRad + state.farFrontLimbRotRad;
        this.pFarFront.y =
          cfg.limbs.farFront.y +
          (cfg.archetype === 'quadruped-equine' ? state.backLegY * 0.55 : state.breathY * 0.85);
      }
      if (this.pNearHind) {
        this.pNearHind.rotation = cfg.limbs.nearHind.baseRotRad + state.nearHindLimbRotRad;
        this.pNearHind.y = cfg.limbs.nearHind.y + state.backLegY * 0.45;
      }
      if (this.pFarHind) {
        this.pFarHind.rotation = cfg.limbs.farHind.baseRotRad + state.farHindLimbRotRad;
        this.pFarHind.y = cfg.limbs.farHind.y + state.frontLegY * 0.35;
      }

      if (this.pEarFront && cfg.earFront) {
        this.pEarFront.rotation = cfg.earFront.baseRotRad + state.earFrontRotRad * 0.7;
      }
      if (this.pEarBack && cfg.earBack) {
        this.pEarBack.rotation = cfg.earBack.baseRotRad + state.earBackRotRad * 0.7;
      }
      if (this.pBackMane && cfg.backMane) {
        this.pBackMane.rotation = cfg.backMane.baseRotRad + state.maneRotRad;
      }
      if (this.pFrontMane && cfg.frontMane) {
        this.pFrontMane.rotation = cfg.frontMane.baseRotRad + state.maneRotRad * 0.45;
      }

      if (state.activeExpression !== this.lastExpression) {
        this.lastExpression = state.activeExpression;
        this.pEyes?.setTexture(this.pilotBundle.expressions[state.activeExpression]);
      }
      return;
    }

    // Legacy procedural rig animation path
    if (this.torsoGroup) {
      this.torsoGroup.y = state.breathY;
      this.torsoGroup.setScale(state.breathScaleX, state.breathScaleY);
    }
    if (this.frontLegsImg) this.frontLegsImg.y = 94 + state.frontLegY;
    if (this.backLegsImg) this.backLegsImg.y = 92 + state.backLegY;
    if (this.wingImg) this.wingImg.rotation = state.wingRotRad;
    if (this.headPivot) {
      this.headPivot.y = -56 + state.headNodY;
      this.headPivot.rotation = state.headTiltRad;
    }
    if (this.earFrontImg) this.earFrontImg.rotation = -0.22 + state.earFrontRotRad;
    if (this.earBackImg) this.earBackImg.rotation = 0.22 + state.earBackRotRad;
    if (this.tailImg) this.tailImg.rotation = state.tailRotRad;
    if (this.backManeImg) this.backManeImg.rotation = state.maneRotRad;
    if (this.frontManeImg) this.frontManeImg.rotation = state.maneRotRad * 0.5;

    if (state.activeExpression !== this.lastExpression && this.legacyTextures) {
      this.lastExpression = state.activeExpression;
      this.eyesImg?.setTexture(this.legacyTextures.eyes[state.activeExpression]);
    }
  }
}
