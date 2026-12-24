import Phaser from 'phaser';
import type {
  AnimalAppearance,
  AnimalId,
  AnimalSpecies,
  GameSceneId,
  LevelId,
} from '@/data/types';
import { BootScene, type PhaserSharedState } from '@/game/scenes/BootScene';
import { TitleScene } from '@/game/scenes/TitleScene';
import { ValleyHubScene } from '@/game/scenes/ValleyHubScene';
import { SpaScene } from '@/game/scenes/SpaScene';
import { SalonScene } from '@/game/scenes/SalonScene';
import { DestinationStageScene } from '@/game/scenes/DestinationStageScene';
import { gameEvents } from '@/game/systems/eventBus';

export interface UnicornGameController {
  game: Phaser.Game;
  navigate: (scene: GameSceneId, levelId?: LevelId) => void;
  updateAnimal: (
    animalId: AnimalId,
    species: AnimalSpecies,
    appearance: AnimalAppearance,
    name: string,
  ) => void;
  destroy: () => void;
}

export function createUnicornGame(
  parent: HTMLElement,
  initialState: PhaserSharedState,
): UnicornGameController {
  const width = Math.max(320, parent.clientWidth || window.innerWidth);
  const height = Math.max(240, parent.clientHeight || window.innerHeight);

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width,
    height,
    backgroundColor: '#1b122b',
    antialias: true,
    roundPixels: false,
    preserveDrawingBuffer: true, // Enables client-side Photo Studio PNG capture
    scale: {
      mode: Phaser.Scale.NONE,
      autoCenter: Phaser.Scale.NO_CENTER,
      width,
      height,
    },
    input: {
      activePointers: 2,
    },
    scene: [BootScene, TitleScene, ValleyHubScene, SpaScene, SalonScene, DestinationStageScene],
  });

  game.registry.set('sharedState', { ...initialState });

  const sceneKeyMap: Record<GameSceneId, string> = {
    profiles: 'TitleScene',
    title: 'TitleScene',
    adopt: 'TitleScene',
    valley: 'ValleyHubScene',
    levels: 'ValleyHubScene',
    spa: 'SpaScene',
    salon: 'SalonScene',
    stable: 'DestinationStageScene',
    garden: 'DestinationStageScene',
    castle: 'DestinationStageScene',
    minigames: 'DestinationStageScene',
    photo: 'DestinationStageScene',
    aalsmeer: 'DestinationStageScene',
  };

  let currentPhaserKey = sceneKeyMap[initialState.activeScene];

  const navigate = (target: GameSceneId, levelId?: LevelId) => {
    const shared =
      (game.registry.get('sharedState') as PhaserSharedState | undefined) ?? initialState;
    game.registry.set('sharedState', {
      ...shared,
      activeScene: target,
      activeLevelId: levelId ?? shared.activeLevelId,
    });

    const targetKey = sceneKeyMap[target];
    if (!game.scene.isActive('BootScene')) {
      if (currentPhaserKey !== targetKey) {
        game.scene.stop(currentPhaserKey);
        game.scene.start(targetKey);
        currentPhaserKey = targetKey;
      } else if (
        targetKey === 'SpaScene' ||
        targetKey === 'DestinationStageScene'
      ) {
        game.scene.stop(currentPhaserKey);
        game.scene.start(targetKey);
      }
    }
  };

  const updateAnimal = (
    animalId: AnimalId,
    species: AnimalSpecies,
    appearance: AnimalAppearance,
    name: string,
  ) => {
    const shared =
      (game.registry.get('sharedState') as PhaserSharedState | undefined) ?? initialState;
    game.registry.set('sharedState', {
      ...shared,
      animalId,
      species,
      appearance: { ...appearance },
      animalName: name,
    });
    gameEvents.emit('animal:update', {
      animalId,
      species,
      appearance,
      name,
    });
  };

  const readAuthoritativeViewport = (): { width: number; height: number } => {
    const rect = parent.getBoundingClientRect();
    const vv = window.visualViewport;
    const rawW =
      rect.width > 0 ? rect.width : vv && vv.width > 0 ? vv.width : window.innerWidth;
    const rawH =
      rect.height > 0 ? rect.height : vv && vv.height > 0 ? vv.height : window.innerHeight;
    return {
      width: Math.max(320, Math.round(rawW)),
      height: Math.max(240, Math.round(rawH)),
    };
  };

  let rafSyncId: number | null = null;

  const syncCanvasToViewport = (forceRefresh = false) => {
    const { width: nextW, height: nextH } = readAuthoritativeViewport();
    const canvas = game.canvas;
    const bufferMismatch = !canvas || canvas.width !== nextW || canvas.height !== nextH;
    const scaleMismatch = game.scale.width !== nextW || game.scale.height !== nextH;

    // 1. Lock canvas CSS dimensions FIRST so Phaser computes displayScale = (1, 1)
    if (canvas) {
      const targetW = `${nextW}px`;
      const targetH = `${nextH}px`;
      if (canvas.style.width !== targetW) canvas.style.width = targetW;
      if (canvas.style.height !== targetH) canvas.style.height = targetH;
      canvas.style.maxWidth = 'none';
      canvas.style.maxHeight = 'none';
    }

    if (forceRefresh || scaleMismatch || bufferMismatch) {
      game.scale.resize(nextW, nextH);
      // Guarantee every active scene camera matches the new logical buffer immediately
      for (const scene of game.scene.getScenes(true)) {
        if (scene.sys && scene.sys.isActive() && scene.cameras?.main) {
          scene.cameras.main.setViewport(0, 0, nextW, nextH);
        }
      }
    }

    // 2. Refresh Phaser's cached canvasBounds & displayScale so pointer hit-testing stays 1:1
    game.scale.refresh();

    window.dispatchEvent(
      new CustomEvent('rv:viewport-synced', { detail: { width: nextW, height: nextH } }),
    );
  };

  const requestAuthoritativeSync = () => {
    if (rafSyncId !== null) window.cancelAnimationFrame(rafSyncId);
    rafSyncId = window.requestAnimationFrame(() => {
      rafSyncId = null;
      syncCanvasToViewport(false);
    });
  };

  let settleTimers: number[] = [];
  const scheduleOrientationSync = () => {
    syncCanvasToViewport(true);
    settleTimers.forEach((id) => window.clearTimeout(id));
    settleTimers = [
      window.setTimeout(() => syncCanvasToViewport(true), 60),
      window.setTimeout(() => syncCanvasToViewport(true), 180),
      window.setTimeout(() => syncCanvasToViewport(true), 400),
      window.setTimeout(() => syncCanvasToViewport(true), 700),
    ];
  };

  const resizeObserver =
    typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(() => requestAuthoritativeSync())
      : null;
  resizeObserver?.observe(parent);
  window.addEventListener('orientationchange', scheduleOrientationSync);
  window.addEventListener('resize', requestAuthoritativeSync);
  window.visualViewport?.addEventListener('resize', requestAuthoritativeSync);

  // Run an initial authoritative sync once Phaser finishes boot
  window.setTimeout(() => syncCanvasToViewport(true), 0);

  const unsubNav = gameEvents.on('scene:navigate', ({ scene, levelId }) => {
    navigate(scene, levelId);
  });

  return {
    game,
    navigate,
    updateAnimal,
    destroy: () => {
      unsubNav();
      if (rafSyncId !== null) window.cancelAnimationFrame(rafSyncId);
      resizeObserver?.disconnect();
      window.removeEventListener('orientationchange', scheduleOrientationSync);
      window.removeEventListener('resize', requestAuthoritativeSync);
      window.visualViewport?.removeEventListener('resize', requestAuthoritativeSync);
      settleTimers.forEach((id) => window.clearTimeout(id));
      game.destroy(true);
    },
  };
}
