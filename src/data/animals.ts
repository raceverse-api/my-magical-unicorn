import type {
  AnimalAppearance,
  AnimalId,
  AnimalPreset,
  BunnyEarPositionId,
  BunnyTailStyleId,
  FurPatternId,
  HairAccessoryId,
  HairstyleId,
  HornDecorationId,
  NeckAccessoryId,
  PlayerProfileId,
  TailStyleId,
} from './types';

export const PLAYER_PROFILES: Array<{
  id: PlayerProfileId;
  displayName: string;
  avatarAccent: string;
  portraitSrc: string;
  defaultAnimal: AnimalId;
}> = [
  {
    id: 'sarah',
    displayName: 'Sarah',
    avatarAccent: '#ff7eb8',
    portraitSrc: './assets/ui/portrait-luna.png',
    defaultAnimal: 'luna',
  },
  {
    id: 'kate',
    displayName: 'Kate',
    avatarAccent: '#a685ff',
    portraitSrc: './assets/ui/portrait-clover.jpg',
    defaultAnimal: 'bunny',
  },
  {
    id: 'liz',
    displayName: 'Liz',
    avatarAccent: '#52d1a0',
    portraitSrc: './assets/ui/portrait-barnaby.jpg',
    defaultAnimal: 'dino',
  },
];

export const ANIMAL_PRESETS: Record<AnimalId, AnimalPreset> = {
  luna: {
    id: 'luna',
    species: 'unicorn',
    defaultName: 'Luna',
    speciesLabel: 'Unicorn',
    tagline: 'Dreamy & Gentle',
    personality: 'Loves warm bubbles, starlight, and soft brushing.',
    starter: true,
    unlockCostStars: 0,
    appearance: {
      bodyColor: '#fffafd',
      bodyShadeColor: '#e6d8f6',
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
      tailStyle: 'flowing',
      hairAccessory: 'none',
      neckAccessory: 'none',
      hornDecoration: 'none',
    },
  },
  rosie: {
    id: 'rosie',
    species: 'unicorn',
    defaultName: 'Rosie',
    speciesLabel: 'Unicorn',
    tagline: 'Playful & Sweet',
    personality: 'Admires flower gardens and loves happy splashes.',
    starter: true,
    unlockCostStars: 0,
    appearance: {
      bodyColor: '#ffeaf3',
      bodyShadeColor: '#f4bcd5',
      muzzleColor: '#fff5f9',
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
      tailStyle: 'ribbon',
      hairAccessory: 'none',
      neckAccessory: 'none',
      hornDecoration: 'none',
    },
  },
  starlight: {
    id: 'starlight',
    species: 'unicorn',
    defaultName: 'Starlight',
    speciesLabel: 'Unicorn',
    tagline: 'Curious & Calm',
    personality: 'Sparkles by the waterfall and loves catching stars.',
    starter: true,
    unlockCostStars: 0,
    appearance: {
      bodyColor: '#edf7ff',
      bodyShadeColor: '#c2def7',
      muzzleColor: '#f6fbff',
      cheekColor: '#ff9ec8',
      manePrimary: '#5cb4ff',
      maneSecondary: '#c4d7ff',
      maneAccent: '#9bf0ff',
      tailPrimary: '#5cb4ff',
      tailSecondary: '#c4d7ff',
      eyeColor: '#3f8cff',
      hornColor: '#e2ecff',
      hornGlow: '#ffffff',
      hoofColor: '#98c7ff',
      hairstyle: 'starlight-fringe',
      tailStyle: 'sparkle',
      hairAccessory: 'none',
      neckAccessory: 'none',
      hornDecoration: 'none',
    },
  },
  sunny: {
    id: 'sunny',
    species: 'unicorn',
    defaultName: 'Sunny',
    speciesLabel: 'Unicorn',
    tagline: 'Bright & Cheerful',
    personality: 'Brings golden sunbeams wherever she trots.',
    starter: false,
    unlockCostStars: 10,
    appearance: {
      bodyColor: '#fff8e3',
      bodyShadeColor: '#f2dba9',
      muzzleColor: '#fffcf2',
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
      tailStyle: 'flowing',
      hairAccessory: 'none',
      neckAccessory: 'none',
      hornDecoration: 'none',
    },
  },
  rainbow: {
    id: 'rainbow',
    species: 'unicorn',
    defaultName: 'Rainbow',
    speciesLabel: 'Unicorn',
    tagline: 'Magical & Bold',
    personality: 'Leaves shimmering pastel sparkles in the meadow.',
    starter: false,
    unlockCostStars: 18,
    appearance: {
      bodyColor: '#f2eaff',
      bodyShadeColor: '#d3bef7',
      muzzleColor: '#faf6ff',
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
      tailStyle: 'sparkle',
      hairAccessory: 'none',
      neckAccessory: 'none',
      hornDecoration: 'none',
    },
  },
  dino: {
    id: 'dino',
    species: 'dinosaur',
    defaultName: 'Barnaby',
    speciesLabel: 'Baby Dinosaur',
    tagline: 'Silly & Bubbly',
    personality: 'Sneezes giant bubbles, wiggles wildly when tickled, and shivers in cold water!',
    starter: true,
    unlockCostStars: 0,
    appearance: {
      bodyColor: '#7be098',
      bodyShadeColor: '#4eb872',
      muzzleColor: '#d7ffd9',
      cheekColor: '#ff90a8',
      manePrimary: '#ffb84d',
      maneSecondary: '#ff7f66',
      maneAccent: '#fff08a',
      tailPrimary: '#7be098',
      tailSecondary: '#ffb84d',
      eyeColor: '#2d9c67',
      hornColor: '#ffd966',
      hornGlow: '#fff4a8',
      hoofColor: '#56b576',
      hairstyle: 'flowing',
      tailStyle: 'fluffy',
      hairAccessory: 'none',
      neckAccessory: 'none',
      hornDecoration: 'none',
    },
  },
  dragon: {
    id: 'dragon',
    species: 'dragon',
    defaultName: 'Ember',
    speciesLabel: 'Baby Dragon',
    tagline: 'Sparkly & Cozy',
    personality: 'Flutters tiny pastel wings and puffs shimmering rainbow sparks.',
    starter: true,
    unlockCostStars: 0,
    appearance: {
      bodyColor: '#b59cff',
      bodyShadeColor: '#8669db',
      muzzleColor: '#ede4ff',
      cheekColor: '#ff8ac0',
      manePrimary: '#ff78b4',
      maneSecondary: '#ffd166',
      maneAccent: '#90f2ff',
      tailPrimary: '#b59cff',
      tailSecondary: '#ff78b4',
      eyeColor: '#ff8a3d',
      hornColor: '#ffd978',
      hornGlow: '#fff3b8',
      hoofColor: '#9174e8',
      hairstyle: 'starlight-fringe',
      tailStyle: 'sparkle',
      hairAccessory: 'none',
      neckAccessory: 'none',
      hornDecoration: 'none',
    },
  },
  bunny: {
    id: 'bunny',
    species: 'bunny',
    defaultName: 'Clover',
    speciesLabel: 'Bunny',
    tagline: 'Fluffy & Bouncy',
    personality: 'Wiggles her floppy ears, hops with excitement, and adores nose boops!',
    starter: true,
    unlockCostStars: 0,
    appearance: {
      bodyColor: '#fff6ee',
      bodyShadeColor: '#ead5c3',
      muzzleColor: '#ffffff',
      cheekColor: '#ff9ab8',
      manePrimary: '#ffadc8',
      maneSecondary: '#ffdce8',
      maneAccent: '#fff5b8',
      tailPrimary: '#ffffff',
      tailSecondary: '#ffe8f0',
      eyeColor: '#8a5fd6',
      hornColor: '#ffb3cc',
      hornGlow: '#ffe5ee',
      hoofColor: '#f7d5e0',
      hairstyle: 'royal-curls',
      tailStyle: 'fluffy',
      hairAccessory: 'none',
      neckAccessory: 'none',
      hornDecoration: 'none',
    },
  },
  panda: {
    id: 'panda',
    species: 'panda',
    defaultName: 'Mochi',
    speciesLabel: 'Panda',
    tagline: 'Cuddly & Sweet',
    personality: 'Loves belly rubs, giggling rolls, and crunchy bamboo treats.',
    starter: false,
    unlockCostStars: 8,
    appearance: {
      bodyColor: '#ffffff',
      bodyShadeColor: '#dfe4ee',
      muzzleColor: '#fff9fb',
      cheekColor: '#ff96b5',
      manePrimary: '#3e3952',
      maneSecondary: '#585270',
      maneAccent: '#78e0a8',
      tailPrimary: '#3e3952',
      tailSecondary: '#585270',
      eyeColor: '#4c3e70',
      hornColor: '#78e0a8',
      hornGlow: '#d7ffea',
      hoofColor: '#3e3952',
      hairstyle: 'flowing',
      tailStyle: 'fluffy',
      hairAccessory: 'none',
      neckAccessory: 'none',
      hornDecoration: 'none',
    },
  },
  kitten: {
    id: 'kitten',
    species: 'kitten',
    defaultName: 'Pip',
    speciesLabel: 'Magical Kitten',
    tagline: 'Purry & Curious',
    personality: 'Purrs softly during belly rubs and wears a glowing star charm.',
    starter: false,
    unlockCostStars: 12,
    appearance: {
      bodyColor: '#ffebd6',
      bodyShadeColor: '#f2c79d',
      muzzleColor: '#fff9f2',
      cheekColor: '#ff8fb3',
      manePrimary: '#ff9f68',
      maneSecondary: '#ffd6a5',
      maneAccent: '#ff7ec4',
      tailPrimary: '#ff9f68',
      tailSecondary: '#ffd6a5',
      eyeColor: '#32b8b8',
      hornColor: '#ffdf78',
      hornGlow: '#fff4b8',
      hoofColor: '#ffffff',
      hairstyle: 'twinkle-waves',
      tailStyle: 'ribbon',
      hairAccessory: 'none',
      neckAccessory: 'none',
      hornDecoration: 'none',
    },
  },
};

export const ANIMAL_PORTRAITS: Record<AnimalId, string> = {
  luna: './assets/ui/portrait-luna.png',
  rosie: './assets/ui/portrait-rosie.jpg',
  starlight: './assets/ui/portrait-starlight.jpg',
  sunny: './assets/ui/portrait-sunny.jpg',
  rainbow: './assets/ui/portrait-rainbow.jpg',
  dino: './assets/ui/portrait-barnaby.jpg',
  dragon: './assets/ui/portrait-ember.jpg',
  bunny: './assets/ui/portrait-clover.jpg',
  panda: './assets/ui/portrait-mochi.jpg',
  kitten: './assets/ui/portrait-pip.jpg',
};

export function getAnimalPortraitSrc(animalId: AnimalId): string {
  return ANIMAL_PORTRAITS[animalId];
}

export const ALL_ANIMAL_IDS: AnimalId[] = [
  'luna',
  'rosie',
  'starlight',
  'sunny',
  'rainbow',
  'dino',
  'dragon',
  'bunny',
  'panda',
  'kitten',
];

export const STARTER_ANIMAL_IDS: AnimalId[] = [
  'luna',
  'rosie',
  'starlight',
  'dino',
  'dragon',
  'bunny',
];

export const BODY_COLOR_SWATCHES = [
  { label: 'Pearl', body: '#fffafd', shade: '#e6d8f6' },
  { label: 'Blossom', body: '#ffeaf3', shade: '#f4bcd5' },
  { label: 'Sky', body: '#edf7ff', shade: '#c2def7' },
  { label: 'Buttercup', body: '#fff8e3', shade: '#f2dba9' },
  { label: 'Lavender', body: '#f2eaff', shade: '#d3bef7' },
  { label: 'Mint Dino', body: '#7be098', shade: '#4eb872' },
  { label: 'Peach', body: '#ffebd6', shade: '#f2c79d' },
  { label: 'Berry', body: '#c4a6ff', shade: '#9272db' },
];

export const MANE_COLOR_SWATCHES = [
  { label: 'Cotton Candy', primary: '#ff8cc6', secondary: '#b992ff', accent: '#ffd4ec' },
  { label: 'Rose Gold', primary: '#ff5d9e', secondary: '#ffa6c9', accent: '#ffe0a8' },
  { label: 'Ocean Mist', primary: '#5cb4ff', secondary: '#8ce3ff', accent: '#d6f5ff' },
  { label: 'Sunbeam', primary: '#ffb73b', secondary: '#ffe066', accent: '#ff96b0' },
  { label: 'Rainbow Pop', primary: '#ff70a6', secondary: '#66d2ff', accent: '#ffe066' },
  { label: 'Emerald Mint', primary: '#49c68d', secondary: '#8cf0c3', accent: '#fff08a' },
  { label: 'Violet Star', primary: '#9568ff', secondary: '#ff85d0', accent: '#d7c2ff' },
];

export const EYE_COLOR_SWATCHES = [
  { label: 'Amethyst', color: '#8d5ce6' },
  { label: 'Rose', color: '#e05397' },
  { label: 'Sapphire', color: '#3f8cff' },
  { label: 'Emerald', color: '#2d9c67' },
  { label: 'Amber', color: '#f08c2b' },
  { label: 'Aqua', color: '#32b8b8' },
];

export const HORN_COLOR_SWATCHES = [
  { label: 'Gold', color: '#ffd45c', glow: '#fff2a6' },
  { label: 'Silver Star', color: '#e2ecff', glow: '#ffffff' },
  { label: 'Rose Quartz', color: '#ff9ec8', glow: '#ffe0ef' },
  { label: 'Crystal Aqua', color: '#7ee8ff', glow: '#d8f9ff' },
  { label: 'Lilac Glow', color: '#c8a6ff', glow: '#f0e5ff' },
];

export const HAIRSTYLE_OPTIONS: Array<{ id: HairstyleId; label: string }> = [
  { id: 'flowing', label: 'Flowing' },
  { id: 'royal-curls', label: 'Royal Curls' },
  { id: 'starlight-fringe', label: 'Starlight' },
  { id: 'braided-crown', label: 'Braided' },
  { id: 'twinkle-waves', label: 'Waves' },
];

export const TAIL_STYLE_OPTIONS: Array<{ id: TailStyleId; label: string }> = [
  { id: 'flowing', label: 'Flowing' },
  { id: 'fluffy', label: 'Fluffy' },
  { id: 'ribbon', label: 'Ribbon' },
  { id: 'sparkle', label: 'Sparkle' },
];

export const HAIR_ACCESSORY_OPTIONS: Array<{ id: HairAccessoryId; label: string; thumbPath?: string }> = [
  { id: 'none', label: 'None' },
  { id: 'pearl-ribbon', label: 'Pearl Ribbon', thumbPath: './assets/characters/accessories/pearl-ribbon-v2.png' },
  { id: 'flower-crown', label: 'Flower Crown', thumbPath: './assets/characters/accessories/flower-crown.png' },
  { id: 'butterfly-bow', label: 'Pink Bow', thumbPath: './assets/characters/accessories/butterfly-bow.png' },
  { id: 'star-clip', label: 'Star Clip', thumbPath: './assets/characters/accessories/star-clip.png' },
  { id: 'woven-sun-hat', label: 'Woven Sun Hat', thumbPath: './assets/characters/accessories/woven-sun-hat.png' },
  { id: 'strawberry-bow', label: 'Strawberry Bow', thumbPath: './assets/characters/accessories/strawberry-bow.png' },
];

export const NECK_ACCESSORY_OPTIONS: Array<{ id: NeckAccessoryId; label: string; thumbPath?: string }> = [
  { id: 'none', label: 'None' },
  { id: 'daisy-garland', label: 'Flowers', thumbPath: './assets/characters/accessories/daisy-garland.png' },
  { id: 'moon-locket', label: 'Star Locket', thumbPath: './assets/characters/accessories/moon-locket.png' },
  { id: 'rainbow-ribbon', label: 'Rainbow Bow', thumbPath: './assets/characters/accessories/rainbow-ribbon.png' },
  { id: 'carrot-scarf', label: 'Carrot Scarf', thumbPath: './assets/characters/accessories/carrot-scarf.png' },
  { id: 'golden-bell-collar', label: 'Golden Bell Collar', thumbPath: './assets/characters/accessories/golden-bell-collar.png' },
  { id: 'cozy-knit-capelet', label: 'Cozy Knit Capelet', thumbPath: './assets/characters/accessories/cozy-knit-capelet.png' },
];

export const HORN_DECORATION_OPTIONS: Array<{ id: HornDecorationId; label: string; thumbPath?: string }> = [
  { id: 'none', label: 'None' },
  { id: 'star-ring', label: 'Star Charm', thumbPath: './assets/characters/accessories/horn-star-ring.png' },
  { id: 'golden-swirl', label: 'Gold Swirl', thumbPath: './assets/characters/accessories/horn-charm.png' },
  { id: 'crystal-sparkle', label: 'Crystal', thumbPath: './assets/characters/accessories/horn-crystal-sparkle.png' },
];

export const CLOVER_EAR_POSITION_OPTIONS: Array<{ id: BunnyEarPositionId; label: string }> = [
  { id: 'upright-alert', label: 'Upright Alert' },
  { id: 'one-ear-flop', label: 'One-Ear Flop' },
  { id: 'double-lop', label: 'Double Lop' },
  { id: 'playful-swept', label: 'Playful Swept' },
];

export const CLOVER_FUR_COLOR_SWATCHES: Array<{ label: string; body: string; shade: string }> = [
  { label: 'Cream Puff', body: '#fff6ee', shade: '#e8d2c3' },
  { label: 'Honey Apricot', body: '#ffd6ad', shade: '#e0a978' },
  { label: 'Lavender Mist', body: '#e7d9ff', shade: '#bfa5eb' },
  { label: 'Cocoa Biscuit', body: '#d9b596', shade: '#ad8464' },
  { label: 'Rose Blossom', body: '#ffd8e8', shade: '#e2a8c2' },
  { label: 'Sky Cloud', body: '#d8f0ff', shade: '#9dc9eb' },
];

export const CLOVER_FUR_PATTERN_OPTIONS: Array<{ id: FurPatternId; label: string; swatch: string }> = [
  { id: 'solid', label: 'Soft Solid', swatch: 'linear-gradient(135deg, #fff6ee, #f2dfd1)' },
  { id: 'dutch-saddle', label: 'Dutch Saddle', swatch: 'linear-gradient(90deg, #fff6ee 42%, #c99d80 42%)' },
  { id: 'spotted-meadow', label: 'Meadow Spots', swatch: 'radial-gradient(circle at 35% 35%, #d69c7e 20%, #fff6ee 22%)' },
  { id: 'starry-freckles', label: 'Starry Freckles', swatch: 'radial-gradient(circle at 50% 45%, #f5c352 18%, #e8d8ff 24%)' },
  { id: 'belted-cream', label: 'Belted Cream', swatch: 'linear-gradient(135deg, #d8b498 30%, #fffaf2 30%, #fffaf2 68%, #d8b498 68%)' },
];

export const CLOVER_TAIL_STYLE_OPTIONS: Array<{ id: BunnyTailStyleId; label: string }> = [
  { id: 'cotton-puff', label: 'Cotton Puff' },
  { id: 'ribbon-puff', label: 'Ribbon Puff' },
  { id: 'starlight-tuft', label: 'Starlight Tuft' },
];

export function cloneAnimalAppearance(id: AnimalId): AnimalAppearance {
  return { ...ANIMAL_PRESETS[id].appearance };
}

export const RANDOM_ANIMAL_NAMES = [
  'Luna',
  'Rosie',
  'Starlight',
  'Barnaby',
  'Ember',
  'Clover',
  'Mochi',
  'Pip',
  'Sparkle',
  'Twinkle',
  'Peaches',
  'Blossom',
  'Daisy',
  'Aurora',
  'Sugarplum',
  'Shimmer',
  'Bubbles',
  'Pickles',
];

export function pickRandomAnimalName(exclude?: string): string {
  const pool = RANDOM_ANIMAL_NAMES.filter(
    (name) => name.toLowerCase() !== (exclude ?? '').toLowerCase(),
  );
  return pool[Math.floor(Math.random() * pool.length)] ?? 'Sparkle';
}

export type ValleyLocationId =
  | 'spa'
  | 'salon'
  | 'levels'
  | 'stable'
  | 'garden'
  | 'castle'
  | 'minigames'
  | 'photo'
  | 'aalsmeer';

export interface ValleyLocation {
  id: ValleyLocationId;
  label: string;
  icon:
    | 'shower'
    | 'sparkles'
    | 'compass'
    | 'home'
    | 'flower'
    | 'crown'
    | 'gamepad'
    | 'camera'
    | 'tulip';
  x: number;
  y: number;
  featured?: boolean;
}

export const VALLEY_LOCATIONS: ValleyLocation[] = [
  { id: 'spa', label: 'Unicorn Spa', icon: 'shower', x: 0.14, y: 0.56, featured: true },
  { id: 'salon', label: 'Beauty Salon', icon: 'sparkles', x: 0.25, y: 0.31 },
  { id: 'levels', label: '6 Adventures', icon: 'compass', x: 0.45, y: 0.22 },
  { id: 'castle', label: 'Rainbow Castle', icon: 'crown', x: 0.63, y: 0.26 },
  { id: 'stable', label: 'Cozy Stable', icon: 'home', x: 0.83, y: 0.48 },
  { id: 'garden', label: 'Magic Garden', icon: 'flower', x: 0.83, y: 0.78 },
  { id: 'aalsmeer', label: 'Aalsmeer Village', icon: 'tulip', x: 0.17, y: 0.82, featured: true },
  { id: 'minigames', label: 'Mini-Games', icon: 'gamepad', x: 0.38, y: 0.84 },
  { id: 'photo', label: 'Photo Studio', icon: 'camera', x: 0.61, y: 0.84 },
];
