import type { BodyRegion, SpaStateByRegion } from '@/data/types';

export const ALL_BODY_REGIONS: BodyRegion[] = ['head', 'neck', 'body', 'legs', 'mane', 'tail'];

export type SpaToolId = 'shower' | 'shampoo' | 'sponge' | 'towel' | 'brush';

export function createDirtySpaState(): SpaStateByRegion {
  return {
    head: { dirt: 0.85, wetness: 0, soap: 0, tangle: 0 },
    neck: { dirt: 0.75, wetness: 0, soap: 0, tangle: 0 },
    body: { dirt: 1.0, wetness: 0, soap: 0, tangle: 0 },
    legs: { dirt: 0.95, wetness: 0, soap: 0, tangle: 0 },
    mane: { dirt: 0.8, wetness: 0, soap: 0, tangle: 1.0 },
    tail: { dirt: 0.85, wetness: 0, soap: 0, tangle: 0.9 },
  };
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

/**
 * Pure frame-rate-independent Spa interaction reducer for a contacted body region.
 * Powers the Spa scene architecture and enables deterministic unit testing.
 */
export function applySpaToolToRegion(
  state: SpaStateByRegion,
  region: BodyRegion,
  tool: SpaToolId,
  deltaSec: number,
): SpaStateByRegion {
  const current = state[region];
  const next = { ...current };
  const dt = Math.max(0, Math.min(0.25, deltaSec));

  switch (tool) {
    case 'shower': {
      next.wetness = clamp01(current.wetness + dt * 0.95);
      if (current.soap > 0) {
        next.soap = clamp01(current.soap - dt * 1.1);
      }
      break;
    }
    case 'shampoo': {
      // Shampoo lathers best when wet, but still gives friendly feedback when damp/dry
      const rate = current.wetness >= 0.25 ? 1.05 : 0.45;
      next.soap = clamp01(current.soap + dt * rate);
      break;
    }
    case 'sponge': {
      // Sponge scrubs away localized dirt, boosted by soap & water
      const boost = 0.5 + current.soap * 0.8 + current.wetness * 0.35;
      next.dirt = clamp01(current.dirt - dt * 0.85 * boost);
      break;
    }
    case 'towel': {
      next.wetness = clamp01(current.wetness - dt * 1.15);
      break;
    }
    case 'brush': {
      if (region === 'mane' || region === 'tail') {
        next.tangle = clamp01(current.tangle - dt * 0.9);
      }
      break;
    }
  }

  return {
    ...state,
    [region]: next,
  };
}

export function getSpaOverallCleanliness(state: SpaStateByRegion): number {
  let sum = 0;
  for (const r of ALL_BODY_REGIONS) {
    const p = state[r];
    const regionScore = (1 - p.dirt) * 0.55 + (1 - p.soap) * 0.25 + (1 - p.tangle) * 0.2;
    sum += regionScore;
  }
  return Math.round((sum / ALL_BODY_REGIONS.length) * 100);
}
