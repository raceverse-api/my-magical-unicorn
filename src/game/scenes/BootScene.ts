import Phaser from 'phaser';
import type {
  AnimalAppearance,
  AnimalId,
  AnimalSpecies,
  GameSceneId,
  LevelId,
} from '@/data/types';
import { gameEvents } from '@/game/systems/eventBus';
import { getCharacterAssetManifest } from '@/assets/unicorns/painterlySpriteFactory';

export interface PhaserSharedState {
  activeScene: GameSceneId;
  activeLevelId: LevelId;
  animalId: AnimalId;
  species: AnimalSpecies;
  appearance: AnimalAppearance;
  animalName: string;
}

function createInteractiveParticleTextures(scene: Phaser.Scene): void {
  if (!scene.textures.exists('fx-sparkle')) {
    const tex = scene.textures.createCanvas('fx-sparkle', 48, 48);
    if (tex) {
      const ctx = tex.getContext();
      const grad = ctx.createRadialGradient(24, 24, 2, 24, 24, 22);
      grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
      grad.addColorStop(0.35, 'rgba(255, 242, 166, 0.9)');
      grad.addColorStop(1, 'rgba(255, 242, 166, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(24, 24, 22, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(24, 4);
      ctx.quadraticCurveTo(25, 23, 44, 24);
      ctx.quadraticCurveTo(25, 25, 24, 44);
      ctx.quadraticCurveTo(23, 25, 4, 24);
      ctx.quadraticCurveTo(23, 23, 24, 4);
      ctx.closePath();
      ctx.fill();
      tex.refresh();
    }
  }

  if (!scene.textures.exists('fx-bubble')) {
    const tex = scene.textures.createCanvas('fx-bubble', 64, 64);
    if (tex) {
      const ctx = tex.getContext();
      const grad = ctx.createRadialGradient(24, 22, 4, 32, 32, 28);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.78)');
      grad.addColorStop(0.55, 'rgba(176, 236, 255, 0.28)');
      grad.addColorStop(0.85, 'rgba(255, 184, 232, 0.45)');
      grad.addColorStop(1, 'rgba(255, 255, 255, 0.8)');
      ctx.beginPath();
      ctx.arc(32, 32, 28, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(22, 20, 7, 4.5, -0.6, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.fill();
      tex.refresh();
    }
  }

  if (!scene.textures.exists('fx-foam')) {
    const tex = scene.textures.createCanvas('fx-foam', 56, 56);
    if (tex) {
      const ctx = tex.getContext();
      const puffs = [
        [28, 28, 16],
        [18, 30, 12],
        [38, 30, 12],
        [28, 18, 12],
      ];
      for (const [x, y, r] of puffs) {
        const g = ctx.createRadialGradient(x - 3, y - 3, 2, x, y, r);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.75, 'rgba(240, 250, 255, 0.95)');
        g.addColorStop(1, 'rgba(196, 230, 255, 0.75)');
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = g;
        ctx.fill();
      }
      tex.refresh();
    }
  }

  if (!scene.textures.exists('fx-mud')) {
    const tex = scene.textures.createCanvas('fx-mud', 92, 64);
    if (tex) {
      const ctx = tex.getContext();
      const g = ctx.createRadialGradient(44, 30, 6, 46, 32, 42);
      g.addColorStop(0, 'rgba(130, 88, 52, 0.92)');
      g.addColorStop(0.7, 'rgba(108, 72, 42, 0.85)');
      g.addColorStop(1, 'rgba(94, 62, 36, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(46, 32, 34, 22, -0.15, 0, Math.PI * 2);
      ctx.ellipse(24, 38, 16, 12, 0.2, 0, Math.PI * 2);
      ctx.ellipse(68, 26, 15, 11, -0.25, 0, Math.PI * 2);
      ctx.fill();
      tex.refresh();
    }
  }

  if (!scene.textures.exists('fx-leaf')) {
    const tex = scene.textures.createCanvas('fx-leaf', 48, 48);
    if (tex) {
      const ctx = tex.getContext();
      const g = ctx.createLinearGradient(8, 38, 40, 10);
      g.addColorStop(0, '#4bb56b');
      g.addColorStop(1, '#9de374');
      ctx.beginPath();
      ctx.moveTo(8, 38);
      ctx.quadraticCurveTo(10, 12, 40, 10);
      ctx.quadraticCurveTo(38, 36, 8, 38);
      ctx.closePath();
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = '#317d49';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(10, 36);
      ctx.lineTo(34, 14);
      ctx.stroke();
      tex.refresh();
    }
  }

  if (!scene.textures.exists('fx-droplet')) {
    const tex = scene.textures.createCanvas('fx-droplet', 24, 32);
    if (tex) {
      const ctx = tex.getContext();
      const g = ctx.createLinearGradient(12, 2, 12, 30);
      g.addColorStop(0, '#b5f3ff');
      g.addColorStop(1, '#3ec6e8');
      ctx.beginPath();
      ctx.moveTo(12, 2);
      ctx.bezierCurveTo(22, 14, 22, 28, 12, 28);
      ctx.bezierCurveTo(2, 28, 2, 14, 12, 2);
      ctx.closePath();
      ctx.fillStyle = g;
      ctx.fill();
      tex.refresh();
    }
  }

  if (!scene.textures.exists('fx-heart')) {
    const tex = scene.textures.createCanvas('fx-heart', 40, 40);
    if (tex) {
      const ctx = tex.getContext();
      ctx.beginPath();
      ctx.moveTo(20, 34);
      ctx.bezierCurveTo(6, 24, 4, 12, 12, 8);
      ctx.bezierCurveTo(16, 6, 20, 10, 20, 13);
      ctx.bezierCurveTo(20, 10, 24, 6, 28, 8);
      ctx.bezierCurveTo(36, 12, 34, 24, 20, 34);
      ctx.closePath();
      ctx.fillStyle = '#ff6ea8';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
      tex.refresh();
    }
  }

  if (!scene.textures.exists('fx-treat')) {
    const tex = scene.textures.createCanvas('fx-treat', 44, 44);
    if (tex) {
      const ctx = tex.getContext();
      const g = ctx.createRadialGradient(18, 18, 3, 22, 24, 16);
      g.addColorStop(0, '#ff9ec4');
      g.addColorStop(1, '#e83e78');
      ctx.beginPath();
      ctx.arc(22, 24, 14, 0, Math.PI * 2);
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(22, 9, 8, 4, -0.2, 0, Math.PI * 2);
      ctx.fillStyle = '#56d18a';
      ctx.fill();
      tex.refresh();
    }
  }
}

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  public preload(): void {
    this.load.image('bg-home-kv', './assets/ui/home-key-visual.jpg');
    this.load.image('bg-title', './assets/backgrounds/title-valley.jpg');
    this.load.image('bg-valley', './assets/backgrounds/rainbow-valley-hub.jpg');
    this.load.image('bg-spa', './assets/backgrounds/spa-grotto.jpg');
    this.load.image('bg-stable', './assets/backgrounds/cozy-stable.jpg');
    this.load.image('bg-castle', './assets/backgrounds/rainbow-castle.jpg');
    this.load.image('bg-aalsmeer', './assets/backgrounds/aalsmeer-village.jpg');

    for (const asset of getCharacterAssetManifest()) {
      this.load.image(asset.key, asset.path);
    }
  }

  public create(): void {
    createInteractiveParticleTextures(this);

    const shared = this.registry.get('sharedState') as PhaserSharedState | undefined;
    const startScene = shared?.activeScene ?? 'profiles';
    this.launchTargetScene(startScene);
    gameEvents.emit('phaser:ready', { activeScene: startScene });
  }

  private launchTargetScene(target: GameSceneId): void {
    if (target === 'valley' || target === 'levels') {
      this.scene.start('ValleyHubScene');
    } else if (target === 'spa') {
      this.scene.start('SpaScene');
    } else if (target === 'salon') {
      this.scene.start('SalonScene');
    } else if (
      target === 'stable' ||
      target === 'garden' ||
      target === 'castle' ||
      target === 'photo' ||
      target === 'aalsmeer' ||
      target === 'minigames'
    ) {
      this.scene.start('DestinationStageScene');
    } else {
      this.scene.start('TitleScene');
    }
  }
}
