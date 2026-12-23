export type PlayerProfileId = 'sarah' | 'kate' | 'liz';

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
  | 'butterfly-bow';

export type NeckAccessoryId = 'none' | 'daisy-garland' | 'moon-locket' | 'rainbow-ribbon';

export type HornDecorationId = 'none' | 'star-ring' | 'golden-swirl' | 'crystal-sparkle';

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
  | 'photo';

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
}

/** Alias kept for backwards compatibility with Phase 1/2 imports */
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
  happiness: number; // 0..100
  cleanliness: number; // 0..100
  energy: number; // 0..100
}

export interface AudioSettings {
  musicVolume: number; // 0..1
  sfxVolume: number; // 0..1
  muted: boolean;
}

export interface SpaRegionProgress {
  dirt: number; // 0..1 (1 = dirty, 0 = clean)
  wetness: number; // 0..1
  soap: number; // 0..1
  tangle: number; // 0..1 (mane/fur/tail)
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

export interface PlayerProfileData {
  id: PlayerProfileId;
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
  settings: AudioSettings;
}

export interface SaveDataV2 {
  schemaVersion: 2;
  updatedAt: number;
  activeProfileId: PlayerProfileId | null;
  profiles: Record<PlayerProfileId, PlayerProfileData>;
}

/** Legacy V1 save shape preserved for migration */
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

export type SaveData = SaveDataV2;
