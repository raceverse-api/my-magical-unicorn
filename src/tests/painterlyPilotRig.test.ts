import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  PILOT_RIG_CONFIGS,
  resolvePilotCharacterId,
} from '@/game/entities/speciesRigConfig';
import { getPilotAssetManifest } from '@/assets/unicorns/painterlySpriteFactory';
import { UnicornAnimator } from '@/game/animations/unicornAnimator';
import { ALL_BODY_REGIONS } from '@/game/systems/spaState';

const publicDir = path.resolve(__dirname, '../../public');

describe('MMU-V1-PAINTERLY-CHARACTER-PILOT-02: SpeciesRigConfig & Pilot Assets', () => {
  it('activates painterly pilot strictly for Luna, Barnaby, and Mochi only', () => {
    expect(resolvePilotCharacterId('unicorn', 'luna')).toBe('luna');
    expect(resolvePilotCharacterId('dinosaur', 'dino')).toBe('barnaby');
    expect(resolvePilotCharacterId('panda', 'panda')).toBe('mochi');

    // Remaining 7 production animals must stay on the legacy rig during pilot
    expect(resolvePilotCharacterId('unicorn', 'rosie')).toBeNull();
    expect(resolvePilotCharacterId('unicorn', 'starlight')).toBeNull();
    expect(resolvePilotCharacterId('unicorn', 'sunny')).toBeNull();
    expect(resolvePilotCharacterId('unicorn', 'rainbow')).toBeNull();
    expect(resolvePilotCharacterId('dragon', 'dragon')).toBeNull();
    expect(resolvePilotCharacterId('bunny', 'bunny')).toBeNull();
    expect(resolvePilotCharacterId('kitten', 'kitten')).toBeNull();
  });

  it('defines distinct rig archetypes and complete Spa body regions for each pilot species', () => {
    expect(PILOT_RIG_CONFIGS.luna.archetype).toBe('quadruped-equine');
    expect(PILOT_RIG_CONFIGS.barnaby.archetype).toBe('bipedal-toddler');
    expect(PILOT_RIG_CONFIGS.mochi.archetype).toBe('compact-panda');

    for (const id of ['luna', 'barnaby', 'mochi'] as const) {
      const cfg = PILOT_RIG_CONFIGS[id];
      const regions = cfg.bodyRegions.map((r) => r.region);
      for (const req of ALL_BODY_REGIONS) {
        expect(regions).toContain(req);
      }
      expect(cfg.leafAnchors.length).toBeGreaterThanOrEqual(5);
    }

    // Barnaby and Mochi must not share Luna's quadruped head/tail coordinates
    expect(PILOT_RIG_CONFIGS.barnaby.headPivot.x).not.toBe(PILOT_RIG_CONFIGS.luna.headPivot.x);
    expect(PILOT_RIG_CONFIGS.mochi.headPivot.x).not.toBe(PILOT_RIG_CONFIGS.luna.headPivot.x);
  });

  it('has all 36 extracted transparent PNG sprite layers present in public/assets/characters', () => {
    const manifest = getPilotAssetManifest();
    expect(manifest.length).toBe(36);
    for (const asset of manifest) {
      const rel = asset.path.replace(/^\.\//, '');
      const fullPath = path.join(publicDir, rel);
      expect(fs.existsSync(fullPath), `Missing pilot sprite asset: ${rel}`).toBe(true);
    }
  });

  it('produces archetype-distinct limb motion channels during happy bounce', () => {
    const equine = new UnicornAnimator();
    equine.setArchetype('quadruped-equine');
    equine.triggerHappyBounce(1);
    const eqState = equine.step(40);

    const bipedal = new UnicornAnimator();
    bipedal.setArchetype('bipedal-toddler');
    bipedal.triggerHappyBounce(1);
    const biState = bipedal.step(40);

    const panda = new UnicornAnimator();
    panda.setArchetype('compact-panda');
    panda.triggerHappyBounce(1);
    const paState = panda.step(40);

    expect(eqState.activeExpression).toBe('delighted');
    expect(biState.nearFrontLimbRotRad).not.toBe(eqState.nearFrontLimbRotRad);
    expect(paState.nearFrontLimbRotRad).not.toBe(biState.nearFrontLimbRotRad);
  });
});
