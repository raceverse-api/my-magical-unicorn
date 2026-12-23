import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  createDefaultSaveData,
  exportSaveDataJson,
  importSaveDataJson,
  loadSaveData,
  migrateAndValidateSave,
  persistSaveData,
} from '@/persistence/saveStore';

describe('Save System (IndexedDB + Migration)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('persists and reloads adopted unicorn progress via IndexedDB', async () => {
    const initial = createDefaultSaveData();
    initial.hasAdopted = true;
    initial.selectedUnicornId = 'rosie';
    initial.unicornNames.rosie = 'Sparkleberry';
    initial.stars = 24;

    await persistSaveData(initial);
    const reloaded = await loadSaveData();

    expect(reloaded.hasAdopted).toBe(true);
    expect(reloaded.selectedUnicornId).toBe('rosie');
    expect(reloaded.unicornNames.rosie).toBe('Sparkleberry');
    expect(reloaded.stars).toBe(24);
  });

  it('recovers gracefully from corrupted or partial save payloads', () => {
    const recoveredNull = migrateAndValidateSave(null);
    expect(recoveredNull.selectedUnicornId).toBe('luna');
    expect(recoveredNull.schemaVersion).toBe(1);

    const recoveredPartial = migrateAndValidateSave({
      selectedUnicornId: 'invalid-id',
      stars: -50,
      hasAdopted: true,
      care: { happiness: 999, cleanliness: -10 },
    });
    expect(recoveredPartial.selectedUnicornId).toBe('luna');
    expect(recoveredPartial.stars).toBe(0);
    expect(recoveredPartial.hasAdopted).toBe(true);
    expect(recoveredPartial.care.happiness).toBe(100);
    expect(recoveredPartial.care.cleanliness).toBe(20);
  });

  it('exports and imports valid JSON save data', () => {
    const save = createDefaultSaveData();
    save.hasAdopted = true;
    save.stars = 42;
    const json = exportSaveDataJson(save);
    const parsed = importSaveDataJson(json);

    expect(parsed).not.toBeNull();
    expect(parsed?.stars).toBe(42);
    expect(importSaveDataJson('{not valid json')).toBeNull();
  });
});
