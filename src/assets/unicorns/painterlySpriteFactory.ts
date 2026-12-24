import Phaser from 'phaser';
import type {
  AnimalAppearance,
  BunnyTailStyleId,
  FurPatternId,
  HairAccessoryId,
  NeckAccessoryId,
  UnicornExpression,
} from '@/data/types';
import { ANIMAL_PRESETS } from '@/data/animals';
import {
  HORN_DECORATION_ANCHORS,
  UNICORN_HAIRSTYLE_PLACEMENTS,
  UNICORN_TAILSTYLE_PLACEMENTS,
  type FaceAnchorConfig,
  type PartPlacement,
  type SpeciesRigConfig,
} from '@/game/entities/speciesRigConfig';

export interface PainterlyTextureBundle {
  torso: string;
  tail: string;
  tailPlacement: PartPlacement;
  wingBack?: string;
  wingFront?: string;
  farHind: string;
  farFront: string;
  nearHind: string;
  nearFront: string;
  head: string;
  earBack?: string;
  earFront?: string;
  horn?: string;
  backMane?: string;
  backManePlacement?: PartPlacement;
  frontMane?: string;
  frontManePlacement?: PartPlacement;
  expressions: Record<UnicornExpression, string>;
  hairAccessory: string | null;
  neckAccessory: string | null;
  hornDecoration: { key: string; x: number; y: number; scale: number; rotRad: number } | null;
  /** All dynamically created CanvasTexture keys owned by this bundle for deterministic cleanup */
  ownedDynamicKeys: string[];
}

export const HAIR_ACCESSORY_TEXTURE: Record<HairAccessoryId, string | null> = {
  none: null,
  'flower-crown': 'acc-flower-crown',
  'butterfly-bow': 'acc-butterfly-bow',
  'star-clip': 'acc-star-clip',
  'pearl-ribbon': 'acc-pearl-ribbon',
  'woven-sun-hat': 'acc-woven-sun-hat',
  'strawberry-bow': 'acc-strawberry-bow',
};

export const NECK_ACCESSORY_TEXTURE: Record<NeckAccessoryId, string | null> = {
  none: null,
  'daisy-garland': 'acc-daisy-garland',
  'moon-locket': 'acc-moon-locket',
  'rainbow-ribbon': 'acc-rainbow-ribbon',
  'carrot-scarf': 'acc-carrot-scarf',
  'golden-bell-collar': 'acc-golden-bell-collar',
  'cozy-knit-capelet': 'acc-cozy-knit-capelet',
};

function normalizeHex(hex: string): string {
  return hex.trim().toLowerCase();
}

let dynamicTextureSeq = 0;

function nextDynamicKey(prefix: string, slot: string): string {
  dynamicTextureSeq += 1;
  return `${prefix}-${slot}-${dynamicTextureSeq}`;
}

/**
 * Shading-preserving painterly tint:
 * Supports single-hue coat/horn tinting and dual/multi-tone gradient hair tinting
 * (so Rainbow, Rosie, Starlight, Sunny, and custom Salon swatches look vibrant and distinct
 * while keeping all storybook fur/hair brushwork and specular highlights intact).
 */
function buildTintedPainterlyPart(
  scene: Phaser.Scene,
  sourceKey: string,
  prefix: string,
  slot: string,
  targetHex: string,
  defaultHex: string,
  mode: 'coat' | 'mane' | 'horn',
  ownedDynamicKeys: string[],
  secondaryHex?: string,
  accentHex?: string,
): string {
  const isDefaultSingle =
    normalizeHex(targetHex) === normalizeHex(defaultHex) &&
    (!secondaryHex || normalizeHex(secondaryHex) === normalizeHex(defaultHex));
  if (mode !== 'mane' && normalizeHex(targetHex) === normalizeHex(defaultHex)) {
    return sourceKey;
  }
  if (mode === 'mane' && isDefaultSingle) {
    return sourceKey;
  }

  const srcTex = scene.textures.get(sourceKey);
  const srcImg = srcTex?.getSourceImage() as HTMLImageElement | HTMLCanvasElement | undefined;
  if (!srcImg) return sourceKey;

  const w = srcImg.width;
  const h = srcImg.height;
  if (w <= 0 || h <= 0) return sourceKey;

  const cacheKey = nextDynamicKey(prefix, slot);
  const canvasTex = scene.textures.createCanvas(cacheKey, w, h);
  if (!canvasTex) return sourceKey;

  ownedDynamicKeys.push(cacheKey);
  const ctx = canvasTex.getContext();
  ctx.clearRect(0, 0, w, h);

  // 1. Original painterly base with full shading & alpha
  ctx.drawImage(srcImg, 0, 0, w, h);

  // 2. Apply shading-preserving tint masked strictly to opaque sprite pixels
  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';

  if (mode === 'mane') {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, targetHex);
    grad.addColorStop(0.55, secondaryHex ?? targetHex);
    grad.addColorStop(1, accentHex ?? secondaryHex ?? targetHex);

    ctx.globalCompositeOperation = 'color';
    ctx.globalAlpha = 0.84;
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = 0.26;
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  } else if (mode === 'horn') {
    ctx.globalCompositeOperation = 'color';
    ctx.globalAlpha = 0.82;
    ctx.fillStyle = targetHex;
    ctx.fillRect(0, 0, w, h);
  } else {
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = 0.42;
    ctx.fillStyle = targetHex;
    ctx.fillRect(0, 0, w, h);

    ctx.globalCompositeOperation = 'color';
    ctx.globalAlpha = 0.38;
    ctx.fillStyle = targetHex;
    ctx.fillRect(0, 0, w, h);
  }

  // Restore exact original alpha channel
  ctx.globalCompositeOperation = 'destination-in';
  ctx.globalAlpha = 1;
  ctx.drawImage(srcImg, 0, 0, w, h);
  ctx.restore();

  canvasTex.refresh();
  return cacheKey;
}

function drawPainterlyEye(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  tiltRad: number,
  eyeColor: string,
  lashColor: string,
  closedLashColor: string,
  expression: UnicornExpression,
  isNear: boolean,
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(tiltRad);

  if (expression === 'blinking' || expression === 'enjoying' || expression === 'giggling') {
    ctx.beginPath();
    ctx.moveTo(-rx * 0.85, ry * 0.08);
    ctx.quadraticCurveTo(0, -ry * 0.65, rx * 0.85, ry * 0.08);
    ctx.strokeStyle = closedLashColor;
    ctx.lineWidth = Math.max(3.6, rx * 0.2);
    ctx.lineCap = 'round';
    ctx.stroke();

    if (isNear) {
      ctx.beginPath();
      ctx.moveTo(-rx * 0.82, ry * 0.05);
      ctx.lineTo(-rx * 1.06, -ry * 0.14);
      ctx.lineWidth = Math.max(2.6, rx * 0.14);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (expression === 'shivering') {
    ctx.strokeStyle = closedLashColor;
    ctx.lineWidth = Math.max(3.6, rx * 0.18);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-rx * 0.55, -ry * 0.36);
    ctx.lineTo(rx * 0.45, 0);
    ctx.lineTo(-rx * 0.55, ry * 0.36);
    ctx.stroke();
    ctx.restore();
    return;
  }

  const scleraGrad = ctx.createLinearGradient(0, -ry, 0, ry);
  scleraGrad.addColorStop(0, '#ebe3f2');
  scleraGrad.addColorStop(0.28, '#fffdf9');
  scleraGrad.addColorStop(1, '#f7f1fa');

  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = scleraGrad;
  ctx.fill();
  ctx.strokeStyle = lashColor;
  ctx.lineWidth = 2.0;
  ctx.stroke();

  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 0, rx * 0.96, ry * 0.96, 0, 0, Math.PI * 2);
  ctx.clip();

  const irisRx = rx * 0.76;
  const irisRy = ry * 0.82;
  const pupilOffsetX =
    expression === 'silly' ? (isNear ? rx * 0.24 : -rx * 0.22) : rx * 0.1;
  const pupilOffsetY = expression === 'delighted' ? -ry * 0.05 : ry * 0.04;

  const irisGrad = ctx.createRadialGradient(
    pupilOffsetX,
    pupilOffsetY + irisRy * 0.32,
    irisRx * 0.12,
    pupilOffsetX,
    pupilOffsetY,
    irisRy * 1.05,
  );
  irisGrad.addColorStop(0, '#ffffff');
  irisGrad.addColorStop(0.22, eyeColor);
  irisGrad.addColorStop(0.75, eyeColor);
  irisGrad.addColorStop(1, '#261438');

  ctx.beginPath();
  ctx.ellipse(pupilOffsetX, pupilOffsetY, irisRx, irisRy, 0, 0, Math.PI * 2);
  ctx.fillStyle = irisGrad;
  ctx.fill();

  const pScale = expression === 'surprised' ? 0.36 : 0.52;
  ctx.beginPath();
  ctx.ellipse(pupilOffsetX, pupilOffsetY, irisRx * pScale, irisRy * pScale, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#1b0f2b';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(pupilOffsetX, pupilOffsetY + irisRy * 0.28, irisRx * 0.46, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.strokeStyle = 'rgba(255, 248, 232, 0.62)';
  ctx.lineWidth = Math.max(2.2, rx * 0.14);
  ctx.lineCap = 'round';
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(
    pupilOffsetX - irisRx * 0.34,
    pupilOffsetY - irisRy * 0.34,
    irisRx * 0.32,
    irisRy * 0.25,
    -0.3,
    0,
    Math.PI * 2,
  );
  ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(pupilOffsetX + irisRx * 0.32, pupilOffsetY + irisRy * 0.28, irisRx * 0.13, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.86)';
  ctx.fill();

  if (expression === 'sleepy') {
    ctx.fillStyle = 'rgba(235, 224, 240, 0.92)';
    ctx.fillRect(-rx * 1.2, -ry * 1.2, rx * 2.4, ry * 1.12);
    ctx.beginPath();
    ctx.moveTo(-rx, -ry * 0.08);
    ctx.quadraticCurveTo(0, ry * 0.06, rx, -ry * 0.08);
    ctx.strokeStyle = lashColor;
    ctx.lineWidth = 3.2;
    ctx.stroke();
  }

  ctx.restore();

  ctx.beginPath();
  ctx.ellipse(0, -1, rx * 1.03, ry * 1.02, 0, Math.PI * 1.06, Math.PI * 1.94);
  ctx.strokeStyle = lashColor;
  ctx.lineWidth = Math.max(3.6, rx * 0.19);
  ctx.lineCap = 'round';
  ctx.stroke();

  if (isNear) {
    ctx.beginPath();
    ctx.moveTo(-rx * 0.92, -ry * 0.34);
    ctx.quadraticCurveTo(-rx * 1.18, -ry * 0.48, -rx * 1.26, -ry * 0.68);
    ctx.lineWidth = Math.max(2.6, rx * 0.13);
    ctx.stroke();
  }

  ctx.restore();
}

function drawPainterlyMouth(
  ctx: CanvasRenderingContext2D,
  face: FaceAnchorConfig,
  expression: UnicornExpression,
): void {
  const { mouthX: mx, mouthY: my, mouthScale: s, lashColor, hasBaseSmile } = face;
  ctx.save();
  ctx.translate(mx, my);
  ctx.scale(s, s);
  ctx.strokeStyle = lashColor;
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (expression === 'delighted' || expression === 'giggling') {
    ctx.beginPath();
    ctx.moveTo(-18, -2);
    ctx.quadraticCurveTo(0, 22, 18, -2);
    ctx.quadraticCurveTo(0, 5, -18, -2);
    ctx.closePath();
    ctx.fillStyle = '#e56f8e';
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(0, 9, 8.5, 4.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#ff9eb8';
    ctx.fill();
  } else if (expression === 'silly') {
    ctx.beginPath();
    ctx.moveTo(-16, -2);
    ctx.quadraticCurveTo(0, 8, 16, -2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(2, 10, 7.5, 9.5, 0.1, 0, Math.PI * 2);
    ctx.fillStyle = '#ff7da6';
    ctx.fill();
    ctx.stroke();
  } else if (expression === 'surprised') {
    ctx.beginPath();
    ctx.ellipse(0, 4, 8.5, 10.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#e86f92';
    ctx.fill();
    ctx.stroke();
  } else if (expression === 'shivering') {
    ctx.beginPath();
    ctx.moveTo(-15, 2);
    ctx.quadraticCurveTo(-8, -4, 0, 2);
    ctx.quadraticCurveTo(8, 8, 15, 2);
    ctx.stroke();
  } else if (!hasBaseSmile) {
    if (expression === 'sleepy') {
      ctx.beginPath();
      ctx.moveTo(-10, 2);
      ctx.quadraticCurveTo(0, 5, 10, 1);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(-15, -2);
      ctx.quadraticCurveTo(0, 12, 15, -3);
      ctx.stroke();
    }
  }

  ctx.restore();
}

function buildExpressionTexture(
  scene: Phaser.Scene,
  prefix: string,
  face: FaceAnchorConfig,
  eyeColor: string,
  expression: UnicornExpression,
  ownedDynamicKeys: string[],
): string {
  const key = nextDynamicKey(prefix, `expr-${expression}`);
  const scale = 2;
  const tex = scene.textures.createCanvas(key, face.width * scale, face.height * scale);
  if (!tex) return key;

  ownedDynamicKeys.push(key);
  const ctx = tex.getContext();
  ctx.save();
  ctx.scale(scale, scale);

  drawPainterlyEye(
    ctx,
    face.nearEye.cx,
    face.nearEye.cy,
    face.nearEye.rx,
    face.nearEye.ry,
    face.nearEye.tiltRad ?? 0,
    eyeColor,
    face.lashColor,
    face.closedLashColor,
    expression,
    true,
  );
  drawPainterlyEye(
    ctx,
    face.farEye.cx,
    face.farEye.cy,
    face.farEye.rx,
    face.farEye.ry,
    face.farEye.tiltRad ?? 0,
    eyeColor,
    face.lashColor,
    face.closedLashColor,
    expression,
    false,
  );
  drawPainterlyMouth(ctx, face, expression);

  ctx.restore();
  tex.refresh();
  return key;
}

/**
 * Builds the complete painterly layered texture bundle for ANY of the 10 animals
 * across all 6 species, including all 5 unicorn mane styles, 4 tail styles, and 3 horn decorations.
 * Tracks every created CanvasTexture key in `ownedDynamicKeys` for leak-free cleanup.
 */
function buildPatternedBunnyPart(
  scene: Phaser.Scene,
  baseKey: string,
  prefix: string,
  slot: 'torso' | 'head',
  pattern: FurPatternId,
  shadeHex: string,
  ownedDynamicKeys: string[],
): string {
  if (pattern === 'solid') return baseKey;
  const srcTex = scene.textures.get(baseKey);
  const srcImg = srcTex?.getSourceImage() as HTMLImageElement | HTMLCanvasElement | undefined;
  if (!srcImg || srcImg.width <= 0 || srcImg.height <= 0) return baseKey;

  const w = srcImg.width;
  const h = srcImg.height;
  const key = nextDynamicKey(prefix, `${slot}-pat-${pattern}`);
  const canvasTex = scene.textures.createCanvas(key, w, h);
  if (!canvasTex) return baseKey;

  ownedDynamicKeys.push(key);
  const ctx = canvasTex.getContext();
  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(srcImg, 0, 0, w, h);

  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';

  if (pattern === 'dutch-saddle') {
    ctx.fillStyle = shadeHex;
    ctx.globalAlpha = 0.56;
    if (slot === 'torso') {
      ctx.beginPath();
      ctx.ellipse(w * 0.34, h * 0.52, w * 0.36, h * 0.44, -0.15, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.ellipse(w * 0.28, h * 0.48, w * 0.24, h * 0.34, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (pattern === 'spotted-meadow') {
    ctx.fillStyle = shadeHex;
    ctx.globalAlpha = 0.52;
    const spots =
      slot === 'torso'
        ? [
            [0.32, 0.38, 0.12],
            [0.54, 0.46, 0.1],
            [0.42, 0.64, 0.09],
            [0.68, 0.36, 0.08],
          ]
        : [
            [0.28, 0.34, 0.1],
            [0.44, 0.24, 0.08],
          ];
    for (const [sx, sy, sr] of spots) {
      ctx.beginPath();
      ctx.ellipse(w * sx, h * sy, w * sr, h * sr * 0.85, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (pattern === 'starry-freckles') {
    ctx.fillStyle = '#f5c04e';
    ctx.globalAlpha = 0.72;
    const pts =
      slot === 'torso'
        ? [
            [0.3, 0.38, 12],
            [0.48, 0.32, 9],
            [0.62, 0.48, 11],
            [0.38, 0.58, 10],
            [0.56, 0.64, 8],
          ]
        : [
            [0.32, 0.42, 8],
            [0.46, 0.26, 7],
          ];
    for (const [sx, sy, r] of pts) {
      const cx = w * sx;
      const cy = h * sy;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4;
        const rad = i % 2 === 0 ? r : r * 0.38;
        const px = cx + Math.cos(ang) * rad;
        const py = cy + Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    }
  } else if (pattern === 'belted-cream') {
    ctx.fillStyle = '#fffdf7';
    ctx.globalAlpha = 0.72;
    if (slot === 'torso') {
      ctx.beginPath();
      ctx.ellipse(w * 0.54, h * 0.52, w * 0.18, h * 0.48, 0.12, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.ellipse(w * 0.52, h * 0.3, w * 0.16, h * 0.14, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.globalCompositeOperation = 'destination-in';
  ctx.globalAlpha = 1;
  ctx.drawImage(srcImg, 0, 0, w, h);
  ctx.restore();
  canvasTex.refresh();
  return key;
}

function buildStyledBunnyTail(
  scene: Phaser.Scene,
  baseKey: string,
  prefix: string,
  tailStyle: BunnyTailStyleId,
  ownedDynamicKeys: string[],
): string {
  if (tailStyle === 'cotton-puff') return baseKey;
  const srcTex = scene.textures.get(baseKey);
  const srcImg = srcTex?.getSourceImage() as HTMLImageElement | HTMLCanvasElement | undefined;
  if (!srcImg || srcImg.width <= 0 || srcImg.height <= 0) return baseKey;

  const w = srcImg.width;
  const h = srcImg.height;
  const key = nextDynamicKey(prefix, `bunny-tail-${tailStyle}`);
  const canvasTex = scene.textures.createCanvas(key, w, h);
  if (!canvasTex) return baseKey;

  ownedDynamicKeys.push(key);
  const ctx = canvasTex.getContext();
  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(srcImg, 0, 0, w, h);

  ctx.save();
  if (tailStyle === 'ribbon-puff') {
    const cx = w * 0.62;
    const cy = h * 0.42;
    ctx.fillStyle = '#ff7ab2';
    ctx.strokeStyle = '#a83468';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(cx - 18, cy, 18, 13, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(cx + 18, cy, 18, 13, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffd8e8';
    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (tailStyle === 'starlight-tuft') {
    const stars = [
      [w * 0.42, h * 0.34, 15, '#ffe174'],
      [w * 0.66, h * 0.56, 12, '#fff5b8'],
      [w * 0.34, h * 0.64, 10, '#ffb4e0'],
    ] as const;
    for (const [cx, cy, r, col] of stars) {
      ctx.fillStyle = col;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4;
        const rad = i % 2 === 0 ? r : r * 0.36;
        const px = cx + Math.cos(ang) * rad;
        const py = cy + Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();
  canvasTex.refresh();
  return key;
}

export function buildPainterlyTextureBundle(
  scene: Phaser.Scene,
  rigId: string,
  config: SpeciesRigConfig,
  appearance: AnimalAppearance,
): PainterlyTextureBundle {
  const preset = ANIMAL_PRESETS[config.defaultPresetId].appearance;
  const prefix = `${rigId}-${config.species}`;
  const ownedDynamicKeys: string[] = [];

  const isUnicorn = config.species === 'unicorn';
  const isCanonicalLunaHair =
    isUnicorn &&
    normalizeHex(appearance.manePrimary) === normalizeHex(preset.manePrimary) &&
    normalizeHex(appearance.maneSecondary) === normalizeHex(preset.maneSecondary);

  const tintCoat = (src: string, slot: string) =>
    buildTintedPainterlyPart(
      scene,
      src,
      prefix,
      slot,
      appearance.bodyColor,
      preset.bodyColor,
      'coat',
      ownedDynamicKeys,
    );

  const tintMane = (src: string, slot: string) =>
    isCanonicalLunaHair
      ? src
      : buildTintedPainterlyPart(
          scene,
          src,
          prefix,
          slot,
          appearance.manePrimary,
          preset.manePrimary,
          'mane',
          ownedDynamicKeys,
          appearance.maneSecondary,
          appearance.maneAccent,
        );

  const tintTail = (src: string, slot: string) =>
    isUnicorn
      ? isCanonicalLunaHair &&
        normalizeHex(appearance.tailPrimary) === normalizeHex(preset.tailPrimary)
        ? src
        : buildTintedPainterlyPart(
            scene,
            src,
            prefix,
            slot,
            appearance.tailPrimary,
            preset.tailPrimary,
            'mane',
            ownedDynamicKeys,
            appearance.tailSecondary,
            appearance.maneAccent,
          )
      : tintCoat(src, slot);

  const tintHorn = (src: string, slot: string) =>
    buildTintedPainterlyPart(
      scene,
      src,
      prefix,
      slot,
      appearance.hornColor,
      preset.hornColor,
      'horn',
      ownedDynamicKeys,
    );

  // Resolve distinct unicorn hairstyle & tail style placements
  const hairPlacements = isUnicorn
    ? UNICORN_HAIRSTYLE_PLACEMENTS[appearance.hairstyle] ?? UNICORN_HAIRSTYLE_PLACEMENTS.flowing
    : null;
  const tailPlacement = isUnicorn
    ? UNICORN_TAILSTYLE_PLACEMENTS[appearance.tailStyle] ?? UNICORN_TAILSTYLE_PLACEMENTS.flowing
    : config.tail;

  const resolvedEyeColor =
    normalizeHex(appearance.eyeColor) === normalizeHex(preset.eyeColor)
      ? config.face.defaultEyeColor
      : appearance.eyeColor;

  const expressionsList: UnicornExpression[] = [
    'happy',
    'blinking',
    'delighted',
    'surprised',
    'enjoying',
    'sleepy',
    'giggling',
    'silly',
    'shivering',
  ];

  const expressions = {} as Record<UnicornExpression, string>;
  for (const expr of expressionsList) {
    expressions[expr] = buildExpressionTexture(
      scene,
      prefix,
      config.face,
      resolvedEyeColor,
      expr,
      ownedDynamicKeys,
    );
  }

  const hairAccKey = HAIR_ACCESSORY_TEXTURE[appearance.hairAccessory];
  const neckAccKey = NECK_ACCESSORY_TEXTURE[appearance.neckAccessory];

  let hornDecoration: PainterlyTextureBundle['hornDecoration'] = null;
  if (isUnicorn && appearance.hornDecoration !== 'none') {
    const dec = HORN_DECORATION_ANCHORS[appearance.hornDecoration];
    if (dec && scene.textures.exists(dec.textureKey)) {
      hornDecoration = {
        key: dec.textureKey,
        x: dec.x,
        y: dec.y,
        scale: dec.scale,
        rotRad: dec.rotRad,
      };
    }
  }

  const isBunny = config.species === 'bunny';
  const baseTorsoKey = tintCoat(config.torso.textureKey, 'torso');
  const baseHeadKey = tintCoat(config.head.textureKey, 'head');
  const baseTailKey = tintTail(tailPlacement.textureKey, 'tail');

  const finalTorsoKey = isBunny
    ? buildPatternedBunnyPart(
        scene,
        baseTorsoKey,
        prefix,
        'torso',
        appearance.furPattern ?? 'solid',
        appearance.bodyShadeColor,
        ownedDynamicKeys,
      )
    : baseTorsoKey;

  const finalHeadKey = isBunny
    ? buildPatternedBunnyPart(
        scene,
        baseHeadKey,
        prefix,
        'head',
        appearance.furPattern ?? 'solid',
        appearance.bodyShadeColor,
        ownedDynamicKeys,
      )
    : baseHeadKey;

  const finalTailKey = isBunny
    ? buildStyledBunnyTail(
        scene,
        baseTailKey,
        prefix,
        appearance.bunnyTailStyle ?? 'cotton-puff',
        ownedDynamicKeys,
      )
    : baseTailKey;

  return {
    torso: finalTorsoKey,
    tail: finalTailKey,
    tailPlacement,
    wingBack: config.wingBack ? tintMane(config.wingBack.textureKey, 'wing-back') : undefined,
    wingFront: config.wingFront ? tintMane(config.wingFront.textureKey, 'wing-front') : undefined,
    farHind: tintCoat(config.limbs.farHind.textureKey, 'far-hind'),
    farFront: tintCoat(config.limbs.farFront.textureKey, 'far-front'),
    nearHind: tintCoat(config.limbs.nearHind.textureKey, 'near-hind'),
    nearFront: tintCoat(config.limbs.nearFront.textureKey, 'near-front'),
    head: finalHeadKey,
    earBack: config.earBack ? tintCoat(config.earBack.textureKey, 'ear-back') : undefined,
    earFront: config.earFront ? tintCoat(config.earFront.textureKey, 'ear-front') : undefined,
    horn: config.horn ? tintHorn(config.horn.textureKey, 'horn') : undefined,
    backMane: hairPlacements
      ? tintMane(hairPlacements.back.textureKey, 'back-mane')
      : undefined,
    backManePlacement: hairPlacements?.back,
    frontMane: hairPlacements
      ? tintMane(hairPlacements.front.textureKey, 'front-mane')
      : undefined,
    frontManePlacement: hairPlacements?.front,
    expressions,
    hairAccessory: hairAccKey && scene.textures.exists(hairAccKey) ? hairAccKey : null,
    neckAccessory: neckAccKey && scene.textures.exists(neckAccKey) ? neckAccKey : null,
    hornDecoration,
    ownedDynamicKeys,
  };
}

/**
 * Complete manifest of all painterly modular sprite assets for all 6 species (10 animals),
 * 5 unicorn mane styles, 4 tail styles, and 10 shared accessories.
 */
export function getCharacterAssetManifest(): Array<{ key: string; path: string }> {
  return [
    // Unicorns (Luna, Rosie, Starlight, Sunny, Rainbow) — 12 base + 8 style variants = 20
    { key: 'char-luna-tail', path: './assets/characters/luna/tail.png' },
    { key: 'char-luna-tail-fluffy', path: './assets/characters/luna/tail-fluffy.png' },
    { key: 'char-luna-tail-ribbon', path: './assets/characters/luna/tail-ribbon.png' },
    { key: 'char-luna-tail-sparkle', path: './assets/characters/luna/tail-sparkle.png' },
    { key: 'char-luna-torso', path: './assets/characters/luna/torso.png' },
    { key: 'char-luna-head', path: './assets/characters/luna/head.png' },
    { key: 'char-luna-back-mane', path: './assets/characters/luna/back-mane.png' },
    { key: 'char-luna-back-mane-braided', path: './assets/characters/luna/back-mane-braided.png' },
    { key: 'char-luna-back-mane-twinkle-waves', path: './assets/characters/luna/back-mane-twinkle-waves.png' },
    { key: 'char-luna-front-mane', path: './assets/characters/luna/front-mane.png' },
    { key: 'char-luna-front-mane-royal-curls', path: './assets/characters/luna/front-mane-royal-curls.png' },
    { key: 'char-luna-front-mane-starlight-fringe', path: './assets/characters/luna/front-mane-starlight-fringe.png' },
    { key: 'char-luna-front-mane-braided-crown', path: './assets/characters/luna/front-mane-braided-crown.png' },
    { key: 'char-luna-front-mane-twinkle-waves', path: './assets/characters/luna/front-mane-twinkle-waves.png' },
    { key: 'char-luna-leg-far-hind', path: './assets/characters/luna/leg-far-hind.png' },
    { key: 'char-luna-leg-far-front', path: './assets/characters/luna/leg-far-front.png' },
    { key: 'char-luna-leg-near-hind', path: './assets/characters/luna/leg-near-hind.png' },
    { key: 'char-luna-leg-near-front', path: './assets/characters/luna/leg-near-front.png' },
    { key: 'char-luna-ear-back', path: './assets/characters/luna/ear-back.png' },
    { key: 'char-luna-ear-front', path: './assets/characters/luna/ear-front.png' },
    { key: 'char-luna-horn', path: './assets/characters/luna/horn.png' },

    // Barnaby — Baby Dinosaur (7)
    { key: 'char-barnaby-tail', path: './assets/characters/barnaby/tail.png' },
    { key: 'char-barnaby-torso', path: './assets/characters/barnaby/torso.png' },
    { key: 'char-barnaby-head', path: './assets/characters/barnaby/head.png' },
    { key: 'char-barnaby-arm-far', path: './assets/characters/barnaby/arm-far.png' },
    { key: 'char-barnaby-leg-far', path: './assets/characters/barnaby/leg-far.png' },
    { key: 'char-barnaby-leg-near', path: './assets/characters/barnaby/leg-near.png' },
    { key: 'char-barnaby-arm-near', path: './assets/characters/barnaby/arm-near.png' },

    // Mochi — Baby Panda (9)
    { key: 'char-mochi-tail', path: './assets/characters/mochi/tail.png' },
    { key: 'char-mochi-torso', path: './assets/characters/mochi/torso.png' },
    { key: 'char-mochi-head', path: './assets/characters/mochi/head.png' },
    { key: 'char-mochi-ear-back', path: './assets/characters/mochi/ear-back.png' },
    { key: 'char-mochi-ear-front', path: './assets/characters/mochi/ear-front.png' },
    { key: 'char-mochi-arm-far', path: './assets/characters/mochi/arm-far.png' },
    { key: 'char-mochi-leg-far', path: './assets/characters/mochi/leg-far.png' },
    { key: 'char-mochi-leg-near', path: './assets/characters/mochi/leg-near.png' },
    { key: 'char-mochi-arm-near', path: './assets/characters/mochi/arm-near.png' },

    // Ember — Baby Dragon (9)
    { key: 'char-ember-tail', path: './assets/characters/ember/tail.png' },
    { key: 'char-ember-torso', path: './assets/characters/ember/torso.png' },
    { key: 'char-ember-head', path: './assets/characters/ember/head.png' },
    { key: 'char-ember-wing-back', path: './assets/characters/ember/wing-back.png' },
    { key: 'char-ember-wing-front', path: './assets/characters/ember/wing-front.png' },
    { key: 'char-ember-arm-far', path: './assets/characters/ember/arm-far.png' },
    { key: 'char-ember-leg-far', path: './assets/characters/ember/leg-far.png' },
    { key: 'char-ember-leg-near', path: './assets/characters/ember/leg-near.png' },
    { key: 'char-ember-arm-near', path: './assets/characters/ember/arm-near.png' },

    // Clover — Bunny (9)
    { key: 'char-clover-tail', path: './assets/characters/clover/tail.png' },
    { key: 'char-clover-torso', path: './assets/characters/clover/torso.png' },
    { key: 'char-clover-head', path: './assets/characters/clover/head.png' },
    { key: 'char-clover-ear-back', path: './assets/characters/clover/ear-back.png' },
    { key: 'char-clover-ear-front', path: './assets/characters/clover/ear-front.png' },
    { key: 'char-clover-leg-far-hind', path: './assets/characters/clover/leg-far-hind.png' },
    { key: 'char-clover-leg-far-front', path: './assets/characters/clover/leg-far-front.png' },
    { key: 'char-clover-leg-near-hind', path: './assets/characters/clover/leg-near-hind.png' },
    { key: 'char-clover-leg-near-front', path: './assets/characters/clover/leg-near-front.png' },

    // Pip — Magical Kitten (9)
    { key: 'char-pip-tail', path: './assets/characters/pip/tail.png' },
    { key: 'char-pip-torso', path: './assets/characters/pip/torso.png' },
    { key: 'char-pip-head', path: './assets/characters/pip/head.png' },
    { key: 'char-pip-ear-back', path: './assets/characters/pip/ear-back.png' },
    { key: 'char-pip-ear-front', path: './assets/characters/pip/ear-front.png' },
    { key: 'char-pip-leg-far-hind', path: './assets/characters/pip/leg-far-hind.png' },
    { key: 'char-pip-leg-far-front', path: './assets/characters/pip/leg-far-front.png' },
    { key: 'char-pip-leg-near-hind', path: './assets/characters/pip/leg-near-hind.png' },
    { key: 'char-pip-leg-near-front', path: './assets/characters/pip/leg-near-front.png' },

    // Shared Painterly Accessories & Horn Decorations (10)
    { key: 'acc-flower-crown', path: './assets/characters/accessories/flower-crown.png' },
    { key: 'acc-butterfly-bow', path: './assets/characters/accessories/butterfly-bow.png' },
    { key: 'acc-star-clip', path: './assets/characters/accessories/star-clip.png' },
    { key: 'acc-pearl-ribbon', path: './assets/characters/accessories/pearl-ribbon-v2.png' },
    { key: 'acc-daisy-garland', path: './assets/characters/accessories/daisy-garland.png' },
    { key: 'acc-moon-locket', path: './assets/characters/accessories/moon-locket.png' },
    { key: 'acc-rainbow-ribbon', path: './assets/characters/accessories/rainbow-ribbon.png' },
    { key: 'acc-horn-charm', path: './assets/characters/accessories/horn-charm.png' },
    { key: 'acc-horn-star-ring', path: './assets/characters/accessories/horn-star-ring.png' },
    { key: 'acc-horn-crystal-sparkle', path: './assets/characters/accessories/horn-crystal-sparkle.png' },
    { key: 'acc-woven-sun-hat', path: './assets/characters/accessories/woven-sun-hat.png' },
    { key: 'acc-strawberry-bow', path: './assets/characters/accessories/strawberry-bow.png' },
    { key: 'acc-carrot-scarf', path: './assets/characters/accessories/carrot-scarf.png' },
    { key: 'acc-golden-bell-collar', path: './assets/characters/accessories/golden-bell-collar.png' },
    { key: 'acc-cozy-knit-capelet', path: './assets/characters/accessories/cozy-knit-capelet.png' },
  ];
}
