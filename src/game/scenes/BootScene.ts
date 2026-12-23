import Phaser from 'phaser';
import type { GameSceneId, UnicornAppearance } from '@/data/types';
import { gameEvents } from '@/game/systems/eventBus';

export interface PhaserSharedState {
  activeScene: GameSceneId;
  appearance: UnicornAppearance;
  unicornName: string;
}

function createSoftParticleTextures(scene: Phaser.Scene): void {
  // 4-point magical sparkle texture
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

  // Iridescent soap bubble texture
  if (!scene.textures.exists('fx-bubble')) {
    const tex = scene.textures.createCanvas('fx-bubble', 64, 64);
    if (tex) {
      const ctx = tex.getContext();
      const grad = ctx.createRadialGradient(24, 22, 4, 32, 32, 28);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.72)');
      grad.addColorStop(0.55, 'rgba(176, 236, 255, 0.24)');
      grad.addColorStop(0.85, 'rgba(255, 184, 232, 0.42)');
      grad.addColorStop(1, 'rgba(255, 255, 255, 0.75)');
      ctx.beginPath();
      ctx.arc(32, 32, 28, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(22, 20, 7, 4.5, -0.6, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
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
    this.load.image('bg-title', '/assets/backgrounds/title-valley.jpg');
    this.load.image('bg-valley', '/assets/backgrounds/rainbow-valley-hub.jpg');
    this.load.image('bg-spa', '/assets/backgrounds/spa-grotto.jpg');
  }

  public create(): void {
    createSoftParticleTextures(this);

    const shared = this.registry.get('sharedState') as PhaserSharedState | undefined;
    const startScene = shared?.activeScene ?? 'title';
    this.launchTargetScene(startScene);
    gameEvents.emit('phaser:ready', { activeScene: startScene });
  }

  private launchTargetScene(target: GameSceneId): void {
    if (target === 'valley') {
      this.scene.start('ValleyHubScene');
    } else if (target === 'spa') {
      this.scene.start('SpaScene');
    } else {
      this.scene.start('TitleScene');
    }
  }
}
