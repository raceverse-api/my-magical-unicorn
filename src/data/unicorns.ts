import type { UnicornAppearance, UnicornPreset, UnicornPresetId } from './types';

export const UNICORN_PRESETS: Record<UnicornPresetId, UnicornPreset> = {
  luna: {
    id: 'luna',
    defaultName: 'Luna',
    tagline: 'Dreamy & Gentle',
    personality: 'Loves warm bubbles, starlight, and soft brushing.',
    starter: true,
    unlockCostStars: 0,
    appearance: {
      bodyColor: '#fffafd',
      bodyShadeColor: '#e8dcf5',
      muzzleColor: '#ffedf4',
      cheekColor: '#ff9ec4',
      manePrimary: '#ff8cc6',
      maneSecondary: '#b992ff',
      maneAccent: '#ffd4ec',
      tailPrimary: '#ff8cc6',
      tailSecondary: '#b992ff',
      eyeColor: '#8d5ce6',
      hornColor: '#ffd45c',
      hornGlow: '#fff2a6',
      hoofColor: '#e6b8ff',
      hairstyle: 'flowing',
      hairAccessory: 'none',
      neckAccessory: 'none',
      hornDecoration: 'none',
    },
  },
  rosie: {
    id: 'rosie',
    defaultName: 'Rosie',
    tagline: 'Playful & Sweet',
    personality: 'Admires flower gardens and loves happy bounces.',
    starter: true,
    unlockCostStars: 0,
    appearance: {
      bodyColor: '#ffe8f1',
      bodyShadeColor: '#f5bfd6',
      muzzleColor: '#fff3f8',
      cheekColor: '#ff7bab',
      manePrimary: '#ff5d9e',
      maneSecondary: '#ffa6c9',
      maneAccent: '#ffe0a8',
      tailPrimary: '#ff5d9e',
      tailSecondary: '#ffa6c9',
      eyeColor: '#e05397',
      hornColor: '#ffe082',
      hornGlow: '#fff4c2',
      hoofColor: '#ff9cc4',
      hairstyle: 'royal-curls',
      hairAccessory: 'none',
      neckAccessory: 'none',
      hornDecoration: 'none',
    },
  },
  starlight: {
    id: 'starlight',
    defaultName: 'Starlight',
    tagline: 'Curious & Calm',
    personality: 'Sparkles by the waterfall and loves catching stars.',
    starter: true,
    unlockCostStars: 0,
    appearance: {
      bodyColor: '#eaf6ff',
      bodyShadeColor: '#c3dff7',
      muzzleColor: '#f5fbff',
      cheekColor: '#ff9ec8',
      manePrimary: '#63b8ff',
      maneSecondary: '#c7d8ff',
      maneAccent: '#9bf0ff',
      tailPrimary: '#63b8ff',
      tailSecondary: '#c7d8ff',
      eyeColor: '#3f8cff',
      hornColor: '#e2ecff',
      hornGlow: '#ffffff',
      hoofColor: '#98c7ff',
      hairstyle: 'starlight-fringe',
      hairAccessory: 'none',
      neckAccessory: 'none',
      hornDecoration: 'none',
    },
  },
  sunny: {
    id: 'sunny',
    defaultName: 'Sunny',
    tagline: 'Bright & Cheerful',
    personality: 'Brings golden sunbeams wherever she trots.',
    starter: false,
    unlockCostStars: 15,
    appearance: {
      bodyColor: '#fff7e0',
      bodyShadeColor: '#f3ddad',
      muzzleColor: '#fffbf0',
      cheekColor: '#ff9d8a',
      manePrimary: '#ffb73b',
      maneSecondary: '#ffe066',
      maneAccent: '#ff8da1',
      tailPrimary: '#ffb73b',
      tailSecondary: '#ffe066',
      eyeColor: '#f08c2b',
      hornColor: '#ffd966',
      hornGlow: '#fff6b8',
      hoofColor: '#f7c46c',
      hairstyle: 'twinkle-waves',
      hairAccessory: 'none',
      neckAccessory: 'none',
      hornDecoration: 'none',
    },
  },
  rainbow: {
    id: 'rainbow',
    defaultName: 'Rainbow',
    tagline: 'Magical & Bold',
    personality: 'Leaves shimmering pastel sparkles in the meadow.',
    starter: false,
    unlockCostStars: 30,
    appearance: {
      bodyColor: '#f1e8ff',
      bodyShadeColor: '#d4c0f7',
      muzzleColor: '#faf5ff',
      cheekColor: '#ff96c5',
      manePrimary: '#ff70a6',
      maneSecondary: '#66d2ff',
      maneAccent: '#ffe066',
      tailPrimary: '#ff70a6',
      tailSecondary: '#66d2ff',
      eyeColor: '#7c5ce6',
      hornColor: '#ffdf78',
      hornGlow: '#fff5b8',
      hoofColor: '#b59dff',
      hairstyle: 'braided-crown',
      hairAccessory: 'none',
      neckAccessory: 'none',
      hornDecoration: 'none',
    },
  },
};

export const STARTER_UNICORN_IDS: UnicornPresetId[] = ['luna', 'rosie', 'starlight'];
export const ALL_UNICORN_IDS: UnicornPresetId[] = [
  'luna',
  'rosie',
  'starlight',
  'sunny',
  'rainbow',
];

export const RANDOM_UNICORN_NAMES = [
  'Luna',
  'Rosie',
  'Starlight',
  'Sparkle',
  'Twinkle',
  'Peaches',
  'Clover',
  'Misty',
  'Blossom',
  'Pebbles',
  'Daisy',
  'Aurora',
  'Sugarplum',
  'Willow',
  'Skye',
  'Cupcake',
  'Pearl',
  'Shimmer',
];

export function pickRandomUnicornName(exclude?: string): string {
  const pool = RANDOM_UNICORN_NAMES.filter(
    (name) => name.toLowerCase() !== (exclude ?? '').toLowerCase(),
  );
  return pool[Math.floor(Math.random() * pool.length)] ?? 'Sparkle';
}

export function clonePresetAppearance(id: UnicornPresetId): UnicornAppearance {
  return { ...UNICORN_PRESETS[id].appearance };
}

export interface ValleyLocation {
  id: 'spa' | 'salon' | 'stable' | 'garden' | 'castle' | 'minigames' | 'photo';
  label: string;
  subtitle: string;
  availableInMilestone: boolean;
  /** Normalized position (0..1) on the 1280x800 Rainbow Valley hub */
  x: number;
  y: number;
  accentColor: string;
}

export const VALLEY_LOCATIONS: ValleyLocation[] = [
  {
    id: 'spa',
    label: 'Unicorn Spa',
    subtitle: 'Wash & Sparkle',
    availableInMilestone: true,
    x: 0.14,
    y: 0.56,
    accentColor: '#3ec6e8',
  },
  {
    id: 'salon',
    label: 'Beauty Salon',
    subtitle: 'Mane & Style',
    availableInMilestone: false,
    x: 0.26,
    y: 0.28,
    accentColor: '#ff6ea8',
  },
  {
    id: 'castle',
    label: 'Rainbow Castle',
    subtitle: 'Decorate Home',
    availableInMilestone: false,
    x: 0.62,
    y: 0.22,
    accentColor: '#8d64f0',
  },
  {
    id: 'stable',
    label: 'Cozy Stable',
    subtitle: 'Feed & Care',
    availableInMilestone: false,
    x: 0.84,
    y: 0.45,
    accentColor: '#f39c4b',
  },
  {
    id: 'garden',
    label: 'Magic Garden',
    subtitle: 'Grow Flowers',
    availableInMilestone: false,
    x: 0.84,
    y: 0.77,
    accentColor: '#48c68b',
  },
  {
    id: 'minigames',
    label: 'Mini-Games',
    subtitle: 'Play & Win Stars',
    availableInMilestone: false,
    x: 0.34,
    y: 0.76,
    accentColor: '#ffb838',
  },
  {
    id: 'photo',
    label: 'Photo Studio',
    subtitle: 'Snap a Photo',
    availableInMilestone: false,
    x: 0.61,
    y: 0.76,
    accentColor: '#c06ef2',
  },
];
