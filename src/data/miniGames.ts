import type { DifficultyTier, MiniGameId } from './types';

export interface MiniGameCatalogItem {
  id: MiniGameId;
  title: string;
  shortTitle: string;
  tagline: string;
  isNew: boolean;
  metricUnit: string;
  bannerGradient: string;
  accentColor: string;
  achievementId: string;
  achievementTitle: string;
}

export const MINI_GAME_CATALOG: MiniGameCatalogItem[] = [
  {
    id: 'rainbowRace',
    title: 'Rainbow Race',
    shortTitle: 'Rainbow Race',
    tagline: 'Gallop across the cloud bridge & collect Star Rings!',
    isNew: true,
    metricUnit: 'pts',
    bannerGradient: 'linear-gradient(135deg, #ffd1e8 0%, #ffe8a3 52%, #b8e8ff 100%)',
    accentColor: '#ff5d9e',
    achievementId: 'rainbow-dash',
    achievementTitle: 'Rainbow Dash',
  },
  {
    id: 'bubbleRescue',
    title: 'Magical Bubble Rescue',
    shortTitle: 'Bubble Rescue',
    tagline: 'Chain-pop shimmering bubbles to rescue tiny treasures!',
    isNew: true,
    metricUnit: 'pts',
    bannerGradient: 'linear-gradient(135deg, #b8f2ff 0%, #d8c8ff 55%, #ffd6ec 100%)',
    accentColor: '#36b7e8',
    achievementId: 'bubble-alchemist',
    achievementTitle: 'Bubble Alchemist',
  },
  {
    id: 'flowerSorting',
    title: 'Flower Sorting Challenge',
    shortTitle: 'Flower Sorting',
    tagline: 'Sort Aalsmeer tulips & blossoms into matching baskets!',
    isNew: true,
    metricUnit: 'pts',
    bannerGradient: 'linear-gradient(135deg, #d7f7c8 0%, #fff0b8 52%, #ffc9de 100%)',
    accentColor: '#48b878',
    achievementId: 'aalsmeer-florist',
    achievementTitle: 'Aalsmeer Florist',
  },
  {
    id: 'unicornDanceParty',
    title: 'Unicorn Dance Party',
    shortTitle: 'Dance Party',
    tagline: 'Watch the glowing musical pads and repeat the melody!',
    isNew: true,
    metricUnit: 'pts',
    bannerGradient: 'linear-gradient(135deg, #dec6ff 0%, #ffb8de 55%, #ffe299 100%)',
    accentColor: '#9b64f0',
    achievementId: 'melody-maestro',
    achievementTitle: 'Melody Maestro',
  },
  {
    id: 'bunnyHopAdventure',
    title: 'Bunny Hop Adventure',
    shortTitle: 'Bunny Hop',
    tagline: 'Short Hop or Big Hop across lily pads to the picnic!',
    isNew: true,
    metricUnit: 'pts',
    bannerGradient: 'linear-gradient(135deg, #c9f5d8 0%, #c8e9ff 55%, #ffe5b8 100%)',
    accentColor: '#f09438',
    achievementId: 'cloud-hopper',
    achievementTitle: 'Cloud Hopper',
  },
  {
    id: 'dragonTreasureHunt',
    title: 'Dragon Treasure Hunt',
    shortTitle: 'Treasure Hunt',
    tagline: 'Follow crystal warmth clues to uncover hidden gems!',
    isNew: true,
    metricUnit: 'pts',
    bannerGradient: 'linear-gradient(135deg, #d2d4ff 0%, #f3c8ff 52%, #ffe0a8 100%)',
    accentColor: '#7b68ee',
    achievementId: 'crystal-detective',
    achievementTitle: 'Crystal Detective',
  },
  {
    id: 'bubbleCatch',
    title: 'Bubble Catch',
    shortTitle: 'Bubble Catch',
    tagline: 'Tap floating rainbow bubbles before they drift away!',
    isNew: false,
    metricUnit: 'bubbles',
    bannerGradient: 'linear-gradient(135deg, #c2f0ff 0%, #e4d4ff 100%)',
    accentColor: '#46c8e8',
    achievementId: 'bubble-pop-pro',
    achievementTitle: 'Bubble Pop Pro',
  },
  {
    id: 'butterflyChase',
    title: 'Butterfly Chase',
    shortTitle: 'Butterfly Chase',
    tagline: 'Catch fluttering valley butterflies in the sunlit meadow!',
    isNew: false,
    metricUnit: 'butterflies',
    bannerGradient: 'linear-gradient(135deg, #ffe3f0 0%, #fff0ba 100%)',
    accentColor: '#ff7eb8',
    achievementId: 'meadow-chaser',
    achievementTitle: 'Meadow Chaser',
  },
  {
    id: 'magicalMemory',
    title: 'Magical Memory',
    shortTitle: 'Magical Memory',
    tagline: 'Flip enchanted cards and match all unicorn pairs!',
    isNew: false,
    metricUnit: 'cards',
    bannerGradient: 'linear-gradient(135deg, #e7d8ff 0%, #ffdce8 100%)',
    accentColor: '#a685ff',
    achievementId: 'memory-spark',
    achievementTitle: 'Memory Spark',
  },
];

export const MINI_GAME_BY_ID: Record<MiniGameId, MiniGameCatalogItem> = Object.fromEntries(
  MINI_GAME_CATALOG.map((item) => [item.id, item]),
) as Record<MiniGameId, MiniGameCatalogItem>;

export const ACHIEVEMENT_LABELS: Record<string, string> = {
  'rainbow-dash': 'Rainbow Dash',
  'bubble-alchemist': 'Bubble Alchemist',
  'aalsmeer-florist': 'Aalsmeer Florist',
  'melody-maestro': 'Melody Maestro',
  'cloud-hopper': 'Cloud Hopper',
  'crystal-detective': 'Crystal Detective',
  'bubble-pop-pro': 'Bubble Pop Pro',
  'meadow-chaser': 'Meadow Chaser',
  'memory-spark': 'Memory Spark',
  'all-star-explorer': 'All-Star Explorer',
  'rising-star': 'Rising Star',
};

export interface MiniGameRoundSubmission {
  roundNonce: string;
  gameId: MiniGameId;
  difficulty: DifficultyTier;
  score: number;
  streak?: number;
  durationMs?: number;
  unlockedAchievements?: string[];
  bonusPetals?: number;
}
