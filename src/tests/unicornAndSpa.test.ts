import { describe, expect, it } from 'vitest';
import {
  ALL_ANIMAL_IDS,
  ANIMAL_PRESETS,
  pickRandomAnimalName,
} from '@/data/animals';
import { getLevelById, SPA_LEVELS } from '@/data/levels';
import { UnicornAnimator } from '@/game/animations/unicornAnimator';
import { interpolateDragSegment, SafeDragController } from '@/game/interactions/dragSystem';
import {
  ALL_BODY_REGIONS,
  applySpaToolToRegion,
  createDirtySpaState,
  evaluateSpaLevelProgress,
  type SpaActivityProgress,
} from '@/game/systems/spaState';

describe('10-Animal Collection & Distinct Species Animations', () => {
  it('defines all 5 unicorns plus baby dinosaur, dragon, bunny, panda, and magical kitten', () => {
    expect(ALL_ANIMAL_IDS).toEqual([
      'luna',
      'rosie',
      'starlight',
      'sunny',
      'rainbow',
      'dino',
      'dragon',
      'bunny',
      'panda',
      'kitten',
    ]);

    const speciesSet = new Set(ALL_ANIMAL_IDS.map((id) => ANIMAL_PRESETS[id].species));
    expect(speciesSet).toEqual(
      new Set(['unicorn', 'dinosaur', 'dragon', 'bunny', 'panda', 'kitten']),
    );
  });

  it('supports playful reactions (tickle wiggle, cold shiver, nose boop, sneeze) in animator', () => {
    const animator = new UnicornAnimator();

    animator.triggerTickleWiggle();
    const tickled = animator.step(16);
    expect(tickled.activeExpression).toBe('giggling');

    animator.triggerColdShiver();
    const cold = animator.step(16);
    expect(cold.activeExpression).toBe('shivering');

    animator.triggerNoseBoop();
    const booped = animator.step(16);
    expect(booped.activeExpression).toBe('silly');

    animator.triggerSneeze();
    const sneezed = animator.step(16);
    expect(sneezed.activeExpression).toBe('surprised');
    expect(sneezed.bounceY).toBeLessThan(0);
  });

  it('generates child-friendly random names different from current name', () => {
    expect(pickRandomAnimalName('Barnaby')).not.toBe('Barnaby');
  });
});

describe('Interactive Spa Mechanics & 6 Playable Levels', () => {
  it('defines all 6 required playable levels with clear rewards', () => {
    expect(SPA_LEVELS.map((l) => l.title)).toEqual([
      'First Bath',
      'Muddy Adventure',
      'Bubble Party',
      'Royal Makeover',
      'Dinosaur Disaster',
      'Magical Spa Day',
    ]);
    expect(getLevelById(5).featuredAnimalId).toBe('dino');
  });

  it('interpolates rapid drag gestures and enforces multi-touch safety', () => {
    const samples = interpolateDragSegment({ x: 0, y: 0 }, { x: 140, y: 0 }, 14);
    expect(samples.length).toBe(10);

    const visited: number[] = [];
    const ctrl = new SafeDragController({
      onMoveSample: (pt) => visited.push(pt.x),
    });
    expect(ctrl.start(1, { x: 0, y: 0 }, 0)).toBe(true);
    expect(ctrl.start(2, { x: 40, y: 40 }, 5)).toBe(false);
    ctrl.move(1, { x: 42, y: 0 }, 20);
    expect(visited.length).toBeGreaterThanOrEqual(3);
  });

  it('requires real player interactions to complete Level 5 (Dinosaur Disaster)', () => {
    const lvl5 = getLevelById(5);
    const regions = createDirtySpaState(lvl5.goals.initialDirt);

    const progress: SpaActivityProgress = {
      levelId: 5,
      leavesRemaining: lvl5.goals.leavesCount,
      leavesTotal: lvl5.goals.leavesCount,
      bubblesPopped: 0,
      treatsFed: 0,
      playfulInteractions: 0,
      hasAppliedAccessory: false,
      hasUsedSoap: false,
      hasUsedWater: false,
      regions,
    };

    // Initially incomplete
    expect(evaluateSpaLevelProgress(progress, lvl5).isComplete).toBe(false);

    // Simulate real washing on every body region
    progress.leavesRemaining = 0;
    progress.hasUsedWater = true;
    progress.hasUsedSoap = true;

    for (const r of ALL_BODY_REGIONS) {
      for (let i = 0; i < 6; i++) {
        progress.regions = applySpaToolToRegion(progress.regions, r, 'shower', 0.2);
        progress.regions = applySpaToolToRegion(progress.regions, r, 'shampoo', 0.2);
        progress.regions = applySpaToolToRegion(progress.regions, r, 'sponge', 0.2);
      }
      for (let i = 0; i < 6; i++) {
        progress.regions = applySpaToolToRegion(progress.regions, r, 'shower', 0.2);
      }
      for (let i = 0; i < 6; i++) {
        progress.regions = applySpaToolToRegion(progress.regions, r, 'towel', 0.2);
        progress.regions = applySpaToolToRegion(progress.regions, r, 'brush', 0.2);
      }
    }

    // Still incomplete until Dino's 3 bubble sneezes are popped, tickled, and fed a treat!
    expect(evaluateSpaLevelProgress(progress, lvl5).isComplete).toBe(false);

    progress.bubblesPopped = 3;
    progress.treatsFed = 1;
    progress.playfulInteractions = 1;

    const finalEval = evaluateSpaLevelProgress(progress, lvl5);
    expect(finalEval.isComplete).toBe(true);
    expect(finalEval.overallPercent).toBe(100);
  });
});
