import type {
  AnimalAppearance,
  AnimalId,
  AnimalSpecies,
  GameSceneId,
  LevelId,
  SpaToolId,
  UnicornExpression,
} from '@/data/types';
import type { SpaChecklistStatus } from '@/game/systems/spaState';

export interface GameEventMap {
  'scene:navigate': { scene: GameSceneId; levelId?: LevelId };
  'animal:update': {
    animalId: AnimalId;
    species: AnimalSpecies;
    appearance: AnimalAppearance;
    name: string;
  };
  'spa:tool-change': { tool: SpaToolId };
  'spa:progress': {
    levelId: LevelId;
    status: SpaChecklistStatus;
    bubblesPopped: number;
    treatsFed: number;
  };
  'spa:completed': { levelId: LevelId; rewardStars: number };
  'spa:replay': { levelId: LevelId };
  'spa:trigger-accessory': Record<string, never>;
  'spa:trigger-treat': Record<string, never>;
  'animal:petted': { expression: UnicornExpression };
  'phaser:ready': { activeScene: GameSceneId };
}

type Listener<T> = (payload: T) => void;

class TypedEventBus {
  private listeners = new Map<keyof GameEventMap, Set<Listener<never>>>();

  public on<K extends keyof GameEventMap>(
    event: K,
    listener: Listener<GameEventMap[K]>,
  ): () => void {
    let set = this.listeners.get(event);
    if (!set) {
      set = new Set();
      this.listeners.set(event, set);
    }
    set.add(listener as Listener<never>);
    return () => {
      set?.delete(listener as Listener<never>);
    };
  }

  public emit<K extends keyof GameEventMap>(event: K, payload: GameEventMap[K]): void {
    const set = this.listeners.get(event);
    if (!set) return;
    for (const listener of set) {
      (listener as Listener<GameEventMap[K]>)(payload);
    }
  }
}

export const gameEvents = new TypedEventBus();
