import type { BodyRegion, LevelId, SpaStateByRegion, SpaToolId } from '@/data/types';
import { getLevelById, type SpaLevelDefinition } from '@/data/levels';

export const ALL_BODY_REGIONS: BodyRegion[] = ['head', 'neck', 'body', 'legs', 'mane', 'tail'];

export function createDirtySpaState(initialDirt = 0.85): SpaStateByRegion {
  const d = Math.max(0.4, Math.min(1, initialDirt));
  return {
    head: { dirt: d * 0.9, wetness: 0, soap: 0, tangle: 0 },
    neck: { dirt: d * 0.8, wetness: 0, soap: 0, tangle: 0 },
    body: { dirt: d, wetness: 0, soap: 0, tangle: 0 },
    legs: { dirt: d * 0.95, wetness: 0, soap: 0, tangle: 0 },
    mane: { dirt: d * 0.85, wetness: 0, soap: 0, tangle: 1.0 },
    tail: { dirt: d * 0.85, wetness: 0, soap: 0, tangle: 0.9 },
  };
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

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
      next.wetness = clamp01(current.wetness + dt * 1.15);
      if (current.soap > 0) {
        next.soap = clamp01(current.soap - dt * 1.35);
      }
      // Gentle water also softens light surface dust slightly
      next.dirt = clamp01(current.dirt - dt * 0.08);
      break;
    }
    case 'shampoo': {
      const rate = current.wetness >= 0.2 ? 1.25 : 0.65;
      next.soap = clamp01(current.soap + dt * rate);
      break;
    }
    case 'sponge': {
      const boost = 0.7 + current.soap * 0.85 + current.wetness * 0.4;
      next.dirt = clamp01(current.dirt - dt * 1.05 * boost);
      break;
    }
    case 'towel': {
      next.wetness = clamp01(current.wetness - dt * 1.35);
      break;
    }
    case 'brush': {
      if (region === 'mane' || region === 'tail' || region === 'head') {
        next.tangle = clamp01(current.tangle - dt * 1.25);
      }
      break;
    }
    default:
      break;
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

export interface SpaActivityProgress {
  levelId: LevelId;
  leavesRemaining: number;
  leavesTotal: number;
  bubblesPopped: number;
  treatsFed: number;
  playfulInteractions: number;
  hasAppliedAccessory: boolean;
  hasUsedSoap: boolean;
  hasUsedWater: boolean;
  regions: SpaStateByRegion;
}

export interface SpaChecklistStatus {
  leavesDone: boolean;
  mudCleanDone: boolean;
  soapAndRinseDone: boolean;
  dryDone: boolean;
  brushDone: boolean;
  bubblesDone: boolean;
  treatDone: boolean;
  playfulDone: boolean;
  accessoryDone: boolean;
  overallPercent: number;
  isComplete: boolean;
  nextHint: string;
}

export function evaluateSpaLevelProgress(
  progress: SpaActivityProgress,
  levelDef: SpaLevelDefinition = getLevelById(progress.levelId),
): SpaChecklistStatus {
  const { goals } = levelDef;
  const avgDirt =
    ALL_BODY_REGIONS.reduce((acc, r) => acc + progress.regions[r].dirt, 0) /
    ALL_BODY_REGIONS.length;
  const avgSoap =
    ALL_BODY_REGIONS.reduce((acc, r) => acc + progress.regions[r].soap, 0) /
    ALL_BODY_REGIONS.length;
  const avgWet =
    ALL_BODY_REGIONS.reduce((acc, r) => acc + progress.regions[r].wetness, 0) /
    ALL_BODY_REGIONS.length;
  const avgTangle = (progress.regions.mane.tangle + progress.regions.tail.tangle) / 2;

  const leavesDone = progress.leavesRemaining <= 0;
  const mudCleanDone = avgDirt <= 0.16;
  const soapAndRinseDone = progress.hasUsedSoap && progress.hasUsedWater && avgSoap <= 0.12;
  const dryDone = progress.hasUsedWater && avgWet <= 0.18;
  const brushDone = avgTangle <= 0.18;
  const bubblesDone = progress.bubblesPopped >= goals.bubblesToPop;
  const treatDone = progress.treatsFed >= goals.treatsToFeed;
  const playfulDone = !goals.requirePlayfulInteraction || progress.playfulInteractions >= 1;
  const accessoryDone = !goals.requireAccessory || progress.hasAppliedAccessory;

  const checks: boolean[] = [
    leavesDone,
    mudCleanDone,
    soapAndRinseDone,
    dryDone,
    brushDone,
  ];
  if (goals.bubblesToPop > 0) checks.push(bubblesDone);
  if (goals.treatsToFeed > 0) checks.push(treatDone);
  if (goals.requirePlayfulInteraction) checks.push(playfulDone);
  if (goals.requireAccessory) checks.push(accessoryDone);

  const doneCount = checks.filter(Boolean).length;
  const overallPercent = Math.round((doneCount / checks.length) * 100);
  const isComplete = doneCount === checks.length;

  let nextHint = 'Sparkling clean! Wonderful job!';
  if (!leavesDone) nextHint = 'Tap the leaves to pick them off!';
  else if (!progress.hasUsedWater) nextHint = 'Use the Shower to wet your friend!';
  else if (!progress.hasUsedSoap) nextHint = 'Rub Shampoo to make fluffy bubbles!';
  else if (!mudCleanDone) nextHint = 'Scrub all the muddy spots with the Sponge!';
  else if (avgSoap > 0.12) nextHint = 'Use the Shower to rinse off the foam!';
  else if (!dryDone) nextHint = 'Dry off the water with the cozy Towel!';
  else if (!brushDone) nextHint = 'Brush the mane and tail until they sparkle!';
  else if (!bubblesDone) nextHint = `Pop ${goals.bubblesToPop - progress.bubblesPopped} floating bubbles!`;
  else if (!playfulDone) nextHint = 'Give a happy Tickle or Nose Boop!';
  else if (!treatDone) nextHint = 'Toss a yummy Treat to your friend!';
  else if (!accessoryDone) nextHint = 'Tap Dress Up to add a cute bow or flower crown!';

  return {
    leavesDone,
    mudCleanDone,
    soapAndRinseDone,
    dryDone,
    brushDone,
    bubblesDone,
    treatDone,
    playfulDone,
    accessoryDone,
    overallPercent,
    isComplete,
    nextHint,
  };
}
