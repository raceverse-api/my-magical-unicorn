import type { AnimalId, AnimalSpecies, BodyRegion } from '@/data/types';

export type PilotCharacterId = 'luna' | 'barnaby' | 'mochi';

export type RigArchetype = 'quadruped-equine' | 'bipedal-toddler' | 'compact-panda';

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
  /** Logical overlay canvas size aligned to head sprite */
  width: number;
  height: number;
  nearEye: EyeSocketSpec;
  farEye: EyeSocketSpec;
  mouthX: number;
  mouthY: number;
  mouthScale: number;
  /** Whether the base head already has a subtle neutral smile (e.g. Barnaby) */
  hasBaseSmile: boolean;
  /** Lash/brow ink color matching character's painterly palette */
  lashColor: string;
  /** Closed-eye lash color (e.g. warm cream/dark contrast on panda patches) */
  closedLashColor: string;
  /** Default iris tint when using preset eye color */
  defaultEyeColor: string;
}

export interface AccessoryAnchor {
  x: number;
  y: number;
  scale: number;
  rotRad: number;
}

export interface SpeciesRigConfig {
  id: PilotCharacterId;
  species: AnimalSpecies;
  archetype: RigArchetype;
  /** Ground shadow relative to rig root */
  shadow: { x: number; y: number; width: number; height: number; color: number; alpha: number };
  /** Head pivot relative to characterRoot */
  headPivot: { x: number; y: number };
  /** Torso base offset inside torsoGroup */
  torso: PartPlacement;
  /** Tail anchored to characterRoot */
  tail: PartPlacement;
  /** Four independent limb placements (all anchored to characterRoot) */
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
  horn?: PartPlacement;
  backMane?: PartPlacement;
  frontMane?: PartPlacement;
  /** Expression overlay aligned to head (relative to headPivot) */
  faceOverlayOffset: { x: number; y: number; scale: number };
  face: FaceAnchorConfig;
  /** Accessories anchored to headPivot (hair/horn) or torsoGroup (neck) */
  accessories: {
    hair: AccessoryAnchor;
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
    frontLimbSwingAmp: number;
    hindLimbSwingAmp: number;
    bounceArmLiftRad: number;
    bounceLegLiftY: number;
  };
}

/**
 * Pilot gate: returns the painterly pilot character ID for Luna, Barnaby, and Mochi only.
 * All other 7 production animals return null and stay on the existing legacy rig.
 */
export function resolvePilotCharacterId(
  species: AnimalSpecies,
  animalId?: AnimalId,
): PilotCharacterId | null {
  if (species === 'dinosaur') return 'barnaby';
  if (species === 'panda') return 'mochi';
  if (species === 'unicorn' && (!animalId || animalId === 'luna')) {
    return 'luna';
  }
  return null;
}

const DEG = Math.PI / 180;

export const PILOT_RIG_CONFIGS: Record<PilotCharacterId, SpeciesRigConfig> = {
  // 1. LUNA — Unicorn (Quadruped Equine Archetype)
  luna: {
    id: 'luna',
    species: 'unicorn',
    archetype: 'quadruped-equine',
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
    tail: {
      textureKey: 'char-luna-tail',
      x: -82,
      y: 8,
      scale: 0.56,
      originX: 0.85,
      originY: 0.16,
      baseRotRad: 0,
    },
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
    // Relative to headPivot (64, -56)
    head: {
      textureKey: 'char-luna-head',
      x: 6,
      y: -18,
      scale: 0.6,
      originX: 0.46,
      originY: 0.62,
      baseRotRad: 0,
    },
    backMane: {
      textureKey: 'char-luna-back-mane',
      x: -38,
      y: -18,
      scale: 0.54,
      originX: 0.65,
      originY: 0.18,
      baseRotRad: 0,
    },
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
    frontMane: {
      textureKey: 'char-luna-front-mane',
      x: 16,
      y: -76,
      scale: 0.48,
      originX: 0.48,
      originY: 0.46,
      baseRotRad: 4 * DEG,
    },
    faceOverlayOffset: { x: 6, y: -18, scale: 0.6 },
    // Coordinates in head.png pixel space (200 x 241), origin (0.46, 0.62)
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
    motion: {
      breathAmpY: 2.5,
      headNodAmpY: 2.2,
      tailSwingAmp: 0.11,
      frontLimbSwingAmp: 0.1,
      hindLimbSwingAmp: 0.09,
      bounceArmLiftRad: -0.28,
      bounceLegLiftY: 0.16,
    },
  },

  // 2. BARNABY — Baby Dinosaur (Bipedal Toddler Archetype)
  barnaby: {
    id: 'barnaby',
    species: 'dinosaur',
    archetype: 'bipedal-toddler',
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
    // Relative to headPivot (24, -30)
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
    // Coordinates in barnaby/head.png pixel space (312 x 324), origin (0.42, 0.72)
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
      neck: { x: 22, y: -18, scale: 0.42, rotRad: 0.04 },
    },
    bodyRegions: [
      { region: 'head', x: 38, y: -88, rx: 76, ry: 66 },
      // Dorsal crest & crown plates map to 'mane' for Spa brushing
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
    motion: {
      breathAmpY: 3.0,
      headNodAmpY: 2.6,
      tailSwingAmp: 0.14,
      frontLimbSwingAmp: 0.16,
      hindLimbSwingAmp: 0.08,
      bounceArmLiftRad: -0.52,
      bounceLegLiftY: 0.14,
    },
  },

  // 3. MOCHI — Baby Panda (Compact Toddler Panda Archetype)
  mochi: {
    id: 'mochi',
    species: 'panda',
    archetype: 'compact-panda',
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
    // Relative to headPivot (6, -26)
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
    faceOverlayOffset: { x: 2, y: -32, scale: 0.54 },
    // Coordinates in mochi/head.png pixel space (283 x 304), origin (0.5, 0.64)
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
      neck: { x: 4, y: -8, scale: 0.44, rotRad: 0 },
    },
    bodyRegions: [
      { region: 'head', x: 10, y: -74, rx: 74, ry: 68 },
      // Fluffy head crown & ears map to 'mane' for Spa brushing
      { region: 'mane', x: 4, y: -116, rx: 68, ry: 44 },
      { region: 'neck', x: 6, y: -12, rx: 56, ry: 34 },
      { region: 'body', x: 0, y: 42, rx: 78, ry: 64 },
      { region: 'legs', x: -4, y: 112, rx: 74, ry: 44 },
      { region: 'tail', x: -72, y: 80, rx: 38, ry: 36 },
    ],
    noseHit: { x: 34, y: -62, r: 32 },
    bellyHit: { x: 4, y: 50, rx: 56, ry: 46 },
    mouthAnchor: { x: 30, y: -46 },
    leafAnchors: [
      { dx: -16, dy: -118, rot: -0.3 },
      { dx: 12, dy: 28, rot: 0.25 },
      { dx: -64, dy: 72, rot: -0.5 },
      { dx: 48, dy: -74, rot: 0.4 },
      { dx: -26, dy: 54, rot: 0.15 },
    ],
    motion: {
      breathAmpY: 2.8,
      headNodAmpY: 2.4,
      tailSwingAmp: 0.16,
      frontLimbSwingAmp: 0.14,
      hindLimbSwingAmp: 0.08,
      bounceArmLiftRad: -0.45,
      bounceLegLiftY: 0.14,
    },
  },
};
