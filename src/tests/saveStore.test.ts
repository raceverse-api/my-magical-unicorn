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

describe('Player Profiles, Isolation & Save Migration (IndexedDB)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('keeps Sarah, Kate, and Liz completely independent across save and reload', async () => {
    let save = createDefaultSaveData();

    // Sarah adopts Dino and earns 20 stars + completes Level 1 & 2
    save = updateProfileInSave(save, 'sarah', (p) => ({
      ...p,
      hasAdopted: true,
      selectedAnimalId: 'dino',
      animalNames: { ...p.animalNames, dino: 'Bubblesaurus' },
      stars: 20,
      completedLevels: [1, 2],
      customizations: {
        ...p.customizations,
        dino: { ...p.customizations.dino, hairAccessory: 'flower-crown' },
      },
    }));

    // Kate adopts Rosie and customizes mane color, completes Level 1
    save = updateProfileInSave(save, 'kate', (p) => ({
      ...p,
      hasAdopted: true,
      selectedAnimalId: 'rosie',
      animalNames: { ...p.animalNames, rosie: 'Princess Rose' },
      stars: 12,
      completedLevels: [1],
      customizations: {
        ...p.customizations,
        rosie: { ...p.customizations.rosie, manePrimary: '#5cb4ff' },
      },
    }));

    // Liz stays fresh with default progress
    save.activeProfileId = 'kate';
    await persistSaveData(save);
    const reloaded = await loadSaveData();

    expect(reloaded.activeProfileId).toBe('kate');

    expect(reloaded.profiles.sarah.selectedAnimalId).toBe('dino');
    expect(reloaded.profiles.sarah.animalNames.dino).toBe('Bubblesaurus');
    expect(reloaded.profiles.sarah.stars).toBe(20);
    expect(reloaded.profiles.sarah.completedLevels).toEqual([1, 2]);
    expect(reloaded.profiles.sarah.customizations.dino.hairAccessory).toBe('flower-crown');

    expect(reloaded.profiles.kate.selectedAnimalId).toBe('rosie');
    expect(reloaded.profiles.kate.animalNames.rosie).toBe('Princess Rose');
    expect(reloaded.profiles.kate.stars).toBe(12);
    expect(reloaded.profiles.kate.completedLevels).toEqual([1]);
    expect(reloaded.profiles.kate.customizations.rosie.manePrimary).toBe('#5cb4ff');

    expect(reloaded.profiles.liz.hasAdopted).toBe(false);
    expect(reloaded.profiles.liz.stars).toBe(5);
    expect(reloaded.profiles.liz.completedLevels).toEqual([]);
  });

  it('migrates legacy V1 saves safely into Sarah profile without losing progress', () => {
    const legacyV1 = {
      schemaVersion: 1,
      updatedAt: 1700000000000,
      hasAdopted: true,
      selectedUnicornId: 'starlight',
      unicornNames: {
        luna: 'Luna',
        rosie: 'Rosie',
        starlight: 'Comet',
        sunny: 'Sunny',
        rainbow: 'Rainbow',
      },
      unlockedUnicorns: ['luna', 'rosie', 'starlight', 'sunny'],
      customizations: {
        starlight: { hairAccessory: 'star-clip' },
      },
      stars: 33,
      spaCompletedCount: 4,
    };

    const migrated = migrateAndValidateSave(legacyV1);
    expect(migrated.schemaVersion).toBe(2);
    expect(migrated.profiles.sarah.hasAdopted).toBe(true);
    expect(migrated.profiles.sarah.selectedAnimalId).toBe('starlight');
    expect(migrated.profiles.sarah.animalNames.starlight).toBe('Comet');
    expect(migrated.profiles.sarah.stars).toBe(33);
    expect(migrated.profiles.sarah.customizations.starlight.hairAccessory).toBe('star-clip');
    expect(migrated.profiles.sarah.unlockedAnimals).toContain('sunny');

    // Kate and Liz remain fresh independent profiles
    expect(migrated.profiles.kate.hasAdopted).toBe(false);
    expect(migrated.profiles.liz.hasAdopted).toBe(false);
  });

  it('recovers gracefully from corrupted data and supports JSON export/import', () => {
    const recovered = migrateAndValidateSave(null);
    expect(recovered.schemaVersion).toBe(2);
    expect(Object.keys(recovered.profiles)).toEqual(['sarah', 'kate', 'liz']);

    const json = exportSaveDataJson(recovered);
    const parsed = importSaveDataJson(json);
    expect(parsed?.schemaVersion).toBe(2);
    expect(importSaveDataJson('not-json')).toBeNull();
  });
});
