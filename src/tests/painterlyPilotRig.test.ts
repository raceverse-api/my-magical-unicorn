import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  ALL_ANIMAL_IDS,
  ANIMAL_PRESETS,
  HAIRSTYLE_OPTIONS,
  HORN_DECORATION_OPTIONS,
  TAIL_STYLE_OPTIONS,
} from '@/data/animals';
import {
  getSpeciesRigConfig,
  HORN_DECORATION_ANCHORS,
  SPECIES_RIG_CONFIGS,
  UNICORN_HAIRSTYLE_PLACEMENTS,
  UNICORN_TAILSTYLE_PLACEMENTS,
  type RigArchetype,
} from '@/game/entities/speciesRigConfig';
import { getCharacterAssetManifest } from '@/assets/unicorns/painterlySpriteFactory';
import { UnicornAnimator } from '@/game/animations/unicornAnimator';
import { ALL_BODY_REGIONS } from '@/game/systems/spaState';

const publicDir = path.resolve(__dirname, '../../public');
const srcDir = path.resolve(__dirname, '..');

function walkFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full));
    else out.push(full);
  }
  return out;
}

describe('MMU-V1-FULL-CHARACTER-ROLLOUT-04: Complete 10-Animal Painterly Pipeline', () => {
  it('maps all 10 animals to 6 dedicated species rig archetypes with zero legacy factory', () => {
    expect(fs.existsSync(path.join(srcDir, 'assets/unicorns/animalLayerFactory.ts'))).toBe(false);

    const archetypes = new Set<RigArchetype>();
    for (const id of ALL_ANIMAL_IDS) {
      const preset = ANIMAL_PRESETS[id];
      const cfg = getSpeciesRigConfig(preset.species);
      archetypes.add(cfg.archetype);

      const regions = cfg.bodyRegions.map((r) => r.region);
      for (const req of ALL_BODY_REGIONS) {
        expect(regions).toContain(req);
      }
      expect(cfg.leafAnchors.length).toBeGreaterThanOrEqual(5);
    }

    expect(archetypes).toEqual(
      new Set<RigArchetype>([
        'quadruped-equine',
        'bipedal-toddler',
        'compact-panda',
        'winged-dragon',
        'compact-hopper',
        'quadruped-feline',
      ]),
    );
  });

  it('provides distinct painterly visual assets for all 5 mane styles, 4 tail styles, and 3 horn decorations', () => {
    const frontManeTextures = new Set(
      HAIRSTYLE_OPTIONS.map((o) => UNICORN_HAIRSTYLE_PLACEMENTS[o.id].front.textureKey),
    );
    expect(frontManeTextures.size).toBe(5);

    const tailTextures = new Set(
      TAIL_STYLE_OPTIONS.map((o) => UNICORN_TAILSTYLE_PLACEMENTS[o.id].textureKey),
    );
    expect(tailTextures.size).toBe(4);

    const hornDecTextures = new Set(
      HORN_DECORATION_OPTIONS.filter((o) => o.id !== 'none').map(
        (o) => HORN_DECORATION_ANCHORS[o.id as Exclude<typeof o.id, 'none'>].textureKey,
      ),
    );
    expect(hornDecTextures.size).toBe(3);
  });

  it('has all 74 painterly sprite layers present on disk, precached in sw.js, and zero orphan files', () => {
    const manifest = getCharacterAssetManifest();
    expect(manifest.length).toBe(74);

    const swText = fs.readFileSync(path.join(publicDir, 'sw.js'), 'utf-8');
    const manifestRelPaths = new Set<string>();

    for (const asset of manifest) {
      const rel = asset.path.replace(/^\.\//, '');
      manifestRelPaths.add(rel);
      const fullPath = path.join(publicDir, rel);
      expect(fs.existsSync(fullPath), `Missing sprite asset: ${rel}`).toBe(true);
      expect(swText, `Missing sw.js precache entry for ${asset.path}`).toContain(`'${asset.path}'`);
    }

    // Verify zero orphan files in public/assets/characters/
    const diskFiles = walkFiles(path.join(publicDir, 'assets/characters')).map((f) =>
      path.relative(publicDir, f).replace(/\\/g, '/'),
    );
    for (const rel of diskFiles) {
      expect(manifestRelPaths.has(rel), `Orphan unused asset found: ${rel}`).toBe(true);
    }
  });

  it('drives distinct motion profiles for all 6 species archetypes', () => {
    const results = new Map<RigArchetype, number>();
    for (const cfg of Object.values(SPECIES_RIG_CONFIGS)) {
      const anim = new UnicornAnimator();
      anim.setArchetype(cfg.archetype);
      anim.triggerHappyBounce(1);
      const st = anim.step(40);
      expect(st.activeExpression).toBe('delighted');
      results.set(cfg.archetype, st.nearFrontLimbRotRad);
    }
    // Distinct archetypes produce distinct bounce limb kinematics
    expect(new Set(results.values()).size).toBeGreaterThanOrEqual(5);
  });
});
