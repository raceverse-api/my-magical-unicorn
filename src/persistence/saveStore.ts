import type { SaveData, SaveDataV1, UnicornAppearance, UnicornPresetId } from '@/data/types';
import { ALL_UNICORN_IDS, clonePresetAppearance, UNICORN_PRESETS } from '@/data/unicorns';

const DB_NAME = 'rainbow-valley-db';
const DB_VERSION = 1;
const STORE_NAME = 'saves';
const SAVE_KEY = 'current';
const LOCAL_STORAGE_FALLBACK_KEY = 'rainbow-valley-save-v1';

export function createDefaultSaveData(): SaveDataV1 {
  const unicornNames = {} as Record<UnicornPresetId, string>;
  const customizations = {} as Record<UnicornPresetId, UnicornAppearance>;

  for (const id of ALL_UNICORN_IDS) {
    unicornNames[id] = UNICORN_PRESETS[id].defaultName;
    customizations[id] = clonePresetAppearance(id);
  }

  return {
    schemaVersion: 1,
    updatedAt: Date.now(),
    hasAdopted: false,
    selectedUnicornId: 'luna',
    unicornNames,
    unlockedUnicorns: ['luna', 'rosie', 'starlight'],
    customizations,
    care: {
      happiness: 92,
      cleanliness: 85,
      energy: 95,
    },
    stars: 5,
    petals: 0,
    spaCompletedCount: 0,
    unlockedDecorations: [],
    gardenSlots: [
      { id: 0, flowerType: null, stage: 0 },
      { id: 1, flowerType: null, stage: 0 },
      { id: 2, flowerType: null, stage: 0 },
      { id: 3, flowerType: null, stage: 0 },
    ],
    castleLayout: {},
    settings: {
      musicVolume: 0.45,
      sfxVolume: 0.75,
      muted: false,
    },
  };
}

function clamp(n: unknown, min: number, max: number, fallback: number): number {
  if (typeof n !== 'number' || Number.isNaN(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function isValidPresetId(id: unknown): id is UnicornPresetId {
  return typeof id === 'string' && ALL_UNICORN_IDS.includes(id as UnicornPresetId);
}

/**
 * Safely migrates and sanitizes any raw/partial/corrupted save payload
 * into a valid SaveDataV1 without discarding valid user progress.
 */
export function migrateAndValidateSave(raw: unknown): SaveData {
  const defaults = createDefaultSaveData();
  if (!raw || typeof raw !== 'object') {
    return defaults;
  }

  const candidate = raw as Record<string, unknown>;
  const selectedUnicornId: UnicornPresetId = isValidPresetId(candidate.selectedUnicornId)
    ? candidate.selectedUnicornId
    : defaults.selectedUnicornId;

  const unlockedSet = new Set<UnicornPresetId>(defaults.unlockedUnicorns);
  if (Array.isArray(candidate.unlockedUnicorns)) {
    for (const item of candidate.unlockedUnicorns) {
      if (isValidPresetId(item)) unlockedSet.add(item);
    }
  }
  unlockedSet.add(selectedUnicornId);

  const unicornNames = { ...defaults.unicornNames };
  if (candidate.unicornNames && typeof candidate.unicornNames === 'object') {
    const rawNames = candidate.unicornNames as Record<string, unknown>;
    for (const id of ALL_UNICORN_IDS) {
      const value = rawNames[id];
      if (typeof value === 'string' && value.trim().length > 0) {
        unicornNames[id] = value.trim().slice(0, 18);
      }
    }
  }

  const customizations = { ...defaults.customizations };
  if (candidate.customizations && typeof candidate.customizations === 'object') {
    const rawCustom = candidate.customizations as Record<string, unknown>;
    for (const id of ALL_UNICORN_IDS) {
      const entry = rawCustom[id];
      if (entry && typeof entry === 'object') {
        customizations[id] = {
          ...defaults.customizations[id],
          ...(entry as Partial<UnicornAppearance>),
        };
      }
    }
  }

  const rawCare =
    candidate.care && typeof candidate.care === 'object'
      ? (candidate.care as Record<string, unknown>)
      : {};

  const rawSettings =
    candidate.settings && typeof candidate.settings === 'object'
      ? (candidate.settings as Record<string, unknown>)
      : {};

  return {
    schemaVersion: 1,
    updatedAt: typeof candidate.updatedAt === 'number' ? candidate.updatedAt : Date.now(),
    hasAdopted: Boolean(candidate.hasAdopted),
    selectedUnicornId,
    unicornNames,
    unlockedUnicorns: Array.from(unlockedSet),
    customizations,
    care: {
      happiness: clamp(rawCare.happiness, 20, 100, defaults.care.happiness),
      cleanliness: clamp(rawCare.cleanliness, 20, 100, defaults.care.cleanliness),
      energy: clamp(rawCare.energy, 20, 100, defaults.care.energy),
    },
    stars: Math.max(0, Math.floor(clamp(candidate.stars, 0, 999999, defaults.stars))),
    petals: Math.max(0, Math.floor(clamp(candidate.petals, 0, 999999, defaults.petals))),
    spaCompletedCount: Math.max(
      0,
      Math.floor(clamp(candidate.spaCompletedCount, 0, 999999, defaults.spaCompletedCount)),
    ),
    unlockedDecorations: Array.isArray(candidate.unlockedDecorations)
      ? candidate.unlockedDecorations.filter((d): d is string => typeof d === 'string')
      : defaults.unlockedDecorations,
    gardenSlots: Array.isArray(candidate.gardenSlots)
      ? candidate.gardenSlots.slice(0, 8).map((slot, idx) => {
          const s = slot && typeof slot === 'object' ? (slot as Record<string, unknown>) : {};
          return {
            id: typeof s.id === 'number' ? s.id : idx,
            flowerType: typeof s.flowerType === 'string' ? s.flowerType : null,
            stage: clamp(s.stage, 0, 3, 0),
          };
        })
      : defaults.gardenSlots,
    castleLayout:
      candidate.castleLayout && typeof candidate.castleLayout === 'object'
        ? Object.fromEntries(
            Object.entries(candidate.castleLayout as Record<string, unknown>).filter(
              ([, v]) => typeof v === 'string',
            ) as Array<[string, string]>,
          )
        : defaults.castleLayout,
    settings: {
      musicVolume: clamp(rawSettings.musicVolume, 0, 1, defaults.settings.musicVolume),
      sfxVolume: clamp(rawSettings.sfxVolume, 0, 1, defaults.settings.sfxVolume),
      muted: Boolean(rawSettings.muted),
    },
  };
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Failed to open IndexedDB'));
  });
}

export async function loadSaveData(): Promise<SaveData> {
  try {
    const db = await openDatabase();
    const record = await new Promise<unknown>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(SAVE_KEY);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    db.close();
    if (record) {
      return migrateAndValidateSave(record);
    }
  } catch {
    // Fallback to localStorage below
  }

  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_FALLBACK_KEY);
    if (raw) {
      return migrateAndValidateSave(JSON.parse(raw));
    }
  } catch {
    // Corrupted localStorage; recover cleanly
  }

  return createDefaultSaveData();
}

export async function persistSaveData(data: SaveData): Promise<void> {
  const normalized: SaveData = {
    ...migrateAndValidateSave(data),
    updatedAt: Date.now(),
  };

  try {
    localStorage.setItem(LOCAL_STORAGE_FALLBACK_KEY, JSON.stringify(normalized));
  } catch {
    // Ignore storage quota errors in fallback
  }

  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(normalized, SAVE_KEY);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
    db.close();
  } catch {
    // localStorage fallback already persisted
  }
}

export function exportSaveDataJson(data: SaveData): string {
  return JSON.stringify(migrateAndValidateSave(data), null, 2);
}

export function importSaveDataJson(jsonString: string): SaveData | null {
  try {
    const parsed = JSON.parse(jsonString);
    if (!parsed || typeof parsed !== 'object') return null;
    return migrateAndValidateSave(parsed);
  } catch {
    return null;
  }
}
