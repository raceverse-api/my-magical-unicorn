import type {
  ClassicMiniGameId,
  DifficultyRecord,
  DifficultyTier,
  MiniGameId,
  MiniGameProfileRecord,
  PlayerProfileDataV4,
  PlayerProfileId,
  SaveDataV4,
} from '@/data/types';
import { ANIMAL_PRESETS } from '@/data/animals';
import { DEFAULT_DIFFICULTY_TIER, DIFFICULTY_TIERS } from '@/data/difficulty';

export const CLASSIC_MINI_GAME_IDS: ClassicMiniGameId[] = [
  'bubbleCatch',
  'butterflyChase',
  'magicalMemory',
];

export const ALL_MINI_GAME_IDS: MiniGameId[] = [
  'bubbleCatch',
  'butterflyChase',
  'magicalMemory',
  'rainbowRace',
  'bubbleRescue',
  'flowerSorting',
  'unicornDanceParty',
  'bunnyHopAdventure',
  'dragonTreasureHunt',
];

export interface MiniGameScoringDefinition {
  id: MiniGameId;
  title: string;
  metricUnit: string;
  /** true when higher score is better (default true) */
  higherIsBetter: boolean;
  /** Optional star threshold helper for 1/2/3 mastery stars */
  starThresholds: Record<DifficultyTier, [number, number, number]>;
}

const SCORING_REGISTRY = new Map<MiniGameId, MiniGameScoringDefinition>();

export function registerMiniGameScoring(def: MiniGameScoringDefinition): void {
  SCORING_REGISTRY.set(def.id, def);
}

export function getMiniGameScoring(id: MiniGameId): MiniGameScoringDefinition | undefined {
  return SCORING_REGISTRY.get(id);
}

export function listRegisteredMiniGameScoring(): MiniGameScoringDefinition[] {
  return Array.from(SCORING_REGISTRY.values());
}

// Register the 3 classic V1 mini-games + 6 V1.1 mini-game slots
const DEFAULT_SCORING_DEFS: MiniGameScoringDefinition[] = [
  {
    id: 'bubbleCatch',
    title: 'Bubble Catch',
    metricUnit: 'bubbles',
    higherIsBetter: true,
    starThresholds: {
      'little-explorer': [5, 8, 10],
      'magical-helper': [8, 12, 16],
      'master-caretaker': [12, 16, 22],
    },
  },
  {
    id: 'butterflyChase',
    title: 'Butterfly Chase',
    metricUnit: 'butterflies',
    higherIsBetter: true,
    starThresholds: {
      'little-explorer': [5, 7, 10],
      'magical-helper': [8, 11, 15],
      'master-caretaker': [10, 15, 20],
    },
  },
  {
    id: 'magicalMemory',
    title: 'Magical Memory',
    metricUnit: 'score',
    higherIsBetter: true,
    starThresholds: {
      'little-explorer': [50, 75, 95],
      'magical-helper': [65, 85, 100],
      'master-caretaker': [75, 90, 100],
    },
  },
  {
    id: 'rainbowRace',
    title: 'Rainbow Race',
    metricUnit: 'pts',
    higherIsBetter: true,
    starThresholds: {
      'little-explorer': [100, 180, 260],
      'magical-helper': [160, 260, 360],
      'master-caretaker': [220, 340, 460],
    },
  },
  {
    id: 'bubbleRescue',
    title: 'Magical Bubble Rescue',
    metricUnit: 'pts',
    higherIsBetter: true,
    starThresholds: {
      'little-explorer': [80, 150, 220],
      'magical-helper': [140, 240, 340],
      'master-caretaker': [200, 320, 440],
    },
  },
  {
    id: 'flowerSorting',
    title: 'Flower Sorting',
    metricUnit: 'bouquets',
    higherIsBetter: true,
    starThresholds: {
      'little-explorer': [6, 10, 14],
      'magical-helper': [10, 16, 22],
      'master-caretaker': [14, 22, 30],
    },
  },
  {
    id: 'unicornDanceParty',
    title: 'Unicorn Dance Party',
    metricUnit: 'pts',
    higherIsBetter: true,
    starThresholds: {
      'little-explorer': [80, 140, 200],
      'magical-helper': [140, 220, 300],
      'master-caretaker': [200, 300, 420],
    },
  },
  {
    id: 'bunnyHopAdventure',
    title: 'Bunny Hop Adventure',
    metricUnit: 'pts',
    higherIsBetter: true,
    starThresholds: {
      'little-explorer': [80, 150, 220],
      'magical-helper': [140, 240, 340],
      'master-caretaker': [200, 320, 440],
    },
  },
  {
    id: 'dragonTreasureHunt',
    title: 'Dragon Treasure Hunt',
    metricUnit: 'gems',
    higherIsBetter: true,
    starThresholds: {
      'little-explorer': [5, 8, 12],
      'magical-helper': [8, 12, 16],
      'master-caretaker': [12, 16, 22],
    },
  },
];

for (const def of DEFAULT_SCORING_DEFS) {
  registerMiniGameScoring(def);
}

export function createEmptyDifficultyRecord(): DifficultyRecord {
  return {
    bestScore: 0,
    bestStars: 0,
    playsCount: 0,
    completionsCount: 0,
    bestStreak: 0,
    bestTimeMs: null,
    achievedAt: null,
  };
}

export function createEmptyMiniGameProfileRecord(): MiniGameProfileRecord {
  return {
    byDifficulty: {
      'little-explorer': createEmptyDifficultyRecord(),
      'magical-helper': createEmptyDifficultyRecord(),
      'master-caretaker': createEmptyDifficultyRecord(),
    },
    lastPlayedDifficulty: DEFAULT_DIFFICULTY_TIER,
    personalBestCount: 0,
  };
}

export function createEmptyAllMiniGameRecords(): Record<MiniGameId, MiniGameProfileRecord> {
  const out = {} as Record<MiniGameId, MiniGameProfileRecord>;
  for (const gameId of ALL_MINI_GAME_IDS) {
    out[gameId] = createEmptyMiniGameProfileRecord();
  }
  return out;
}

export interface FamilyMasteryBreakdown {
  /** 0..1000 overall Family Mastery Score */
  score: number;
  totalMasteryStars: number;
  maxMasteryStars: number;
  achievementsCount: number;
  gamesPlayedCount: number;
  personalBestsCount: number;
}

export const TOTAL_MASTERY_STAR_CAP = 27; // 9 games * 3 stars
export const TOTAL_ACHIEVEMENT_CAP = 18;
export const TOTAL_GAMES_VARIETY_CAP = 9;
export const PERSONAL_BEST_GROWTH_CAP = 10;

/**
 * Pure Family Mastery Score (FMS, 0..1000):
 * - 45% Best-tier mastery stars across 9 mini-games (max 27 stars)
 * - 35% Unlocked mini-game achievements (max 18)
 * - 10% Variety explorer bonus (unique games played, max 9)
 * - 10% Growth & personal bests (max 10)
 */
export function computeFamilyMasteryScore(profile: PlayerProfileDataV4): FamilyMasteryBreakdown {
  let totalMasteryStars = 0;
  let gamesPlayedCount = 0;
  let personalBestsCount = 0;

  for (const gameId of ALL_MINI_GAME_IDS) {
    const rec = profile.miniGameRecords[gameId];
    if (!rec) continue;
    let bestGameStars = 0;
    let played = false;
    for (const tier of DIFFICULTY_TIERS) {
      const d = rec.byDifficulty[tier];
      if (!d) continue;
      if (d.bestStars > bestGameStars) bestGameStars = d.bestStars;
      if (d.playsCount > 0 || d.completionsCount > 0 || d.bestScore > 0) {
        played = true;
      }
    }
    totalMasteryStars += Math.min(3, bestGameStars);
    if (played) gamesPlayedCount += 1;
    personalBestsCount += Math.max(0, rec.personalBestCount);
  }

  const achievementsCount = new Set(profile.miniGameAchievements).size;

  const starsPart =
    Math.min(1, totalMasteryStars / TOTAL_MASTERY_STAR_CAP) * 450;
  const achievementsPart =
    Math.min(1, achievementsCount / TOTAL_ACHIEVEMENT_CAP) * 350;
  const varietyPart =
    Math.min(1, gamesPlayedCount / TOTAL_GAMES_VARIETY_CAP) * 100;
  const growthPart =
    Math.min(1, personalBestsCount / PERSONAL_BEST_GROWTH_CAP) * 100;

  return {
    score: Math.round(starsPart + achievementsPart + varietyPart + growthPart),
    totalMasteryStars,
    maxMasteryStars: TOTAL_MASTERY_STAR_CAP,
    achievementsCount,
    gamesPlayedCount,
    personalBestsCount,
  };
}

export interface GameLeaderboardEntry {
  rank: number;
  profileId: PlayerProfileId;
  displayName: string;
  disambiguatedLabel: string;
  avatarAnimalId: PlayerProfileDataV4['avatarAnimalId'];
  avatarAccent: string;
  bestScore: number;
  bestStars: number;
  completionsCount: number;
  achievedAt: number | null;
}

export interface FamilyLeaderboardEntry {
  rank: number;
  profileId: PlayerProfileId;
  displayName: string;
  disambiguatedLabel: string;
  avatarAnimalId: PlayerProfileDataV4['avatarAnimalId'];
  avatarAccent: string;
  mastery: FamilyMasteryBreakdown;
}

function buildDisambiguatedNameMap(
  profiles: PlayerProfileDataV4[],
): Map<PlayerProfileId, string> {
  const counts = new Map<string, number>();
  for (const p of profiles) {
    const key = p.displayName.trim().toLowerCase();
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const map = new Map<PlayerProfileId, string>();
  for (const p of profiles) {
    const key = p.displayName.trim().toLowerCase();
    if ((counts.get(key) ?? 0) > 1) {
      const pet = ANIMAL_PRESETS[p.avatarAnimalId]?.defaultName ?? p.avatarAnimalId;
      map.set(p.id, `${p.displayName} · ${pet}`);
    } else {
      map.set(p.id, p.displayName);
    }
  }
  return map;
}

/**
 * Pure per-mini-game, per-difficulty leaderboard selector.
 * Only includes real recorded local scores (never fabricates scores).
 * Equal scores share the same rank.
 */
export function computeGameLeaderboard(
  saveData: SaveDataV4,
  gameId: MiniGameId,
  difficulty: DifficultyTier,
): GameLeaderboardEntry[] {
  const profiles = saveData.profileOrder
    .map((id) => saveData.profiles[id])
    .filter((p): p is PlayerProfileDataV4 => Boolean(p));

  const labelMap = buildDisambiguatedNameMap(profiles);
  const scoring = getMiniGameScoring(gameId);
  const higherIsBetter = scoring ? scoring.higherIsBetter : true;

  const rawEntries = profiles
    .map((profile) => {
      const rec = profile.miniGameRecords[gameId]?.byDifficulty[difficulty];
      if (!rec || (rec.bestScore <= 0 && rec.completionsCount <= 0)) {
        return null;
      }
      return {
        profileId: profile.id,
        displayName: profile.displayName,
        disambiguatedLabel: labelMap.get(profile.id) ?? profile.displayName,
        avatarAnimalId: profile.avatarAnimalId,
        avatarAccent: profile.avatarAccent,
        bestScore: rec.bestScore,
        bestStars: rec.bestStars,
        completionsCount: rec.completionsCount,
        achievedAt: rec.achievedAt,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  rawEntries.sort((a, b) => {
    if (a.bestScore !== b.bestScore) {
      return higherIsBetter ? b.bestScore - a.bestScore : a.bestScore - b.bestScore;
    }
    if (a.bestStars !== b.bestStars) return b.bestStars - a.bestStars;
    return a.displayName.localeCompare(b.displayName);
  });

  let currentRank = 1;
  return rawEntries.map((entry, idx) => {
    if (idx > 0 && entry.bestScore !== rawEntries[idx - 1].bestScore) {
      currentRank = idx + 1;
    }
    return {
      rank: currentRank,
      ...entry,
    };
  });
}

/**
 * Pure Family Hall of Stars overall ranking using Family Mastery Score.
 * Returns only real profiles from SaveDataV4 (no synthetic players or fake scores).
 */
export function computeFamilyOverallLeaderboard(
  saveData: SaveDataV4,
): FamilyLeaderboardEntry[] {
  const profiles = saveData.profileOrder
    .map((id) => saveData.profiles[id])
    .filter((p): p is PlayerProfileDataV4 => Boolean(p));

  const labelMap = buildDisambiguatedNameMap(profiles);

  const rawEntries = profiles.map((profile) => ({
    profileId: profile.id,
    displayName: profile.displayName,
    disambiguatedLabel: labelMap.get(profile.id) ?? profile.displayName,
    avatarAnimalId: profile.avatarAnimalId,
    avatarAccent: profile.avatarAccent,
    mastery: computeFamilyMasteryScore(profile),
  }));

  rawEntries.sort((a, b) => {
    if (a.mastery.score !== b.mastery.score) {
      return b.mastery.score - a.mastery.score;
    }
    if (a.mastery.totalMasteryStars !== b.mastery.totalMasteryStars) {
      return b.mastery.totalMasteryStars - a.mastery.totalMasteryStars;
    }
    return a.displayName.localeCompare(b.displayName);
  });

  let currentRank = 1;
  return rawEntries.map((entry, idx) => {
    if (idx > 0 && entry.mastery.score !== rawEntries[idx - 1].mastery.score) {
      currentRank = idx + 1;
    }
    return {
      rank: currentRank,
      ...entry,
    };
  });
}

export interface RecordMiniGameInput {
  gameId: MiniGameId;
  difficulty: DifficultyTier;
  score: number;
  starsEarned?: number;
  streak?: number;
  durationMs?: number | null;
  completed?: boolean;
  unlockedAchievements?: string[];
  now?: number;
}

export interface RecordMiniGameOutcome {
  profile: PlayerProfileDataV4;
  isNewPersonalBest: boolean;
  previousBestScore: number;
}

export function calculateMasteryStarsForScore(
  gameId: MiniGameId,
  difficulty: DifficultyTier,
  score: number,
  completed = true,
): number {
  if (!completed || score <= 0) return 0;
  const def = getMiniGameScoring(gameId);
  if (!def) return 1;
  const [t1, t2, t3] = def.starThresholds[difficulty];
  if (score >= t3) return 3;
  if (score >= t2) return 2;
  if (score >= t1) return 1;
  return 1;
}

/**
 * Pure updater that records a completed mini-game round into SaveDataV4
 * per-game & per-difficulty records while keeping legacy miniGameBestScores synced.
 */
export function recordMiniGameResult(
  profile: PlayerProfileDataV4,
  input: RecordMiniGameInput,
): RecordMiniGameOutcome {
  const now = input.now ?? Date.now();
  const completed = input.completed ?? true;
  const cleanScore = Math.max(0, Math.floor(input.score));
  const currentGameRec =
    profile.miniGameRecords[input.gameId] ?? createEmptyMiniGameProfileRecord();
  const prevDiff =
    currentGameRec.byDifficulty[input.difficulty] ?? createEmptyDifficultyRecord();

  const previousBestScore = prevDiff.bestScore;
  const isNewPersonalBest = completed && cleanScore > previousBestScore;
  const computedStars =
    input.starsEarned !== undefined
      ? Math.max(0, Math.min(3, Math.floor(input.starsEarned)))
      : calculateMasteryStarsForScore(input.gameId, input.difficulty, cleanScore, completed);

  const nextDiff: DifficultyRecord = {
    bestScore: isNewPersonalBest ? cleanScore : previousBestScore,
    bestStars: Math.max(prevDiff.bestStars, computedStars),
    playsCount: prevDiff.playsCount + 1,
    completionsCount: prevDiff.completionsCount + (completed ? 1 : 0),
    bestStreak: Math.max(prevDiff.bestStreak, Math.max(0, Math.floor(input.streak ?? 0))),
    bestTimeMs:
      typeof input.durationMs === 'number' && input.durationMs > 0
        ? prevDiff.bestTimeMs === null
          ? Math.floor(input.durationMs)
          : Math.min(prevDiff.bestTimeMs, Math.floor(input.durationMs))
        : prevDiff.bestTimeMs,
    achievedAt: isNewPersonalBest ? now : prevDiff.achievedAt,
  };

  const nextGameRec: MiniGameProfileRecord = {
    byDifficulty: {
      ...currentGameRec.byDifficulty,
      [input.difficulty]: nextDiff,
    },
    lastPlayedDifficulty: input.difficulty,
    personalBestCount:
      currentGameRec.personalBestCount + (isNewPersonalBest && previousBestScore > 0 ? 1 : 0),
  };

  const nextLegacyBest = { ...profile.miniGameBestScores };
  if (
    input.gameId === 'bubbleCatch' ||
    input.gameId === 'butterflyChase' ||
    input.gameId === 'magicalMemory'
  ) {
    nextLegacyBest[input.gameId] = Math.max(nextLegacyBest[input.gameId], cleanScore);
  }

  const nextAchievements = input.unlockedAchievements?.length
    ? Array.from(new Set([...profile.miniGameAchievements, ...input.unlockedAchievements]))
    : profile.miniGameAchievements;

  return {
    profile: {
      ...profile,
      lastPlayedAt: now,
      miniGameBestScores: nextLegacyBest,
      miniGameRecords: {
        ...profile.miniGameRecords,
        [input.gameId]: nextGameRec,
      },
      miniGameAchievements: nextAchievements,
    },
    isNewPersonalBest,
    previousBestScore,
  };
}
