import type { DifficultyTier } from './types';

export interface DifficultyConfig {
  id: DifficultyTier;
  label: string;
  shortLabel: string;
  ageRange: string;
  description: string;
  /** Multiplier for step count / sequence length */
  stepScale: number;
  /** Milliseconds of idle time before a gentle hint appears */
  hintDelayMs: number;
  /** Relative puzzle complexity tier (1 = gentle, 2 = balanced, 3 = brisk) */
  puzzleComplexity: 1 | 2 | 3;
  /** Number of optional bonus objectives per level/round */
  optionalObjectivesCount: number;
  /** Touch/pointer hitbox tolerance multiplier (>= 1.0 is more generous) */
  interactionTolerance: number;
}

export const DIFFICULTY_TIERS: DifficultyTier[] = [
  'little-explorer',
  'magical-helper',
  'master-caretaker',
];

export const DEFAULT_DIFFICULTY_TIER: DifficultyTier = 'little-explorer';

export const DIFFICULTY_CONFIGS: Record<DifficultyTier, DifficultyConfig> = {
  'little-explorer': {
    id: 'little-explorer',
    label: 'Little Explorer',
    shortLabel: 'Explorer',
    ageRange: 'Ages 3–5',
    description: 'Gentle pace, helpful hints, and extra-large touch targets.',
    stepScale: 0.85,
    hintDelayMs: 4000,
    puzzleComplexity: 1,
    optionalObjectivesCount: 0,
    interactionTolerance: 1.35,
  },
  'magical-helper': {
    id: 'magical-helper',
    label: 'Magical Helper',
    shortLabel: 'Helper',
    ageRange: 'Ages 6–8',
    description: 'Lively pace, fun combos, and 1 optional bonus challenge.',
    stepScale: 1.0,
    hintDelayMs: 6500,
    puzzleComplexity: 2,
    optionalObjectivesCount: 1,
    interactionTolerance: 1.05,
  },
  'master-caretaker': {
    id: 'master-caretaker',
    label: 'Master Caretaker',
    shortLabel: 'Master',
    ageRange: 'Ages 9+ & Family',
    description: 'Brisk pace, multi-step patterns, and 2 bonus challenges.',
    stepScale: 1.25,
    hintDelayMs: 10000,
    puzzleComplexity: 3,
    optionalObjectivesCount: 2,
    interactionTolerance: 0.9,
  },
};

export function isValidDifficultyTier(value: unknown): value is DifficultyTier {
  return typeof value === 'string' && DIFFICULTY_TIERS.includes(value as DifficultyTier);
}

export function getDifficultyConfig(tier: DifficultyTier): DifficultyConfig {
  return DIFFICULTY_CONFIGS[tier] ?? DIFFICULTY_CONFIGS[DEFAULT_DIFFICULTY_TIER];
}
