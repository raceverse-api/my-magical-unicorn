import type {
  AalsmeerProgress,
  AnimalAppearance,
  AnimalId,
  BuiltInProfileId,
  CustomProfileId,
  DailyRewardTracker,
  DifficultyRecord,
  DifficultyTier,
  GardenFlowerType,
  GardenPlotState,
  LevelId,
  MiniGameId,
  MiniGameProfileRecord,
  PlayerProfileData,
  PlayerProfileDataV4,
  PlayerProfileId,
  SaveBackupEnvelopeV4,
  SaveData,
  SaveDataV1,
  SaveDataV4,
  SavedBouquet,
} from '@/data/types';
import {
  ALL_ANIMAL_IDS,
  ANIMAL_PRESETS,
  cloneAnimalAppearance,
  PLAYER_PROFILES,
  STARTER_ANIMAL_IDS,
} from '@/data/animals';
import {
  DEFAULT_DIFFICULTY_TIER,
  DIFFICULTY_TIERS,
  isValidDifficultyTier,
} from '@/data/difficulty';
import {
  ALL_MINI_GAME_IDS,
  CLASSIC_MINI_GAME_IDS,
  createEmptyAllMiniGameRecords,
  createEmptyDifficultyRecord,
  createEmptyMiniGameProfileRecord,
} from '@/game/systems/leaderboardEngine';

const DB_NAME = 'rainbow-valley-db';
const DB_VERSION = 2;
const LEGACY_SAVES_STORE = 'saves';
const META_STORE = 'meta';
const PROFILES_STORE = 'profiles';
const BACKUPS_STORE = 'backups';
const SAVE_KEY = 'current';
const MANIFEST_KEY = 'manifest';
const PRE_V4_BACKUP_KEY = 'pre-v4-migration-v3';

const LOCAL_STORAGE_V4_KEY = 'rainbow-valley-save-v4';
const LOCAL_STORAGE_V3_KEY = 'rainbow-valley-save-v3';
const LEGACY_V2_STORAGE_KEY = 'rainbow-valley-save-v2';
const LEGACY_V1_STORAGE_KEY = 'rainbow-valley-save-v1';

export const MAX_PROFILES = 12;
export const BUILT_IN_PROFILE_IDS: BuiltInProfileId[] = ['sarah', 'kate', 'liz'];

export const PROFILE_ACCENT_SWATCHES = [
  { id: 'rose', label: 'Rose', hex: '#ff7eb8' },
  { id: 'violet', label: 'Violet', hex: '#a685ff' },
  { id: 'mint', label: 'Mint', hex: '#52d1a0' },
  { id: 'aqua', label: 'Aqua', hex: '#46c8e8' },
  { id: 'gold', label: 'Sun Gold', hex: '#ffb838' },
  { id: 'peach', label: 'Peach', hex: '#ff8a5b' },
  { id: 'sky', label: 'Sky', hex: '#66a3ff' },
  { id: 'orchid', label: 'Orchid', hex: '#e879f9' },
] as const;

const VALID_LEVEL_IDS: LevelId[] = [1, 2, 3, 4, 5, 6];
const VALID_FLOWERS: GardenFlowerType[] = ['rainbow', 'moon', 'star', 'crystal'];

interface SaveManifestV4 {
  schemaVersion: 4;
  updatedAt: number;
  activeProfileId: PlayerProfileId | null;
  profileOrder: PlayerProfileId[];
}

export interface PreMigrationBackupRecord {
  id: string;
  createdAt: number;
  sourceSchemaVersion: number;
  rawPayload: unknown;
}

function clamp(n: unknown, min: number, max: number, fallback: number): number {
  if (typeof n !== 'number' || Number.isNaN(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function isValidAnimalId(id: unknown): id is AnimalId {
  return typeof id === 'string' && ALL_ANIMAL_IDS.includes(id as AnimalId);
}

export function isBuiltInProfileId(id: unknown): id is BuiltInProfileId {
  return typeof id === 'string' && BUILT_IN_PROFILE_IDS.includes(id as BuiltInProfileId);
}

export function isValidCustomProfileId(id: unknown): id is CustomProfileId {
  return typeof id === 'string' && /^p_[a-zA-Z0-9_-]{6,64}$/.test(id);
}

export function isValidProfileId(id: unknown): id is PlayerProfileId {
  return isBuiltInProfileId(id) || isValidCustomProfileId(id);
}

export function generateCustomProfileId(existingIds?: Iterable<string>): CustomProfileId {
  const existing = new Set(existingIds ?? []);
  for (let attempt = 0; attempt < 16; attempt++) {
    let rawId: string;
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      rawId = `p_${crypto.randomUUID()}`;
    } else {
      const rand = Math.random().toString(16).slice(2, 10);
      const rand2 = Math.random().toString(16).slice(2, 10);
      rawId = `p_${Date.now().toString(36)}_${rand}${rand2}`;
    }
    if (!existing.has(rawId)) {
      return rawId as CustomProfileId;
    }
  }
  return `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}` as CustomProfileId;
}

export function sanitizeDisplayName(name: unknown, fallback: string): string {
  if (typeof name !== 'string') return fallback;
  const trimmed = name.replace(/\s+/g, ' ').trim().slice(0, 16);
  return trimmed.length > 0 ? trimmed : fallback;
}

function todayDateKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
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

function createDefaultDailyRewards(): DailyRewardTracker {
  return {
    dateKey: todayDateKey(),
    completionsByGame: {},
    pbBonusClaimedKeys: [],
    recentRoundNonces: [],
  };
}

function sanitizePlots(raw: unknown, count = 4): GardenPlotState[] {
  if (!Array.isArray(raw)) return createEmptyPlots(count);
  return Array.from({ length: count }, (_, idx) => {
    const item =
      raw[idx] && typeof raw[idx] === 'object' ? (raw[idx] as Record<string, unknown>) : {};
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

function sanitizeDifficultyRecord(raw: unknown): DifficultyRecord {
  const d = createEmptyDifficultyRecord();
  if (!raw || typeof raw !== 'object') return d;
  const r = raw as Record<string, unknown>;
  return {
    bestScore: Math.floor(clamp(r.bestScore, 0, 999999, 0)),
    bestStars: Math.floor(clamp(r.bestStars, 0, 3, 0)),
    playsCount: Math.floor(clamp(r.playsCount, 0, 999999, 0)),
    completionsCount: Math.floor(clamp(r.completionsCount, 0, 999999, 0)),
    bestStreak: Math.floor(clamp(r.bestStreak, 0, 999999, 0)),
    bestTimeMs:
      typeof r.bestTimeMs === 'number' && Number.isFinite(r.bestTimeMs) && r.bestTimeMs > 0
        ? Math.floor(r.bestTimeMs)
        : null,
    achievedAt:
      typeof r.achievedAt === 'number' && Number.isFinite(r.achievedAt) && r.achievedAt > 0
        ? Math.floor(r.achievedAt)
        : null,
  };
}

function sanitizeMiniGameRecords(
  rawRecords: unknown,
  legacyBest: { bubbleCatch: number; butterflyChase: number; magicalMemory: number },
): Record<MiniGameId, MiniGameProfileRecord> {
  const base = createEmptyAllMiniGameRecords();
  const rawMap =
    rawRecords && typeof rawRecords === 'object'
      ? (rawRecords as Record<string, unknown>)
      : {};

  for (const gameId of ALL_MINI_GAME_IDS) {
    const entry = rawMap[gameId];
    if (entry && typeof entry === 'object') {
      const e = entry as Record<string, unknown>;
      const rawByDiff =
        e.byDifficulty && typeof e.byDifficulty === 'object'
          ? (e.byDifficulty as Record<string, unknown>)
          : {};
      base[gameId] = {
        byDifficulty: {
          'little-explorer': sanitizeDifficultyRecord(rawByDiff['little-explorer']),
          'magical-helper': sanitizeDifficultyRecord(rawByDiff['magical-helper']),
          'master-caretaker': sanitizeDifficultyRecord(rawByDiff['master-caretaker']),
        },
        lastPlayedDifficulty: isValidDifficultyTier(e.lastPlayedDifficulty)
          ? e.lastPlayedDifficulty
          : DEFAULT_DIFFICULTY_TIER,
        personalBestCount: Math.floor(clamp(e.personalBestCount, 0, 999999, 0)),
      };
    } else {
      base[gameId] = createEmptyMiniGameProfileRecord();
    }
  }

  // Losslessly project legacy V3 miniGameBestScores into little-explorer records if not already higher
  for (const classicId of CLASSIC_MINI_GAME_IDS) {
    const legacyScore = legacyBest[classicId];
    if (legacyScore > 0) {
      const target = base[classicId].byDifficulty['little-explorer'];
      if (target.bestScore < legacyScore) {
        target.bestScore = legacyScore;
        target.bestStars = Math.max(target.bestStars, 1);
        target.completionsCount = Math.max(target.completionsCount, 1);
        target.playsCount = Math.max(target.playsCount, 1);
      }
    }
  }

  return base;
}

function sanitizeDailyRewards(raw: unknown): DailyRewardTracker {
  const defaults = createDefaultDailyRewards();
  if (!raw || typeof raw !== 'object') return defaults;
  const r = raw as Record<string, unknown>;
  const completionsByGame: Partial<Record<MiniGameId, number>> = {};
  if (r.completionsByGame && typeof r.completionsByGame === 'object') {
    for (const gid of ALL_MINI_GAME_IDS) {
      const val = (r.completionsByGame as Record<string, unknown>)[gid];
      if (typeof val === 'number' && Number.isFinite(val) && val > 0) {
        completionsByGame[gid] = Math.floor(clamp(val, 0, 999, 0));
      }
    }
  }
  return {
    dateKey: typeof r.dateKey === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(r.dateKey)
      ? r.dateKey
      : defaults.dateKey,
    completionsByGame,
    pbBonusClaimedKeys: Array.isArray(r.pbBonusClaimedKeys)
      ? r.pbBonusClaimedKeys.filter((k): k is string => typeof k === 'string').slice(0, 64)
      : [],
    recentRoundNonces: Array.isArray(r.recentRoundNonces)
      ? r.recentRoundNonces.filter((k): k is string => typeof k === 'string').slice(-20)
      : [],
  };
}

export interface CreateProfileOptions {
  displayName?: string;
  avatarAnimalId?: AnimalId;
  avatarAccent?: string;
  preferredDifficulty?: DifficultyTier;
  now?: number;
}

export function createDefaultProfileData(
  profileId: PlayerProfileId,
  options?: CreateProfileOptions,
): PlayerProfileDataV4 {
  const builtIn = isBuiltInProfileId(profileId);
  const meta = PLAYER_PROFILES.find((p) => p.id === profileId);
  const now = options?.now ?? Date.now();
  const avatarAnimalId: AnimalId =
    options?.avatarAnimalId && isValidAnimalId(options.avatarAnimalId)
      ? options.avatarAnimalId
      : meta?.defaultAnimal ?? 'luna';

  const animalNames = {} as Record<AnimalId, string>;
  const customizations = {} as Record<AnimalId, AnimalAppearance>;

  for (const id of ALL_ANIMAL_IDS) {
    animalNames[id] = ANIMAL_PRESETS[id].defaultName;
    customizations[id] = cloneAnimalAppearance(id);
  }

  const unlockedAnimals = Array.from(new Set<AnimalId>([...STARTER_ANIMAL_IDS, avatarAnimalId]));

  return {
    id: profileId,
    isBuiltIn: builtIn,
    displayName: sanitizeDisplayName(
      options?.displayName ?? meta?.displayName,
      meta?.displayName ?? 'Player',
    ),
    avatarAnimalId,
    avatarAccent:
      typeof options?.avatarAccent === 'string' && options.avatarAccent.trim()
        ? options.avatarAccent.trim()
        : meta?.avatarAccent ?? '#ff7eb8',
    createdAt: now,
    lastPlayedAt: now,
    preferredDifficulty:
      options?.preferredDifficulty && isValidDifficultyTier(options.preferredDifficulty)
        ? options.preferredDifficulty
        : DEFAULT_DIFFICULTY_TIER,
    hasAdopted: false,
    selectedAnimalId: avatarAnimalId,
    animalNames,
    unlockedAnimals,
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
    miniGameRecords: createEmptyAllMiniGameRecords(),
    miniGameAchievements: [],
    dailyRewards: createDefaultDailyRewards(),
    aalsmeer: createDefaultAalsmeer(),
    settings: {
      musicVolume: 0.42,
      sfxVolume: 0.78,
      muted: false,
    },
  };
}

export function createDefaultSaveData(): SaveDataV4 {
  const now = Date.now();
  return {
    schemaVersion: 4,
    updatedAt: now,
    activeProfileId: null,
    profileOrder: ['sarah', 'kate', 'liz'],
    profiles: {
      sarah: createDefaultProfileData('sarah', { now }),
      kate: createDefaultProfileData('kate', { now }),
      liz: createDefaultProfileData('liz', { now }),
    },
  };
}

export function sanitizeProfileV4(
  profileId: PlayerProfileId,
  raw: unknown,
): PlayerProfileDataV4 {
  const defaults = createDefaultProfileData(profileId);
  if (!raw || typeof raw !== 'object') return defaults;

  const candidate = raw as Record<string, unknown>;
  const builtIn = isBuiltInProfileId(profileId);

  const selectedAnimalId: AnimalId = isValidAnimalId(candidate.selectedAnimalId)
    ? candidate.selectedAnimalId
    : defaults.selectedAnimalId;

  const avatarAnimalId: AnimalId = isValidAnimalId(candidate.avatarAnimalId)
    ? candidate.avatarAnimalId
    : builtIn
      ? defaults.avatarAnimalId
      : selectedAnimalId;

  const unlockedSet = new Set<AnimalId>(defaults.unlockedAnimals);
  if (Array.isArray(candidate.unlockedAnimals)) {
    for (const item of candidate.unlockedAnimals) {
      if (isValidAnimalId(item)) unlockedSet.add(item);
    }
  }
  unlockedSet.add(selectedAnimalId);
  unlockedSet.add(avatarAnimalId);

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

  const legacyMiniScores = {
    bubbleCatch: Math.floor(clamp(rawMini.bubbleCatch, 0, 99999, 0)),
    butterflyChase: Math.floor(clamp(rawMini.butterflyChase, 0, 99999, 0)),
    magicalMemory: Math.floor(clamp(rawMini.magicalMemory, 0, 99999, 0)),
  };

  const miniGameRecords = sanitizeMiniGameRecords(candidate.miniGameRecords, legacyMiniScores);

  // Keep legacyBest synced with max across difficulties for the 3 classic games
  for (const classicId of CLASSIC_MINI_GAME_IDS) {
    let maxClassic = legacyMiniScores[classicId];
    for (const tier of DIFFICULTY_TIERS) {
      maxClassic = Math.max(maxClassic, miniGameRecords[classicId].byDifficulty[tier].bestScore);
    }
    legacyMiniScores[classicId] = maxClassic;
  }

  const createdAt =
    typeof candidate.createdAt === 'number' && Number.isFinite(candidate.createdAt)
      ? candidate.createdAt
      : defaults.createdAt;
  const lastPlayedAt =
    typeof candidate.lastPlayedAt === 'number' && Number.isFinite(candidate.lastPlayedAt)
      ? candidate.lastPlayedAt
      : createdAt;

  return {
    id: profileId,
    isBuiltIn: builtIn,
    displayName: builtIn
      ? defaults.displayName
      : sanitizeDisplayName(candidate.displayName, defaults.displayName),
    avatarAnimalId,
    avatarAccent:
      typeof candidate.avatarAccent === 'string' && candidate.avatarAccent.trim()
        ? candidate.avatarAccent.trim()
        : defaults.avatarAccent,
    createdAt,
    lastPlayedAt,
    preferredDifficulty: isValidDifficultyTier(candidate.preferredDifficulty)
      ? candidate.preferredDifficulty
      : defaults.preferredDifficulty,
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
    miniGameBestScores: legacyMiniScores,
    miniGameRecords,
    miniGameAchievements: Array.isArray(candidate.miniGameAchievements)
      ? Array.from(
          new Set(
            candidate.miniGameAchievements.filter((a): a is string => typeof a === 'string'),
          ),
        )
      : [],
    dailyRewards: sanitizeDailyRewards(candidate.dailyRewards),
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

function migrateV1ToV4(v1: Partial<SaveDataV1>): SaveDataV4 {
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
  if (typeof v1.petals === 'number') sarah.petals = Math.max(0, Math.floor(v1.petals));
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
 * Validates structural invariants of a SaveDataV4 object.
 */
export function validateSaveDataV4(data: unknown): data is SaveDataV4 {
  if (!data || typeof data !== 'object') return false;
  const d = data as Record<string, unknown>;
  if (d.schemaVersion !== 4) return false;
  if (!d.profiles || typeof d.profiles !== 'object') return false;
  if (!Array.isArray(d.profileOrder)) return false;

  const profiles = d.profiles as Record<string, unknown>;
  for (const builtInId of BUILT_IN_PROFILE_IDS) {
    if (!profiles[builtInId] || typeof profiles[builtInId] !== 'object') return false;
    if (!d.profileOrder.includes(builtInId)) return false;
  }

  if (d.profileOrder.length > MAX_PROFILES) return false;
  const seen = new Set<string>();
  for (const id of d.profileOrder) {
    if (!isValidProfileId(id)) return false;
    if (seen.has(id)) return false;
    if (!profiles[id]) return false;
    seen.add(id);
  }

  if (d.activeProfileId !== null && (!isValidProfileId(d.activeProfileId) || !profiles[d.activeProfileId])) {
    return false;
  }

  return true;
}

/**
 * Safely and losslessly migrates V1, V2, V3, V4, or backup envelopes into SaveDataV4.
 * Always preserves Sarah, Kate, and Liz and up to 9 custom profiles (12 total).
 */
export function migrateAndValidateSave(raw: unknown): SaveDataV4 {
  const defaults = createDefaultSaveData();
  if (!raw || typeof raw !== 'object') {
    return defaults;
  }

  let candidate = raw as Record<string, unknown>;

  // Unwrap V4 backup envelope if present
  if (
    candidate.format === 'rainbow-valley-family-backup' &&
    candidate.data &&
    typeof candidate.data === 'object'
  ) {
    candidate = candidate.data as Record<string, unknown>;
  }

  if (candidate.schemaVersion === 1 || (!candidate.profiles && candidate.selectedUnicornId)) {
    return migrateV1ToV4(candidate as Partial<SaveDataV1>);
  }

  const rawProfiles =
    candidate.profiles && typeof candidate.profiles === 'object'
      ? (candidate.profiles as Record<string, unknown>)
      : {};

  const profiles: Record<PlayerProfileId, PlayerProfileDataV4> = {
    sarah: sanitizeProfileV4('sarah', rawProfiles.sarah),
    kate: sanitizeProfileV4('kate', rawProfiles.kate),
    liz: sanitizeProfileV4('liz', rawProfiles.liz),
  };

  // Preserve custom profiles (up to MAX_PROFILES total)
  const orderedIds: PlayerProfileId[] = [...BUILT_IN_PROFILE_IDS];
  const rawOrder = Array.isArray(candidate.profileOrder) ? candidate.profileOrder : [];

  const candidateCustomIds = new Set<CustomProfileId>();
  for (const id of rawOrder) {
    if (isValidCustomProfileId(id) && rawProfiles[id]) {
      candidateCustomIds.add(id);
    }
  }
  for (const key of Object.keys(rawProfiles)) {
    if (isValidCustomProfileId(key) && rawProfiles[key]) {
      candidateCustomIds.add(key);
    }
  }

  for (const cid of candidateCustomIds) {
    if (orderedIds.length >= MAX_PROFILES) break;
    profiles[cid] = sanitizeProfileV4(cid, rawProfiles[cid]);
    orderedIds.push(cid);
  }

  const activeProfileId =
    isValidProfileId(candidate.activeProfileId) && profiles[candidate.activeProfileId]
      ? candidate.activeProfileId
      : null;

  return {
    schemaVersion: 4,
    updatedAt: typeof candidate.updatedAt === 'number' ? candidate.updatedAt : Date.now(),
    activeProfileId,
    profileOrder: orderedIds,
    profiles,
  };
}

export interface MigrationTransactionResult {
  migrated: SaveDataV4;
  backup: PreMigrationBackupRecord | null;
  rolledBack: boolean;
  error?: string;
}

/**
 * Executes an atomic V3 -> V4 migration with pre-migration backup and rollback on failure.
 * If validation or persistence fails, restores the pre-migration backup snapshot cleanly.
 */
export async function migrateWithBackupAndRollback(
  rawSource: unknown,
  handlers: {
    writeBackup: (backup: PreMigrationBackupRecord) => Promise<void>;
    writeMigrated: (next: SaveDataV4) => Promise<void>;
    onRollback?: (backup: PreMigrationBackupRecord) => Promise<void>;
  },
): Promise<MigrationTransactionResult> {
  const sourceVersion =
    rawSource && typeof rawSource === 'object'
      ? Number((rawSource as Record<string, unknown>).schemaVersion ?? 0)
      : 0;

  let backup: PreMigrationBackupRecord | null = null;
  if (rawSource && typeof rawSource === 'object' && sourceVersion > 0 && sourceVersion < 4) {
    backup = {
      id: PRE_V4_BACKUP_KEY,
      createdAt: Date.now(),
      sourceSchemaVersion: sourceVersion,
      rawPayload: JSON.parse(JSON.stringify(rawSource)),
    };
    await handlers.writeBackup(backup);
  }

  try {
    const migrated = migrateAndValidateSave(rawSource);
    if (!validateSaveDataV4(migrated)) {
      throw new Error('Post-migration SaveDataV4 validation failed');
    }
    await handlers.writeMigrated(migrated);
    return { migrated, backup, rolledBack: false };
  } catch (err) {
    if (backup && handlers.onRollback) {
      await handlers.onRollback(backup);
    }
    const fallback = migrateAndValidateSave(backup ? backup.rawPayload : rawSource);
    return {
      migrated: fallback,
      backup,
      rolledBack: true,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

export function updateProfileInSave(
  save: SaveData,
  profileId: PlayerProfileId,
  updater: (profile: PlayerProfileData) => PlayerProfileData,
): SaveData {
  const existing = save.profiles[profileId];
  if (!existing) return save;
  return {
    ...save,
    updatedAt: Date.now(),
    profiles: {
      ...save.profiles,
      [profileId]: updater(existing),
    },
  };
}

export function createCustomProfileInSave(
  save: SaveDataV4,
  options: {
    displayName: string;
    avatarAnimalId: AnimalId;
    avatarAccent?: string;
    preferredDifficulty?: DifficultyTier;
  },
): { save: SaveDataV4; createdProfile: PlayerProfileDataV4 } | null {
  if (save.profileOrder.length >= MAX_PROFILES) {
    return null;
  }
  const id = generateCustomProfileId(save.profileOrder);
  const createdProfile = createDefaultProfileData(id, {
    displayName: options.displayName,
    avatarAnimalId: options.avatarAnimalId,
    avatarAccent: options.avatarAccent,
    preferredDifficulty: options.preferredDifficulty,
  });

  return {
    createdProfile,
    save: {
      ...save,
      updatedAt: Date.now(),
      profileOrder: [...save.profileOrder, id],
      profiles: {
        ...save.profiles,
        [id]: createdProfile,
      },
    },
  };
}

export function renameProfileInSave(
  save: SaveDataV4,
  profileId: PlayerProfileId,
  newDisplayName: string,
): SaveDataV4 {
  const existing = save.profiles[profileId];
  if (!existing || existing.isBuiltIn) {
    return save;
  }
  const cleanName = sanitizeDisplayName(newDisplayName, existing.displayName);
  return {
    ...save,
    updatedAt: Date.now(),
    profiles: {
      ...save.profiles,
      [profileId]: {
        ...existing,
        displayName: cleanName,
      },
    },
  };
}

/**
 * Deletes a custom profile only. Built-in profiles (Sarah, Kate, Liz) can never be deleted.
 */
export function deleteCustomProfileInSave(
  save: SaveDataV4,
  profileId: PlayerProfileId,
): SaveDataV4 {
  if (isBuiltInProfileId(profileId) || !save.profiles[profileId]) {
    return save;
  }
  const nextProfiles = { ...save.profiles };
  delete nextProfiles[profileId];
  const nextOrder = save.profileOrder.filter((id) => id !== profileId);
  const nextActive: PlayerProfileId | null =
    save.activeProfileId === profileId ? 'sarah' : save.activeProfileId;

  return {
    ...save,
    updatedAt: Date.now(),
    activeProfileId: nextActive,
    profileOrder: nextOrder,
    profiles: nextProfiles,
  };
}

function mergeTwoProfiles(
  local: PlayerProfileDataV4,
  incoming: PlayerProfileDataV4,
): PlayerProfileDataV4 {
  const unlockedAnimals = Array.from(
    new Set<AnimalId>([...local.unlockedAnimals, ...incoming.unlockedAnimals]),
  );
  const completedLevels = Array.from(
    new Set<LevelId>([...local.completedLevels, ...incoming.completedLevels]),
  ).sort((a, b) => a - b);

  const levelBestStars: Partial<Record<LevelId, number>> = { ...local.levelBestStars };
  for (const lvl of VALID_LEVEL_IDS) {
    const a = local.levelBestStars[lvl] ?? 0;
    const b = incoming.levelBestStars[lvl] ?? 0;
    const best = Math.max(a, b);
    if (best > 0) levelBestStars[lvl] = best;
  }

  const miniGameRecords = createEmptyAllMiniGameRecords();
  for (const gid of ALL_MINI_GAME_IDS) {
    const lr = local.miniGameRecords[gid] ?? createEmptyMiniGameProfileRecord();
    const ir = incoming.miniGameRecords[gid] ?? createEmptyMiniGameProfileRecord();
    for (const tier of DIFFICULTY_TIERS) {
      const ld = lr.byDifficulty[tier];
      const id = ir.byDifficulty[tier];
      miniGameRecords[gid].byDifficulty[tier] = {
        bestScore: Math.max(ld.bestScore, id.bestScore),
        bestStars: Math.max(ld.bestStars, id.bestStars),
        playsCount: Math.max(ld.playsCount, id.playsCount),
        completionsCount: Math.max(ld.completionsCount, id.completionsCount),
        bestStreak: Math.max(ld.bestStreak, id.bestStreak),
        bestTimeMs:
          ld.bestTimeMs !== null && id.bestTimeMs !== null
            ? Math.min(ld.bestTimeMs, id.bestTimeMs)
            : (ld.bestTimeMs ?? id.bestTimeMs),
        achievedAt:
          id.bestScore > ld.bestScore ? id.achievedAt : (ld.achievedAt ?? id.achievedAt),
      };
    }
    miniGameRecords[gid].personalBestCount = Math.max(lr.personalBestCount, ir.personalBestCount);
  }

  return {
    ...local,
    hasAdopted: local.hasAdopted || incoming.hasAdopted,
    unlockedAnimals,
    completedLevels,
    levelBestStars,
    stars: Math.max(local.stars, incoming.stars),
    petals: Math.max(local.petals, incoming.petals),
    spaCompletedCount: Math.max(local.spaCompletedCount, incoming.spaCompletedCount),
    miniGameBestScores: {
      bubbleCatch: Math.max(local.miniGameBestScores.bubbleCatch, incoming.miniGameBestScores.bubbleCatch),
      butterflyChase: Math.max(local.miniGameBestScores.butterflyChase, incoming.miniGameBestScores.butterflyChase),
      magicalMemory: Math.max(local.miniGameBestScores.magicalMemory, incoming.miniGameBestScores.magicalMemory),
    },
    miniGameRecords,
    miniGameAchievements: Array.from(
      new Set([...local.miniGameAchievements, ...incoming.miniGameAchievements]),
    ),
    lastPlayedAt: Math.max(local.lastPlayedAt, incoming.lastPlayedAt),
  };
}

export function mergeSaveDataV4(local: SaveDataV4, incoming: SaveDataV4): SaveDataV4 {
  const nextProfiles: Record<PlayerProfileId, PlayerProfileDataV4> = {
    ...local.profiles,
  };
  const nextOrder: PlayerProfileId[] = [...local.profileOrder];

  for (const builtInId of BUILT_IN_PROFILE_IDS) {
    nextProfiles[builtInId] = mergeTwoProfiles(local.profiles[builtInId], incoming.profiles[builtInId]);
  }

  for (const incomingId of incoming.profileOrder) {
    if (isBuiltInProfileId(incomingId)) continue;
    if (nextOrder.length >= MAX_PROFILES) break;
    const incomingProf = incoming.profiles[incomingId];
    if (!incomingProf) continue;

    if (!nextProfiles[incomingId]) {
      nextProfiles[incomingId] = incomingProf;
      nextOrder.push(incomingId);
    } else if (nextProfiles[incomingId].createdAt !== incomingProf.createdAt) {
      // Collision with distinct custom profile -> re-key cleanly
      const newId = generateCustomProfileId(nextOrder);
      nextProfiles[newId] = { ...incomingProf, id: newId };
      nextOrder.push(newId);
    } else {
      nextProfiles[incomingId] = mergeTwoProfiles(nextProfiles[incomingId], incomingProf);
    }
  }

  return {
    schemaVersion: 4,
    updatedAt: Date.now(),
    activeProfileId: local.activeProfileId,
    profileOrder: nextOrder,
    profiles: nextProfiles,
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
      if (!db.objectStoreNames.contains(LEGACY_SAVES_STORE)) {
        db.createObjectStore(LEGACY_SAVES_STORE);
      }
      if (!db.objectStoreNames.contains(META_STORE)) {
        db.createObjectStore(META_STORE);
      }
      if (!db.objectStoreNames.contains(PROFILES_STORE)) {
        db.createObjectStore(PROFILES_STORE, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(BACKUPS_STORE)) {
        db.createObjectStore(BACKUPS_STORE, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Failed to open IndexedDB'));
  });
}

async function writeSaveToIndexedDb(
  data: SaveDataV4,
  backup?: PreMigrationBackupRecord | null,
): Promise<void> {
  const db = await openDatabase();
  await new Promise<void>((resolve, reject) => {
    // Non-destructive V4 write: NEVER overwrite LEGACY_SAVES_STORE['current'] so the
    // original V3 record remains intact alongside BACKUPS_STORE['pre-v4-migration-v3'].
    const stores = [META_STORE, PROFILES_STORE];
    if (backup) stores.push(BACKUPS_STORE);
    const tx = db.transaction(stores, 'readwrite');

    if (backup) {
      tx.objectStore(BACKUPS_STORE).put(backup);
    }

    const manifest: SaveManifestV4 = {
      schemaVersion: 4,
      updatedAt: data.updatedAt,
      activeProfileId: data.activeProfileId,
      profileOrder: data.profileOrder,
    };
    tx.objectStore(META_STORE).put(manifest, MANIFEST_KEY);

    const profStore = tx.objectStore(PROFILES_STORE);
    profStore.clear();
    for (const id of data.profileOrder) {
      const prof = data.profiles[id];
      if (prof) profStore.put(prof);
    }

    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('IndexedDB transaction failed'));
    tx.onabort = () => reject(tx.error ?? new Error('IndexedDB transaction aborted'));
  });
  db.close();
}

export async function readPreMigrationBackup(): Promise<PreMigrationBackupRecord | null> {
  try {
    const db = await openDatabase();
    const record = await new Promise<PreMigrationBackupRecord | undefined>((resolve, reject) => {
      const tx = db.transaction(BACKUPS_STORE, 'readonly');
      const req = tx.objectStore(BACKUPS_STORE).get(PRE_V4_BACKUP_KEY);
      req.onsuccess = () => resolve(req.result as PreMigrationBackupRecord | undefined);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return record ?? null;
  } catch {
    return null;
  }
}

function readLocalStorageSave(key: string): Record<string, unknown> | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

function extractUpdatedAt(raw: unknown): number {
  if (!raw || typeof raw !== 'object') return 0;
  const val = (raw as Record<string, unknown>).updatedAt;
  return typeof val === 'number' && Number.isFinite(val) ? val : 0;
}

export async function loadSaveData(): Promise<SaveDataV4> {
  const localV4 = readLocalStorageSave(LOCAL_STORAGE_V4_KEY);
  const localV3 = readLocalStorageSave(LOCAL_STORAGE_V3_KEY);

  try {
    const db = await openDatabase();
    const loaded = await new Promise<{
      manifest: SaveManifestV4 | undefined;
      profiles: PlayerProfileDataV4[];
      legacyCurrent: unknown;
    }>((resolve, reject) => {
      const tx = db.transaction([META_STORE, PROFILES_STORE, LEGACY_SAVES_STORE], 'readonly');
      let manifest: SaveManifestV4 | undefined;
      let profiles: PlayerProfileDataV4[] = [];
      let legacyCurrent: unknown;

      const mReq = tx.objectStore(META_STORE).get(MANIFEST_KEY);
      mReq.onsuccess = () => {
        manifest = mReq.result as SaveManifestV4 | undefined;
      };
      const pReq = tx.objectStore(PROFILES_STORE).getAll();
      pReq.onsuccess = () => {
        profiles = (pReq.result as PlayerProfileDataV4[]) ?? [];
      };
      const lReq = tx.objectStore(LEGACY_SAVES_STORE).get(SAVE_KEY);
      lReq.onsuccess = () => {
        legacyCurrent = lReq.result;
      };

      tx.oncomplete = () => resolve({ manifest, profiles, legacyCurrent });
      tx.onerror = () => reject(tx.error);
    });
    db.close();

    // 1. Native V4 stores present
    if (loaded.manifest?.schemaVersion === 4 && loaded.profiles.length > 0) {
      const profileMap: Record<string, PlayerProfileDataV4> = {};
      for (const p of loaded.profiles) {
        if (p && isValidProfileId(p.id)) {
          profileMap[p.id] = p;
        }
      }
      return migrateAndValidateSave({
        schemaVersion: 4,
        updatedAt: loaded.manifest.updatedAt,
        activeProfileId: loaded.manifest.activeProfileId,
        profileOrder: loaded.manifest.profileOrder,
        profiles: profileMap,
      });
    }

    // 2. Choose the freshest available legacy V3 (or V1/V2) record between IndexedDB and localStorage
    //    so a stale IDB record can never overwrite newer localStorage progress from V1.
    const legacyCandidates = [loaded.legacyCurrent, localV3].filter(
      (c): c is Record<string, unknown> => Boolean(c && typeof c === 'object'),
    );
    if (legacyCandidates.length > 0) {
      legacyCandidates.sort((a, b) => extractUpdatedAt(b) - extractUpdatedAt(a));
      const freshestLegacy = legacyCandidates[0];

      const result = await migrateWithBackupAndRollback(freshestLegacy, {
        writeBackup: async () => undefined,
        writeMigrated: async (next) => {
          const srcVer = Number(freshestLegacy.schemaVersion ?? 0);
          const snap: PreMigrationBackupRecord | null =
            srcVer > 0 && srcVer < 4
              ? {
                  id: PRE_V4_BACKUP_KEY,
                  createdAt: Date.now(),
                  sourceSchemaVersion: srcVer,
                  rawPayload: JSON.parse(JSON.stringify(freshestLegacy)),
                }
              : null;
          await writeSaveToIndexedDb(next, snap);
          try {
            localStorage.setItem(LOCAL_STORAGE_V4_KEY, JSON.stringify(next));
          } catch {
            // Ignore quota errors
          }
        },
      });
      return result.migrated;
    }
  } catch {
    // Fallback to localStorage below
  }

  try {
    if (localV4) return migrateAndValidateSave(localV4);
    if (localV3) {
      // Never delete LOCAL_STORAGE_V3_KEY; keep as cold fallback
      const migrated = migrateAndValidateSave(localV3);
      if (validateSaveDataV4(migrated)) {
        try {
          localStorage.setItem(LOCAL_STORAGE_V4_KEY, JSON.stringify(migrated));
        } catch {
          // Ignore quota errors
        }
      }
      return migrated;
    }
    const rawV2 = readLocalStorageSave(LEGACY_V2_STORAGE_KEY);
    if (rawV2) return migrateAndValidateSave(rawV2);
    const rawV1 = readLocalStorageSave(LEGACY_V1_STORAGE_KEY);
    if (rawV1) return migrateAndValidateSave(rawV1);
  } catch {
    // Recover gracefully
  }

  return createDefaultSaveData();
}

export async function persistSaveData(data: SaveDataV4): Promise<void> {
  const normalized: SaveDataV4 = {
    ...migrateAndValidateSave(data),
    updatedAt: Date.now(),
  };

  try {
    localStorage.setItem(LOCAL_STORAGE_V4_KEY, JSON.stringify(normalized));
  } catch {
    // Ignore quota errors
  }

  try {
    await writeSaveToIndexedDb(normalized);
  } catch {
    // localStorage fallback already persisted
  }
}

export function exportSaveDataJson(data: SaveDataV4): string {
  const normalized = migrateAndValidateSave(data);
  const envelope: SaveBackupEnvelopeV4 = {
    format: 'rainbow-valley-family-backup',
    schemaVersion: 4,
    exportedAt: Date.now(),
    profileCount: normalized.profileOrder.length,
    data: normalized,
  };
  return JSON.stringify(envelope, null, 2);
}

export function importSaveDataJson(
  jsonString: string,
  options?: { mode?: 'replace' | 'merge'; existing?: SaveDataV4 },
): SaveDataV4 | null {
  try {
    const parsed = JSON.parse(jsonString);
    if (!parsed || typeof parsed !== 'object') return null;
    const migrated = migrateAndValidateSave(parsed);
    if (!validateSaveDataV4(migrated)) return null;
    if (options?.mode === 'merge' && options.existing) {
      return mergeSaveDataV4(options.existing, migrated);
    }
    return migrated;
  } catch {
    return null;
  }
}
