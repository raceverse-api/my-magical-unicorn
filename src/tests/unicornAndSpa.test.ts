import { describe, expect, it } from 'vitest';
import {
  ALL_UNICORN_IDS,
  pickRandomUnicornName,
  STARTER_UNICORN_IDS,
  UNICORN_PRESETS,
} from '@/data/unicorns';
import { UnicornAnimator } from '@/game/animations/unicornAnimator';
import { interpolateDragSegment, SafeDragController } from '@/game/interactions/dragSystem';
import {
  applySpaToolToRegion,
  createDirtySpaState,
  getSpaOverallCleanliness,
} from '@/game/systems/spaState';

describe('Unicorn Character & Animation Systems', () => {
  it('defines all 5 original unicorns with 3 starters', () => {
    expect(ALL_UNICORN_IDS).toEqual(['luna', 'rosie', 'starlight', 'sunny', 'rainbow']);
    expect(STARTER_UNICORN_IDS).toEqual(['luna', 'rosie', 'starlight']);
    for (const id of ALL_UNICORN_IDS) {
      expect(UNICORN_PRESETS[id].appearance.bodyColor).toMatch(/^#/);
      expect(UNICORN_PRESETS[id].appearance.hornColor).toMatch(/^#/);
    }
  });

  it('generates child-friendly random names different from current name', () => {
    const next = pickRandomUnicornName('Luna');
    expect(next).not.toBe('Luna');
    expect(next.length).toBeGreaterThan(2);
  });

  it('produces organic breathing and happy bounce reactions in UnicornAnimator', () => {
    const animator = new UnicornAnimator();
    const idle1 = animator.step(16);
    const idle2 = animator.step(400);
    expect(idle1.breathY).not.toBe(idle2.breathY);

    animator.triggerHappyBounce(1);
    const bouncing = animator.step(16);
    expect(bouncing.activeExpression).toBe('delighted');
    expect(bouncing.bounceY).toBeLessThan(0);
  });
});

describe('Touch Drag & Spa Region Architecture', () => {
  it('interpolates fast drag gestures so no collision regions are skipped', () => {
    const samples = interpolateDragSegment({ x: 0, y: 0 }, { x: 140, y: 0 }, 14);
    expect(samples.length).toBe(10);
    expect(samples[samples.length - 1]).toEqual({ x: 140, y: 0 });
  });

  it('enforces multi-touch safety in SafeDragController', () => {
    const visited: number[] = [];
    const ctrl = new SafeDragController({
      onMoveSample: (pt) => visited.push(pt.x),
    });

    expect(ctrl.start(1, { x: 0, y: 0 }, 0)).toBe(true);
    expect(ctrl.start(2, { x: 50, y: 50 }, 10)).toBe(false);
    ctrl.move(2, { x: 80, y: 50 }, 20);
    expect(visited.length).toBe(0);

    ctrl.move(1, { x: 42, y: 0 }, 25);
    expect(visited.length).toBeGreaterThanOrEqual(3);

    ctrl.end(1);
    expect(ctrl.isActive()).toBe(false);
  });

  it('tracks localized wetness, soap, dirt removal, rinsing, drying, and brushing per region', () => {
    let spa = createDirtySpaState();
    const initialClean = getSpaOverallCleanliness(spa);

    // Wet only the body (2 frames of 0.25s)
    spa = applySpaToolToRegion(spa, 'body', 'shower', 0.25);
    spa = applySpaToolToRegion(spa, 'body', 'shower', 0.25);
    expect(spa.body.wetness).toBeGreaterThan(0.4);
    expect(spa.head.wetness).toBe(0);

    // Apply shampoo to body (2 frames of 0.25s)
    spa = applySpaToolToRegion(spa, 'body', 'shampoo', 0.25);
    spa = applySpaToolToRegion(spa, 'body', 'shampoo', 0.25);
    expect(spa.body.soap).toBeGreaterThan(0.4);
    expect(spa.legs.soap).toBe(0);

    // Scrub body with sponge
    const dirtBefore = spa.body.dirt;
    spa = applySpaToolToRegion(spa, 'body', 'sponge', 0.5);
    expect(spa.body.dirt).toBeLessThan(dirtBefore);
    expect(spa.legs.dirt).toBe(0.95); // Untouched region stays dirty

    // Rinse soap with shower
    const soapBefore = spa.body.soap;
    spa = applySpaToolToRegion(spa, 'body', 'shower', 0.5);
    expect(spa.body.soap).toBeLessThan(soapBefore);

    // Dry body with towel
    const wetBefore = spa.body.wetness;
    spa = applySpaToolToRegion(spa, 'body', 'towel', 0.5);
    expect(spa.body.wetness).toBeLessThan(wetBefore);

    // Brush mane to untangle
    const tangleBefore = spa.mane.tangle;
    spa = applySpaToolToRegion(spa, 'mane', 'brush', 0.5);
    expect(spa.mane.tangle).toBeLessThan(tangleBefore);

    expect(getSpaOverallCleanliness(spa)).toBeGreaterThan(initialClean);
  });
});
