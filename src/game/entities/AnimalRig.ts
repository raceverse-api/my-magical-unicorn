import Phaser from 'phaser';
import type {
  AnimalAppearance,
  AnimalSpecies,
  BodyRegion,
  UnicornExpression,
} from '@/data/types';
import {
  buildPainterlyTextureBundle,
  type PainterlyTextureBundle,
} from '@/assets/unicorns/painterlySpriteFactory';
import {
  CLOVER_EAR_TRANSFORMS,
  getSpeciesRigConfig,
  resolveHairAccessoryAnchor,
  SPECIES_RIG_CONFIGS,
  type PartPlacement,
  type RegionHitEllipse,
  type SpeciesRigConfig,
} from '@/game/entities/speciesRigConfig';
import { UnicornAnimator } from '@/game/animations/unicornAnimator';

export type { RegionHitEllipse };

export class AnimalRig extends Phaser.GameObjects.Container {
  private animator = new UnicornAnimator();
  private appearance: AnimalAppearance;
  public species: AnimalSpecies;
  private rigId: string;

  private groundShadow: Phaser.GameObjects.Ellipse;
  private characterRoot: Phaser.GameObjects.Container;

  private rigConfig: SpeciesRigConfig;
  private bundle: PainterlyTextureBundle | null = null;
  private ownedDynamicKeys: string[] = [];

  private rigGroup: Phaser.GameObjects.Container | null = null;
  private torsoGroup: Phaser.GameObjects.Container | null = null;
  private headPivot: Phaser.GameObjects.Container | null = null;

  private pTail: Phaser.GameObjects.Image | null = null;
  private pWingBack: Phaser.GameObjects.Image | null = null;
  private pWingFront: Phaser.GameObjects.Image | null = null;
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

  public static readonly BODY_REGIONS: RegionHitEllipse[] = SPECIES_RIG_CONFIGS.unicorn.bodyRegions;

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
    this.rigConfig = getSpeciesRigConfig(species);

    this.groundShadow = scene.add.ellipse(
      this.rigConfig.shadow.x,
      this.rigConfig.shadow.y,
      this.rigConfig.shadow.width,
      this.rigConfig.shadow.height,
      this.rigConfig.shadow.color,
      this.rigConfig.shadow.alpha,
    );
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

  private disposeDynamicTextures(): void {
    const texMgr = this.scene?.textures;
    if (texMgr) {
      for (const key of this.ownedDynamicKeys) {
        if (texMgr.exists(key)) {
          texMgr.remove(key);
        }
      }
    }
    this.ownedDynamicKeys = [];
  }

  public override destroy(fromScene?: boolean): void {
    this.disposeDynamicTextures();
    super.destroy(fromScene);
  }

  private clearExistingVisuals(): void {
    this.rigGroup?.destroy(true);
    this.rigGroup = null;
    this.torsoGroup = null;
    this.headPivot = null;
    this.pTail = null;
    this.pWingBack = null;
    this.pWingFront = null;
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
    this.disposeDynamicTextures();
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

    const cfg = getSpeciesRigConfig(this.species);
    this.rigConfig = cfg;
    this.animator.setArchetype(cfg.archetype);

    const bundle = buildPainterlyTextureBundle(this.scene, this.rigId, cfg, this.appearance);
    this.bundle = bundle;
    this.ownedDynamicKeys = bundle.ownedDynamicKeys;

    this.groundShadow
      .setPosition(cfg.shadow.x, cfg.shadow.y)
      .setSize(cfg.shadow.width, cfg.shadow.height)
      .setFillStyle(cfg.shadow.color, cfg.shadow.alpha);

    this.rigGroup = this.scene.add.container(0, 0);
    this.characterRoot.add(this.rigGroup);

    this.pTail = this.createPartImage(bundle.tail, bundle.tailPlacement);
    this.pFarFront = this.createPartImage(bundle.farFront, cfg.limbs.farFront);
    this.pFarHind = this.createPartImage(bundle.farHind, cfg.limbs.farHind);

    this.torsoGroup = this.scene.add.container(0, 0);

    if (cfg.wingBack && bundle.wingBack) {
      this.pWingBack = this.createPartImage(bundle.wingBack, cfg.wingBack);
      this.torsoGroup.add(this.pWingBack);
    }

    this.pTorso = this.createPartImage(bundle.torso, cfg.torso);
    this.torsoGroup.add(this.pTorso);

    if (cfg.wingFront && bundle.wingFront) {
      this.pWingFront = this.createPartImage(bundle.wingFront, cfg.wingFront);
      this.torsoGroup.add(this.pWingFront);
    }

    if (bundle.neckAccessory) {
      const a = cfg.accessories.neck;
      this.pNeckAcc = this.scene.add
        .image(a.x, a.y, bundle.neckAccessory)
        .setScale(a.scale)
        .setOrigin(0.5, 0.5)
        .setRotation(a.rotRad);
      this.torsoGroup.add(this.pNeckAcc);
    }

    this.pNearHind = this.createPartImage(bundle.nearHind, cfg.limbs.nearHind);
    this.pNearFront = this.createPartImage(bundle.nearFront, cfg.limbs.nearFront);

    this.headPivot = this.scene.add.container(cfg.headPivot.x, cfg.headPivot.y);

    if (bundle.backMane && bundle.backManePlacement) {
      this.pBackMane = this.createPartImage(bundle.backMane, bundle.backManePlacement);
      this.headPivot.add(this.pBackMane);
    }

    const bunnyEarDelta =
      this.species === 'bunny'
        ? CLOVER_EAR_TRANSFORMS[this.appearance.earPosition ?? 'upright-alert']
        : null;

    if (cfg.earBack && bundle.earBack) {
      const p: PartPlacement = bunnyEarDelta
        ? {
            ...cfg.earBack,
            x: cfg.earBack.x + bunnyEarDelta.earBack.dx,
            y: cfg.earBack.y + bunnyEarDelta.earBack.dy,
            baseRotRad: cfg.earBack.baseRotRad + bunnyEarDelta.earBack.dRotRad,
          }
        : cfg.earBack;
      this.pEarBack = this.createPartImage(bundle.earBack, p);
      this.headPivot.add(this.pEarBack);
    }

    if (cfg.earFrontBehindHead && cfg.earFront && bundle.earFront) {
      const p: PartPlacement = bunnyEarDelta
        ? {
            ...cfg.earFront,
            x: cfg.earFront.x + bunnyEarDelta.earFront.dx,
            y: cfg.earFront.y + bunnyEarDelta.earFront.dy,
            baseRotRad: cfg.earFront.baseRotRad + bunnyEarDelta.earFront.dRotRad,
          }
        : cfg.earFront;
      this.pEarFront = this.createPartImage(bundle.earFront, p);
      this.headPivot.add(this.pEarFront);
    }

    this.pHead = this.createPartImage(bundle.head, cfg.head);
    this.headPivot.add(this.pHead);

    this.pEyes = this.scene.add
      .image(
        cfg.faceOverlayOffset.x,
        cfg.faceOverlayOffset.y,
        bundle.expressions[this.lastExpression],
      )
      .setScale(cfg.faceOverlayOffset.scale * 0.5)
      .setOrigin(cfg.head.originX, cfg.head.originY);
    this.headPivot.add(this.pEyes);

    if (cfg.horn && bundle.horn) {
      this.pHorn = this.createPartImage(bundle.horn, cfg.horn);
      this.headPivot.add(this.pHorn);
    }

    if (bundle.hornDecoration) {
      const hd = bundle.hornDecoration;
      this.pHornDec = this.scene.add
        .image(hd.x, hd.y, hd.key)
        .setScale(hd.scale)
        .setOrigin(0.5, 0.5)
        .setRotation(hd.rotRad);
      this.headPivot.add(this.pHornDec);
    }

    if (bundle.frontMane && bundle.frontManePlacement) {
      this.pFrontMane = this.createPartImage(bundle.frontMane, bundle.frontManePlacement);
      this.headPivot.add(this.pFrontMane);
    }

    const hairAnchor = resolveHairAccessoryAnchor(
      this.species,
      this.appearance.hairAccessory,
      this.appearance.earPosition ?? 'upright-alert',
    );

    if (bundle.hairAccessory && hairAnchor.behindFrontEar) {
      this.pHairAcc = this.scene.add
        .image(hairAnchor.x, hairAnchor.y, bundle.hairAccessory)
        .setScale(hairAnchor.scale)
        .setOrigin(0.5, 0.5)
        .setRotation(hairAnchor.rotRad);
      this.headPivot.add(this.pHairAcc);
    }

    if (!cfg.earFrontBehindHead && cfg.earFront && bundle.earFront) {
      const p: PartPlacement = bunnyEarDelta
        ? {
            ...cfg.earFront,
            x: cfg.earFront.x + bunnyEarDelta.earFront.dx,
            y: cfg.earFront.y + bunnyEarDelta.earFront.dy,
            baseRotRad: cfg.earFront.baseRotRad + bunnyEarDelta.earFront.dRotRad,
          }
        : cfg.earFront;
      this.pEarFront = this.createPartImage(bundle.earFront, p);
      this.headPivot.add(this.pEarFront);
    }

    if (bundle.hairAccessory && !hairAnchor.behindFrontEar) {
      this.pHairAcc = this.scene.add
        .image(hairAnchor.x, hairAnchor.y, bundle.hairAccessory)
        .setScale(hairAnchor.scale)
        .setOrigin(0.5, 0.5)
        .setRotation(hairAnchor.rotRad);
      this.headPivot.add(this.pHairAcc);
    }

    this.rigGroup.add([
      this.pTail,
      this.pFarFront,
      this.pFarHind,
      this.torsoGroup,
      this.pNearHind,
      this.pNearFront,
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

  public getFootOffsetLocalY(): number {
    return this.rigConfig.shadow.y;
  }

  public getActiveLeafAnchors(): Array<{ dx: number; dy: number; rot: number }> {
    return this.rigConfig.leafAnchors;
  }

  public getActiveBodyRegions(): RegionHitEllipse[] {
    return this.rigConfig.bodyRegions;
  }

  public isNoseHit(worldX: number, worldY: number): boolean {
    const localX = (worldX - this.x) / this.scaleX;
    const localY = (worldY - this.y) / this.scaleY;
    const nose = this.rigConfig.noseHit;
    const dx = localX - nose.x;
    const dy = localY - nose.y;
    return dx * dx + dy * dy <= nose.r * nose.r;
  }

  public isBellyHit(worldX: number, worldY: number): boolean {
    const localX = (worldX - this.x) / this.scaleX;
    const localY = (worldY - this.y) / this.scaleY;
    const belly = this.rigConfig.bellyHit;
    const dx = (localX - belly.x) / belly.rx;
    const dy = (localY - belly.y) / belly.ry;
    return dx * dx + dy * dy <= 1;
  }

  public hitTestBodyRegion(worldX: number, worldY: number): BodyRegion | null {
    const localX = (worldX - this.x) / this.scaleX;
    const localY = (worldY - this.y) / this.scaleY;

    for (const r of this.rigConfig.bodyRegions) {
      const dx = (localX - r.x) / r.rx;
      const dy = (localY - r.y) / r.ry;
      if (dx * dx + dy * dy <= 1) {
        return r.region;
      }
    }
    return null;
  }

  public getRegionWorldCenter(region: BodyRegion): { x: number; y: number } {
    const def =
      this.rigConfig.bodyRegions.find((r) => r.region === region) ??
      this.rigConfig.bodyRegions[3];
    return {
      x: this.x + def.x * this.scaleX,
      y: this.y + def.y * this.scaleY,
    };
  }

  public getMouthWorldPos(): { x: number; y: number } {
    const m = this.rigConfig.mouthAnchor;
    return {
      x: this.x + m.x * this.scaleX,
      y: this.y + m.y * this.scaleY,
    };
  }

  public getLeafWorldAnchors(): Array<{ x: number; y: number; rot: number }> {
    return this.rigConfig.leafAnchors.map((a) => ({
      x: this.x + a.dx * this.scaleX,
      y: this.y + a.dy * this.scaleY,
      rot: a.rot,
    }));
  }

  public updateAnimation(deltaMs: number): void {
    const state = this.animator.step(deltaMs);
    const cfg = this.rigConfig;
    const bundle = this.bundle;
    if (!bundle) return;

    this.characterRoot.x = state.wiggleX;
    this.characterRoot.y = state.bounceY;
    this.characterRoot.setScale(state.bounceScaleX, state.bounceScaleY);

    const shadowScale = Math.max(0.75, 1 + state.bounceY * 0.004);
    this.groundShadow.setScale(shadowScale, shadowScale);

    if (this.torsoGroup) {
      this.torsoGroup.y = state.breathY;
      this.torsoGroup.setScale(state.breathScaleX, state.breathScaleY);
    }

    if (this.pWingBack && cfg.wingBack) {
      this.pWingBack.rotation = cfg.wingBack.baseRotRad + state.wingRotRad * 0.9;
    }
    if (this.pWingFront && cfg.wingFront) {
      this.pWingFront.rotation = cfg.wingFront.baseRotRad - state.wingRotRad * 1.15;
    }

    if (this.headPivot) {
      this.headPivot.y = cfg.headPivot.y + state.headNodY;
      this.headPivot.rotation = state.headTiltRad;
    }

    if (this.pTail) {
      this.pTail.rotation =
        bundle.tailPlacement.baseRotRad + state.tailRotRad * (cfg.motion.tailSwingAmp / 0.11);
    }

    const isQuadruped =
      cfg.archetype === 'quadruped-equine' ||
      cfg.archetype === 'quadruped-feline' ||
      cfg.archetype === 'compact-hopper';

    if (this.pNearFront) {
      this.pNearFront.rotation = cfg.limbs.nearFront.baseRotRad + state.nearFrontLimbRotRad;
      this.pNearFront.y =
        cfg.limbs.nearFront.y + (isQuadruped ? state.frontLegY * 0.6 : state.breathY * 0.85);
    }
    if (this.pFarFront) {
      this.pFarFront.rotation = cfg.limbs.farFront.baseRotRad + state.farFrontLimbRotRad;
      this.pFarFront.y =
        cfg.limbs.farFront.y + (isQuadruped ? state.backLegY * 0.5 : state.breathY * 0.85);
    }
    if (this.pNearHind) {
      this.pNearHind.rotation = cfg.limbs.nearHind.baseRotRad + state.nearHindLimbRotRad;
      this.pNearHind.y = cfg.limbs.nearHind.y + state.backLegY * 0.45;
    }
    if (this.pFarHind) {
      this.pFarHind.rotation = cfg.limbs.farHind.baseRotRad + state.farHindLimbRotRad;
      this.pFarHind.y = cfg.limbs.farHind.y + state.frontLegY * 0.35;
    }

    const earMult = cfg.archetype === 'compact-hopper' ? 0.72 : 0.7;
    const animEarDelta =
      this.species === 'bunny'
        ? CLOVER_EAR_TRANSFORMS[this.appearance.earPosition ?? 'upright-alert']
        : null;
    if (this.pEarFront && cfg.earFront) {
      const baseRot = cfg.earFront.baseRotRad + (animEarDelta?.earFront.dRotRad ?? 0);
      this.pEarFront.rotation = baseRot + state.earFrontRotRad * earMult;
    }
    if (this.pEarBack && cfg.earBack) {
      const baseRot = cfg.earBack.baseRotRad + (animEarDelta?.earBack.dRotRad ?? 0);
      this.pEarBack.rotation = baseRot + state.earBackRotRad * earMult;
    }
    if (this.pBackMane && bundle.backManePlacement) {
      this.pBackMane.rotation = bundle.backManePlacement.baseRotRad + state.maneRotRad;
    }
    if (this.pFrontMane && bundle.frontManePlacement) {
      this.pFrontMane.rotation = bundle.frontManePlacement.baseRotRad + state.maneRotRad * 0.45;
    }

    if (state.activeExpression !== this.lastExpression) {
      this.lastExpression = state.activeExpression;
      this.pEyes?.setTexture(bundle.expressions[state.activeExpression]);
    }
  }
}
