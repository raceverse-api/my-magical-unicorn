export type BuiltInProfileId = 'sarah' | 'kate' | 'liz';
export type CustomProfileId = `p_${string}`;
export type PlayerProfileId = BuiltInProfileId | CustomProfileId;

export type DifficultyTier = 'little-explorer' | 'magical-helper' | 'master-caretaker';

export type ClassicMiniGameId = 'bubbleCatch' | 'butterflyChase' | 'magicalMemory';
export type NewMiniGameId =
  | 'rainbowRace'
  | 'bubbleRescue'
  | 'flowerSorting'
  | 'unicornDanceParty'
  | 'bunnyHopAdventure'
  | 'dragonTreasureHunt';
export type MiniGameId = ClassicMiniGameId | NewMiniGameId;

export type AnimalSpecies = 'unicorn' | 'dinosaur' | 'dragon' | 'bunny' | 'panda' | 'kitten';

export type UnicornPresetId = 'luna' | 'rosie' | 'starlight' | 'sunny' | 'rainbow';

export type AnimalId =
  | UnicornPresetId
  | 'dino'
  | 'dragon'
  | 'bunny'
  | 'panda'
  | 'kitten';

export type HairstyleId =
  | 'flowing'
  | 'royal-curls'
  | 'starlight-fringe'
  | 'braided-crown'
  | 'twinkle-waves';

export type TailStyleId = 'flowing' | 'fluffy' | 'ribbon' | 'sparkle';

export type HairAccessoryId =
  | 'none'
  | 'flower-crown'
  | 'pearl-ribbon'
  | 'star-clip'
  | 'butterfly-bow'
  | 'woven-sun-hat'
  | 'strawberry-bow';

export type NeckAccessoryId =
  | 'none'
  | 'daisy-garland'
  | 'moon-locket'
  | 'rainbow-ribbon'
  | 'carrot-scarf'
  | 'golden-bell-collar'
  | 'cozy-knit-capelet';

export type HornDecorationId = 'none' | 'star-ring' | 'golden-swirl' | 'crystal-sparkle';

export type BunnyEarPositionId =
  | 'upright-alert'
  | 'one-ear-flop'
  | 'double-lop'
  | 'playful-swept';

export type FurPatternId =
  | 'solid'
  | 'dutch-saddle'
  | 'spotted-meadow'
  | 'starry-freckles'
  | 'belted-cream';

export type BunnyTailStyleId = 'cotton-puff' | 'ribbon-puff' | 'starlight-tuft';

export type UnicornExpression =
  | 'happy'
  | 'blinking'
  | 'delighted'
  | 'surprised'
  | 'enjoying'
  | 'sleepy'
  | 'giggling'
  | 'silly'
  | 'shivering';

export type BodyRegion = 'head' | 'neck' | 'body' | 'legs' | 'mane' | 'tail';

export type LevelId = 1 | 2 | 3 | 4 | 5 | 6;

export type GameSceneId =
  | 'profiles'
  | 'title'
  | 'adopt'
  | 'valley'
  | 'levels'
  | 'spa'
  | 'salon'
  | 'stable'
  | 'garden'
  | 'castle'
  | 'minigames'
  | 'photo'
  | 'aalsmeer';

export interface AnimalAppearance {
  bodyColor: string;
  bodyShadeColor: string;
  muzzleColor: string;
  cheekColor: string;
  manePrimary: string;
  maneSecondary: string;
  maneAccent: string;
  tailPrimary: string;
  tailSecondary: string;
  eyeColor: string;
  hornColor: string;
  hornGlow: string;
  hoofColor: string;
  hairstyle: HairstyleId;
  tailStyle: TailStyleId;
  hairAccessory: HairAccessoryId;
  neckAccessory: NeckAccessoryId;
  hornDecoration: HornDecorationId;
  /** Optional V1.1 Clover / Bunny customization fields (safe defaults on legacy V4 saves) */
  earPosition?: BunnyEarPositionId;
  furPattern?: FurPatternId;
  bunnyTailStyle?: BunnyTailStyleId;
}

export type UnicornAppearance = AnimalAppearance;

export interface AnimalPreset {
  id: AnimalId;
  species: AnimalSpecies;
  defaultName: string;
  speciesLabel: string;
  tagline: string;
  personality: string;
  starter: boolean;
  unlockCostStars: number;
  appearance: AnimalAppearance;
}

export interface CareIndicators {
  happiness: number;
  cleanliness: number;
  energy: number;
}

export interface AudioSettings {
  musicVolume: number;
  sfxVolume: number;
  muted: boolean;
}

export interface SpaRegionProgress {
  dirt: number;
  wetness: number;
  soap: number;
  tangle: number;
}

export type SpaStateByRegion = Record<BodyRegion, SpaRegionProgress>;

export type SpaToolId =
  | 'hand'
  | 'shower'
  | 'shampoo'
  | 'sponge'
  | 'towel'
  | 'brush'
  | 'tickle'
  | 'treat'
  | 'accessory';

export type GardenFlowerType = 'rainbow' | 'moon' | 'star' | 'crystal';

export interface GardenPlotState {
  id: number;
  flowerType: GardenFlowerType | null;
  stage: number; // 0 = empty, 1 = seed, 2 = sprout, 3 = full bloom
}

export interface SavedBouquet {
  id: string;
  flowers: string[];
  wrapColor: string;
  ribbonColor: string;
  createdAt: number;
}

export interface AalsmeerProgress {
  pickedFlowers: number;
  savedBouquets: SavedBouquet[];
  canalCompletedCount: number;
  greenhousePlots: GardenPlotState[];
  festivalCount: number;
}

export interface DifficultyRecord {
  bestScore: number;
  bestStars: number; // 0..3 mastery stars earned on this tier
  playsCount: number;
  completionsCount: number;
  bestStreak: number;
  bestTimeMs: number | null;
  achievedAt: number | null;
}

export interface MiniGameProfileRecord {
  byDifficulty: Record<DifficultyTier, DifficultyRecord>;
  lastPlayedDifficulty: DifficultyTier;
  personalBestCount: number;
}

export interface DailyRewardTracker {
  dateKey: string; // local YYYY-MM-DD
  completionsByGame: Partial<Record<MiniGameId, number>>;
  pbBonusClaimedKeys: string[];
  recentRoundNonces: string[];
}

export interface PlayerProfileDataV3 {
  id: BuiltInProfileId;
  displayName: string;
  avatarAccent: string;
  hasAdopted: boolean;
  selectedAnimalId: AnimalId;
  animalNames: Record<AnimalId, string>;
  unlockedAnimals: AnimalId[];
  customizations: Record<AnimalId, AnimalAppearance>;
  care: CareIndicators;
  stars: number;
  petals: number;
  spaCompletedCount: number;
  completedLevels: LevelId[];
  levelBestStars: Partial<Record<LevelId, number>>;
  unlockedDecorations: string[];
  gardenPlots: GardenPlotState[];
  castleFoundItems: string[];
  castleDecor: Record<string, string>;
  miniGameBestScores: {
    bubbleCatch: number;
    butterflyChase: number;
    magicalMemory: number;
  };
  aalsmeer: AalsmeerProgress;
  settings: AudioSettings;
}

export interface PlayerProfileDataV4 extends Omit<PlayerProfileDataV3, 'id'> {
  id: PlayerProfileId;
  isBuiltIn: boolean;
  avatarAnimalId: AnimalId;
  createdAt: number;
  lastPlayedAt: number;
  preferredDifficulty: DifficultyTier;
  miniGameRecords: Record<MiniGameId, MiniGameProfileRecord>;
  miniGameAchievements: string[];
  dailyRewards: DailyRewardTracker;
}

export type PlayerProfileData = PlayerProfileDataV4;

export interface SaveDataV4 {
  schemaVersion: 4;
  updatedAt: number;
  activeProfileId: PlayerProfileId | null;
  profileOrder: PlayerProfileId[];
  profiles: Record<PlayerProfileId, PlayerProfileDataV4>;
}

export interface SaveBackupEnvelopeV4 {
  format: 'rainbow-valley-family-backup';
  schemaVersion: 4;
  exportedAt: number;
  profileCount: number;
  data: SaveDataV4;
}

export interface SaveDataV3 {
  schemaVersion: 3;
  updatedAt: number;
  activeProfileId: BuiltInProfileId | null;
  profiles: Record<BuiltInProfileId, PlayerProfileDataV3>;
}

export interface SaveDataV2 {
  schemaVersion: 2;
  updatedAt: number;
  activeProfileId: BuiltInProfileId | null;
  profiles: Record<BuiltInProfileId, Partial<PlayerProfileDataV3>>;
}

export interface SaveDataV1 {
  schemaVersion: 1;
  updatedAt: number;
  hasAdopted: boolean;
  selectedUnicornId: UnicornPresetId;
  unicornNames: Record<UnicornPresetId, string>;
  unlockedUnicorns: UnicornPresetId[];
  customizations: Record<UnicornPresetId, Partial<AnimalAppearance>>;
  care: CareIndicators;
  stars: number;
  petals: number;
  spaCompletedCount: number;
  unlockedDecorations: string[];
  settings: AudioSettings;
}

export type SaveData = SaveDataV4;
