import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  computeValleyWorldLayout,
  getLandmarkGlowProfile,
  getValleyHubAssetManifest,
  pointInPolygon,
  SPECIES_RENDERED_LOCAL_HEIGHT,
  VALLEY_ANIMAL_MAX_HEIGHT_FRACTION,
  VALLEY_ANIMAL_MIN_HEIGHT_FRACTION,
  VALLEY_LANDMARKS,
  VALLEY_WORLD_ANIMAL_GROUND,
  VALLEY_WORLD_HEIGHT,
  VALLEY_WORLD_WIDTH,
} from '@/game/scenes/valleyHubWorldConfig';
import type { AnimalSpecies } from '@/data/types';

const PUBLIC_DIR = path.resolve(process.cwd(), 'public');

describe('V1.1 Interactive Valley Hub (Alternative C) world configuration', () => {
  it('defines all nine destinations with unique textures and organic silhouette polygons', () => {
    expect(VALLEY_LANDMARKS).toHaveLength(9);
    const ids = new Set(VALLEY_LANDMARKS.map((l) => l.id));
    expect(ids).toEqual(
      new Set([
        'spa',
        'salon',
        'castle',
        'stable',
        'garden',
        'aalsmeer',
        'minigames',
        'photo',
        'levels',
      ]),
    );

    for (const lm of VALLEY_LANDMARKS) {
      expect(lm.polygon.length).toBeGreaterThanOrEqual(9);
      expect(pointInPolygon(lm.centerX, lm.centerY, lm.polygon)).toBe(true);
    }
  });

  it('places the central dynamic AnimalRig clear of all nine landmark polygons', () => {
    for (const lm of VALLEY_LANDMARKS) {
      expect(
        pointInPolygon(VALLEY_WORLD_ANIMAL_GROUND.x, VALLEY_WORLD_ANIMAL_GROUND.y, lm.polygon),
      ).toBe(false);
    }
  });

  it.each([
    [1024, 768],
    [1180, 820],
    [1280, 800],
    [1366, 1024],
  ])('covers 100% of primary tablet viewport %ix%i with zero letterboxing and all 9 landmarks visible', (vw, vh) => {
    const layout = computeValleyWorldLayout(vw, vh);

    // Zero letterboxing / zero edge gaps
    expect(layout.offsetX).toBeLessThanOrEqual(0);
    expect(layout.offsetY).toBeLessThanOrEqual(0);
    expect(layout.offsetX + VALLEY_WORLD_WIDTH * layout.scale).toBeGreaterThanOrEqual(vw - 0.5);
    expect(layout.offsetY + VALLEY_WORLD_HEIGHT * layout.scale).toBeGreaterThanOrEqual(vh - 0.5);

    // Every landmark center & ribbon label sits comfortably inside the viewport
    for (const lm of VALLEY_LANDMARKS) {
      const center = layout.worldToViewport(lm.centerX, lm.centerY);
      const label = layout.worldToViewport(lm.labelX, lm.labelY);
      expect(center.x).toBeGreaterThan(20);
      expect(center.x).toBeLessThan(vw - 20);
      expect(center.y).toBeGreaterThan(40);
      expect(center.y).toBeLessThan(vh - 20);

      expect(label.x).toBeGreaterThan(40);
      expect(label.x).toBeLessThan(vw - 40);
      expect(label.y).toBeGreaterThan(60);
      expect(label.y).toBeLessThan(vh - 10);
    }
  });

  it('preserves exact round-trip coordinates and zero cumulative drift across orientation flips', () => {
    const first = computeValleyWorldLayout(1024, 768);
    const portrait = computeValleyWorldLayout(768, 1024);
    const second = computeValleyWorldLayout(1024, 768);

    expect(second.scale).toBeCloseTo(first.scale, 6);
    expect(second.offsetX).toBeCloseTo(first.offsetX, 6);
    expect(second.offsetY).toBeCloseTo(first.offsetY, 6);
    expect(portrait.scale).toBeGreaterThan(0);

    const vp = first.worldToViewport(VALLEY_WORLD_ANIMAL_GROUND.x, VALLEY_WORLD_ANIMAL_GROUND.y);
    const back = first.viewportToWorld(vp.x, vp.y);
    expect(back.x).toBeCloseTo(VALLEY_WORLD_ANIMAL_GROUND.x, 4);
    expect(back.y).toBeCloseTo(VALLEY_WORLD_ANIMAL_GROUND.y, 4);
  });

  it('ships all 19 Valley Hub assets on disk and precaches them in public/sw.js', () => {
    const manifest = getValleyHubAssetManifest();
    expect(manifest).toHaveLength(19);

    const swText = fs.readFileSync(path.join(PUBLIC_DIR, 'sw.js'), 'utf-8');
    for (const entry of manifest) {
      const rel = entry.path.replace(/^\.\//, '');
      expect(fs.existsSync(path.join(PUBLIC_DIR, rel))).toBe(true);
      expect(swText).toContain(entry.path);
    }
  });

  it('scales all 6 species within 18%-23% of landscape viewport height across all 5 target viewports', () => {
    const speciesList: AnimalSpecies[] = [
      'unicorn',
      'dinosaur',
      'dragon',
      'bunny',
      'panda',
      'kitten',
    ];
    const viewports: Array<[number, number]> = [
      [1024, 768],
      [1180, 820],
      [1280, 800],
      [1366, 1024],
      [844, 390],
    ];

    for (const [vw, vh] of viewports) {
      for (const species of speciesList) {
        const localH = SPECIES_RENDERED_LOCAL_HEIGHT[species];
        const layout = computeValleyWorldLayout(vw, vh, species, localH);
        const renderedHeightPx = localH * layout.animalWorldScale * layout.scale;
        const pct = renderedHeightPx / vh;
        expect(pct).toBeGreaterThanOrEqual(VALLEY_ANIMAL_MIN_HEIGHT_FRACTION);
        expect(pct).toBeLessThanOrEqual(VALLEY_ANIMAL_MAX_HEIGHT_FRACTION);
      }
    }
  });

  it('keeps all 9 landmark glows subtle at rest and noticeably brighter on highlight/select, with extra restraint on Aalsmeer', () => {
    for (const lm of VALLEY_LANDMARKS) {
      const g = getLandmarkGlowProfile(lm.id);
      expect(g.normalAlpha).toBeLessThanOrEqual(0.12);
      expect(g.highlightAlpha).toBeGreaterThan(g.normalAlpha * 2.5);
      expect(g.selectedAlpha).toBeGreaterThan(g.highlightAlpha);
    }
    const aalsmeer = getLandmarkGlowProfile('aalsmeer');
    expect(aalsmeer.normalAlpha).toBeLessThanOrEqual(0.06);
  });
});
