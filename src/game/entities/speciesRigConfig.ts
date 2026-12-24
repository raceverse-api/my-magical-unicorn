import type {
  AnimalSpecies,
  BodyRegion,
  BunnyEarPositionId,
  HairAccessoryId,
  HairstyleId,
  HornDecorationId,
  TailStyleId,
} from '@/data/types';

export type { BunnyEarPositionId };

export type RigArchetype =
  | 'quadruped-equine'
  | 'bipedal-toddler'
  | 'compact-panda'
  | 'winged-dragon'
  | 'compact-hopper'
  | 'quadruped-feline';

export interface PartPlacement {
  textureKey: string;
  x: number;
  y: number;
  scale: number;
  originX: number;
  originY: number;
  baseRotRad: number;
}

export interface RegionHitEllipse {
  region: BodyRegion;
  x: number;
  y: number;
  rx: number;
  ry: number;
}

export interface EyeSocketSpec {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  tiltRad?: number;
}

export interface FaceAnchorConfig {
  width: number;
  height: number;
  nearEye: EyeSocketSpec;
  farEye: EyeSocketSpec;
  mouthX: number;
  mouthY: number;
  mouthScale: number;
  hasBaseSmile: boolean;
  lashColor: string;
  closedLashColor: string;
  defaultEyeColor: string;
}

export interface EarPoseDelta {
  earFront: { dx: number; dy: number; dRotRad: number; scaleY?: number };
  earBack: { dx: number; dy: number; dRotRad: number; scaleY?: number };
}

/**
 * Anatomical ear transforms for Clover the Bunny across all 4 V1.1 ear positions.
 * Preserves natural head attachment with zero floating or detachment during animation.
 */
export const CLOVER_EAR_TRANSFORMS: Record<BunnyEarPositionId, EarPoseDelta> = {
  'upright-alert': {
    earFront: { dx: 0, dy: 0, dRotRad: 0 },
    earBack: { dx: 0, dy: 0, dRotRad: 0 },
  },
  'one-ear-flop': {
    earFront: { dx: -8, dy: 16, dRotRad: -1.48 },
    earBack: { dx: 2, dy: -2, dRotRad: 0.08 },
  },
  'double-lop': {
    earFront: { dx: -10, dy: 18, dRotRad: -1.72 },
    earBack: { dx: 10, dy: 18, dRotRad: 1.56 },
  },
  'playful-swept': {
    earFront: { dx: -8, dy: 6, dRotRad: -0.78 },
    earBack: { dx: -10, dy: 4, dRotRad: -0.68 },
  },
};

export interface EarPositionAccessoryAdjustment {
  dx: number;
  dy: number;
  dRotRad: number;
  behindFrontEar: boolean;
}

/**
 * V1.1 Ear-Position Attachment Specifications for Clover the Bunny.
 * Ensures the redesigned shallow 3/4-perspective Pearl Ribbon headband and all
 * head accessories remain physically grounded across all 4 V1.1 ear silhouettes.
 */
export const CLOVER_EAR_POSITION_ACCESSORY_SPECS: Record<
  BunnyEarPositionId,
  Record<Exclude<HairAccessoryId, 'none'>, EarPositionAccessoryAdjustment>
> = {
  'upright-alert': {
    'pearl-ribbon': { dx: 0, dy: 0, dRotRad: 0, behindFrontEar: true },
    'flower-crown': { dx: 0, dy: 0, dRotRad: 0, behindFrontEar: true },
    'butterfly-bow': { dx: 0, dy: 0, dRotRad: 0, behindFrontEar: false },
    'star-clip': { dx: 0, dy: 0, dRotRad: 0, behindFrontEar: false },
    'woven-sun-hat': { dx: 0, dy: -4, dRotRad: 0.02, behindFrontEar: false },
    'strawberry-bow': { dx: 0, dy: 0, dRotRad: -0.08, behindFrontEar: false },
  },
  'one-ear-flop': {
    'pearl-ribbon': { dx: -2, dy: 2, dRotRad: -0.05, behindFrontEar: true },
    'flower-crown': { dx: -2, dy: 2, dRotRad: -0.05, behindFrontEar: true },
    'butterfly-bow': { dx: -2, dy: 2, dRotRad: -0.06, behindFrontEar: false },
    'star-clip': { dx: -2, dy: 2, dRotRad: -0.04, behindFrontEar: false },
    'woven-sun-hat': { dx: 0, dy: -2, dRotRad: -0.04, behindFrontEar: false },
    'strawberry-bow': { dx: -2, dy: 4, dRotRad: -0.1, behindFrontEar: false },
  },
  'double-lop': {
    'pearl-ribbon': { dx: 2, dy: -2, dRotRad: 0.02, behindFrontEar: false },
    'flower-crown': { dx: 2, dy: -2, dRotRad: 0.02, behindFrontEar: false },
    'butterfly-bow': { dx: 4, dy: 6, dRotRad: -0.1, behindFrontEar: false },
    'star-clip': { dx: 2, dy: 8, dRotRad: -0.08, behindFrontEar: false },
    'woven-sun-hat': { dx: 2, dy: -4, dRotRad: 0.02, behindFrontEar: false },
    'strawberry-bow': { dx: 4, dy: 6, dRotRad: -0.12, behindFrontEar: false },
  },
  'playful-swept': {
    'pearl-ribbon': { dx: 4, dy: -2, dRotRad: 0.08, behindFrontEar: true },
    'flower-crown': { dx: 4, dy: -2, dRotRad: 0.08, behindFrontEar: true },
    'butterfly-bow': { dx: 4, dy: -2, dRotRad: 0.1, behindFrontEar: false },
    'star-clip': { dx: 2, dy: -2, dRotRad: 0.08, behindFrontEar: false },
    'woven-sun-hat': { dx: 4, dy: -4, dRotRad: 0.08, behindFrontEar: false },
    'strawberry-bow': { dx: 4, dy: 0, dRotRad: 0.06, behindFrontEar: false },
  },
};

export interface AccessoryAnchor {
  x: number;
  y: number;
  scale: number;
  rotRad: number;
  /** When true, layers the accessory behind the near/front ear so headwear tucks naturally at ear bases */
  behindFrontEar?: boolean;
}

export interface SpeciesRigConfig {
  species: AnimalSpecies;
  archetype: RigArchetype;
  /** Default preset key in ANIMAL_PRESETS used to detect custom recoloring */
  defaultPresetId: 'luna' | 'dino' | 'panda' | 'dragon' | 'bunny' | 'kitten';
  /** Ground shadow relative to rig root */
  shadow: { x: number; y: number; width: number; height: number; color: number; alpha: number };
  /** Head pivot relative to characterRoot */
  headPivot: { x: number; y: number };
  /** Torso base offset inside torsoGroup */
  torso: PartPlacement;
  /** Tail anchored to characterRoot */
  tail: PartPlacement;
  /** Optional dual wings (winged-dragon) */
  wingBack?: PartPlacement;
  wingFront?: PartPlacement;
  /** Four independent limb placements (anchored to characterRoot) */
  limbs: {
    farHind: PartPlacement;
    farFront: PartPlacement;
    nearHind: PartPlacement;
    nearFront: PartPlacement;
  };
  /** Head parts relative to headPivot */
  head: PartPlacement;
  earBack?: PartPlacement;
  earFront?: PartPlacement;
  /** Whether front ear renders behind the head contour (e.g. Mochi panda) */
  earFrontBehindHead?: boolean;
  horn?: PartPlacement;
  backMane?: PartPlacement;
  frontMane?: PartPlacement;
  /** Expression overlay aligned to head (relative to headPivot) */
  faceOverlayOffset: { x: number; y: number; scale: number };
  face: FaceAnchorConfig;
  /** Accessories anchored to headPivot (hair/horn) or torsoGroup (neck) */
  accessories: {
    hair: AccessoryAnchor;
    /** Optional per-accessory overrides (e.g., arched headband vs crown vs bow vs clip) */
    hairByAccessory?: Partial<Record<HairAccessoryId, AccessoryAnchor>>;
    neck: AccessoryAnchor;
    horn?: AccessoryAnchor;
  };
  /** Species-specific Spa body-region hitboxes (in rig local space) */
  bodyRegions: RegionHitEllipse[];
  /** Nose boop circle (in rig local space) */
  noseHit: { x: number; y: number; r: number };
  /** Belly tickle ellipse (in rig local space) */
  bellyHit: { x: number; y: number; rx: number; ry: number };
  /** Treat toss mouth target (in rig local space) */
  mouthAnchor: { x: number; y: number };
  /** Spa leaf placement anchors (in rig local space) */
  leafAnchors: Array<{ dx: number; dy: number; rot: number }>;
  /** Animation amplitude profile */
  motion: {
    breathAmpY: number;
    headNodAmpY: number;
    tailSwingAmp: number;
    wingFlapAmp?: number;
  };
}

const DEG = Math.PI / 180;

/**
 * Distinct painterly front/back mane transforms for all 5 unicorn hairstyles.
 */
export const UNICORN_HAIRSTYLE_PLACEMENTS: Record<
  HairstyleId,
  { front: PartPlacement; back: PartPlacement }
> = {
  flowing: {
    front: {
      textureKey: 'char-luna-front-mane',
      x: 16,
      y: -76,
      scale: 0.48,
      originX: 0.48,
      originY: 0.46,
      baseRotRad: 4 * DEG,
    },
    back: {
      textureKey: 'char-luna-back-mane',
      x: -38,
      y: -18,
      scale: 0.54,
      originX: 0.65,
      originY: 0.18,
      baseRotRad: 0,
    },
  },
  'royal-curls': {
    front: {
      textureKey: 'char-luna-front-mane-royal-curls',
      x: -4,
      y: -60,
      scale: 0.45,
      originX: 0.52,
      originY: 0.36,
      baseRotRad: 2 * DEG,
    },
    back: {
      textureKey: 'char-luna-back-mane-braided',
      x: -38,
      y: -22,
      scale: 0.48,
      originX: 0.62,
      originY: 0.18,
      baseRotRad: 0,
    },
  },
  'starlight-fringe': {
    front: {
      textureKey: 'char-luna-front-mane-starlight-fringe',
      x: 2,
      y: -68,
      scale: 0.46,
      originX: 0.5,
      originY: 0.36,
      baseRotRad: 4 * DEG,
    },
    back: {
      textureKey: 'char-luna-back-mane',
      x: -38,
      y: -18,
      scale: 0.54,
      originX: 0.65,
      originY: 0.18,
      baseRotRad: 0,
    },
  },
  'braided-crown': {
    front: {
      textureKey: 'char-luna-front-mane-braided-crown',
      x: 4,
      y: -72,
      scale: 0.46,
      originX: 0.5,
      originY: 0.38,
      baseRotRad: 3 * DEG,
    },
    back: {
      textureKey: 'char-luna-back-mane-braided',
      x: -38,
      y: -22,
      scale: 0.48,
      originX: 0.62,
      originY: 0.18,
      baseRotRad: 0,
    },
  },
  'twinkle-waves': {
    front: {
      textureKey: 'char-luna-front-mane-twinkle-waves',
      x: 16,
      y: -80,
      scale: 0.42,
      originX: 0.48,
      originY: 0.46,
      baseRotRad: 2 * DEG,
    },
    back: {
      textureKey: 'char-luna-back-mane-twinkle-waves',
      x: -36,
      y: -34,
      scale: 0.5,
      originX: 0.68,
      originY: 0.16,
      baseRotRad: 0,
    },
  },
};

/**
 * Distinct painterly tail transforms for all 4 unicorn tail styles.
 */
export const UNICORN_TAILSTYLE_PLACEMENTS: Record<TailStyleId, PartPlacement> = {
  flowing: {
    textureKey: 'char-luna-tail',
    x: -82,
    y: 8,
    scale: 0.56,
    originX: 0.85,
    originY: 0.16,
    baseRotRad: 0,
  },
  fluffy: {
    textureKey: 'char-luna-tail-fluffy',
    x: -80,
    y: 6,
    scale: 0.52,
    originX: 0.86,
    originY: 0.18,
    baseRotRad: 0,
  },
  ribbon: {
    textureKey: 'char-luna-tail-ribbon',
    x: -80,
    y: 6,
    scale: 0.52,
    originX: 0.86,
    originY: 0.2,
    baseRotRad: 0,
  },
  sparkle: {
    textureKey: 'char-luna-tail-sparkle',
    x: -82,
    y: 8,
    scale: 0.52,
    originX: 0.86,
    originY: 0.18,
    baseRotRad: 0,
  },
};

/**
 * Distinct placement offsets for all 3 horn decorations on unicorn horns.
 */
export const HORN_DECORATION_ANCHORS: Record<
  Exclude<HornDecorationId, 'none'>,
  { textureKey: string; x: number; y: number; scale: number; rotRad: number }
> = {
  'star-ring': {
    textureKey: 'acc-horn-star-ring',
    x: 28,
    y: -88,
    scale: 0.28,
    rotRad: 18 * DEG,
  },
  'golden-swirl': {
    textureKey: 'acc-horn-charm',
    x: 30,
    y: -92,
    scale: 0.3,
    rotRad: 22 * DEG,
  },
  'crystal-sparkle': {
    textureKey: 'acc-horn-crystal-sparkle',
    x: 24,
    y: -86,
    scale: 0.3,
    rotRad: 10 * DEG,
  },
};

export const SPECIES_RIG_CONFIGS: Record<AnimalSpecies, SpeciesRigConfig> = {
  // 1. UNICORN — Luna, Rosie, Starlight, Sunny, Rainbow (Quadruped Equine)
  unicorn: {
    species: 'unicorn',
    archetype: 'quadruped-equine',
    defaultPresetId: 'luna',
    shadow: { x: -5, y: 147, width: 224, height: 40, color: 0x4b355e, alpha: 0.24 },
    headPivot: { x: 64, y: -56 },
    torso: {
      textureKey: 'char-luna-torso',
      x: -10,
      y: -2,
      scale: 0.56,
      originX: 0.5,
      originY: 0.5,
      baseRotRad: 0,
    },
    tail: UNICORN_TAILSTYLE_PLACEMENTS.flowing,
    limbs: {
      farHind: {
        textureKey: 'char-luna-leg-far-hind',
        x: -54,
        y: 42,
        scale: 0.44,
        originX: 0.5,
        originY: 0.14,
        baseRotRad: 2 * DEG,
      },
      farFront: {
        textureKey: 'char-luna-leg-far-front',
        x: 44,
        y: 46,
        scale: 0.45,
        originX: 0.5,
        originY: 0.14,
        baseRotRad: -2 * DEG,
      },
      nearHind: {
        textureKey: 'char-luna-leg-near-hind',
        x: -70,
        y: 46,
        scale: 0.46,
        originX: 0.5,
        originY: 0.14,
        baseRotRad: 0,
      },
      nearFront: {
        textureKey: 'char-luna-leg-near-front',
        x: 24,
        y: 48,
        scale: 0.47,
        originX: 0.5,
        originY: 0.14,
        baseRotRad: 0,
      },
    },
    head: {
      textureKey: 'char-luna-head',
      x: 6,
      y: -18,
      scale: 0.6,
      originX: 0.46,
      originY: 0.62,
      baseRotRad: 0,
    },
    backMane: UNICORN_HAIRSTYLE_PLACEMENTS.flowing.back,
    earBack: {
      textureKey: 'char-luna-ear-back',
      x: 22,
      y: -78,
      scale: 0.42,
      originX: 0.45,
      originY: 0.86,
      baseRotRad: 12 * DEG,
    },
    earFront: {
      textureKey: 'char-luna-ear-front',
      x: -22,
      y: -68,
      scale: 0.45,
      originX: 0.58,
      originY: 0.86,
      baseRotRad: -10 * DEG,
    },
    horn: {
      textureKey: 'char-luna-horn',
      x: 20,
      y: -76,
      scale: 0.48,
      originX: 0.25,
      originY: 0.88,
      baseRotRad: 4 * DEG,
    },
    frontMane: UNICORN_HAIRSTYLE_PLACEMENTS.flowing.front,
    faceOverlayOffset: { x: 6, y: -18, scale: 0.6 },
    face: {
      width: 200,
      height: 241,
      nearEye: { cx: 102, cy: 96, rx: 19, ry: 22, tiltRad: -0.06 },
      farEye: { cx: 164, cy: 95, rx: 11, ry: 17, tiltRad: 0.08 },
      mouthX: 158,
      mouthY: 160,
      mouthScale: 1.0,
      hasBaseSmile: false,
      lashColor: '#4c2c57',
      closedLashColor: '#4c2c57',
      defaultEyeColor: '#8d5ce6',
    },
    accessories: {
      hair: { x: 4, y: -88, scale: 0.42, rotRad: 0.08 },
      hairByAccessory: {
        'flower-crown': { x: 6, y: -86, scale: 0.42, rotRad: 0.08, behindFrontEar: true },
        'pearl-ribbon': { x: 4, y: -82, scale: 0.42, rotRad: 0.1, behindFrontEar: true },
        'butterfly-bow': { x: -12, y: -88, scale: 0.34, rotRad: -0.14 },
        'star-clip': { x: -14, y: -74, scale: 0.28, rotRad: -0.12 },
      },
      neck: { x: 54, y: -14, scale: 0.34, rotRad: 0.14 },
      horn: { x: 38, y: -102, scale: 0.36, rotRad: 0.34 },
    },
    bodyRegions: [
      { region: 'head', x: 74, y: -90, rx: 66, ry: 62 },
      { region: 'mane', x: 30, y: -104, rx: 64, ry: 72 },
      { region: 'neck', x: 42, y: -24, rx: 46, ry: 44 },
      { region: 'body', x: -16, y: 10, rx: 94, ry: 58 },
      { region: 'legs', x: 24, y: 98, rx: 98, ry: 56 },
      { region: 'tail', x: -124, y: 42, rx: 56, ry: 82 },
    ],
    noseHit: { x: 112, y: -64, r: 34 },
    bellyHit: { x: -12, y: 34, rx: 58, ry: 38 },
    mouthAnchor: { x: 104, y: -46 },
    leafAnchors: [
      { dx: 30, dy: -112, rot: -0.4 },
      { dx: -16, dy: -14, rot: 0.35 },
      { dx: -112, dy: 30, rot: -0.6 },
      { dx: 66, dy: -66, rot: 0.5 },
      { dx: -44, dy: 28, rot: 0.15 },
    ],
    motion: { breathAmpY: 2.5, headNodAmpY: 2.2, tailSwingAmp: 0.11 },
  },

  // 2. BABY DINOSAUR — Barnaby (Bipedal Toddler)
  dinosaur: {
    species: 'dinosaur',
    archetype: 'bipedal-toddler',
    defaultPresetId: 'dino',
    shadow: { x: -4, y: 148, width: 214, height: 42, color: 0x32472b, alpha: 0.25 },
    headPivot: { x: 24, y: -30 },
    torso: {
      textureKey: 'char-barnaby-torso',
      x: -4,
      y: 24,
      scale: 0.48,
      originX: 0.5,
      originY: 0.5,
      baseRotRad: 0,
    },
    tail: {
      textureKey: 'char-barnaby-tail',
      x: -54,
      y: 58,
      scale: 0.48,
      originX: 0.82,
      originY: 0.68,
      baseRotRad: 0,
    },
    limbs: {
      farFront: {
        textureKey: 'char-barnaby-arm-far',
        x: 44,
        y: 14,
        scale: 0.42,
        originX: 0.28,
        originY: 0.2,
        baseRotRad: -6 * DEG,
      },
      farHind: {
        textureKey: 'char-barnaby-leg-far',
        x: 26,
        y: 62,
        scale: 0.45,
        originX: 0.48,
        originY: 0.24,
        baseRotRad: 0,
      },
      nearHind: {
        textureKey: 'char-barnaby-leg-near',
        x: -32,
        y: 64,
        scale: 0.47,
        originX: 0.48,
        originY: 0.24,
        baseRotRad: 0,
      },
      nearFront: {
        textureKey: 'char-barnaby-arm-near',
        x: 12,
        y: 18,
        scale: 0.44,
        originX: 0.28,
        originY: 0.2,
        baseRotRad: 4 * DEG,
      },
    },
    head: {
      textureKey: 'char-barnaby-head',
      x: 2,
      y: -30,
      scale: 0.5,
      originX: 0.42,
      originY: 0.72,
      baseRotRad: 0,
    },
    faceOverlayOffset: { x: 2, y: -30, scale: 0.5 },
    face: {
      width: 312,
      height: 324,
      nearEye: { cx: 144, cy: 132, rx: 25, ry: 29, tiltRad: -0.05 },
      farEye: { cx: 228, cy: 118, rx: 14, ry: 21, tiltRad: 0.05 },
      mouthX: 224,
      mouthY: 222,
      mouthScale: 1.25,
      hasBaseSmile: true,
      lashColor: '#4a3525',
      closedLashColor: '#4a3525',
      defaultEyeColor: '#6b4226',
    },
    accessories: {
      hair: { x: 10, y: -116, scale: 0.46, rotRad: 0.05 },
      hairByAccessory: {
        'flower-crown': { x: 12, y: -108, scale: 0.44, rotRad: 0.06 },
        'pearl-ribbon': { x: 4, y: -104, scale: 0.42, rotRad: -0.14 },
        'butterfly-bow': { x: 10, y: -112, scale: 0.36, rotRad: -0.08 },
        'star-clip': { x: -8, y: -94, scale: 0.3, rotRad: -0.14 },
      },
      neck: { x: 22, y: -18, scale: 0.42, rotRad: 0.04 },
    },
    bodyRegions: [
      { region: 'head', x: 38, y: -88, rx: 76, ry: 66 },
      { region: 'mane', x: -16, y: -92, rx: 64, ry: 68 },
      { region: 'neck', x: 16, y: -22, rx: 52, ry: 38 },
      { region: 'body', x: 0, y: 34, rx: 74, ry: 66 },
      { region: 'legs', x: -2, y: 106, rx: 74, ry: 48 },
      { region: 'tail', x: -102, y: 46, rx: 68, ry: 52 },
    ],
    noseHit: { x: 96, y: -86, r: 38 },
    bellyHit: { x: 26, y: 42, rx: 52, ry: 50 },
    mouthAnchor: { x: 80, y: -62 },
    leafAnchors: [
      { dx: -12, dy: -118, rot: -0.35 },
      { dx: -18, dy: 16, rot: 0.3 },
      { dx: -110, dy: 34, rot: -0.5 },
      { dx: 54, dy: -82, rot: 0.45 },
      { dx: 24, dy: 52, rot: 0.2 },
    ],
    motion: { breathAmpY: 3.0, headNodAmpY: 2.6, tailSwingAmp: 0.14 },
  },

  // 3. PANDA — Mochi (Compact Toddler Panda)
  panda: {
    species: 'panda',
    archetype: 'compact-panda',
    defaultPresetId: 'panda',
    shadow: { x: -2, y: 146, width: 196, height: 40, color: 0x3b3048, alpha: 0.25 },
    headPivot: { x: 6, y: -26 },
    torso: {
      textureKey: 'char-mochi-torso',
      x: 0,
      y: 36,
      scale: 0.52,
      originX: 0.5,
      originY: 0.5,
      baseRotRad: 0,
    },
    tail: {
      textureKey: 'char-mochi-tail',
      x: -62,
      y: 82,
      scale: 0.44,
      originX: 0.8,
      originY: 0.5,
      baseRotRad: 0,
    },
    limbs: {
      farFront: {
        textureKey: 'char-mochi-arm-far',
        x: 42,
        y: 10,
        scale: 0.5,
        originX: 0.22,
        originY: 0.18,
        baseRotRad: -4 * DEG,
      },
      farHind: {
        textureKey: 'char-mochi-leg-far',
        x: 26,
        y: 78,
        scale: 0.48,
        originX: 0.5,
        originY: 0.22,
        baseRotRad: 0,
      },
      nearHind: {
        textureKey: 'char-mochi-leg-near',
        x: -36,
        y: 80,
        scale: 0.5,
        originX: 0.5,
        originY: 0.22,
        baseRotRad: 0,
      },
      nearFront: {
        textureKey: 'char-mochi-arm-near',
        x: -42,
        y: 10,
        scale: 0.52,
        originX: 0.72,
        originY: 0.18,
        baseRotRad: 4 * DEG,
      },
    },
    head: {
      textureKey: 'char-mochi-head',
      x: 2,
      y: -32,
      scale: 0.54,
      originX: 0.5,
      originY: 0.64,
      baseRotRad: 0,
    },
    earBack: {
      textureKey: 'char-mochi-ear-back',
      x: 42,
      y: -70,
      scale: 0.52,
      originX: 0.32,
      originY: 0.75,
      baseRotRad: 0,
    },
    earFront: {
      textureKey: 'char-mochi-ear-front',
      x: -42,
      y: -70,
      scale: 0.52,
      originX: 0.68,
      originY: 0.75,
      baseRotRad: 0,
    },
    earFrontBehindHead: true,
    faceOverlayOffset: { x: 2, y: -32, scale: 0.54 },
    face: {
      width: 283,
      height: 304,
      nearEye: { cx: 122, cy: 146, rx: 22, ry: 24, tiltRad: -0.08 },
      farEye: { cx: 214, cy: 138, rx: 16, ry: 21, tiltRad: 0.08 },
      mouthX: 184,
      mouthY: 204,
      mouthScale: 1.05,
      hasBaseSmile: false,
      lashColor: '#3a2d4a',
      closedLashColor: '#f5edf9',
      defaultEyeColor: '#6f4ca8',
    },
    accessories: {
      hair: { x: 4, y: -112, scale: 0.44, rotRad: 0 },
      hairByAccessory: {
        'flower-crown': { x: 4, y: -104, scale: 0.42, rotRad: 0, behindFrontEar: true },
        'pearl-ribbon': { x: 2, y: -100, scale: 0.44, rotRad: 0.02, behindFrontEar: true },
        'butterfly-bow': { x: -16, y: -102, scale: 0.34, rotRad: -0.18 },
        'star-clip': { x: -20, y: -88, scale: 0.28, rotRad: -0.14 },
      },
      neck: { x: 4, y: -8, scale: 0.44, rotRad: 0 },
    },
    bodyRegions: [
      { region: 'head', x: 10, y: -74, rx: 74, ry: 68 },
      { region: 'mane', x: 4, y: -116, rx: 68, ry: 44 },
      { region: 'neck', x: 6, y: -12, rx: 56, ry: 34 },
      { region: 'body', x: 0, y: 42, rx: 78, ry: 64 },
      { region: 'legs', x: -4, y: 112, rx: 74, ry: 44 },
      { region: 'tail', x: -64, y: 80, rx: 42, ry: 36 },
    ],
    noseHit: { x: 34, y: -62, r: 32 },
    bellyHit: { x: 4, y: 50, rx: 56, ry: 46 },
    mouthAnchor: { x: 30, y: -46 },
    leafAnchors: [
      { dx: -16, dy: -118, rot: -0.3 },
      { dx: 12, dy: 28, rot: 0.25 },
      { dx: -60, dy: 72, rot: -0.5 },
      { dx: 48, dy: -74, rot: 0.4 },
      { dx: -26, dy: 54, rot: 0.15 },
    ],
    motion: { breathAmpY: 2.8, headNodAmpY: 2.4, tailSwingAmp: 0.16 },
  },

  // 4. BABY DRAGON — Ember (Winged Dragon Archetype)
  dragon: {
    species: 'dragon',
    archetype: 'winged-dragon',
    defaultPresetId: 'dragon',
    shadow: { x: -4, y: 146, width: 208, height: 40, color: 0x452d6e, alpha: 0.25 },
    headPivot: { x: 20, y: -34 },
    torso: {
      textureKey: 'char-ember-torso',
      x: 2,
      y: 24,
      scale: 0.48,
      originX: 0.5,
      originY: 0.5,
      baseRotRad: 0,
    },
    tail: {
      textureKey: 'char-ember-tail',
      x: -44,
      y: 56,
      scale: 0.48,
      originX: 0.86,
      originY: 0.72,
      baseRotRad: 0,
    },
    wingBack: {
      textureKey: 'char-ember-wing-back',
      x: -8,
      y: -26,
      scale: 0.5,
      originX: 0.88,
      originY: 0.78,
      baseRotRad: -12 * DEG,
    },
    wingFront: {
      textureKey: 'char-ember-wing-front',
      x: -22,
      y: -18,
      scale: 0.54,
      originX: 0.88,
      originY: 0.78,
      baseRotRad: 4 * DEG,
    },
    limbs: {
      farFront: {
        textureKey: 'char-ember-arm-far',
        x: 40,
        y: 24,
        scale: 0.4,
        originX: 0.3,
        originY: 0.18,
        baseRotRad: -10 * DEG,
      },
      farHind: {
        textureKey: 'char-ember-leg-far',
        x: 26,
        y: 62,
        scale: 0.46,
        originX: 0.48,
        originY: 0.24,
        baseRotRad: 0,
      },
      nearHind: {
        textureKey: 'char-ember-leg-near',
        x: -28,
        y: 64,
        scale: 0.47,
        originX: 0.48,
        originY: 0.24,
        baseRotRad: 0,
      },
      nearFront: {
        textureKey: 'char-ember-arm-near',
        x: 6,
        y: 18,
        scale: 0.42,
        originX: 0.26,
        originY: 0.18,
        baseRotRad: 6 * DEG,
      },
    },
    head: {
      textureKey: 'char-ember-head',
      x: 4,
      y: -30,
      scale: 0.5,
      originX: 0.52,
      originY: 0.74,
      baseRotRad: 0,
    },
    faceOverlayOffset: { x: 4, y: -30, scale: 0.5 },
    // Coordinates in ember/head.png pixel space (262 x 306), origin (0.52, 0.74)
    face: {
      width: 262,
      height: 306,
      nearEye: { cx: 146, cy: 148, rx: 21, ry: 25, tiltRad: -0.05 },
      farEye: { cx: 222, cy: 142, rx: 13, ry: 19, tiltRad: 0.06 },
      mouthX: 204,
      mouthY: 222,
      mouthScale: 1.05,
      hasBaseSmile: false,
      lashColor: '#4c2c6b',
      closedLashColor: '#4c2c6b',
      defaultEyeColor: '#ff8a3d',
    },
    accessories: {
      hair: { x: 4, y: -110, scale: 0.42, rotRad: 0.04 },
      hairByAccessory: {
        'flower-crown': { x: 6, y: -104, scale: 0.42, rotRad: 0.05, behindFrontEar: true },
        'pearl-ribbon': { x: 4, y: -100, scale: 0.42, rotRad: 0.06, behindFrontEar: true },
        'butterfly-bow': { x: -10, y: -104, scale: 0.34, rotRad: -0.12 },
        'star-clip': { x: -14, y: -88, scale: 0.28, rotRad: -0.14 },
      },
      neck: { x: 18, y: -16, scale: 0.38, rotRad: 0.04 },
    },
    bodyRegions: [
      { region: 'head', x: 28, y: -90, rx: 72, ry: 64 },
      { region: 'mane', x: -16, y: -116, rx: 64, ry: 48 },
      { region: 'neck', x: 18, y: -24, rx: 46, ry: 36 },
      { region: 'body', x: 0, y: 34, rx: 68, ry: 64 },
      { region: 'legs', x: 0, y: 106, rx: 68, ry: 46 },
      { region: 'tail', x: -96, y: 44, rx: 68, ry: 52 },
    ],
    noseHit: { x: 64, y: -82, r: 34 },
    bellyHit: { x: 20, y: 40, rx: 46, ry: 48 },
    mouthAnchor: { x: 58, y: -62 },
    leafAnchors: [
      { dx: -44, dy: -62, rot: -0.4 },
      { dx: -12, dy: 24, rot: 0.3 },
      { dx: -102, dy: 34, rot: -0.55 },
      { dx: 42, dy: -94, rot: 0.45 },
      { dx: 18, dy: 52, rot: 0.15 },
    ],
    motion: { breathAmpY: 2.8, headNodAmpY: 2.4, tailSwingAmp: 0.15, wingFlapAmp: 0.22 },
  },

  // 5. BUNNY — Clover (Compact Hopper Archetype)
  bunny: {
    species: 'bunny',
    archetype: 'compact-hopper',
    defaultPresetId: 'bunny',
    shadow: { x: -2, y: 132, width: 204, height: 38, color: 0x5c463c, alpha: 0.24 },
    headPivot: { x: 38, y: -14 },
    torso: {
      textureKey: 'char-clover-torso',
      x: -14,
      y: 34,
      scale: 0.56,
      originX: 0.5,
      originY: 0.5,
      baseRotRad: 0,
    },
    tail: {
      textureKey: 'char-clover-tail',
      x: -92,
      y: 44,
      scale: 0.48,
      originX: 0.8,
      originY: 0.55,
      baseRotRad: 0,
    },
    limbs: {
      farHind: {
        textureKey: 'char-clover-leg-far-hind',
        x: -36,
        y: 48,
        scale: 0.44,
        originX: 0.45,
        originY: 0.3,
        baseRotRad: 0,
      },
      farFront: {
        textureKey: 'char-clover-leg-far-front',
        x: 50,
        y: 56,
        scale: 0.42,
        originX: 0.48,
        originY: 0.2,
        baseRotRad: 0,
      },
      nearHind: {
        textureKey: 'char-clover-leg-near-hind',
        x: -54,
        y: 52,
        scale: 0.48,
        originX: 0.45,
        originY: 0.3,
        baseRotRad: 0,
      },
      nearFront: {
        textureKey: 'char-clover-leg-near-front',
        x: 28,
        y: 62,
        scale: 0.45,
        originX: 0.48,
        originY: 0.2,
        baseRotRad: 0,
      },
    },
    // Relative to headPivot (38, -14)
    head: {
      textureKey: 'char-clover-head',
      x: 6,
      y: -28,
      scale: 0.52,
      originX: 0.5,
      originY: 0.62,
      baseRotRad: 0,
    },
    earBack: {
      textureKey: 'char-clover-ear-back',
      x: 24,
      y: -82,
      scale: 0.48,
      originX: 0.32,
      originY: 0.88,
      baseRotRad: 10 * DEG,
    },
    earFront: {
      textureKey: 'char-clover-ear-front',
      x: -24,
      y: -78,
      scale: 0.5,
      originX: 0.68,
      originY: 0.88,
      baseRotRad: -12 * DEG,
    },
    earFrontBehindHead: false,
    faceOverlayOffset: { x: 6, y: -28, scale: 0.52 },
    // Coordinates in clover/head.png pixel space (279 x 262), origin (0.5, 0.62)
    face: {
      width: 279,
      height: 262,
      nearEye: { cx: 126, cy: 124, rx: 22, ry: 25, tiltRad: -0.05 },
      farEye: { cx: 212, cy: 120, rx: 14, ry: 20, tiltRad: 0.06 },
      mouthX: 186,
      mouthY: 188,
      mouthScale: 0.92,
      hasBaseSmile: false,
      lashColor: '#593d3b',
      closedLashColor: '#593d3b',
      defaultEyeColor: '#8a5fd6',
    },
    accessories: {
      hair: { x: 4, y: -88, scale: 0.4, rotRad: 0.04 },
      hairByAccessory: {
        'flower-crown': { x: 4, y: -86, scale: 0.4, rotRad: 0.04, behindFrontEar: true },
        'pearl-ribbon': { x: 2, y: -82, scale: 0.42, rotRad: 0.06, behindFrontEar: true },
        'butterfly-bow': { x: -14, y: -88, scale: 0.33, rotRad: -0.16 },
        'star-clip': { x: -18, y: -76, scale: 0.28, rotRad: -0.16 },
        'woven-sun-hat': { x: 4, y: -96, scale: 0.56, rotRad: 0.04 },
        'strawberry-bow': { x: -14, y: -84, scale: 0.34, rotRad: -0.14 },
      },
      neck: { x: 32, y: 12, scale: 0.4, rotRad: 0.08 },
    },
    bodyRegions: [
      { region: 'head', x: 46, y: -56, rx: 72, ry: 62 },
      { region: 'mane', x: 4, y: -130, rx: 64, ry: 60 },
      { region: 'neck', x: 26, y: 4, rx: 48, ry: 34 },
      { region: 'body', x: -16, y: 38, rx: 84, ry: 58 },
      { region: 'legs', x: -6, y: 102, rx: 86, ry: 40 },
      { region: 'tail', x: -106, y: 44, rx: 46, ry: 44 },
    ],
    noseHit: { x: 74, y: -44, r: 34 },
    bellyHit: { x: -4, y: 56, rx: 58, ry: 40 },
    mouthAnchor: { x: 70, y: -30 },
    leafAnchors: [
      { dx: 4, dy: -132, rot: -0.35 },
      { dx: -18, dy: 24, rot: 0.3 },
      { dx: -102, dy: 38, rot: -0.5 },
      { dx: 58, dy: -66, rot: 0.4 },
      { dx: -46, dy: 68, rot: 0.15 },
    ],
    motion: { breathAmpY: 2.6, headNodAmpY: 2.4, tailSwingAmp: 0.18 },
  },

  // 6. MAGICAL KITTEN — Pip (Quadruped Feline Archetype)
  kitten: {
    species: 'kitten',
    archetype: 'quadruped-feline',
    defaultPresetId: 'kitten',
    shadow: { x: -2, y: 136, width: 212, height: 38, color: 0x634535, alpha: 0.24 },
    headPivot: { x: 52, y: -24 },
    torso: {
      textureKey: 'char-pip-torso',
      x: -12,
      y: 18,
      scale: 0.54,
      originX: 0.5,
      originY: 0.5,
      baseRotRad: 0,
    },
    tail: {
      textureKey: 'char-pip-tail',
      x: -82,
      y: 16,
      scale: 0.52,
      originX: 0.8,
      originY: 0.88,
      baseRotRad: -6 * DEG,
    },
    limbs: {
      farHind: {
        textureKey: 'char-pip-leg-far-hind',
        x: -48,
        y: 44,
        scale: 0.44,
        originX: 0.48,
        originY: 0.2,
        baseRotRad: 0,
      },
      farFront: {
        textureKey: 'char-pip-leg-far-front',
        x: 44,
        y: 46,
        scale: 0.44,
        originX: 0.48,
        originY: 0.16,
        baseRotRad: 0,
      },
      nearHind: {
        textureKey: 'char-pip-leg-near-hind',
        x: -68,
        y: 46,
        scale: 0.46,
        originX: 0.48,
        originY: 0.2,
        baseRotRad: 0,
      },
      nearFront: {
        textureKey: 'char-pip-leg-near-front',
        x: 20,
        y: 48,
        scale: 0.46,
        originX: 0.48,
        originY: 0.16,
        baseRotRad: 0,
      },
    },
    // Relative to headPivot (52, -24)
    head: {
      textureKey: 'char-pip-head',
      x: 6,
      y: -26,
      scale: 0.54,
      originX: 0.5,
      originY: 0.64,
      baseRotRad: 0,
    },
    earBack: {
      textureKey: 'char-pip-ear-back',
      x: 34,
      y: -62,
      scale: 0.48,
      originX: 0.32,
      originY: 0.82,
      baseRotRad: 10 * DEG,
    },
    earFront: {
      textureKey: 'char-pip-ear-front',
      x: -26,
      y: -62,
      scale: 0.5,
      originX: 0.68,
      originY: 0.82,
      baseRotRad: -10 * DEG,
    },
    earFrontBehindHead: false,
    faceOverlayOffset: { x: 6, y: -26, scale: 0.54 },
    // Coordinates in pip/head.png pixel space (255 x 263), origin (0.5, 0.64)
    face: {
      width: 255,
      height: 263,
      nearEye: { cx: 118, cy: 132, rx: 21, ry: 23, tiltRad: -0.04 },
      farEye: { cx: 204, cy: 126, rx: 14, ry: 19, tiltRad: 0.05 },
      mouthX: 174,
      mouthY: 184,
      mouthScale: 0.9,
      hasBaseSmile: true,
      lashColor: '#59372a',
      closedLashColor: '#59372a',
      defaultEyeColor: '#32b8b8',
    },
    accessories: {
      hair: { x: 4, y: -92, scale: 0.4, rotRad: 0.04 },
      hairByAccessory: {
        'flower-crown': { x: 4, y: -88, scale: 0.4, rotRad: 0.04, behindFrontEar: true },
        'pearl-ribbon': { x: 2, y: -84, scale: 0.42, rotRad: 0.06, behindFrontEar: true },
        'butterfly-bow': { x: -14, y: -90, scale: 0.33, rotRad: -0.16 },
        'star-clip': { x: -16, y: -76, scale: 0.28, rotRad: -0.14 },
      },
      neck: { x: 38, y: -4, scale: 0.38, rotRad: 0.1 },
    },
    bodyRegions: [
      { region: 'head', x: 58, y: -64, rx: 72, ry: 64 },
      { region: 'mane', x: 52, y: -112, rx: 64, ry: 42 },
      { region: 'neck', x: 32, y: -8, rx: 46, ry: 34 },
      { region: 'body', x: -16, y: 24, rx: 84, ry: 54 },
      { region: 'legs', x: 18, y: 98, rx: 92, ry: 48 },
      { region: 'tail', x: -108, y: -32, rx: 52, ry: 78 },
    ],
    noseHit: { x: 84, y: -56, r: 32 },
    bellyHit: { x: -12, y: 42, rx: 56, ry: 36 },
    mouthAnchor: { x: 80, y: -42 },
    leafAnchors: [
      { dx: 36, dy: -112, rot: -0.3 },
      { dx: -16, dy: 12, rot: 0.35 },
      { dx: -112, dy: -36, rot: -0.55 },
      { dx: 66, dy: -70, rot: 0.45 },
      { dx: -48, dy: 34, rot: 0.2 },
    ],
    motion: { breathAmpY: 2.3, headNodAmpY: 2.0, tailSwingAmp: 0.14 },
  },
};

export function getSpeciesRigConfig(species: AnimalSpecies): SpeciesRigConfig {
  return SPECIES_RIG_CONFIGS[species];
}

/**
 * Resolves the exact head-local anchor for a hair accessory, applying species-specific
 * placement and optional Clover ear-position compatibility adjustments.
 */
export function resolveHairAccessoryAnchor(
  species: AnimalSpecies,
  hairAccessory: HairAccessoryId,
  earPosition: BunnyEarPositionId = 'upright-alert',
): AccessoryAnchor {
  const cfg = SPECIES_RIG_CONFIGS[species];
  const base = cfg.accessories.hairByAccessory?.[hairAccessory] ?? cfg.accessories.hair;
  if (species === 'bunny' && hairAccessory !== 'none') {
    const adj = CLOVER_EAR_POSITION_ACCESSORY_SPECS[earPosition][hairAccessory];
    return {
      x: base.x + adj.dx,
      y: base.y + adj.dy,
      scale: base.scale,
      rotRad: base.rotRad + adj.dRotRad,
      behindFrontEar: adj.behindFrontEar,
    };
  }
  return base;
}
