export type UnicornPresetId = 'luna' | 'rosie' | 'starlight' | 'sunny' | 'rainbow';

export type HairstyleId =
  | 'flowing'
  | 'royal-curls'
  | 'starlight-fringe'
  | 'braided-crown'
  | 'twinkle-waves';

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
  | 'sleepy';

export type BodyRegion = 'head' | 'neck' | 'body' | 'legs' | 'mane' | 'tail';

export type GameSceneId =
  | 'title'
  | 'adopt'
  | 'valley'
  | 'spa'
  | 'salon'
  | 'stable'
  | 'garden'
  | 'castle'
  | 'minigames'
  | 'photo';

export interface UnicornAppearance {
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
  hairAccessory: HairAccessoryId;
  neckAccessory: NeckAccessoryId;
  hornDecoration: HornDecorationId;
}

export interface UnicornPreset {
  id: UnicornPresetId;
  defaultName: string;
  tagline: string;
  personality: string;
  starter: boolean;
  unlockCostStars: number;
  appearance: UnicornAppearance;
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
  tangle: number; // 0..1 (primarily mane & tail)
}

export type SpaStateByRegion = Record<BodyRegion, SpaRegionProgress>;

export interface SaveDataV1 {
  schemaVersion: 1;
  updatedAt: number;
  hasAdopted: boolean;
  selectedUnicornId: UnicornPresetId;
  unicornNames: Record<UnicornPresetId, string>;
  unlockedUnicorns: UnicornPresetId[];
  customizations: Record<UnicornPresetId, UnicornAppearance>;
  care: CareIndicators;
  stars: number;
  petals: number;
  spaCompletedCount: number;
  unlockedDecorations: string[];
  gardenSlots: Array<{ id: number; flowerType: string | null; stage: number }>;
  castleLayout: Record<string, string>;
  settings: AudioSettings;
}

export type SaveData = SaveDataV1;
