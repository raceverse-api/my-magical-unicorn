import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  createDefaultSaveData,
  exportSaveDataJson,
  importSaveDataJson,
  loadSaveData,
  migrateAndValidateSave,
  persistSaveData,
  updateProfileInSave,
} from '@/persistence/saveStore';

describe('SaveDataV3 Profiles, Isolation, Aalsmeer & Migration', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('keeps Sarah, Kate, and Liz independent across Rainbow Valley and Magical Aalsmeer', async () => {
    let save = createDefaultSaveData();

    save = updateProfileInSave(save, 'sarah', (p) => ({
      ...p,
      hasAdopted: true,
      selectedAnimalId: 'dino',
      stars: 24,
      completedLevels: [1, 2, 5],
      castleFoundItems: ['crown', 'star'],
      aalsmeer: {
        ...p.aalsmeer,
        pickedFlowers: 14,
        canalCompletedCount: 2,
        festivalCount: 1,
        savedBouquets: [
          {
            id: 'bq-1',
            flowers: ['#ff7eb6', '#ffc645'],
            wrapColor: '#ffe5f1',
            ribbonColor: '#ff5c97',
            createdAt: 1700000000000,
          },
        ],
      },
    }));

    save = updateProfileInSave(save, 'kate', (p) => ({
      ...p,
      hasAdopted: true,
      selectedAnimalId: 'bunny',
      stars: 12,
      completedLevels: [1],
      miniGameBestScores: { bubbleCatch: 12, butterflyChase: 10, magicalMemory: 6 },
    }));

    await persistSaveData(save);
    const reloaded = await loadSaveData();

    expect(reloaded.schemaVersion).toBe(4);
    expect(reloaded.profiles.sarah.aalsmeer.pickedFlowers).toBe(14);
    expect(reloaded.profiles.sarah.aalsmeer.savedBouquets.length).toBe(1);
    expect(reloaded.profiles.sarah.castleFoundItems).toEqual(['crown', 'star']);

    expect(reloaded.profiles.kate.selectedAnimalId).toBe('bunny');
    expect(reloaded.profiles.kate.aalsmeer.pickedFlowers).toBe(0);
    expect(reloaded.profiles.kate.miniGameBestScores.bubbleCatch).toBe(12);

    expect(reloaded.profiles.liz.hasAdopted).toBe(false);
    expect(reloaded.profiles.liz.stars).toBe(5);
  });

  it('migrates legacy V1 and V2 saves safely into V3 without losing progress', () => {
    const legacyV1 = {
      schemaVersion: 1,
      updatedAt: 1700000000000,
      hasAdopted: true,
      selectedUnicornId: 'starlight',
      unicornNames: { starlight: 'Comet' },
      stars: 33,
    };

    const migrated = migrateAndValidateSave(legacyV1);
    expect(migrated.schemaVersion).toBe(4);
    expect(migrated.profiles.sarah.selectedAnimalId).toBe('starlight');
    expect(migrated.profiles.sarah.animalNames.starlight).toBe('Comet');
    expect(migrated.profiles.sarah.stars).toBe(33);
    expect(migrated.profiles.sarah.aalsmeer.greenhousePlots.length).toBe(4);
    expect(migrated.profiles.kate.hasAdopted).toBe(false);
  });

  it('recovers gracefully from corrupted data and supports JSON export/import', () => {
    const recovered = migrateAndValidateSave(null);
    expect(recovered.schemaVersion).toBe(4);
    expect(Object.keys(recovered.profiles)).toEqual(['sarah', 'kate', 'liz']);

    const json = exportSaveDataJson(recovered);
    const parsed = importSaveDataJson(json);
    expect(parsed?.schemaVersion).toBe(4);
    expect(importSaveDataJson('bad-json')).toBeNull();
  });
});
