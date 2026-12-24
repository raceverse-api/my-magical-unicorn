import type { DifficultyTier, MiniGameId, PlayerProfileDataV4 } from '@/data/types';
import { ALL_MINI_GAME_IDS, recordMiniGameResult } from './leaderboardEngine';

let nonceSeq = 0;

export function createRoundNonce(gameId: MiniGameId, difficulty: DifficultyTier): string {
  nonceSeq += 1;
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(16).slice(2, 10);
  return `round_${gameId}_${difficulty}_${Date.now().toString(36)}_${nonceSeq}_${rand}`;
}

function getLocalDateKey(nowMs: number): string {
  const d = new Date(nowMs);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const BASE_DAILY_STARS_BY_TIER: Record<DifficultyTier, number> = {
  'little-explorer': 3,
  'magical-helper': 4,
  'master-caretaker': 5,
};

export interface EvaluateRoundRewardInput {
  roundNonce: string;
  gameId: MiniGameId;
  difficulty: DifficultyTier;
  score: number;
  streak?: number;
  durationMs?: number;
  unlockedAchievements?: string[];
  bonusPetals?: number;
  now?: number;
}

export interface EvaluateRoundRewardOutcome {
  accepted: boolean;
  duplicate: boolean;
  profile: PlayerProfileDataV4;
  starsAwarded: number;
  baseStars: number;
  pbBonusStars: number;
  achievementBonusStars: number;
  isNewPersonalBest: boolean;
  previousBestScore: number;
  newlyUnlockedAchievements: string[];
}

/**
 * Deterministic anti-farming & duplicate-submission reward guard.
 * - Rejects duplicate roundNonces synchronously (prevents double-tap / replay exploits).
 * - Grants full tier stars (3/4/5★) for first 3 completions of a game per day,
 *   then +1 Cheer Star (joyful, non-punitive anti-farming).
 * - Grants +2★ Personal Best bonus once per (gameId, difficulty) per day when beating a prior non-zero best.
 * - Grants +3★ one-time bonus per newly unlocked achievement.
 */
export function evaluateRoundReward(
  profile: PlayerProfileDataV4,
  input: EvaluateRoundRewardInput,
): EvaluateRoundRewardOutcome {
  const now = input.now ?? Date.now();
  const dateKey = getLocalDateKey(now);

  // Reset daily counters on calendar-day rollover while preserving recent round nonces
  const currentDaily =
    profile.dailyRewards.dateKey === dateKey
      ? profile.dailyRewards
      : {
          dateKey,
          completionsByGame: {},
          pbBonusClaimedKeys: [],
          recentRoundNonces: profile.dailyRewards.recentRoundNonces.slice(-20),
        };

  if (currentDaily.recentRoundNonces.includes(input.roundNonce)) {
    const prevBest =
      profile.miniGameRecords[input.gameId]?.byDifficulty[input.difficulty]?.bestScore ?? 0;
    return {
      accepted: false,
      duplicate: true,
      profile,
      starsAwarded: 0,
      baseStars: 0,
      pbBonusStars: 0,
      achievementBonusStars: 0,
      isNewPersonalBest: false,
      previousBestScore: prevBest,
      newlyUnlockedAchievements: [],
    };
  }

  // Record score into leaderboardEngine
  const recordOutcome = recordMiniGameResult(profile, {
    gameId: input.gameId,
    difficulty: input.difficulty,
    score: input.score,
    streak: input.streak,
    durationMs: input.durationMs ?? null,
    completed: true,
    unlockedAchievements: input.unlockedAchievements,
    now,
  });

  // Check cross-game achievements (All-Star Explorer & Rising Star)
  const extraAchievements: string[] = [];
  const nextProfRecs = recordOutcome.profile.miniGameRecords;
  const all9Played = ALL_MINI_GAME_IDS.every((gid) => {
    const r = nextProfRecs[gid];
    if (!r) return false;
    return Object.values(r.byDifficulty).some((d) => d.completionsCount > 0 || d.bestScore > 0);
  });
  if (all9Played) extraAchievements.push('all-star-explorer');

  const totalPbs = ALL_MINI_GAME_IDS.reduce(
    (sum, gid) => sum + (nextProfRecs[gid]?.personalBestCount ?? 0),
    0,
  );
  if (totalPbs >= 5) extraAchievements.push('rising-star');

  const existingAch = new Set(profile.miniGameAchievements);
  const candidateAch = Array.from(
    new Set([...(input.unlockedAchievements ?? []), ...extraAchievements]),
  );
  const newlyUnlockedAchievements = candidateAch.filter((id) => !existingAch.has(id));

  // Daily star calculation
  const priorCountToday = currentDaily.completionsByGame[input.gameId] ?? 0;
  const baseStars = priorCountToday < 3 ? BASE_DAILY_STARS_BY_TIER[input.difficulty] : 1;

  const pbKey = `${input.gameId}:${input.difficulty}`;
  const eligibleForPbBonus =
    recordOutcome.isNewPersonalBest &&
    recordOutcome.previousBestScore > 0 &&
    !currentDaily.pbBonusClaimedKeys.includes(pbKey);
  const pbBonusStars = eligibleForPbBonus ? 2 : 0;

  const achievementBonusStars = newlyUnlockedAchievements.length * 3;
  const starsAwarded = baseStars + pbBonusStars + achievementBonusStars;

  const nextDaily = {
    dateKey,
    completionsByGame: {
      ...currentDaily.completionsByGame,
      [input.gameId]: priorCountToday + 1,
    },
    pbBonusClaimedKeys: eligibleForPbBonus
      ? [...currentDaily.pbBonusClaimedKeys, pbKey]
      : currentDaily.pbBonusClaimedKeys,
    recentRoundNonces: [...currentDaily.recentRoundNonces, input.roundNonce].slice(-20),
  };

  const finalAchievements = Array.from(
    new Set([...recordOutcome.profile.miniGameAchievements, ...newlyUnlockedAchievements]),
  );

  const finalProfile: PlayerProfileDataV4 = {
    ...recordOutcome.profile,
    stars: recordOutcome.profile.stars + starsAwarded,
    petals: recordOutcome.profile.petals + Math.max(0, Math.floor(input.bonusPetals ?? 0)),
    miniGameAchievements: finalAchievements,
    dailyRewards: nextDaily,
  };

  return {
    accepted: true,
    duplicate: false,
    profile: finalProfile,
    starsAwarded,
    baseStars,
    pbBonusStars,
    achievementBonusStars,
    isNewPersonalBest: recordOutcome.isNewPersonalBest,
    previousBestScore: recordOutcome.previousBestScore,
    newlyUnlockedAchievements,
  };
}
