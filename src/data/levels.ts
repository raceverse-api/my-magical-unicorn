import type { AnimalId, LevelId } from './types';

export interface LevelGoalConfig {
  leavesCount: number;
  initialDirt: number; // 0.6..1.0
  requireFullBath: boolean; // wet, soap, scrub, rinse, dry, brush
  bubblesToPop: number;
  requireAccessory: boolean;
  treatsToFeed: number;
  requirePlayfulInteraction: boolean; // tickle / belly rub / nose boop
}

export interface SpaLevelDefinition {
  id: LevelId;
  title: string;
  subtitle: string;
  description: string;
  rewardStars: number;
  featuredAnimalId?: AnimalId;
  accentColor: string;
  goals: LevelGoalConfig;
}

export const SPA_LEVELS: SpaLevelDefinition[] = [
  {
    id: 1,
    title: 'First Bath',
    subtitle: 'Level 1',
    description: 'Pick off the leaves, wash with soap & sponge, rinse, dry, and brush!',
    rewardStars: 5,
    accentColor: '#46c8e8',
    goals: {
      leavesCount: 3,
      initialDirt: 0.75,
      requireFullBath: true,
      bubblesToPop: 0,
      requireAccessory: false,
      treatsToFeed: 0,
      requirePlayfulInteraction: false,
    },
  },
  {
    id: 2,
    title: 'Muddy Adventure',
    subtitle: 'Level 2',
    description: 'Extra muddy from playing in the meadow! Clear 5 leaves and scrub every spot clean.',
    rewardStars: 7,
    accentColor: '#f39c4b',
    goals: {
      leavesCount: 5,
      initialDirt: 1.0,
      requireFullBath: true,
      bubblesToPop: 0,
      requireAccessory: false,
      treatsToFeed: 0,
      requirePlayfulInteraction: false,
    },
  },
  {
    id: 3,
    title: 'Bubble Party',
    subtitle: 'Level 3',
    description: 'Lather up a fluffy bubble bath, pop 5 floating bubbles, then rinse and dry!',
    rewardStars: 8,
    accentColor: '#7c5ce6',
    goals: {
      leavesCount: 3,
      initialDirt: 0.8,
      requireFullBath: true,
      bubblesToPop: 5,
      requireAccessory: false,
      treatsToFeed: 0,
      requirePlayfulInteraction: false,
    },
  },
  {
    id: 4,
    title: 'Royal Makeover',
    subtitle: 'Level 4',
    description: 'Give a sparkling bath, brush the mane, and add a royal bow or flower crown!',
    rewardStars: 10,
    accentColor: '#ff6ea8',
    goals: {
      leavesCount: 3,
      initialDirt: 0.75,
      requireFullBath: true,
      bubblesToPop: 0,
      requireAccessory: true,
      treatsToFeed: 0,
      requirePlayfulInteraction: false,
    },
  },
  {
    id: 5,
    title: 'Dinosaur Disaster',
    subtitle: 'Level 5',
    description: 'Wash silly Baby Dinosaur Barnaby, pop 3 bubble sneezes, and toss him a yummy treat!',
    rewardStars: 12,
    featuredAnimalId: 'dino',
    accentColor: '#49c68d',
    goals: {
      leavesCount: 5,
      initialDirt: 0.95,
      requireFullBath: true,
      bubblesToPop: 3,
      requireAccessory: false,
      treatsToFeed: 1,
      requirePlayfulInteraction: true,
    },
  },
  {
    id: 6,
    title: 'Magical Spa Day',
    subtitle: 'Level 6',
    description: 'The ultimate spa day: full wash, pop 4 bubbles, tickle & treat, and add a sparkle accessory!',
    rewardStars: 15,
    accentColor: '#ffb838',
    goals: {
      leavesCount: 4,
      initialDirt: 0.9,
      requireFullBath: true,
      bubblesToPop: 4,
      requireAccessory: true,
      treatsToFeed: 1,
      requirePlayfulInteraction: true,
    },
  },
];

export function getLevelById(id: LevelId): SpaLevelDefinition {
  return SPA_LEVELS.find((l) => l.id === id) ?? SPA_LEVELS[0];
}
