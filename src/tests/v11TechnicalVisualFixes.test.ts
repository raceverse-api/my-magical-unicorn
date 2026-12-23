import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  computeGroundedTransform,
  SCENE_GROUND_PLACEMENTS,
} from '@/game/scenes/scenePlacementConfig';
import {
  CLOVER_EAR_POSITION_ACCESSORY_SPECS,
  resolveHairAccessoryAnchor,
  SPECIES_RIG_CONFIGS,
  type BunnyEarPositionId,
} from '@/game/entities/speciesRigConfig';
import type { AnimalSpecies, HairAccessoryId } from '@/data/types';

const ALL_SPECIES: AnimalSpecies[] = [
  'unicorn',
  'dinosaur',
  'panda',
  'dragon',
  'bunny',
  'kitten',
];

const HAIR_ACCESSORIES: HairAccessoryId[] = [
  'flower-crown',
  'pearl-ribbon',
  'butterfly-bow',
  'star-clip',
];

describe('V1.1 Fix 1 — Tablet Orientation Stability & Uniform Scaling', () => {
  it('restores exact character position and uniform scale after 10 Landscape->Portrait->Landscape cycles', () => {
    const bunnyFootY = SPECIES_RIG_CONFIGS.bunny.shadow.y;
    const baseline = computeGroundedTransform(
      1440,
      810,
      1280,
      800,
      SCENE_GROUND_PLACEMENTS.salon,
      bunnyFootY,
    );

    let last = baseline;
    for (let i = 0; i < 10; i++) {
      // Portrait
      computeGroundedTransform(1440, 810, 800, 1280, SCENE_GROUND_PLACEMENTS.salon, bunnyFootY);
      // Back to Landscape
      last = computeGroundedTransform(
        1440,
        810,
        1280,
        800,
        SCENE_GROUND_PLACEMENTS.salon,
        bunnyFootY,
      );
    }

    expect(last.x).toBe(baseline.x);
    expect(last.y).toBe(baseline.y);
    expect(last.scale).toBe(baseline.scale);
    expect(last.groundY).toBe(baseline.groundY);
  });
});

describe('V1.1 Fix 2 — Environmental Grounding Across Scenes & Viewports', () => {
  it('places all 6 species on dry foreground ground in Aalsmeer (never in canal water) across tablet and mobile viewports', () => {
    const viewports: Array<[number, number]> = [
      [1280, 800],
      [1024, 768],
      [844, 390],
    ];

    for (const [w, h] of viewports) {
      for (const species of ALL_SPECIES) {
        const footY = SPECIES_RIG_CONFIGS[species].shadow.y;
        const t = computeGroundedTransform(
          1440,
          810,
          w,
          h,
          SCENE_GROUND_PLACEMENTS.aalsmeer,
          footY,
        );
        // Feet (t.y + footY * t.scale) must equal groundY and stay on the dry tulip-garden path above the canal (62%-72% height)
        expect(t.y + footY * t.scale).toBeCloseTo(t.groundY, 4);
        expect(t.groundY / h).toBeGreaterThanOrEqual(0.62);
        expect(t.groundY / h).toBeLessThanOrEqual(0.72);
      }
    }
  });

  it('defines verified dry-ground placements for every destination and Photo Studio background', () => {
    const requiredKeys = [
      'valley',
      'spa',
      'salon',
      'adopt',
      'stable',
      'garden',
      'castle',
      'aalsmeer',
      'photo:bg-valley',
      'photo:bg-spa',
      'photo:bg-stable',
      'photo:bg-castle',
      'photo:bg-aalsmeer',
    ];
    for (const key of requiredKeys) {
      expect(SCENE_GROUND_PLACEMENTS[key]).toBeDefined();
    }
  });
});

describe('V1.1 Fix 3 — Data-Driven Accessory Anchors Across All 6 Species (10 Animals)', () => {
  it('defines dedicated per-accessory anchors for pearl-ribbon headband, flower-crown, butterfly-bow, and star-clip on every species', () => {
    for (const species of ALL_SPECIES) {
      const cfg = SPECIES_RIG_CONFIGS[species];
      expect(cfg.accessories.hairByAccessory).toBeDefined();

      for (const acc of HAIR_ACCESSORIES) {
        const anchor = cfg.accessories.hairByAccessory?.[acc];
        expect(anchor, `${species} missing anchor for ${acc}`).toBeDefined();
      }

      // Redesigned 3/4-perspective pearl-ribbon headband must sit cleanly at the crown/ear-base line
      // (within 6px of flower-crown Y, never dropping down over cheeks or eyes)
      const headband = cfg.accessories.hairByAccessory!['pearl-ribbon']!;
      const crown = cfg.accessories.hairByAccessory!['flower-crown']!;
      expect(Math.abs(headband.y - crown.y)).toBeLessThanOrEqual(6);

      // Eared species must layer pearl-ribbon behind front ear so ears never clip through the headband
      if (species !== 'dinosaur') {
        expect(headband.behindFrontEar).toBe(true);
      }
    }
  });

  it('uses a shallow 3/4-perspective pearl-ribbon PNG silhouette (aspect >= 1.8, no tall U-shaped cheek arms)', () => {
    const pngPath = resolve(
      process.cwd(),
      'public/assets/characters/accessories/pearl-ribbon-v2.png',
    );
    const buf = readFileSync(pngPath);
    // PNG IHDR width/height sit at bytes 16..23 (big-endian uint32)
    const width = buf.readUInt32BE(16);
    const height = buf.readUInt32BE(20);
    expect(width).toBeGreaterThanOrEqual(200);
    expect(width / height).toBeGreaterThanOrEqual(1.8);
  });

  it('provides ear-position compatibility specs for all 4 Clover V1.1 ear silhouettes', () => {
    const earPositions: BunnyEarPositionId[] = [
      'upright-alert',
      'one-ear-flop',
      'double-lop',
      'playful-swept',
    ];
    for (const pos of earPositions) {
      expect(CLOVER_EAR_POSITION_ACCESSORY_SPECS[pos]).toBeDefined();
      const ribbonAnchor = resolveHairAccessoryAnchor('bunny', 'pearl-ribbon', pos);
      expect(Number.isFinite(ribbonAnchor.x)).toBe(true);
      expect(Number.isFinite(ribbonAnchor.y)).toBe(true);
      // Double-lop layers headwear in front/above lopped ears; upright/swept tuck behind front ear
      if (pos === 'double-lop') {
        expect(ribbonAnchor.behindFrontEar).toBe(false);
      } else {
        expect(ribbonAnchor.behindFrontEar).toBe(true);
      }
    }
  });
});
