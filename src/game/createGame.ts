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
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
      width: '100%',
      height: '100%',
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

  const syncCanvasToViewport = () => {
    const rect = parent.getBoundingClientRect();
    const nextW = Math.max(320, Math.round(rect.width || window.innerWidth));
    const nextH = Math.max(240, Math.round(rect.height || window.innerHeight));
    if (game.scale.width !== nextW || game.scale.height !== nextH) {
      game.scale.resize(nextW, nextH);
    }
    // Keep Phaser canvas CSS dimensions locked 1:1 with the logical buffer to prevent orientation stretch
    if (game.canvas) {
      game.canvas.style.width = `${nextW}px`;
      game.canvas.style.height = `${nextH}px`;
    }
  };

  let settleTimers: number[] = [];
  const scheduleOrientationSync = () => {
    syncCanvasToViewport();
    settleTimers.forEach((id) => window.clearTimeout(id));
    settleTimers = [
      window.setTimeout(syncCanvasToViewport, 120),
      window.setTimeout(syncCanvasToViewport, 320),
    ];
  };

  const resizeObserver =
    typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(() => syncCanvasToViewport())
      : null;
  resizeObserver?.observe(parent);
  window.addEventListener('orientationchange', scheduleOrientationSync);
  window.addEventListener('resize', syncCanvasToViewport);
  window.visualViewport?.addEventListener('resize', syncCanvasToViewport);

  const unsubNav = gameEvents.on('scene:navigate', ({ scene, levelId }) => {
    navigate(scene, levelId);
  });

  return {
    game,
    navigate,
    updateAnimal,
    destroy: () => {
      unsubNav();
      resizeObserver?.disconnect();
      window.removeEventListener('orientationchange', scheduleOrientationSync);
      window.removeEventListener('resize', syncCanvasToViewport);
      window.visualViewport?.removeEventListener('resize', syncCanvasToViewport);
      settleTimers.forEach((id) => window.clearTimeout(id));
      game.destroy(true);
    },
  };
}
