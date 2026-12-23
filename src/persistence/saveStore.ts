import type {
  AalsmeerProgress,
  AnimalAppearance,
  AnimalId,
  GardenFlowerType,
  GardenPlotState,
  LevelId,
  PlayerProfileData,
  PlayerProfileId,
  SaveData,
  SaveDataV1,
  SaveDataV3,
  SavedBouquet,
} from '@/data/types';
import {
  ALL_ANIMAL_IDS,
  ANIMAL_PRESETS,
  cloneAnimalAppearance,
  PLAYER_PROFILES,
  STARTER_ANIMAL_IDS,
} from '@/data/animals';

const DB_NAME = 'rainbow-valley-db';
const DB_VERSION = 1;
const STORE_NAME = 'saves';
const SAVE_KEY = 'current';
const LOCAL_STORAGE_FALLBACK_KEY = 'rainbow-valley-save-v3';
const LEGACY_V2_STORAGE_KEY = 'rainbow-valley-save-v2';
const LEGACY_V1_STORAGE_KEY = 'rainbow-valley-save-v1';

const VALID_PROFILE_IDS: PlayerProfileId[] = ['sarah', 'kate', 'liz'];
const VALID_LEVEL_IDS: LevelId[] = [1, 2, 3, 4, 5, 6];
const VALID_FLOWERS: GardenFlowerType[] = ['rainbow', 'moon', 'star', 'crystal'];

function clamp(n: unknown, min: number, max: number, fallback: number): number {
  if (typeof n !== 'number' || Number.isNaN(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function isValidAnimalId(id: unknown): id is AnimalId {
  return typeof id === 'string' && ALL_ANIMAL_IDS.includes(id as AnimalId);
}

function isValidProfileId(id: unknown): id is PlayerProfileId {
  return typeof id === 'string' && VALID_PROFILE_IDS.includes(id as PlayerProfileId);
}

function createEmptyPlots(count = 4): GardenPlotState[] {
  return Array.from({ length: count }, (_, id) => ({
    id,
    flowerType: null,
    stage: 0,
  }));
}

function createDefaultAalsmeer(): AalsmeerProgress {
  return {
    pickedFlowers: 0,
    savedBouquets: [],
    canalCompletedCount: 0,
    greenhousePlots: createEmptyPlots(4),
    festivalCount: 0,
  };
}

function sanitizePlots(raw: unknown, count = 4): GardenPlotState[] {
  if (!Array.isArray(raw)) return createEmptyPlots(count);
  return Array.from({ length: count }, (_, idx) => {
    const item = raw[idx] && typeof raw[idx] === 'object' ? (raw[idx] as Record<string, unknown>) : {};
    const ft = VALID_FLOWERS.includes(item.flowerType as GardenFlowerType)
      ? (item.flowerType as GardenFlowerType)
      : null;
    return {
      id: idx,
      flowerType: ft,
      stage: ft ? Math.floor(clamp(item.stage, 1, 3, 1)) : 0,
    };
  });
}

function sanitizeBouquets(raw: unknown): SavedBouquet[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((b): b is Record<string, unknown> => Boolean(b && typeof b === 'object'))
    .slice(0, 16)
    .map((b, idx) => ({
      id: typeof b.id === 'string' ? b.id : `bouquet-${idx}`,
      flowers: Array.isArray(b.flowers)
        ? b.flowers.filter((f): f is string => typeof f === 'string').slice(0, 8)
        : [],
      wrapColor: typeof b.wrapColor === 'string' ? b.wrapColor : '#ffe5f1',
      ribbonColor: typeof b.ribbonColor === 'string' ? b.ribbonColor : '#ff6ea8',
      createdAt: typeof b.createdAt === 'number' ? b.createdAt : Date.now(),
    }));
}

export function createDefaultProfileData(profileId: PlayerProfileId): PlayerProfileData {
  const meta = PLAYER_PROFILES.find((p) => p.id === profileId) ?? PLAYER_PROFILES[0];
  const animalNames = {} as Record<AnimalId, string>;
  const customizations = {} as Record<AnimalId, AnimalAppearance>;

  for (const id of ALL_ANIMAL_IDS) {
    animalNames[id] = ANIMAL_PRESETS[id].defaultName;
    customizations[id] = cloneAnimalAppearance(id);
  }

  return {
    id: profileId,
    displayName: meta.displayName,
    avatarAccent: meta.avatarAccent,
    hasAdopted: false,
    selectedAnimalId: meta.defaultAnimal,
    animalNames,
    unlockedAnimals: [...STARTER_ANIMAL_IDS],
    customizations,
    care: {
      happiness: 92,
      cleanliness: 85,
      energy: 95,
    },
    stars: 5,
    petals: 0,
    spaCompletedCount: 0,
    completedLevels: [],
    levelBestStars: {},
    unlockedDecorations: [],
    gardenPlots: createEmptyPlots(4),
    castleFoundItems: [],
    castleDecor: {},
    miniGameBestScores: {
      bubbleCatch: 0,
      butterflyChase: 0,
      magicalMemory: 0,
    },
    aalsmeer: createDefaultAalsmeer(),
    settings: {
      musicVolume: 0.42,
      sfxVolume: 0.78,
      muted: false,
    },
  };
}

export function createDefaultSaveData(): SaveDataV3 {
  return {
    schemaVersion: 3,
    updatedAt: Date.now(),
    activeProfileId: null,
    profiles: {
      sarah: createDefaultProfileData('sarah'),
      kate: createDefaultProfileData('kate'),
      liz: createDefaultProfileData('liz'),
    },
  };
}

function sanitizeProfile(profileId: PlayerProfileId, raw: unknown): PlayerProfileData {
  const defaults = createDefaultProfileData(profileId);
  if (!raw || typeof raw !== 'object') return defaults;

  const candidate = raw as Record<string, unknown>;
  const selectedAnimalId: AnimalId = isValidAnimalId(candidate.selectedAnimalId)
    ? candidate.selectedAnimalId
    : defaults.selectedAnimalId;

  const unlockedSet = new Set<AnimalId>(defaults.unlockedAnimals);
  if (Array.isArray(candidate.unlockedAnimals)) {
    for (const item of candidate.unlockedAnimals) {
      if (isValidAnimalId(item)) unlockedSet.add(item);
    }
  }
  unlockedSet.add(selectedAnimalId);

  const animalNames = { ...defaults.animalNames };
  if (candidate.animalNames && typeof candidate.animalNames === 'object') {
    const rawNames = candidate.animalNames as Record<string, unknown>;
    for (const id of ALL_ANIMAL_IDS) {
      const value = rawNames[id];
      if (typeof value === 'string' && value.trim().length > 0) {
        animalNames[id] = value.trim().slice(0, 18);
      }
    }
  }

  const customizations = { ...defaults.customizations };
  if (candidate.customizations && typeof candidate.customizations === 'object') {
    const rawCustom = candidate.customizations as Record<string, unknown>;
    for (const id of ALL_ANIMAL_IDS) {
      const entry = rawCustom[id];
      if (entry && typeof entry === 'object') {
        customizations[id] = {
          ...defaults.customizations[id],
          ...(entry as Partial<AnimalAppearance>),
        };
      }
    }
  }

  const completedLevelsSet = new Set<LevelId>();
  if (Array.isArray(candidate.completedLevels)) {
    for (const lvl of candidate.completedLevels) {
      if (typeof lvl === 'number' && VALID_LEVEL_IDS.includes(lvl as LevelId)) {
        completedLevelsSet.add(lvl as LevelId);
      }
    }
  }

  const levelBestStars: Partial<Record<LevelId, number>> = {};
  if (candidate.levelBestStars && typeof candidate.levelBestStars === 'object') {
    const rawBest = candidate.levelBestStars as Record<string, unknown>;
    for (const lvl of VALID_LEVEL_IDS) {
      const val = rawBest[String(lvl)];
      if (typeof val === 'number' && val > 0) {
        levelBestStars[lvl] = Math.min(3, Math.floor(val));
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
  const rawMini =
    candidate.miniGameBestScores && typeof candidate.miniGameBestScores === 'object'
      ? (candidate.miniGameBestScores as Record<string, unknown>)
      : {};
  const rawAalsmeer =
    candidate.aalsmeer && typeof candidate.aalsmeer === 'object'
      ? (candidate.aalsmeer as Record<string, unknown>)
      : {};

  return {
    id: profileId,
    displayName: defaults.displayName,
    avatarAccent: defaults.avatarAccent,
    hasAdopted: Boolean(candidate.hasAdopted),
    selectedAnimalId,
    animalNames,
    unlockedAnimals: Array.from(unlockedSet),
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
    completedLevels: Array.from(completedLevelsSet).sort((a, b) => a - b),
    levelBestStars,
    unlockedDecorations: Array.isArray(candidate.unlockedDecorations)
      ? candidate.unlockedDecorations.filter((d): d is string => typeof d === 'string')
      : defaults.unlockedDecorations,
    gardenPlots: sanitizePlots(candidate.gardenPlots, 4),
    castleFoundItems: Array.isArray(candidate.castleFoundItems)
      ? candidate.castleFoundItems.filter((i): i is string => typeof i === 'string')
      : [],
    castleDecor:
      candidate.castleDecor && typeof candidate.castleDecor === 'object'
        ? Object.fromEntries(
            Object.entries(candidate.castleDecor as Record<string, unknown>).filter(
              ([, v]) => typeof v === 'string',
            ) as Array<[string, string]>,
          )
        : {},
    miniGameBestScores: {
      bubbleCatch: Math.floor(clamp(rawMini.bubbleCatch, 0, 99999, 0)),
      butterflyChase: Math.floor(clamp(rawMini.butterflyChase, 0, 99999, 0)),
      magicalMemory: Math.floor(clamp(rawMini.magicalMemory, 0, 99999, 0)),
    },
    aalsmeer: {
      pickedFlowers: Math.floor(clamp(rawAalsmeer.pickedFlowers, 0, 99999, 0)),
      savedBouquets: sanitizeBouquets(rawAalsmeer.savedBouquets),
      canalCompletedCount: Math.floor(clamp(rawAalsmeer.canalCompletedCount, 0, 99999, 0)),
      greenhousePlots: sanitizePlots(rawAalsmeer.greenhousePlots, 4),
      festivalCount: Math.floor(clamp(rawAalsmeer.festivalCount, 0, 99999, 0)),
    },
    settings: {
      musicVolume: clamp(rawSettings.musicVolume, 0, 1, defaults.settings.musicVolume),
      sfxVolume: clamp(rawSettings.sfxVolume, 0, 1, defaults.settings.sfxVolume),
      muted: Boolean(rawSettings.muted),
    },
  };
}

function migrateV1ToV3(v1: Partial<SaveDataV1>): SaveDataV3 {
  const base = createDefaultSaveData();
  const sarah = createDefaultProfileData('sarah');

  sarah.hasAdopted = Boolean(v1.hasAdopted);
  if (isValidAnimalId(v1.selectedUnicornId)) {
    sarah.selectedAnimalId = v1.selectedUnicornId;
  }
  if (v1.unicornNames && typeof v1.unicornNames === 'object') {
    for (const [k, name] of Object.entries(v1.unicornNames)) {
      if (isValidAnimalId(k) && typeof name === 'string' && name.trim()) {
        sarah.animalNames[k] = name.trim().slice(0, 18);
      }
    }
  }
  if (Array.isArray(v1.unlockedUnicorns)) {
    const merged = new Set<AnimalId>(sarah.unlockedAnimals);
    for (const u of v1.unlockedUnicorns) {
      if (isValidAnimalId(u)) merged.add(u);
    }
    sarah.unlockedAnimals = Array.from(merged);
  }
  if (v1.customizations && typeof v1.customizations === 'object') {
    for (const [k, custom] of Object.entries(v1.customizations)) {
      if (isValidAnimalId(k) && custom && typeof custom === 'object') {
        sarah.customizations[k] = {
          ...sarah.customizations[k],
          ...custom,
        };
      }
    }
  }
  if (typeof v1.stars === 'number') sarah.stars = Math.max(0, Math.floor(v1.stars));
  if (typeof v1.spaCompletedCount === 'number') {
    sarah.spaCompletedCount = Math.max(0, Math.floor(v1.spaCompletedCount));
  }
  if (v1.care) {
    sarah.care = {
      happiness: clamp(v1.care.happiness, 20, 100, 92),
      cleanliness: clamp(v1.care.cleanliness, 20, 100, 85),
      energy: clamp(v1.care.energy, 20, 100, 95),
    };
  }
  if (v1.settings) {
    sarah.settings = {
      musicVolume: clamp(v1.settings.musicVolume, 0, 1, 0.42),
      sfxVolume: clamp(v1.settings.sfxVolume, 0, 1, 0.78),
      muted: Boolean(v1.settings.muted),
    };
  }

  base.profiles.sarah = sarah;
  base.updatedAt = typeof v1.updatedAt === 'number' ? v1.updatedAt : Date.now();
  return base;
}

/**
 * Safely migrates V1, V2, or V3 (or partial/corrupted) saves into SaveDataV3
 * without losing any player progress across Sarah, Kate, and Liz.
 */
export function migrateAndValidateSave(raw: unknown): SaveData {
  const defaults = createDefaultSaveData();
  if (!raw || typeof raw !== 'object') {
    return defaults;
  }

  const candidate = raw as Record<string, unknown>;

  if (candidate.schemaVersion === 1 || (!candidate.profiles && candidate.selectedUnicornId)) {
    return migrateV1ToV3(candidate as Partial<SaveDataV1>);
  }

  const rawProfiles =
    candidate.profiles && typeof candidate.profiles === 'object'
      ? (candidate.profiles as Record<string, unknown>)
      : {};

  return {
    schemaVersion: 3,
    updatedAt: typeof candidate.updatedAt === 'number' ? candidate.updatedAt : Date.now(),
    activeProfileId: isValidProfileId(candidate.activeProfileId)
      ? candidate.activeProfileId
      : null,
    profiles: {
      sarah: sanitizeProfile('sarah', rawProfiles.sarah),
      kate: sanitizeProfile('kate', rawProfiles.kate),
      liz: sanitizeProfile('liz', rawProfiles.liz),
    },
  };
}

export function updateProfileInSave(
  save: SaveData,
  profileId: PlayerProfileId,
  updater: (profile: PlayerProfileData) => PlayerProfileData,
): SaveData {
  return {
    ...save,
    updatedAt: Date.now(),
    profiles: {
      ...save.profiles,
      [profileId]: updater(save.profiles[profileId]),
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
    const rawV3 = localStorage.getItem(LOCAL_STORAGE_FALLBACK_KEY);
    if (rawV3) return migrateAndValidateSave(JSON.parse(rawV3));
    const rawV2 = localStorage.getItem(LEGACY_V2_STORAGE_KEY);
    if (rawV2) return migrateAndValidateSave(JSON.parse(rawV2));
    const rawV1 = localStorage.getItem(LEGACY_V1_STORAGE_KEY);
    if (rawV1) return migrateAndValidateSave(JSON.parse(rawV1));
  } catch {
    // Recover gracefully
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
    // Ignore quota errors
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
