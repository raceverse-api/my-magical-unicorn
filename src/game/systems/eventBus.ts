import type { GameSceneId, UnicornAppearance, UnicornExpression, UnicornPresetId } from '@/data/types';

export interface GameEventMap {
  'scene:navigate': { scene: GameSceneId };
  'unicorn:preview': { presetId: UnicornPresetId; appearance: UnicornAppearance; name: string };
  'unicorn:petted': { expression: UnicornExpression };
  'valley:location-selected': { locationId: string; available: boolean };
  'phaser:ready': { activeScene: GameSceneId };
}

type Listener<T> = (payload: T) => void;

class TypedEventBus {
  private listeners = new Map<keyof GameEventMap, Set<Listener<never>>>();

  public on<K extends keyof GameEventMap>(event: K, listener: Listener<GameEventMap[K]>): () => void {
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
