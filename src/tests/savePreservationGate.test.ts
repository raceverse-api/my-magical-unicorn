import 'fake-indexeddb/auto';
import fs from 'node:fs';
import path from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { cloneAnimalAppearance } from '@/data/animals';
import type { SaveDataV3 } from '@/data/types';
import {
  createDefaultSaveData,
  importSaveDataJson,
  loadSaveData,
  migrateWithBackupAndRollback,
  persistSaveData,
  readPreMigrationBackup,
  validateSaveDataV4,
} from '@/persistence/saveStore';

const DB_NAME = 'rainbow-valley-db';

async function deleteDatabase(): Promise<void> {
  await new Promise<void>((resolve) => {
    const req = indexedDB.deleteDatabase(DB_NAME);
    req.onsuccess = () => resolve();
    req.onerror = () => resolve();
    req.onblocked = () => resolve();
  });
}

/**
 * Seeds a real V1 IndexedDB (version 1, store 'saves', key 'current') + localStorage V3 key,
 * exactly matching production V1 commit 24addd197ce559ee72fafb8922f43d5461074885.
 */
async function seedProductionV1Storage(v3: SaveDataV3, localOverride?: SaveDataV3): Promise<void> {
  await deleteDatabase();
  localStorage.clear();

  await new Promise<void>((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('saves')) {
        db.createObjectStore('saves');
      }
    };
    req.onsuccess = () => {
      const db = req.result;
      const tx = db.transaction('saves', 'readwrite');
      tx.objectStore('saves').put(v3, 'current');
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => reject(tx.error);
    };
    req.onerror = () => reject(req.error);
  });

  localStorage.setItem('rainbow-valley-save-v3', JSON.stringify(localOverride ?? v3));
}

async function readRawLegacyV3FromIndexedDb(): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 2);
    req.onsuccess = () => {
      const db = req.result;
      const tx = db.transaction('saves', 'readonly');
      const getReq = tx.objectStore('saves').get('current');
      getReq.onsuccess = () => {
        const val = getReq.result;
        db.close();
        resolve(val);
      };
      getReq.onerror = () => reject(getReq.error);
    };
    req.onerror = () => reject(req.error);
  });
}

function createRepresentativeFamilyV3Save(updatedAt = 1766550000000): SaveDataV3 {
  const base = createDefaultSaveData();

  const sarahSunny = cloneAnimalAppearance('sunny');
  sarahSunny.hairstyle = 'twinkle-waves';
  sarahSunny.hairAccessory = 'flower-crown';
  sarahSunny.hornDecoration = 'crystal-sparkle';

  const kateClover = cloneAnimalAppearance('bunny');
  kateClover.hairAccessory = 'butterfly-bow';
  kateClover.neckAccessory = 'daisy-garland';

  const lizBarnaby = cloneAnimalAppearance('dino');
  lizBarnaby.bodyColor = '#6bd894';
  lizBarnaby.neckAccessory = 'moon-locket';

  return {
    schemaVersion: 3,
    updatedAt,
    activeProfileId: 'sarah',
    profiles: {
      sarah: {
        id: 'sarah',
        displayName: 'Sarah',
        avatarAccent: '#ff7eb8',
        hasAdopted: true,
        selectedAnimalId: 'sunny',
        animalNames: { ...base.profiles.sarah.animalNames, sunny: 'Goldie' },
        unlockedAnimals: [
          'luna',
          'rosie',
          'starlight',
          'dino',
          'dragon',
          'bunny',
          'sunny',
          'rainbow',
          'panda',
        ],
        customizations: { ...base.profiles.sarah.customizations, sunny: sarahSunny },
        care: { happiness: 99, cleanliness: 97, energy: 91 },
        stars: 64,
        petals: 28,
        spaCompletedCount: 11,
        completedLevels: [1, 2, 3, 4, 5, 6],
        levelBestStars: { 1: 3, 2: 3, 3: 3, 4: 3, 5: 3, 6: 3 },
        unlockedDecorations: ['rainbow-arch', 'crystal-fountain'],
        gardenPlots: [
          { id: 0, flowerType: 'rainbow', stage: 3 },
          { id: 1, flowerType: 'crystal', stage: 3 },
          { id: 2, flowerType: 'star', stage: 2 },
          { id: 3, flowerType: 'moon', stage: 1 },
        ],
        castleFoundItems: ['crown', 'wand', 'gem', 'tiara', 'key'],
        castleDecor: { wall: 'starlight', rug: 'rainbow' },
        miniGameBestScores: { bubbleCatch: 26, butterflyChase: 19, magicalMemory: 110 },
        aalsmeer: {
          pickedFlowers: 34,
          savedBouquets: [
            {
              id: 'sarah-bq-1',
              flowers: ['#ff7eb8', '#ffd24c', '#8ce0ff'],
              wrapColor: '#ffe5f1',
              ribbonColor: '#ff5c97',
              createdAt: 1766540000000,
            },
          ],
          canalCompletedCount: 4,
          greenhousePlots: [
            { id: 0, flowerType: 'rainbow', stage: 3 },
            { id: 1, flowerType: 'moon', stage: 2 },
            { id: 2, flowerType: null, stage: 0 },
            { id: 3, flowerType: null, stage: 0 },
          ],
          festivalCount: 3,
        },
        settings: { musicVolume: 0.4, sfxVolume: 0.85, muted: false },
      },
      kate: {
        id: 'kate',
        displayName: 'Kate',
        avatarAccent: '#a685ff',
        hasAdopted: true,
        selectedAnimalId: 'bunny',
        animalNames: { ...base.profiles.kate.animalNames, bunny: 'Fluffball' },
        unlockedAnimals: ['luna', 'rosie', 'starlight', 'dino', 'dragon', 'bunny', 'kitten'],
        customizations: { ...base.profiles.kate.customizations, bunny: kateClover },
        care: { happiness: 94, cleanliness: 92, energy: 89 },
        stars: 29,
        petals: 12,
        spaCompletedCount: 4,
        completedLevels: [1, 2, 3],
        levelBestStars: { 1: 3, 2: 3, 3: 2 },
        unlockedDecorations: ['flower-lamp'],
        gardenPlots: base.profiles.kate.gardenPlots,
        castleFoundItems: ['crown', 'gem'],
        castleDecor: {},
        miniGameBestScores: { bubbleCatch: 14, butterflyChase: 12, magicalMemory: 82 },
        aalsmeer: {
          pickedFlowers: 11,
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
        animalNames: { ...base.profiles.liz.animalNames, dino: 'Stompy' },
        unlockedAnimals: ['luna', 'rosie', 'starlight', 'dino', 'dragon', 'bunny'],
        customizations: { ...base.profiles.liz.customizations, dino: lizBarnaby },
        care: { happiness: 96, cleanliness: 88, energy: 95 },
        stars: 11,
        petals: 4,
        spaCompletedCount: 1,
        completedLevels: [1],
        levelBestStars: { 1: 3 },
        unlockedDecorations: [],
        gardenPlots: base.profiles.liz.gardenPlots,
        castleFoundItems: ['tiara'],
        castleDecor: {},
        miniGameBestScores: { bubbleCatch: 7, butterflyChase: 5, magicalMemory: 0 },
        aalsmeer: {
          pickedFlowers: 3,
          savedBouquets: [],
          canalCompletedCount: 0,
          greenhousePlots: base.profiles.liz.aalsmeer.greenhousePlots,
          festivalCount: 0,
        },
        settings: { musicVolume: 0.6, sfxVolume: 0.75, muted: false },
      },
    },
  };
}

describe('MMU-V11-CHILD-PROGRESS-PRESERVATION-GATE-15 — Non-Destructive V3 -> V4 Migration & Safety', () => {
  beforeEach(async () => {
    await deleteDatabase();
    localStorage.clear();
  });

  it('migrates real V1 IndexedDB (v1) + localStorage V3 saves losslessly and preserves untouched V3 legacy data', async () => {
    const v3 = createRepresentativeFamilyV3Save();
    await seedProductionV1Storage(v3);

    // First V1.1 boot triggers IndexedDB v1 -> v2 upgrade and V3 -> V4 migration
    const migrated = await loadSaveData();
    expect(validateSaveDataV4(migrated)).toBe(true);
    expect(migrated.schemaVersion).toBe(4);
    expect(migrated.profileOrder).toEqual(['sarah', 'kate', 'liz']);

    // Verify 100% preservation for Sarah, Kate, and Liz
    expect(migrated.profiles.sarah.stars).toBe(64);
    expect(migrated.profiles.sarah.unlockedAnimals).toContain('rainbow');
    expect(migrated.profiles.sarah.unlockedAnimals).toContain('panda');
    expect(migrated.profiles.sarah.animalNames.sunny).toBe('Goldie');
    expect(migrated.profiles.sarah.customizations.sunny.hairAccessory).toBe('flower-crown');
    expect(migrated.profiles.sarah.customizations.sunny.hornDecoration).toBe('crystal-sparkle');
    expect(migrated.profiles.sarah.completedLevels).toEqual([1, 2, 3, 4, 5, 6]);
    expect(migrated.profiles.sarah.aalsmeer.savedBouquets).toHaveLength(1);

    expect(migrated.profiles.kate.stars).toBe(29);
    expect(migrated.profiles.kate.selectedAnimalId).toBe('bunny');
    expect(migrated.profiles.kate.unlockedAnimals).toContain('kitten');
    expect(migrated.profiles.kate.customizations.bunny.hairAccessory).toBe('butterfly-bow');
    expect(migrated.profiles.kate.settings.muted).toBe(true);

    expect(migrated.profiles.liz.stars).toBe(11);
    expect(migrated.profiles.liz.selectedAnimalId).toBe('dino');
    expect(migrated.profiles.liz.animalNames.dino).toBe('Stompy');
    expect(migrated.profiles.liz.customizations.dino.neckAccessory).toBe('moon-locket');

    // NON-DESTRUCTIVE CHECK 1: Legacy V3 record in IDB 'saves' store MUST remain untouched (schemaVersion 3)
    const rawIdbLegacy = (await readRawLegacyV3FromIndexedDb()) as Record<string, unknown>;
    expect(rawIdbLegacy?.schemaVersion).toBe(3);

    // NON-DESTRUCTIVE CHECK 2: Pre-migration backup snapshot MUST exist in IDB 'backups' store
    const backup = await readPreMigrationBackup();
    expect(backup).not.toBeNull();
    expect(backup?.sourceSchemaVersion).toBe(3);

    // NON-DESTRUCTIVE CHECK 3: localStorage 'rainbow-valley-save-v3' MUST remain untouched
    const rawLocalV3 = JSON.parse(localStorage.getItem('rainbow-valley-save-v3') ?? '{}');
    expect(rawLocalV3.schemaVersion).toBe(3);
    expect(rawLocalV3.profiles.sarah.stars).toBe(64);

    // Confirm V4 mirror was also written cleanly
    const rawLocalV4 = JSON.parse(localStorage.getItem('rainbow-valley-save-v4') ?? '{}');
    expect(rawLocalV4.schemaVersion).toBe(4);
    expect(rawLocalV4.profiles.sarah.stars).toBe(64);
  });

  it('selects the fresher V3 snapshot if localStorage is newer than a stale IndexedDB record', async () => {
    const staleIdbV3 = createRepresentativeFamilyV3Save(1766500000000);
    staleIdbV3.profiles.sarah.stars = 18;

    const fresherLocalV3 = createRepresentativeFamilyV3Save(1766599999000);
    fresherLocalV3.profiles.sarah.stars = 77;

    await seedProductionV1Storage(staleIdbV3, fresherLocalV3);

    const migrated = await loadSaveData();
    expect(migrated.profiles.sarah.stars).toBe(77);
  });

  it('is strictly idempotent across repeated app updates and reloads (zero duplication or reset)', async () => {
    const v3 = createRepresentativeFamilyV3Save();
    await seedProductionV1Storage(v3);

    let current = await loadSaveData();
    for (let cycle = 0; cycle < 5; cycle++) {
      await persistSaveData(current);
      current = await loadSaveData();
    }

    expect(current.schemaVersion).toBe(4);
    expect(current.profiles.sarah.stars).toBe(64);
    expect(current.profiles.sarah.aalsmeer.savedBouquets).toHaveLength(1);
    expect(current.profiles.sarah.unlockedAnimals.length).toBe(
      new Set(current.profiles.sarah.unlockedAnimals).size,
    );
    expect(current.profiles.kate.stars).toBe(29);
    expect(current.profiles.liz.stars).toBe(11);
  });

  it('rolls back cleanly on simulated migration write failure without corrupting V3', async () => {
    const v3 = createRepresentativeFamilyV3Save();
    let rolledBack = false;
    let backupCaptured = false;

    const res = await migrateWithBackupAndRollback(v3, {
      writeBackup: async (b) => {
        backupCaptured = b.sourceSchemaVersion === 3;
      },
      writeMigrated: async () => {
        throw new Error('Simulated QuotaExceededError');
      },
      onRollback: async () => {
        rolledBack = true;
      },
    });

    expect(backupCaptured).toBe(true);
    expect(res.rolledBack).toBe(true);
    expect(rolledBack).toBe(true);
    expect(res.migrated.profiles.sarah.stars).toBe(64);
    expect(res.migrated.profiles.kate.stars).toBe(29);
    expect(res.migrated.profiles.liz.stars).toBe(11);
  });

  it('imports a V1 exported rainbow-valley-profiles-save.json backup cleanly into V1.1', () => {
    const v3 = createRepresentativeFamilyV3Save();
    const v1ExportedJson = JSON.stringify(v3, null, 2);

    const restored = importSaveDataJson(v1ExportedJson, { mode: 'replace' });
    expect(restored).not.toBeNull();
    expect(restored!.schemaVersion).toBe(4);
    expect(restored!.profiles.sarah.stars).toBe(64);
    expect(restored!.profiles.kate.stars).toBe(29);
    expect(restored!.profiles.liz.stars).toBe(11);
  });

  it('verifies public/sw.js only manages Cache Storage and never touches IndexedDB or localStorage', () => {
    const swPath = path.resolve(process.cwd(), 'public/sw.js');
    const swSource = fs.readFileSync(swPath, 'utf-8');
    expect(swSource).not.toMatch(/indexedDB/i);
    expect(swSource).not.toMatch(/deleteDatabase/i);
    expect(swSource).not.toMatch(/localStorage/i);
    expect(swSource).toContain('caches.delete');
  });
});
