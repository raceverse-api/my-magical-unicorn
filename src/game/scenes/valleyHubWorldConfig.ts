import type { ValleyLocationId } from '@/data/animals';
import type { AnimalSpecies } from '@/data/types';

export const VALLEY_WORLD_WIDTH = 1344;
export const VALLEY_WORLD_HEIGHT = 868;

/**
 * Target standing animal visual height as a fraction of landscape viewport height.
 * Strictly within the 18%-23% Product Owner specification across all 6 species and 5 viewports.
 */
export const VALLEY_ANIMAL_TARGET_HEIGHT_FRACTION = 0.205;
export const VALLEY_ANIMAL_MIN_HEIGHT_FRACTION = 0.18;
export const VALLEY_ANIMAL_MAX_HEIGHT_FRACTION = 0.23;

/**
 * Fallback rendered local heights (feet to crown/ear/horn tip in AnimalRig local px at scale=1)
 * calibrated for all 6 species; ValleyHubScene prefers live measured rig bounds when available.
 */
export const SPECIES_RENDERED_LOCAL_HEIGHT: Record<AnimalSpecies, number> = {
  unicorn: 344,
  dinosaur: 332,
  dragon: 336,
  bunny: 342,
  panda: 320,
  kitten: 312,
};

/**
 * Focal point inside the 1344x868 full-bleed world that keeps all 9 landmarks
 * comfortably visible on 4:3 tablets (1024x768, 1366x1024), 1180x820, 1280x800,
 * and 844x390 while maintaining strict 100% edge-to-edge full-screen coverage.
 */
export const VALLEY_WORLD_FOCUS_X = 684;
export const VALLEY_WORLD_FOCUS_Y = 446;

/**
 * Dry sunlit golden-cobblestone central crossroads ground contact point
 * for the dynamic AnimalRig (strictly clear of water and all 9 landmark polygons).
 */
export const VALLEY_WORLD_ANIMAL_GROUND = {
  x: 696,
  y: 546,
} as const;

export interface LandmarkGlowProfile {
  /** Very subtle colored silhouette rim in idle state (no white bloom, no continuous flash) */
  normalAlpha: number;
  /** Noticeably brighter soft highlight on hover/touch */
  highlightAlpha: number;
  /** Brief radiant pulse on selection before navigation */
  selectedAlpha: number;
}

export const DEFAULT_LANDMARK_GLOW: LandmarkGlowProfile = {
  normalAlpha: 0.1,
  highlightAlpha: 0.36,
  selectedAlpha: 0.6,
};

/**
 * Per-landmark glow overrides to prevent bright water/tulip areas (especially Aalsmeer Village
 * and Unicorn Spa) from blooming or spilling glow into surrounding scenery.
 */
export const LANDMARK_GLOW_OVERRIDES: Partial<Record<ValleyLocationId, LandmarkGlowProfile>> = {
  aalsmeer: {
    normalAlpha: 0.055,
    highlightAlpha: 0.26,
    selectedAlpha: 0.46,
  },
  spa: {
    normalAlpha: 0.065,
    highlightAlpha: 0.28,
    selectedAlpha: 0.48,
  },
};

export function getLandmarkGlowProfile(id: ValleyLocationId): LandmarkGlowProfile {
  return LANDMARK_GLOW_OVERRIDES[id] ?? DEFAULT_LANDMARK_GLOW;
}

export interface ValleyLandmarkConfig {
  id: ValleyLocationId;
  label: string;
  glowColor: number;
  glowHex: string;
  textureKey: string;
  glowTextureKey: string;
  centerX: number;
  centerY: number;
  width: number;
  height: number;
  labelX: number;
  labelY: number;
  /** Organic silhouette polygon in 1344x868 world coordinates */
  polygon: ReadonlyArray<readonly [number, number]>;
}

export const VALLEY_LANDMARKS: readonly ValleyLandmarkConfig[] = [
  {
    id: 'salon',
    label: 'Beauty Salon',
    glowColor: 0xffb8dc,
    glowHex: '#ffb8dc',
    textureKey: 'vh-landmark-salon',
    glowTextureKey: 'vh-glow-salon',
    centerX: 364,
    centerY: 262,
    width: 196,
    height: 240,
    labelX: 364,
    labelY: 368,
    polygon: [
      [364, 170],
      [402, 216],
      [424, 246],
      [426, 324],
      [434, 344],
      [364, 354],
      [294, 342],
      [304, 316],
      [304, 246],
      [326, 216],
    ],
  },
  {
    id: 'levels',
    label: '6 Adventures',
    glowColor: 0xb8f2a8,
    glowHex: '#b8f2a8',
    textureKey: 'vh-landmark-levels',
    glowTextureKey: 'vh-glow-levels',
    centerX: 555,
    centerY: 368,
    width: 230,
    height: 212,
    labelX: 566,
    labelY: 432,
    polygon: [
      [580, 290],
      [620, 310],
      [636, 366],
      [642, 404],
      [595, 412],
      [532, 410],
      [512, 446],
      [484, 446],
      [468, 394],
      [516, 364],
      [540, 312],
    ],
  },
  {
    id: 'castle',
    label: 'Rainbow Castle',
    glowColor: 0xffe28a,
    glowHex: '#ffe28a',
    textureKey: 'vh-landmark-castle',
    glowTextureKey: 'vh-glow-castle',
    centerX: 886,
    centerY: 236,
    width: 220,
    height: 268,
    labelX: 886,
    labelY: 358,
    polygon: [
      [896, 130],
      [918, 206],
      [944, 220],
      [964, 274],
      [968, 334],
      [896, 342],
      [804, 338],
      [808, 266],
      [828, 224],
      [866, 196],
    ],
  },
  {
    id: 'spa',
    label: 'Unicorn Spa',
    glowColor: 0x8cf2ff,
    glowHex: '#8cf2ff',
    textureKey: 'vh-landmark-spa',
    glowTextureKey: 'vh-glow-spa',
    centerX: 253,
    centerY: 459,
    width: 326,
    height: 258,
    labelX: 254,
    labelY: 562,
    polygon: [
      [130, 360],
      [195, 358],
      [242, 384],
      [275, 423],
      [382, 436],
      [388, 502],
      [326, 534],
      [232, 560],
      [146, 540],
      [118, 480],
      [122, 410],
    ],
  },
  {
    id: 'stable',
    label: 'Cozy Stable',
    glowColor: 0xffd18c,
    glowHex: '#ffd18c',
    textureKey: 'vh-landmark-stable',
    glowTextureKey: 'vh-glow-stable',
    centerX: 1094,
    centerY: 448,
    width: 380,
    height: 252,
    labelX: 1096,
    labelY: 548,
    polygon: [
      [1086, 350],
      [1178, 362],
      [1216, 410],
      [1256, 454],
      [1248, 504],
      [1134, 546],
      [1030, 524],
      [932, 480],
      [942, 434],
      [998, 406],
      [1026, 360],
    ],
  },
  {
    id: 'aalsmeer',
    label: 'Aalsmeer Village',
    glowColor: 0xffadc4,
    glowHex: '#ffadc4',
    textureKey: 'vh-landmark-aalsmeer',
    glowTextureKey: 'vh-glow-aalsmeer',
    centerX: 290,
    centerY: 647,
    width: 360,
    height: 298,
    labelX: 286,
    labelY: 774,
    polygon: [
      [394, 526],
      [434, 544],
      [442, 616],
      [398, 676],
      [376, 734],
      [282, 768],
      [168, 744],
      [138, 684],
      [206, 610],
      [246, 572],
      [344, 570],
    ],
  },
  {
    id: 'minigames',
    label: 'Mini-Games',
    glowColor: 0xa8dcff,
    glowHex: '#a8dcff',
    textureKey: 'vh-landmark-minigames',
    glowTextureKey: 'vh-glow-minigames',
    centerX: 570,
    centerY: 683,
    width: 228,
    height: 238,
    labelX: 568,
    labelY: 786,
    polygon: [
      [558, 592],
      [598, 634],
      [642, 662],
      [656, 744],
      [620, 772],
      [534, 774],
      [484, 750],
      [492, 668],
      [528, 636],
    ],
  },
  {
    id: 'photo',
    label: 'Photo Studio',
    glowColor: 0xffe49e,
    glowHex: '#ffe49e',
    textureKey: 'vh-landmark-photo',
    glowTextureKey: 'vh-glow-photo',
    centerX: 840,
    centerY: 639,
    width: 268,
    height: 258,
    labelX: 848,
    labelY: 752,
    polygon: [
      [868, 538],
      [918, 582],
      [946, 636],
      [940, 714],
      [892, 740],
      [826, 734],
      [754, 710],
      [734, 660],
      [754, 614],
      [792, 556],
    ],
  },
  {
    id: 'garden',
    label: 'Magic Garden',
    glowColor: 0xa8f7c4,
    glowHex: '#a8f7c4',
    textureKey: 'vh-landmark-garden',
    glowTextureKey: 'vh-glow-garden',
    centerX: 1120,
    centerY: 655,
    width: 320,
    height: 258,
    labelX: 1124,
    labelY: 766,
    polygon: [
      [1134, 554],
      [1182, 584],
      [1204, 646],
      [1252, 680],
      [1244, 732],
      [1162, 756],
      [1054, 732],
      [988, 690],
      [998, 636],
      [1076, 596],
      [1096, 564],
    ],
  },
] as const;

export interface ValleyHubAssetEntry {
  key: string;
  path: string;
}

export function getValleyHubAssetManifest(): ValleyHubAssetEntry[] {
  const entries: ValleyHubAssetEntry[] = [
    { key: 'vh-world-bg', path: './assets/valley-hub/valley-hub-world.jpg' },
  ];
  for (const lm of VALLEY_LANDMARKS) {
    entries.push(
      { key: lm.textureKey, path: `./assets/valley-hub/landmark-${lm.id}.webp` },
      { key: lm.glowTextureKey, path: `./assets/valley-hub/landmark-${lm.id}-glow.webp` },
    );
  }
  return entries;
}

export interface ValleyWorldLayout {
  viewportW: number;
  viewportH: number;
  /** Strictly uniform scale factor (cover fit — zero letterboxing, zero distortion) */
  scale: number;
  /** Top-left X of the 1344x868 world container in viewport pixels */
  offsetX: number;
  /** Top-left Y of the 1344x868 world container in viewport pixels */
  offsetY: number;
  /** Uniform scale of the AnimalRig inside world coordinates */
  animalWorldScale: number;
  worldToViewport: (wx: number, wy: number) => { x: number; y: number };
  viewportToWorld: (vx: number, vy: number) => { x: number; y: number };
}

/**
 * Single shared coordinate transform for the Valley Hub background, all 9 landmark
 * sprites, glow masks, polygon hit areas, storybook ribbon labels, and dynamic AnimalRig.
 * Guarantees 100% edge-to-edge full-screen coverage (zero black bars or blurred margins)
 * while keeping all 9 landmarks visible on primary tablets.
 */
/**
 * Computes uniform animal scale inside 1344x868 world coordinates so that the animal's
 * actual rendered height sits cleanly within 18%-23% (target 20.5%) of viewport height
 * across all 6 species and all tablet/mobile landscape viewports.
 */
export function computeValleyAnimalWorldScale(
  viewportW: number,
  viewportH: number,
  worldScale: number,
  species: AnimalSpecies = 'unicorn',
  measuredLocalHeight?: number,
): number {
  const safeH = Math.max(240, viewportH);
  const safeW = Math.max(320, viewportW);
  const effectiveWorldScale = Math.max(0.1, worldScale);
  const localHeight =
    measuredLocalHeight && measuredLocalHeight > 80
      ? measuredLocalHeight
      : SPECIES_RENDERED_LOCAL_HEIGHT[species];

  // Use landscape viewport height reference; in portrait still keep uniform non-stretched scale
  const referenceH = safeW >= safeH ? safeH : Math.min(safeH, safeW * 0.75);
  const targetRenderedPx = referenceH * VALLEY_ANIMAL_TARGET_HEIGHT_FRACTION;
  return targetRenderedPx / (localHeight * effectiveWorldScale);
}

export function computeValleyWorldLayout(
  viewportW: number,
  viewportH: number,
  species: AnimalSpecies = 'unicorn',
  measuredLocalHeight?: number,
): ValleyWorldLayout {
  const safeW = Math.max(320, viewportW);
  const safeH = Math.max(240, viewportH);

  const scale = Math.max(safeW / VALLEY_WORLD_WIDTH, safeH / VALLEY_WORLD_HEIGHT);
  const displayW = VALLEY_WORLD_WIDTH * scale;
  const displayH = VALLEY_WORLD_HEIGHT * scale;

  // Center around VALLEY_WORLD_FOCUS while clamping strictly so edges never expose empty space.
  // On ultra-wide compact mobile landscape (< 460px tall), shift focus slightly downward so
  // bottom-row storybook ribbons stay comfortably inside the viewport.
  const focusY = safeH < 460 ? 520 : VALLEY_WORLD_FOCUS_Y;
  const idealOffsetX = safeW * 0.5 - VALLEY_WORLD_FOCUS_X * scale;
  const idealOffsetY = safeH * 0.5 - focusY * scale;

  const minOffsetX = safeW - displayW;
  const minOffsetY = safeH - displayH;

  const offsetX = Math.max(minOffsetX, Math.min(0, idealOffsetX));
  const offsetY = Math.max(minOffsetY, Math.min(0, idealOffsetY));

  const animalWorldScale = computeValleyAnimalWorldScale(
    safeW,
    safeH,
    scale,
    species,
    measuredLocalHeight,
  );

  return {
    viewportW: safeW,
    viewportH: safeH,
    scale,
    offsetX,
    offsetY,
    animalWorldScale,
    worldToViewport: (wx: number, wy: number) => ({
      x: offsetX + wx * scale,
      y: offsetY + wy * scale,
    }),
    viewportToWorld: (vx: number, vy: number) => ({
      x: (vx - offsetX) / scale,
      y: (vy - offsetY) / scale,
    }),
  };
}

/** Standard ray-casting point-in-polygon check for deterministic hit verification */
export function pointInPolygon(
  px: number,
  py: number,
  polygon: ReadonlyArray<readonly [number, number]>,
): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i];
    const [xj, yj] = polygon[j];
    const intersect =
      yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}
