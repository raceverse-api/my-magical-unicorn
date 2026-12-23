import Phaser from 'phaser';
import type { GameSceneId, UnicornAppearance } from '@/data/types';
import { BootScene, type PhaserSharedState } from '@/game/scenes/BootScene';
import { TitleScene } from '@/game/scenes/TitleScene';
import { ValleyHubScene } from '@/game/scenes/ValleyHubScene';
import { SpaScene } from '@/game/scenes/SpaScene';
import { gameEvents } from '@/game/systems/eventBus';

export const REFERENCE_WIDTH = 1280;
export const REFERENCE_HEIGHT = 800;

export interface UnicornGameController {
  game: Phaser.Game;
  navigate: (scene: GameSceneId) => void;
  updateUnicorn: (appearance: UnicornAppearance, name: string) => void;
  destroy: () => void;
}

export function createUnicornGame(
  parent: HTMLElement,
  initialState: PhaserSharedState,
): UnicornGameController {
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width: REFERENCE_WIDTH,
    height: REFERENCE_HEIGHT,
    backgroundColor: '#f4ebff',
    antialias: true,
    roundPixels: false,
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: REFERENCE_WIDTH,
      height: REFERENCE_HEIGHT,
    },
    input: {
      activePointers: 2,
    },
    scene: [BootScene, TitleScene, ValleyHubScene, SpaScene],
  });

  game.registry.set('sharedState', { ...initialState });

  const sceneKeyMap: Record<GameSceneId, string> = {
    title: 'TitleScene',
    adopt: 'TitleScene',
    valley: 'ValleyHubScene',
    spa: 'SpaScene',
    salon: 'ValleyHubScene',
    stable: 'ValleyHubScene',
    garden: 'ValleyHubScene',
    castle: 'ValleyHubScene',
    minigames: 'ValleyHubScene',
    photo: 'ValleyHubScene',
  };

  let currentPhaserKey = sceneKeyMap[initialState.activeScene];

  const navigate = (target: GameSceneId) => {
    const shared = (game.registry.get('sharedState') as PhaserSharedState | undefined) ?? initialState;
    game.registry.set('sharedState', { ...shared, activeScene: target });

    const targetKey = sceneKeyMap[target];
    if (!game.scene.isActive('BootScene') && currentPhaserKey !== targetKey) {
      game.scene.stop(currentPhaserKey);
      game.scene.start(targetKey);
      currentPhaserKey = targetKey;
    }
  };

  const updateUnicorn = (appearance: UnicornAppearance, name: string) => {
    const shared = (game.registry.get('sharedState') as PhaserSharedState | undefined) ?? initialState;
    game.registry.set('sharedState', {
      ...shared,
      appearance: { ...appearance },
      unicornName: name,
    });
    gameEvents.emit('unicorn:preview', {
      presetId: 'luna',
      appearance,
      name,
    });
  };

  const unsubNav = gameEvents.on('scene:navigate', ({ scene }) => {
    navigate(scene);
  });

  return {
    game,
    navigate,
    updateUnicorn,
    destroy: () => {
      unsubNav();
      game.destroy(true);
    },
  };
}
