import Phaser from 'phaser';
import type { ValleyLocationId } from '@/data/animals';
import { AnimalRig } from '@/game/entities/AnimalRig';
import { audioEngine } from '@/game/systems/audioEngine';
import { gameEvents } from '@/game/systems/eventBus';
import type { PhaserSharedState } from './BootScene';
import { spawnSparkleBurst } from './TitleScene';
import {
  computeValleyWorldLayout,
  getLandmarkGlowProfile,
  getValleyHubAssetManifest,
  VALLEY_LANDMARKS,
  VALLEY_WORLD_ANIMAL_GROUND,
  VALLEY_WORLD_HEIGHT,
  VALLEY_WORLD_WIDTH,
  type ValleyLandmarkConfig,
} from './valleyHubWorldConfig';

interface InteractiveLandmarkNode {
  config: ValleyLandmarkConfig;
  container: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Image;
  glow: Phaser.GameObjects.Image;
  state: 'normal' | 'highlighted' | 'selected';
  phase: number;
  pulseTween: Phaser.Tweens.Tween | null;
}

const DRAG_CANCEL_PX = 18;

export class ValleyHubScene extends Phaser.Scene {
  private worldContainer: Phaser.GameObjects.Container | null = null;
  private bg: Phaser.GameObjects.Image | null = null;
  private animal: AnimalRig | null = null;
  private landmarks = new Map<ValleyLocationId, InteractiveLandmarkNode>();
  private sparkles: Array<{ img: Phaser.GameObjects.Image; speedY: number; phase: number }> = [];
  private unsubUpdate: (() => void) | null = null;
  private reducedMotion = false;
  private navigating = false;
  private navTimer: Phaser.Time.TimerEvent | null = null;
  private pointerDownPos: { id: ValleyLocationId; x: number; y: number } | null = null;
  private measuredAnimalLocalHeight: number | undefined = undefined;
  private sceneReady = false;

  private isSceneLive(): boolean {
    return this.sceneReady && Boolean(this.sys && this.cameras && this.cameras.main);
  }

  /**
   * Measures the actual rendered height (feet to crown/ear/horn tip) of the standing AnimalRig
   * in its own local coordinate space, excluding the flat ground shadow ellipse.
   */
  private measureAnimalLocalHeight(): number | undefined {
    if (!this.animal || !this.worldContainer) return undefined;
    const prevWorldScaleX = this.worldContainer.scaleX;
    const prevWorldScaleY = this.worldContainer.scaleY;
    const prevAnimalScaleX = this.animal.scaleX;
    const prevAnimalScaleY = this.animal.scaleY;

    this.worldContainer.setScale(1, 1);
    this.animal.setScale(1, 1);

    // Child 0 is groundShadow ellipse; child 1 is characterRoot containing all rendered animal parts
    const characterRoot = this.animal.list[1] as Phaser.GameObjects.Container | undefined;
    const bounds = characterRoot ? characterRoot.getBounds() : this.animal.getBounds();

    this.worldContainer.setScale(prevWorldScaleX, prevWorldScaleY);
    this.animal.setScale(prevAnimalScaleX, prevAnimalScaleY);

    return bounds.height > 80 ? bounds.height : undefined;
  }

  constructor() {
    super({ key: 'ValleyHubScene' });
  }

  public preload(): void {
    for (const asset of getValleyHubAssetManifest()) {
      if (!this.textures.exists(asset.key)) {
        this.load.image(asset.key, asset.path);
      }
    }
  }

  public create(): void {
    const { width, height } = this.scale;
    this.sceneReady = true;
    this.navigating = false;
    this.landmarks.clear();
    this.reducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const shared = this.registry.get('sharedState') as PhaserSharedState;

    // Single coherent world container for background, landmarks, glow masks, hitboxes & AnimalRig
    this.worldContainer = this.add.container(0, 0).setDepth(0);

    const bgKey = this.textures.exists('vh-world-bg') ? 'vh-world-bg' : 'bg-valley';
    this.bg = this.add
      .image(VALLEY_WORLD_WIDTH * 0.5, VALLEY_WORLD_HEIGHT * 0.5, bgKey)
      .setDisplaySize(VALLEY_WORLD_WIDTH, VALLEY_WORLD_HEIGHT);
    this.worldContainer.add(this.bg);

    // Build all 9 independent interactive landmarks with organic silhouette glow masks & polygon hit areas
    VALLEY_LANDMARKS.forEach((cfg, idx) => {
      this.createInteractiveLandmark(cfg, idx);
    });

    // Dynamic central animal (AnimalRig — supports all 10 species + saved customization + petting/boop)
    this.animal = new AnimalRig(
      this,
      VALLEY_WORLD_ANIMAL_GROUND.x,
      VALLEY_WORLD_ANIMAL_GROUND.y,
      shared.species,
      shared.appearance,
      'valley-animal',
      true,
    );
    this.worldContainer.add(this.animal);

    this.animal.on('petted', () => {
      audioEngine.unlockAndStartMusic();
      if (this.animal && this.worldContainer && this.isSceneLive()) {
        audioEngine.playSpeciesReaction(this.animal.species, 'happy');
        const layout = computeValleyWorldLayout(
          this.scale.width,
          this.scale.height,
          this.animal.species,
          this.measuredAnimalLocalHeight,
        );
        const vp = layout.worldToViewport(this.animal.x + 12, this.animal.y - 36);
        spawnSparkleBurst(this, vp.x, vp.y, 12);
      }
    });

    this.animal.on('nose-booped', () => {
      audioEngine.unlockAndStartMusic();
      audioEngine.playNoseBoop();
    });

    this.measuredAnimalLocalHeight = this.measureAnimalLocalHeight();

    // Subtle ambient valley sparkles (disabled when reduced-motion is preferred)
    this.sparkles = [];
    if (!this.reducedMotion) {
      for (let i = 0; i < 14; i++) {
        const img = this.add
          .image(Math.random() * width, Math.random() * height, 'fx-sparkle')
          .setScale(0.18 + Math.random() * 0.24)
          .setAlpha(0.32)
          .setDepth(25);
        this.sparkles.push({
          img,
          speedY: 6 + Math.random() * 10,
          phase: Math.random() * Math.PI * 2,
        });
      }
    }

    this.layoutScene(width, height);

    const onResize = (gameSize: Phaser.Structs.Size) => {
      this.layoutScene(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', onResize);

    // Sync with ValleyHud ribbon label hover & click events so landmark + label behave as one unit
    const onLabelHover = (ev: Event) => {
      const detail = (ev as CustomEvent<{ id: ValleyLocationId | null }>).detail;
      if (!detail) return;
      for (const [id, node] of this.landmarks) {
        if (node.state === 'selected') continue;
        this.setLandmarkState(id, detail.id === id ? 'highlighted' : 'normal');
      }
    };

    const onLabelSelect = (ev: Event) => {
      const detail = (ev as CustomEvent<{ id: ValleyLocationId }>).detail;
      if (!detail) return;
      this.triggerLandmarkSelection(detail.id);
    };

    window.addEventListener('rv:valley-label-hover', onLabelHover);
    window.addEventListener('rv:valley-label-select', onLabelSelect);

    this.unsubUpdate = gameEvents.on('animal:update', ({ species, appearance }) => {
      if (!this.isSceneLive() || !this.animal) return;
      this.animal.setAnimal(species, appearance);
      this.measuredAnimalLocalHeight = this.measureAnimalLocalHeight();
      this.layoutScene(this.scale.width, this.scale.height);
      this.animal.playHappyReaction();
    });

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.sceneReady = false;
      this.scale.off('resize', onResize);
      window.removeEventListener('rv:valley-label-hover', onLabelHover);
      window.removeEventListener('rv:valley-label-select', onLabelSelect);
      this.navTimer?.remove(false);
      this.navTimer = null;
      this.unsubUpdate?.();
      this.unsubUpdate = null;
      this.landmarks.clear();
      this.sparkles = [];
      this.animal = null;
      this.bg = null;
      this.worldContainer = null;
    });
  }

  private createInteractiveLandmark(cfg: ValleyLandmarkConfig, idx: number): void {
    if (!this.worldContainer) return;

    const container = this.add.container(cfg.centerX, cfg.centerY);

    const glowProfile = getLandmarkGlowProfile(cfg.id);

    const glow = this.add
      .image(0, 0, cfg.glowTextureKey)
      .setTint(cfg.glowColor)
      .setBlendMode(Phaser.BlendModes.NORMAL)
      .setScale(0.985)
      .setAlpha(glowProfile.normalAlpha);

    const sprite = this.add.image(0, 0, cfg.textureKey);

    container.add([glow, sprite]);
    this.worldContainer.add(container);

    // Convert world-space silhouette polygon into local coordinates relative to (centerX, centerY)
    const localPoints = cfg.polygon.map(([wx, wy]) => ({
      x: wx - cfg.centerX,
      y: wy - cfg.centerY,
    }));
    const hitPoly = new Phaser.Geom.Polygon(localPoints);

    container.setInteractive({
      hitArea: hitPoly,
      hitAreaCallback: Phaser.Geom.Polygon.Contains,
      useHandCursor: true,
    });

    container.on('pointerover', () => {
      if (this.navigating) return;
      this.setLandmarkState(cfg.id, 'highlighted');
      this.emitLandmarkHighlight(cfg.id);
    });

    container.on('pointerout', () => {
      if (this.navigating) return;
      const node = this.landmarks.get(cfg.id);
      if (node && node.state !== 'selected') {
        this.setLandmarkState(cfg.id, 'normal');
        this.emitLandmarkHighlight(null);
      }
    });

    container.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.navigating) return;
      this.pointerDownPos = { id: cfg.id, x: pointer.x, y: pointer.y };
      this.setLandmarkState(cfg.id, 'highlighted');
      this.emitLandmarkHighlight(cfg.id);
    });

    container.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (this.navigating) return;
      if (this.pointerDownPos && this.pointerDownPos.id === cfg.id) {
        const dist = Phaser.Math.Distance.Between(
          this.pointerDownPos.x,
          this.pointerDownPos.y,
          pointer.x,
          pointer.y,
        );
        this.pointerDownPos = null;
        if (dist <= DRAG_CANCEL_PX) {
          this.triggerLandmarkSelection(cfg.id);
        }
      }
    });

    this.landmarks.set(cfg.id, {
      config: cfg,
      container,
      sprite,
      glow,
      state: 'normal',
      phase: idx * 0.72,
      pulseTween: null,
    });
  }

  private emitLandmarkHighlight(id: ValleyLocationId | null): void {
    window.dispatchEvent(
      new CustomEvent('rv:valley-landmark-hover', { detail: { id } }),
    );
  }

  private setLandmarkState(
    id: ValleyLocationId,
    nextState: 'normal' | 'highlighted' | 'selected',
  ): void {
    const node = this.landmarks.get(id);
    if (!node || node.state === nextState) return;
    node.state = nextState;

    if (node.pulseTween) {
      node.pulseTween.stop();
      node.pulseTween = null;
    }

    const glowProfile = getLandmarkGlowProfile(id);

    if (nextState === 'normal') {
      this.tweens.add({
        targets: node.container,
        scaleX: 1,
        scaleY: 1,
        duration: this.reducedMotion ? 0 : 120,
        ease: 'Quad.easeOut',
      });
      this.tweens.add({
        targets: node.glow,
        alpha: glowProfile.normalAlpha,
        duration: this.reducedMotion ? 0 : 140,
      });
      return;
    }

    if (nextState === 'highlighted') {
      if (!this.reducedMotion) {
        this.tweens.add({
          targets: node.container,
          scaleX: 1.015,
          scaleY: 1.015,
          duration: 120,
          ease: 'Quad.easeOut',
        });
      }
      this.tweens.add({
        targets: node.glow,
        alpha: glowProfile.highlightAlpha,
        duration: this.reducedMotion ? 0 : 120,
      });
      return;
    }

    // Selected state: brief ~3% scale pulse + soft silhouette glow pulse before navigation
    node.glow.setAlpha(glowProfile.selectedAlpha);
    if (!this.reducedMotion) {
      node.pulseTween = this.tweens.add({
        targets: node.container,
        scaleX: 1.03,
        scaleY: 1.03,
        duration: 110,
        yoyo: true,
        ease: 'Back.easeOut',
      });
    }
  }

  private triggerLandmarkSelection(id: ValleyLocationId): void {
    if (this.navigating) return;
    const node = this.landmarks.get(id);
    if (!node) return;

    this.navigating = true;
    audioEngine.unlockAndStartMusic();
    audioEngine.playSparkleChime();
    this.setLandmarkState(id, 'selected');
    window.dispatchEvent(
      new CustomEvent('rv:valley-landmark-selected', { detail: { id } }),
    );

    if (!this.reducedMotion) {
      const layout = computeValleyWorldLayout(this.scale.width, this.scale.height);
      const vp = layout.worldToViewport(node.config.centerX, node.config.centerY - 12);
      spawnSparkleBurst(this, vp.x, vp.y, 12);
    }

    const delayMs = this.reducedMotion ? 40 : 170;
    this.navTimer = this.time.delayedCall(delayMs, () => {
      // Reset navigating flag & landmark state so same-Phaser-scene overlays (e.g. 6 Adventures)
      // leave the Valley Hub immediately interactive upon returning!
      this.navigating = false;
      this.setLandmarkState(id, 'normal');
      window.dispatchEvent(
        new CustomEvent('rv:valley-landmark-hover', { detail: { id: null } }),
      );
      window.dispatchEvent(
        new CustomEvent('rv:valley-select-location', { detail: { id } }),
      );
    });
  }

  private layoutScene(width: number, height: number): void {
    if (!this.isSceneLive()) return;
    this.cameras.main.setViewport(0, 0, width, height);
    const layout = computeValleyWorldLayout(
      width,
      height,
      this.animal?.species ?? 'unicorn',
      this.measuredAnimalLocalHeight,
    );

    if (this.worldContainer) {
      this.worldContainer.setPosition(layout.offsetX, layout.offsetY);
      this.worldContainer.setScale(layout.scale, layout.scale);
    }

    if (this.animal) {
      const footLocalY = this.animal.getFootOffsetLocalY();
      const s = layout.animalWorldScale;
      this.animal
        .setPosition(
          VALLEY_WORLD_ANIMAL_GROUND.x,
          VALLEY_WORLD_ANIMAL_GROUND.y - footLocalY * s,
        )
        .setScale(s, s);
    }

    // Expose read-only layout metrics for visual/QA bounding-box telemetry
    if (typeof window !== 'undefined' && this.animal) {
      const charRoot = this.animal.list[1] as Phaser.GameObjects.Container | undefined;
      const b = charRoot ? charRoot.getBounds() : this.animal.getBounds();
      (window as unknown as Record<string, unknown>).__RV_VALLEY_METRICS__ = {
        viewportW: layout.viewportW,
        viewportH: layout.viewportH,
        worldScale: layout.scale,
        animalWorldScale: layout.animalWorldScale,
        species: this.animal.species,
        measuredLocalHeight: this.measuredAnimalLocalHeight,
        renderedBounds: {
          x: Math.round(b.x * 10) / 10,
          y: Math.round(b.y * 10) / 10,
          width: Math.round(b.width * 10) / 10,
          height: Math.round(b.height * 10) / 10,
          heightPercent: Math.round((b.height / layout.viewportH) * 1000) / 10,
        },
        landmarkGlows: Object.fromEntries(
          Array.from(this.landmarks.entries()).map(([k, n]) => [k, { state: n.state, alpha: n.glow.alpha }]),
        ),
      };
    }

    // Broadcast exact synchronized layout metrics to ValleyHud storybook ribbons
    window.dispatchEvent(
      new CustomEvent('rv:valley-layout', {
        detail: {
          viewportW: layout.viewportW,
          viewportH: layout.viewportH,
          scale: layout.scale,
          offsetX: layout.offsetX,
          offsetY: layout.offsetY,
        },
      }),
    );
  }

  public update(time: number, delta: number): void {
    if (!this.isSceneLive()) return;
    this.animal?.updateAnimation(delta);

    const { width, height } = this.scale;
    const dt = delta / 1000;
    for (const sp of this.sparkles) {
      sp.img.y -= sp.speedY * dt;
      sp.img.alpha = 0.18 + 0.4 * (0.5 + 0.5 * Math.sin(time * 0.0022 + sp.phase));
      if (sp.img.y < -20) {
        sp.img.y = height + 20;
        sp.img.x = Math.random() * width;
      }
    }
  }
}
