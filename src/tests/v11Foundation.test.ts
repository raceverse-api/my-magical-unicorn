import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  BUILT_IN_PROFILE_IDS,
  createCustomProfileInSave,
  createDefaultSaveData,
  deleteCustomProfileInSave,
  exportSaveDataJson,
  generateCustomProfileId,
  importSaveDataJson,
  loadSaveData,
  MAX_PROFILES,
  migrateAndValidateSave,
  migrateWithBackupAndRollback,
  persistSaveData,
  renameProfileInSave,
  updateProfileInSave,
  validateSaveDataV4,
  type PreMigrationBackupRecord,
} from '@/persistence/saveStore';
import {
  DEFAULT_DIFFICULTY_TIER,
  DIFFICULTY_CONFIGS,
  DIFFICULTY_TIERS,
  getDifficultyConfig,
  isValidDifficultyTier,
} from '@/data/difficulty';
import {
  computeFamilyMasteryScore,
  computeFamilyOverallLeaderboard,
  computeGameLeaderboard,
  getMiniGameScoring,
  recordMiniGameResult,
  registerMiniGameScoring,
} from '@/game/systems/leaderboardEngine';
import { cloneAnimalAppearance } from '@/data/animals';
import type { SaveDataV3, SaveDataV4 } from '@/data/types';

function makeDeterministicV3Fixture(): SaveDataV3 {
  const sarahLuna = cloneAnimalAppearance('luna');
  sarahLuna.hairAccessory = 'flower-crown';
  sarahLuna.hornDecoration = 'star-ring';

  const kateBunny = cloneAnimalAppearance('bunny');
  kateBunny.hairAccessory = 'pearl-ribbon';

  const lizDino = cloneAnimalAppearance('dino');
  lizDino.bodyColor = '#7de6a0';

  const base = createDefaultSaveData();
  return {
    schemaVersion: 3,
    updatedAt: 1766500000000,
    activeProfileId: 'kate',
    profiles: {
      sarah: {
        id: 'sarah',
        displayName: 'Sarah',
        avatarAccent: '#ff7eb8',
        hasAdopted: true,
        selectedAnimalId: 'luna',
        animalNames: { ...base.profiles.sarah.animalNames, luna: 'Starbell' },
        unlockedAnimals: ['luna', 'rosie', 'starlight', 'dino', 'dragon', 'bunny', 'sunny'],
        customizations: { ...base.profiles.sarah.customizations, luna: sarahLuna },
        care: { happiness: 98, cleanliness: 96, energy: 90 },
        stars: 42,
        petals: 19,
        spaCompletedCount: 7,
        completedLevels: [1, 2, 3, 4],
        levelBestStars: { 1: 3, 2: 3, 3: 2, 4: 3 },
        unlockedDecorations: ['rainbow-rug', 'star-lamp'],
        gardenPlots: [
          { id: 0, flowerType: 'rainbow', stage: 3 },
          { id: 1, flowerType: 'moon', stage: 2 },
          { id: 2, flowerType: null, stage: 0 },
          { id: 3, flowerType: null, stage: 0 },
        ],
        castleFoundItems: ['crown', 'wand'],
        castleDecor: { wall: 'pastel-clouds' },
        miniGameBestScores: { bubbleCatch: 18, butterflyChase: 14, magicalMemory: 95 },
        aalsmeer: {
          pickedFlowers: 22,
          savedBouquets: [
            {
              id: 'b-sarah-1',
              flowers: ['#ff7eb8', '#ffd24c'],
              wrapColor: '#ffe5f1',
              ribbonColor: '#ff5c97',
              createdAt: 1766499000000,
            },
          ],
          canalCompletedCount: 3,
          greenhousePlots: [
            { id: 0, flowerType: 'crystal', stage: 3 },
            { id: 1, flowerType: null, stage: 0 },
            { id: 2, flowerType: null, stage: 0 },
            { id: 3, flowerType: null, stage: 0 },
          ],
          festivalCount: 2,
        },
        settings: { musicVolume: 0.35, sfxVolume: 0.85, muted: false },
      },
      kate: {
        id: 'kate',
        displayName: 'Kate',
        avatarAccent: '#a685ff',
        hasAdopted: true,
        selectedAnimalId: 'bunny',
        animalNames: { ...base.profiles.kate.animalNames, bunny: 'Cloverbell' },
        unlockedAnimals: ['luna', 'rosie', 'starlight', 'dino', 'dragon', 'bunny', 'panda'],
        customizations: { ...base.profiles.kate.customizations, bunny: kateBunny },
        care: { happiness: 95, cleanliness: 100, energy: 88 },
        stars: 31,
        petals: 11,
        spaCompletedCount: 5,
        completedLevels: [1, 2],
        levelBestStars: { 1: 3, 2: 3 },
        unlockedDecorations: ['daisy-vase'],
        gardenPlots: base.profiles.kate.gardenPlots,
        castleFoundItems: ['gem'],
        castleDecor: {},
        miniGameBestScores: { bubbleCatch: 12, butterflyChase: 9, magicalMemory: 80 },
        aalsmeer: {
          pickedFlowers: 8,
          savedBouquets: [],
          canalCompletedCount: 1,
          greenhousePlots: base.profiles.kate.aalsmeer.greenhousePlots,
          festivalCount: 1,
        },
        settings: { musicVolume: 0.5, sfxVolume: 0.7, muted: true },
      },
      liz: {
        id: 'liz',
        displayName: 'Liz',
        avatarAccent: '#52d1a0',
        hasAdopted: true,
        selectedAnimalId: 'dino',
        animalNames: { ...base.profiles.liz.animalNames, dino: 'Bubblesaur' },
        unlockedAnimals: ['luna', 'rosie', 'starlight', 'dino', 'dragon', 'bunny', 'kitten'],
        customizations: { ...base.profiles.liz.customizations, dino: lizDino },
        care: { happiness: 100, cleanliness: 90, energy: 94 },
        stars: 27,
        petals: 6,
        spaCompletedCount: 4,
        completedLevels: [1, 5],
        levelBestStars: { 1: 3, 5: 3 },
        unlockedDecorations: [],
        gardenPlots: base.profiles.liz.gardenPlots,
        castleFoundItems: ['tiara'],
        castleDecor: {},
        miniGameBestScores: { bubbleCatch: 15, butterflyChase: 11, magicalMemory: 88 },
        aalsmeer: {
          pickedFlowers: 5,
          savedBouquets: [],
          canalCompletedCount: 0,
          greenhousePlots: base.profiles.liz.aalsmeer.greenhousePlots,
          festivalCount: 0,
        },
        settings: { musicVolume: 0.6, sfxVolume: 0.65, muted: false },
      },
    },
  };
}

describe('MMU-V11-FOUNDATION-IMPLEMENTATION-01 — SaveDataV4, Profiles, Difficulty & Leaderboards', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('1–4. Losslessly migrates SaveDataV3 to SaveDataV4 preserving 100% of Sarah, Kate, and Liz progress', () => {
    const v3 = makeDeterministicV3Fixture();
    const v4 = migrateAndValidateSave(v3);

    expect(v4.schemaVersion).toBe(4);
    expect(validateSaveDataV4(v4)).toBe(true);
    expect(v4.activeProfileId).toBe('kate');
    expect(v4.profileOrder).toEqual(['sarah', 'kate', 'liz']);

    // Sarah
    expect(v4.profiles.sarah.isBuiltIn).toBe(true);
    expect(v4.profiles.sarah.stars).toBe(42);
    expect(v4.profiles.sarah.petals).toBe(19);
    expect(v4.profiles.sarah.animalNames.luna).toBe('Starbell');
    expect(v4.profiles.sarah.customizations.luna.hairAccessory).toBe('flower-crown');
    expect(v4.profiles.sarah.customizations.luna.hornDecoration).toBe('star-ring');
    expect(v4.profiles.sarah.completedLevels).toEqual([1, 2, 3, 4]);
    expect(v4.profiles.sarah.aalsmeer.pickedFlowers).toBe(22);
    expect(v4.profiles.sarah.aalsmeer.savedBouquets).toHaveLength(1);
    expect(v4.profiles.sarah.miniGameBestScores.bubbleCatch).toBe(18);
    expect(v4.profiles.sarah.miniGameRecords.bubbleCatch.byDifficulty['little-explorer'].bestScore).toBe(18);
    expect(v4.profiles.sarah.miniGameRecords.magicalMemory.byDifficulty['little-explorer'].bestScore).toBe(95);

    // Kate
    expect(v4.profiles.kate.isBuiltIn).toBe(true);
    expect(v4.profiles.kate.stars).toBe(31);
    expect(v4.profiles.kate.animalNames.bunny).toBe('Cloverbell');
    expect(v4.profiles.kate.customizations.bunny.hairAccessory).toBe('pearl-ribbon');
    expect(v4.profiles.kate.settings.muted).toBe(true);
    expect(v4.profiles.kate.miniGameRecords.butterflyChase.byDifficulty['little-explorer'].bestScore).toBe(9);

    // Liz
    expect(v4.profiles.liz.isBuiltIn).toBe(true);
    expect(v4.profiles.liz.stars).toBe(27);
    expect(v4.profiles.liz.animalNames.dino).toBe('Bubblesaur');
    expect(v4.profiles.liz.customizations.dino.bodyColor).toBe('#7de6a0');
    expect(v4.profiles.liz.completedLevels).toEqual([1, 5]);
    expect(v4.profiles.liz.miniGameRecords.bubbleCatch.byDifficulty['little-explorer'].bestScore).toBe(15);
  });

  it('5–6 & 10. Creates custom profiles with unique collision-resistant IDs up to max 12 profiles', () => {
    let save = createDefaultSaveData();
    const createdIds = new Set<string>(BUILT_IN_PROFILE_IDS);

    for (let i = 1; i <= 9; i++) {
      const res = createCustomProfileInSave(save, {
        displayName: `Guest ${i}`,
        avatarAnimalId: 'dragon',
        avatarAccent: '#46c8e8',
        preferredDifficulty: 'magical-helper',
      });
      expect(res).not.toBeNull();
      expect(res!.createdProfile.id.startsWith('p_')).toBe(true);
      expect(createdIds.has(res!.createdProfile.id)).toBe(false);
      createdIds.add(res!.createdProfile.id);
      save = res!.save;
    }

    expect(save.profileOrder).toHaveLength(MAX_PROFILES);
    expect(MAX_PROFILES).toBe(12);

    // 13th profile must be rejected cleanly without mutating save
    const overflow = createCustomProfileInSave(save, {
      displayName: 'Overflow',
      avatarAnimalId: 'kitten',
    });
    expect(overflow).toBeNull();
    expect(save.profileOrder).toHaveLength(12);
  });

  it('7–9 & 16. Supports duplicate display names, switching, renaming, protected deletion, and zero cross-profile contamination', async () => {
    let save = createDefaultSaveData();

    const samA = createCustomProfileInSave(save, {
      displayName: 'Sam',
      avatarAnimalId: 'luna',
      avatarAccent: '#ff7eb8',
      preferredDifficulty: 'little-explorer',
    })!;
    save = samA.save;

    const samB = createCustomProfileInSave(save, {
      displayName: 'Sam',
      avatarAnimalId: 'dragon',
      avatarAccent: '#46c8e8',
      preferredDifficulty: 'master-caretaker',
    })!;
    save = samB.save;

    // Duplicate display names have distinct immutable IDs
    expect(samA.createdProfile.displayName).toBe('Sam');
    expect(samB.createdProfile.displayName).toBe('Sam');
    expect(samA.createdProfile.id).not.toBe(samB.createdProfile.id);

    // Mutate Sam A only
    save = updateProfileInSave(save, samA.createdProfile.id, (p) => ({
      ...p,
      stars: 99,
      hasAdopted: true,
    }));
    save = { ...save, activeProfileId: samA.createdProfile.id };

    // Rename Sam A without changing its ID
    save = renameProfileInSave(save, samA.createdProfile.id, 'Sammy');
    expect(save.profiles[samA.createdProfile.id].displayName).toBe('Sammy');
    expect(save.profiles[samB.createdProfile.id].displayName).toBe('Sam');
    expect(save.profiles[samB.createdProfile.id].stars).toBe(5);
    expect(save.profiles.sarah.stars).toBe(5);

    // Built-in profiles cannot be deleted
    const afterAttemptBuiltIn = deleteCustomProfileInSave(save, 'sarah');
    expect(afterAttemptBuiltIn.profiles.sarah).toBeDefined();
    expect(afterAttemptBuiltIn.profileOrder).toContain('sarah');

    // Deleting active custom profile falls back safely to 'sarah'
    const afterDeleteSamA = deleteCustomProfileInSave(save, samA.createdProfile.id);
    expect(afterDeleteSamA.profiles[samA.createdProfile.id]).toBeUndefined();
    expect(afterDeleteSamA.profiles[samB.createdProfile.id]).toBeDefined();
    expect(afterDeleteSamA.activeProfileId).toBe('sarah');

    // Persist & reload round-trip via IndexedDB v2
    await persistSaveData(afterDeleteSamA);
    const reloaded = await loadSaveData();
    expect(reloaded.profiles[samB.createdProfile.id].preferredDifficulty).toBe('master-caretaker');
    expect(reloaded.profiles[samA.createdProfile.id]).toBeUndefined();
  });

  it('11–12. Persists canonical DifficultyTier per profile and tracks per-game per-difficulty mini-game records', () => {
    expect(DIFFICULTY_TIERS).toEqual(['little-explorer', 'magical-helper', 'master-caretaker']);
    expect(isValidDifficultyTier(DEFAULT_DIFFICULTY_TIER)).toBe(true);
    expect(getDifficultyConfig('little-explorer').interactionTolerance).toBeGreaterThan(
      DIFFICULTY_CONFIGS['master-caretaker'].interactionTolerance,
    );

    let save = createDefaultSaveData();
    save = updateProfileInSave(save, 'kate', (p) => ({
      ...p,
      preferredDifficulty: 'magical-helper',
    }));

    // Record Bubble Catch on little-explorer and magical-helper separately
    save = updateProfileInSave(save, 'kate', (p) => {
      const r1 = recordMiniGameResult(p, {
        gameId: 'bubbleCatch',
        difficulty: 'little-explorer',
        score: 9,
        now: 1000,
      });
      const r2 = recordMiniGameResult(r1.profile, {
        gameId: 'bubbleCatch',
        difficulty: 'little-explorer',
        score: 12,
        now: 2000,
      });
      expect(r2.isNewPersonalBest).toBe(true);
      const r3 = recordMiniGameResult(r2.profile, {
        gameId: 'bubbleCatch',
        difficulty: 'magical-helper',
        score: 16,
        now: 3000,
      });
      return r3.profile;
    });

    const kateRec = save.profiles.kate.miniGameRecords.bubbleCatch;
    expect(kateRec.byDifficulty['little-explorer'].bestScore).toBe(12);
    expect(kateRec.byDifficulty['magical-helper'].bestScore).toBe(16);
    expect(kateRec.byDifficulty['master-caretaker'].bestScore).toBe(0);
    expect(kateRec.personalBestCount).toBe(1);
    expect(save.profiles.kate.miniGameBestScores.bubbleCatch).toBe(16);
    expect(save.profiles.sarah.miniGameRecords.bubbleCatch.byDifficulty['magical-helper'].bestScore).toBe(0);
  });

  it('13–15. Supports V4 export/import (replace & merge with collision re-key), corruption recovery, and migration rollback', async () => {
    const v3 = makeDeterministicV3Fixture();
    let backedUp: PreMigrationBackupRecord | null = null;
    let rolledBackCalled = false;

    // Simulate failed write -> must create backup and invoke rollback cleanly
    const failedTx = await migrateWithBackupAndRollback(v3, {
      writeBackup: async (b) => {
        backedUp = b;
      },
      writeMigrated: async () => {
        throw new Error('Simulated disk full');
      },
      onRollback: async () => {
        rolledBackCalled = true;
      },
    });
    expect(failedTx.rolledBack).toBe(true);
    expect(rolledBackCalled).toBe(true);
    expect(backedUp).not.toBeNull();
    expect(backedUp!.sourceSchemaVersion).toBe(3);
    expect(failedTx.migrated.profiles.sarah.stars).toBe(42);

    // Corrupted save recovery
    const corrupted = migrateAndValidateSave({
      schemaVersion: 4,
      activeProfileId: 'p_nonexistent',
      profileOrder: ['bad-id', 'sarah'],
      profiles: { sarah: { stars: Number.NaN, completedLevels: [1, 999, 'bad'] } },
    });
    expect(validateSaveDataV4(corrupted)).toBe(true);
    expect(corrupted.activeProfileId).toBeNull();
    expect(corrupted.profiles.sarah.completedLevels).toEqual([1]);
    expect(corrupted.profiles.kate).toBeDefined();
    expect(corrupted.profiles.liz).toBeDefined();

    // Export V4 envelope & import merge with colliding custom UUID
    let localSave = migrateAndValidateSave(v3);
    const localGuest = createCustomProfileInSave(localSave, {
      displayName: 'Leo',
      avatarAnimalId: 'dragon',
    })!;
    localSave = localGuest.save;

    const collidingIncoming: SaveDataV4 = {
      ...createDefaultSaveData(),
      profileOrder: ['sarah', 'kate', 'liz', localGuest.createdProfile.id],
      profiles: {
        ...createDefaultSaveData().profiles,
        [localGuest.createdProfile.id]: {
          ...localGuest.createdProfile,
          displayName: 'Maya',
          createdAt: localGuest.createdProfile.createdAt + 5000,
          stars: 19,
        },
      },
    };
    const exportedJson = exportSaveDataJson(collidingIncoming);
    const merged = importSaveDataJson(exportedJson, { mode: 'merge', existing: localSave });
    expect(merged).not.toBeNull();
    expect(merged!.profileOrder).toHaveLength(5); // 3 built-ins + Leo + re-keyed Maya
    const names = merged!.profileOrder.map((id) => merged!.profiles[id].displayName);
    expect(names).toContain('Leo');
    expect(names).toContain('Maya');
  });

  it('17. Computes Family Mastery Score and local leaderboards accurately with zero fake scores and extensible scoring', () => {
    let save = createDefaultSaveData();

    // Fresh save has ZERO recorded game leaderboard entries (no fake scores!)
    expect(computeGameLeaderboard(save, 'bubbleCatch', 'little-explorer')).toEqual([]);

    // Custom scoring registration works for future mini-games
    registerMiniGameScoring({
      id: 'rainbowRace',
      title: 'Rainbow Race',
      metricUnit: 'pts',
      higherIsBetter: true,
      starThresholds: {
        'little-explorer': [100, 180, 250],
        'magical-helper': [160, 260, 350],
        'master-caretaker': [220, 340, 450],
      },
    });
    expect(getMiniGameScoring('rainbowRace')?.title).toBe('Rainbow Race');

    // Sarah and Kate tie at 10 in Bubble Catch -> both share Rank 1
    save = updateProfileInSave(save, 'sarah', (p) =>
      recordMiniGameResult(p, {
        gameId: 'bubbleCatch',
        difficulty: 'little-explorer',
        score: 10,
        unlockedAchievements: ['bubble-pop-pro'],
      }).profile,
    );
    save = updateProfileInSave(save, 'kate', (p) =>
      recordMiniGameResult(p, {
        gameId: 'bubbleCatch',
        difficulty: 'little-explorer',
        score: 10,
      }).profile,
    );

    const board = computeGameLeaderboard(save, 'bubbleCatch', 'little-explorer');
    expect(board).toHaveLength(2);
    expect(board[0].rank).toBe(1);
    expect(board[1].rank).toBe(1);

    // Family Mastery Score rewards stars + achievements + variety + personal bests
    const sarahFms = computeFamilyMasteryScore(save.profiles.sarah);
    const kateFms = computeFamilyMasteryScore(save.profiles.kate);
    expect(sarahFms.score).toBeGreaterThan(kateFms.score);
    expect(sarahFms.totalMasteryStars).toBe(3);
    expect(sarahFms.achievementsCount).toBe(1);

    const overall = computeFamilyOverallLeaderboard(save);
    expect(overall).toHaveLength(3); // only real local profiles
    expect(overall[0].profileId).toBe('sarah');
    expect(generateCustomProfileId(['p_test']).startsWith('p_')).toBe(true);
  });
});
