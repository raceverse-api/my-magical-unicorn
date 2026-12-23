import Phaser from 'phaser';

export interface SceneGroundPlacement {
  /** Normalized horizontal coordinate (0..1) on the painted background image */
  bgU: number;
  /** Normalized vertical coordinate (0..1) of the ground-contact surface on the painted background */
  bgV: number;
  /** Reference uniform scale multiplier at 1280x800 */
  scaleDesktop: number;
  /** Uniform scale multiplier on compact mobile landscape (< 480px tall) */
  scaleCompact: number;
  /** Optional minimum & maximum viewport Y fraction for the foot contact point so HUD never covers feet */
  minFootYFraction?: number;
  maxFootYFraction?: number;
}

export interface GroundedTransform {
  x: number;
  y: number;
  scale: number;
  groundY: number;
}

/**
 * Verified dry-ground contact coordinates in normalized background-image space (bgU, bgV).
 * Anchoring feet to the painted artwork prevents animals from drifting into canals,
 * lagoons, or streams when aspect ratios change (1280x800, 1024x768, 844x390, etc.).
 */
export const SCENE_GROUND_PLACEMENTS: Record<string, SceneGroundPlacement> = {
  // Rainbow Valley Hub: central sunlit meadow clearing (well clear of left waterfall lagoon)
  valley: {
    bgU: 0.48,
    bgV: 0.74,
    scaleDesktop: 0.94,
    scaleCompact: 0.9,
    minFootYFraction: 0.68,
    maxFootYFraction: 0.82,
  },
  // Unicorn Spa: center of the warm oak wooden bathing deck
  spa: {
    bgU: 0.5,
    bgV: 0.77,
    scaleDesktop: 1.24,
    scaleCompact: 1.08,
    minFootYFraction: 0.72,
    maxFootYFraction: 0.8,
  },
  // Beauty Salon (title-valley.jpg): sunlit grassy flower meadow on left (clear of right stream)
  salon: {
    bgU: 0.31,
    bgV: 0.77,
    scaleDesktop: 1.14,
    scaleCompact: 1.04,
    minFootYFraction: 0.7,
    maxFootYFraction: 0.84,
  },
  // Adopt preview (title-valley.jpg): sunlit grass on right side beside adopt tray
  adopt: {
    bgU: 0.73,
    bgV: 0.75,
    scaleDesktop: 1.06,
    scaleCompact: 0.95,
    minFootYFraction: 0.68,
    maxFootYFraction: 0.84,
  },
  // Cozy Stable (cozy-stable.jpg): golden hay bedding center floor
  stable: {
    bgU: 0.5,
    bgV: 0.83,
    scaleDesktop: 1.2,
    scaleCompact: 1.04,
    minFootYFraction: 0.74,
    maxFootYFraction: 0.82,
  },
  // Magic Garden (title-valley.jpg): dry grassy meadow left of stream
  garden: {
    bgU: 0.27,
    bgV: 0.77,
    scaleDesktop: 1.04,
    scaleCompact: 0.94,
    minFootYFraction: 0.7,
    maxFootYFraction: 0.84,
  },
  // Rainbow Castle (rainbow-castle.jpg): wide sunlit checkered pearl tile hall floor
  castle: {
    bgU: 0.5,
    bgV: 0.8,
    scaleDesktop: 1.12,
    scaleCompact: 1.0,
    minFootYFraction: 0.72,
    maxFootYFraction: 0.84,
  },
  // Magical Aalsmeer (aalsmeer-village.jpg): dry sunlit tulip-garden path in front of the greenhouse (above the canal)
  aalsmeer: {
    bgU: 0.25,
    bgV: 0.68,
    scaleDesktop: 0.92,
    scaleCompact: 0.82,
    minFootYFraction: 0.62,
    maxFootYFraction: 0.72,
  },
  // Photo Studio per-background ground points (so switching Photo Studio backgrounds keeps feet grounded!)
  'photo:bg-valley': {
    bgU: 0.5,
    bgV: 0.75,
    scaleDesktop: 1.18,
    scaleCompact: 1.04,
    minFootYFraction: 0.7,
    maxFootYFraction: 0.8,
  },
  'photo:bg-spa': {
    bgU: 0.5,
    bgV: 0.77,
    scaleDesktop: 1.2,
    scaleCompact: 1.04,
    minFootYFraction: 0.72,
    maxFootYFraction: 0.8,
  },
  'photo:bg-stable': {
    bgU: 0.5,
    bgV: 0.82,
    scaleDesktop: 1.18,
    scaleCompact: 1.04,
    minFootYFraction: 0.74,
    maxFootYFraction: 0.82,
  },
  'photo:bg-castle': {
    bgU: 0.5,
    bgV: 0.8,
    scaleDesktop: 1.18,
    scaleCompact: 1.04,
    minFootYFraction: 0.72,
    maxFootYFraction: 0.82,
  },
  'photo:bg-aalsmeer': {
    bgU: 0.62,
    bgV: 0.84,
    scaleDesktop: 1.06,
    scaleCompact: 0.92,
    minFootYFraction: 0.75,
    maxFootYFraction: 0.82,
  },
};

export function computeUniformViewportScale(viewportW: number, viewportH: number): number {
  const safeW = Math.max(320, viewportW);
  const safeH = Math.max(240, viewportH);
  return Math.min(safeW / 1280, safeH / 800);
}

/**
 * Pure math mapping a background-image normalized point (bgU, bgV) through a cover-fit
 * background into exact viewport coordinates, positioning the animal so its species-specific
 * foot contact (footOffsetLocalY) sits cleanly on the ground surface with strictly uniform scale.
 */
export function computeGroundedTransform(
  bgNaturalW: number,
  bgNaturalH: number,
  viewportW: number,
  viewportH: number,
  placement: SceneGroundPlacement,
  footOffsetLocalY: number,
): GroundedTransform {
  const safeBgW = Math.max(1, bgNaturalW);
  const safeBgH = Math.max(1, bgNaturalH);
  const coverScale = Math.max(viewportW / safeBgW, viewportH / safeBgH);
  const displayW = safeBgW * coverScale;
  const displayH = safeBgH * coverScale;

  const rawX = viewportW * 0.5 + (placement.bgU - 0.5) * displayW;
  const rawGroundY = viewportH * 0.5 + (placement.bgV - 0.5) * displayH;

  const minY = (placement.minFootYFraction ?? 0.65) * viewportH;
  const maxY = (placement.maxFootYFraction ?? 0.86) * viewportH;
  const groundY = Math.max(minY, Math.min(maxY, rawGroundY));

  const x = Math.max(viewportW * 0.14, Math.min(viewportW * 0.86, rawX));

  const isCompact = viewportH < 480;
  const baseScale = computeUniformViewportScale(viewportW, viewportH);
  const scale = baseScale * (isCompact ? placement.scaleCompact : placement.scaleDesktop);

  // Align species-specific foot/shadow contact Y directly to groundY
  const y = groundY - footOffsetLocalY * scale;

  return { x, y, scale, groundY };
}

export function computeGroundedFromBgImage(
  bg: Phaser.GameObjects.Image | null,
  viewportW: number,
  viewportH: number,
  placement: SceneGroundPlacement,
  footOffsetLocalY: number,
): GroundedTransform {
  const naturalW = bg?.width || 1440;
  const naturalH = bg?.height || 810;
  return computeGroundedTransform(
    naturalW,
    naturalH,
    viewportW,
    viewportH,
    placement,
    footOffsetLocalY,
  );
}
