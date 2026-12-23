import Phaser from 'phaser';
import type { UnicornAppearance, UnicornExpression } from '@/data/types';

export interface UnicornTextureSet {
  keyPrefix: string;
  tail: string;
  backLegs: string;
  body: string;
  frontLegs: string;
  backMane: string;
  head: string;
  earBack: string;
  earFront: string;
  horn: string;
  frontMane: string;
  eyes: Record<UnicornExpression, string>;
  hairAccessory: string;
  neckAccessory: string;
  hornDecoration: string;
}

const OUTLINE_COLOR = 'rgba(106, 76, 138, 0.58)';

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function createHiDpiTexture(
  scene: Phaser.Scene,
  key: string,
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
): string {
  if (scene.textures.exists(key)) {
    scene.textures.remove(key);
  }
  const scale = 2;
  const tex = scene.textures.createCanvas(key, width * scale, height * scale);
  if (!tex) return key;
  const ctx = tex.getContext();
  ctx.save();
  ctx.scale(scale, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  draw(ctx, width, height);
  ctx.restore();
  tex.refresh();
  return key;
}

function drawStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  points = 5,
): void {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / points - Math.PI / 2;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function drawTailLayer(ctx: CanvasRenderingContext2D, a: UnicornAppearance): void {
  // Flowing S-curve lush tail anchored near top-right (175, 45)
  const drawStrand = (
    pathFn: () => void,
    c1: string,
    c2: string,
    x0: number,
    y0: number,
    x1: number,
    y1: number,
  ) => {
    const grad = ctx.createLinearGradient(x0, y0, x1, y1);
    grad.addColorStop(0, c1);
    grad.addColorStop(0.65, c2);
    grad.addColorStop(1, a.maneAccent);
    ctx.beginPath();
    pathFn();
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = 2.4;
    ctx.stroke();
  };

  // Back ribbon
  drawStrand(
    () => {
      ctx.moveTo(168, 42);
      ctx.bezierCurveTo(112, 12, 54, 46, 40, 114);
      ctx.bezierCurveTo(28, 168, 56, 210, 96, 218);
      ctx.bezierCurveTo(64, 188, 70, 146, 102, 122);
      ctx.bezierCurveTo(132, 100, 160, 82, 178, 62);
      ctx.closePath();
    },
    a.tailSecondary,
    a.tailPrimary,
    170,
    40,
    40,
    210,
  );

  // Main upper curl
  drawStrand(
    () => {
      ctx.moveTo(174, 44);
      ctx.bezierCurveTo(128, 28, 86, 66, 76, 122);
      ctx.bezierCurveTo(68, 168, 92, 198, 134, 206);
      ctx.bezierCurveTo(108, 178, 112, 140, 138, 114);
      ctx.bezierCurveTo(156, 96, 176, 76, 182, 56);
      ctx.closePath();
    },
    a.tailPrimary,
    a.tailSecondary,
    174,
    44,
    84,
    200,
  );

  // Glossy hair highlight ribbons
  ctx.beginPath();
  ctx.moveTo(154, 52);
  ctx.bezierCurveTo(114, 52, 92, 84, 88, 128);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.lineWidth = 6;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(122, 62);
  ctx.bezierCurveTo(78, 68, 56, 102, 56, 146);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
  ctx.lineWidth = 4.5;
  ctx.stroke();
}

function drawLeg(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  a: UnicornAppearance,
  isBack: boolean,
): void {
  ctx.save();
  ctx.translate(x, y);

  // Leg shaft with organic shoulder taper (no harsh top seam)
  const grad = ctx.createLinearGradient(0, 0, w, 0);
  if (isBack) {
    grad.addColorStop(0, a.bodyShadeColor);
    grad.addColorStop(0.6, a.bodyColor);
    grad.addColorStop(1, a.bodyShadeColor);
  } else {
    grad.addColorStop(0, a.bodyColor);
    grad.addColorStop(0.55, '#ffffff');
    grad.addColorStop(1, a.bodyShadeColor);
  }

  ctx.beginPath();
  ctx.moveTo(2, 0);
  ctx.lineTo(w + 2, 0);
  ctx.bezierCurveTo(w + 4, h * 0.45, w - 2, h - 22, w - 2, h - 22);
  ctx.lineTo(6, h - 22);
  ctx.bezierCurveTo(0, h * 0.45, 0, 12, 2, 0);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  // Side outlines only so upper shoulder blends seamlessly into the torso
  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(3, 18);
  ctx.bezierCurveTo(0, h * 0.48, 4, h - 34, 6, h - 22);
  ctx.moveTo(w + 1, 18);
  ctx.bezierCurveTo(w + 3, h * 0.48, w, h - 34, w - 2, h - 22);
  ctx.stroke();

  // Fluffy fetlock tuft
  ctx.beginPath();
  ctx.moveTo(4, h - 28);
  ctx.quadraticCurveTo(w * 0.5, h - 18, w - 1, h - 28);
  ctx.quadraticCurveTo(w + 3, h - 18, w - 4, h - 14);
  ctx.lineTo(6, h - 14);
  ctx.quadraticCurveTo(-1, h - 18, 4, h - 28);
  ctx.fillStyle = a.bodyColor;
  ctx.fill();

  // Pearlescent glossy hoof
  const hoofGrad = ctx.createLinearGradient(2, h - 24, w, h);
  hoofGrad.addColorStop(0, a.hoofColor);
  hoofGrad.addColorStop(0.55, '#ffffff');
  hoofGrad.addColorStop(1, a.hoofColor);

  ctx.beginPath();
  ctx.moveTo(5, h - 24);
  ctx.lineTo(w - 3, h - 24);
  ctx.quadraticCurveTo(w + 3, h - 6, w - 4, h);
  ctx.quadraticCurveTo(w * 0.5, h + 4, 4, h);
  ctx.quadraticCurveTo(-2, h - 6, 5, h - 24);
  ctx.closePath();
  ctx.fillStyle = hoofGrad;
  ctx.fill();
  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Hoof specular dot
  ctx.beginPath();
  ctx.ellipse(w * 0.36, h - 13, 4.5, 6.5, -0.25, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.fill();

  ctx.restore();
}

function drawBodyLayer(ctx: CanvasRenderingContext2D, a: UnicornAppearance): void {
  // Plump, friendly animated-film foal/unicorn torso + curved neck base
  const bodyGrad = ctx.createRadialGradient(132, 92, 18, 145, 118, 130);
  bodyGrad.addColorStop(0, '#ffffff');
  bodyGrad.addColorStop(0.45, a.bodyColor);
  bodyGrad.addColorStop(1, a.bodyShadeColor);

  ctx.beginPath();
  // Start at back of rump, sweep around chest and neck
  ctx.moveTo(42, 108);
  ctx.bezierCurveTo(34, 62, 82, 46, 134, 58);
  // Up into graceful neck
  ctx.bezierCurveTo(166, 62, 178, 36, 188, 14);
  ctx.lineTo(234, 24);
  // Front of chest
  ctx.bezierCurveTo(254, 64, 258, 112, 236, 146);
  // Rounded soft belly
  ctx.bezierCurveTo(208, 182, 112, 188, 66, 166);
  // Rounded rump
  ctx.bezierCurveTo(38, 152, 34, 128, 42, 108);
  ctx.closePath();

  ctx.fillStyle = bodyGrad;
  ctx.fill();
  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.lineWidth = 2.8;
  ctx.stroke();

  // Warm rim highlight along upper back
  ctx.beginPath();
  ctx.moveTo(64, 72);
  ctx.bezierCurveTo(104, 56, 142, 62, 168, 72);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.lineWidth = 7;
  ctx.stroke();

  // Subtle magical flank emblem (star + two tiny sparkles)
  ctx.save();
  ctx.globalAlpha = 0.72;
  drawStar(ctx, 88, 112, 14, 6, 5);
  const starGrad = ctx.createLinearGradient(74, 98, 102, 126);
  starGrad.addColorStop(0, a.manePrimary);
  starGrad.addColorStop(1, a.maneSecondary);
  ctx.fillStyle = starGrad;
  ctx.fill();

  drawStar(ctx, 108, 96, 6, 2.5, 4);
  ctx.fillStyle = a.hornColor;
  ctx.fill();

  drawStar(ctx, 70, 124, 5, 2, 4);
  ctx.fillStyle = a.maneAccent;
  ctx.fill();
  ctx.restore();
}

function drawEar(
  ctx: CanvasRenderingContext2D,
  a: UnicornAppearance,
  isBack: boolean,
): void {
  ctx.save();
  const grad = ctx.createLinearGradient(10, 62, 42, 6);
  grad.addColorStop(0, isBack ? a.bodyShadeColor : a.bodyColor);
  grad.addColorStop(1, '#ffffff');

  ctx.beginPath();
  ctx.moveTo(14, 62);
  ctx.bezierCurveTo(4, 34, 14, 10, 32, 4);
  ctx.bezierCurveTo(48, 18, 52, 44, 40, 64);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Soft pastel inner ear
  const innerGrad = ctx.createLinearGradient(20, 56, 34, 16);
  innerGrad.addColorStop(0, hexToRgba(a.cheekColor, 0.75));
  innerGrad.addColorStop(1, '#ffe6f0');
  ctx.beginPath();
  ctx.moveTo(20, 56);
  ctx.bezierCurveTo(15, 36, 20, 20, 31, 14);
  ctx.bezierCurveTo(40, 24, 42, 42, 34, 56);
  ctx.closePath();
  ctx.fillStyle = innerGrad;
  ctx.fill();
  ctx.restore();
}

function drawHorn(ctx: CanvasRenderingContext2D, a: UnicornAppearance): void {
  // Soft magical aura behind horn
  const aura = ctx.createRadialGradient(34, 48, 4, 34, 56, 46);
  aura.addColorStop(0, hexToRgba(a.hornGlow, 0.65));
  aura.addColorStop(1, hexToRgba(a.hornGlow, 0));
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, 76, 110);

  // Spiraled tapered pearlescent horn
  const hornGrad = ctx.createLinearGradient(16, 100, 52, 8);
  hornGrad.addColorStop(0, a.hornColor);
  hornGrad.addColorStop(0.5, a.hornGlow);
  hornGrad.addColorStop(1, '#ffffff');

  ctx.beginPath();
  ctx.moveTo(20, 98);
  ctx.bezierCurveTo(22, 64, 29, 28, 38, 8);
  ctx.bezierCurveTo(46, 28, 50, 64, 52, 98);
  ctx.quadraticCurveTo(36, 105, 20, 98);
  ctx.closePath();
  ctx.fillStyle = hornGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(176, 130, 58, 0.65)';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Helical spiral ridges
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.lineWidth = 3.2;
  const ridges = [
    [24, 86, 48, 76],
    [26, 68, 46, 58],
    [29, 50, 44, 41],
    [32, 33, 41, 26],
  ];
  for (const [x1, y1, x2, y2] of ridges) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo((x1 + x2) * 0.5, (y1 + y2) * 0.5 + 3, x2, y2);
    ctx.stroke();
  }
}

function drawHeadLayer(ctx: CanvasRenderingContext2D, a: UnicornAppearance): void {
  // Sculpted, endearing animated-film unicorn head facing 3/4 right
  const headGrad = ctx.createRadialGradient(92, 76, 16, 108, 108, 110);
  headGrad.addColorStop(0, '#ffffff');
  headGrad.addColorStop(0.55, a.bodyColor);
  headGrad.addColorStop(1, a.bodyShadeColor);

  ctx.beginPath();
  // Forehead dome
  ctx.moveTo(46, 98);
  ctx.bezierCurveTo(38, 44, 82, 20, 134, 30);
  // Bridge of nose down to rounded soft muzzle
  ctx.bezierCurveTo(166, 36, 178, 66, 198, 94);
  ctx.bezierCurveTo(216, 114, 212, 146, 186, 160);
  // Cute chin & cheek jaw
  ctx.bezierCurveTo(156, 174, 114, 176, 78, 162);
  ctx.bezierCurveTo(50, 150, 40, 126, 46, 98);
  ctx.closePath();

  ctx.fillStyle = headGrad;
  ctx.fill();
  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.lineWidth = 2.8;
  ctx.stroke();

  // Soft pastel muzzle pillow highlight
  const muzzleGrad = ctx.createRadialGradient(184, 124, 6, 182, 128, 34);
  muzzleGrad.addColorStop(0, a.muzzleColor);
  muzzleGrad.addColorStop(1, hexToRgba(a.muzzleColor, 0));
  ctx.beginPath();
  ctx.ellipse(180, 128, 30, 24, -0.15, 0, Math.PI * 2);
  ctx.fillStyle = muzzleGrad;
  ctx.fill();

  // Rosy cheek blush
  const blushGrad = ctx.createRadialGradient(132, 132, 3, 132, 132, 24);
  blushGrad.addColorStop(0, hexToRgba(a.cheekColor, 0.52));
  blushGrad.addColorStop(1, hexToRgba(a.cheekColor, 0));
  ctx.beginPath();
  ctx.arc(132, 132, 24, 0, Math.PI * 2);
  ctx.fillStyle = blushGrad;
  ctx.fill();

  // Gentle nostril
  ctx.beginPath();
  ctx.ellipse(186, 118, 4, 2.8, -0.4, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(136, 92, 148, 0.48)';
  ctx.fill();

  // Forehead specular rim highlight
  ctx.beginPath();
  ctx.ellipse(98, 52, 28, 12, -0.2, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.fill();
}

function drawEyesAndMouth(
  ctx: CanvasRenderingContext2D,
  a: UnicornAppearance,
  expression: UnicornExpression,
): void {
  const drawSingleEye = (cx: number, cy: number, rx: number, ry: number) => {
    if (expression === 'blinking' || expression === 'enjoying') {
      // Happy curved closed eyelashes
      ctx.beginPath();
      ctx.moveTo(cx - rx * 0.9, cy + 2);
      ctx.quadraticCurveTo(cx, cy - ry * 0.85, cx + rx * 0.9, cy + 2);
      ctx.strokeStyle = '#472c69';
      ctx.lineWidth = 4.2;
      ctx.stroke();

      // Little side lashes
      ctx.beginPath();
      ctx.moveTo(cx + rx * 0.78, cy - 2);
      ctx.lineTo(cx + rx * 1.1, cy - 8);
      ctx.lineWidth = 2.8;
      ctx.stroke();
      return;
    }

    // Sclera (white of eye)
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = '#533575';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Multi-layered glossy iris
    const irisR = Math.min(rx, ry) * 0.78;
    const irisGrad = ctx.createRadialGradient(
      cx + 2,
      cy - 3,
      irisR * 0.15,
      cx + 2,
      cy + 2,
      irisR,
    );
    irisGrad.addColorStop(0, '#ffffff');
    irisGrad.addColorStop(0.28, a.eyeColor);
    irisGrad.addColorStop(0.82, '#3a2263');
    irisGrad.addColorStop(1, '#241442');

    ctx.beginPath();
    ctx.ellipse(cx + 2, cy + 1, irisR * 0.92, irisR, 0, 0, Math.PI * 2);
    ctx.fillStyle = irisGrad;
    ctx.fill();

    // Deep glossy pupil
    ctx.beginPath();
    ctx.ellipse(
      cx + 2.5,
      cy + 1,
      irisR * (expression === 'surprised' ? 0.36 : 0.48),
      irisR * (expression === 'surprised' ? 0.42 : 0.55),
      0,
      0,
      Math.PI * 2,
    );
    ctx.fillStyle = '#1b0e33';
    ctx.fill();

    // Lower iris luminous crescent
    ctx.beginPath();
    ctx.arc(cx + 2, cy + irisR * 0.36, irisR * 0.46, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.58)';
    ctx.lineWidth = 3.2;
    ctx.stroke();

    // Dual Pixar-style specular catchlights
    ctx.beginPath();
    ctx.ellipse(cx - irisR * 0.25, cy - irisR * 0.35, irisR * 0.32, irisR * 0.26, -0.3, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx + irisR * 0.35, cy + irisR * 0.28, irisR * 0.14, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.fill();

    // Sleepy heavy upper lid
    if (expression === 'sleepy') {
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx + 1, ry + 1, 0, Math.PI, Math.PI * 2);
      ctx.lineTo(cx + rx + 1, cy - 2);
      ctx.lineTo(cx - rx - 1, cy - 2);
      ctx.closePath();
      ctx.fillStyle = a.bodyShadeColor;
      ctx.fill();
      ctx.restore();
    }

    // Thick friendly upper lash arc
    ctx.beginPath();
    ctx.ellipse(cx, cy - 1, rx * 1.02, ry * 1.02, 0, Math.PI * 1.08, Math.PI * 1.92);
    ctx.strokeStyle = '#3d245e';
    ctx.lineWidth = 4.2;
    ctx.stroke();

    // Two cute outer eyelashes
    ctx.beginPath();
    ctx.moveTo(cx - rx * 0.85, cy - ry * 0.42);
    ctx.lineTo(cx - rx * 1.18, cy - ry * 0.72);
    ctx.moveTo(cx - rx * 0.95, cy - ry * 0.12);
    ctx.lineTo(cx - rx * 1.24, cy - ry * 0.28);
    ctx.strokeStyle = '#3d245e';
    ctx.lineWidth = 2.8;
    ctx.stroke();

    // Soft expressive eyebrow
    ctx.beginPath();
    const browLift = expression === 'surprised' ? -8 : expression === 'delighted' ? -4 : 0;
    ctx.moveTo(cx - rx * 0.65, cy - ry - 9 + browLift);
    ctx.quadraticCurveTo(cx, cy - ry - 15 + browLift, cx + rx * 0.65, cy - ry - 8 + browLift);
    ctx.strokeStyle = hexToRgba(a.maneSecondary, 0.75);
    ctx.lineWidth = 3;
    ctx.stroke();
  };

  // Main near eye + subtle far eye tucked naturally on 3/4 profile
  drawSingleEye(132, 96, 20, 24);
  drawSingleEye(172, 94, 11, 18);

  // Mouth based on expression
  ctx.strokeStyle = '#5c3b7a';
  ctx.lineWidth = 3.2;

  if (expression === 'delighted') {
    ctx.beginPath();
    ctx.moveTo(162, 138);
    ctx.quadraticCurveTo(176, 154, 192, 138);
    ctx.quadraticCurveTo(177, 144, 162, 138);
    ctx.fillStyle = '#ff85b3';
    ctx.fill();
    ctx.stroke();
  } else if (expression === 'surprised') {
    ctx.beginPath();
    ctx.ellipse(177, 144, 7.5, 9, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#ff85b3';
    ctx.fill();
    ctx.stroke();
  } else if (expression === 'sleepy') {
    ctx.beginPath();
    ctx.moveTo(168, 142);
    ctx.quadraticCurveTo(177, 145, 186, 141);
    ctx.stroke();
  } else {
    // Warm happy smile
    ctx.beginPath();
    ctx.moveTo(162, 138);
    ctx.quadraticCurveTo(178, 152, 194, 136);
    ctx.stroke();
  }
}

function drawBackMane(ctx: CanvasRenderingContext2D, a: UnicornAppearance): void {
  const grad = ctx.createLinearGradient(110, 12, 20, 190);
  grad.addColorStop(0, a.maneSecondary);
  grad.addColorStop(0.55, a.manePrimary);
  grad.addColorStop(1, a.maneAccent);

  ctx.beginPath();
  ctx.moveTo(116, 18);
  ctx.bezierCurveTo(64, 18, 22, 66, 24, 128);
  ctx.bezierCurveTo(26, 166, 48, 196, 86, 206);
  ctx.bezierCurveTo(72, 174, 86, 146, 114, 132);
  ctx.bezierCurveTo(126, 98, 128, 54, 116, 18);
  ctx.closePath();

  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Flowing inner highlight ribbon
  ctx.beginPath();
  ctx.moveTo(92, 42);
  ctx.bezierCurveTo(54, 62, 42, 108, 56, 162);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.lineWidth = 6.5;
  ctx.stroke();
}

function drawFrontMane(ctx: CanvasRenderingContext2D, a: UnicornAppearance): void {
  const grad = ctx.createLinearGradient(96, 8, 188, 126);
  grad.addColorStop(0, a.manePrimary);
  grad.addColorStop(0.55, a.maneSecondary);
  grad.addColorStop(1, a.maneAccent);

  ctx.beginPath();
  if (a.hairstyle === 'royal-curls') {
    ctx.moveTo(92, 24);
    ctx.bezierCurveTo(126, 6, 168, 14, 182, 48);
    ctx.bezierCurveTo(192, 74, 174, 96, 150, 88);
    ctx.bezierCurveTo(160, 70, 146, 56, 126, 64);
    ctx.bezierCurveTo(104, 74, 84, 106, 56, 112);
    ctx.bezierCurveTo(44, 82, 62, 40, 92, 24);
  } else if (a.hairstyle === 'starlight-fringe') {
    ctx.moveTo(86, 22);
    ctx.bezierCurveTo(132, 4, 174, 24, 188, 66);
    ctx.bezierCurveTo(164, 58, 148, 66, 132, 82);
    ctx.bezierCurveTo(114, 66, 94, 72, 68, 98);
    ctx.bezierCurveTo(56, 66, 64, 34, 86, 22);
  } else {
    // Classic flowing & twinkle-waves / braided-crown
    ctx.moveTo(88, 22);
    ctx.bezierCurveTo(128, 4, 174, 18, 186, 58);
    ctx.bezierCurveTo(164, 52, 146, 58, 130, 74);
    ctx.bezierCurveTo(116, 88, 96, 114, 62, 122);
    ctx.bezierCurveTo(48, 86, 58, 40, 88, 22);
  }
  ctx.closePath();

  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Secondary swoop strand
  const swoopGrad = ctx.createLinearGradient(84, 26, 162, 56);
  swoopGrad.addColorStop(0, a.maneAccent);
  swoopGrad.addColorStop(1, a.manePrimary);
  ctx.beginPath();
  ctx.moveTo(96, 32);
  ctx.bezierCurveTo(126, 22, 154, 30, 168, 52);
  ctx.bezierCurveTo(148, 46, 124, 52, 104, 66);
  ctx.bezierCurveTo(92, 56, 88, 42, 96, 32);
  ctx.closePath();
  ctx.fillStyle = swoopGrad;
  ctx.fill();

  // Glossy hair highlight arc
  ctx.beginPath();
  ctx.moveTo(106, 26);
  ctx.bezierCurveTo(132, 20, 152, 26, 166, 40);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.lineWidth = 5;
  ctx.stroke();
}

function drawHairAccessory(ctx: CanvasRenderingContext2D, a: UnicornAppearance): void {
  if (a.hairAccessory === 'none') return;

  if (a.hairAccessory === 'flower-crown') {
    const blossoms = [
      { x: 34, y: 28, c: '#ff7eb6' },
      { x: 56, y: 20, c: '#ffd966' },
      { x: 78, y: 26, c: '#9fe2ff' },
    ];
    for (const b of blossoms) {
      for (let i = 0; i < 5; i++) {
        const ang = (i * Math.PI * 2) / 5;
        ctx.beginPath();
        ctx.arc(b.x + Math.cos(ang) * 7, b.y + Math.sin(ang) * 7, 6, 0, Math.PI * 2);
        ctx.fillStyle = b.c;
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(b.x, b.y, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#fff5b8';
      ctx.fill();
    }
    return;
  }

  // Star clip / pearl ribbon / butterfly bow
  drawStar(ctx, 56, 26, 16, 7, 5);
  ctx.fillStyle = '#ffd95e';
  ctx.fill();
  ctx.strokeStyle = '#d48d24';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawNeckAccessory(ctx: CanvasRenderingContext2D, a: UnicornAppearance): void {
  if (a.neckAccessory === 'none') return;
  ctx.beginPath();
  ctx.moveTo(14, 18);
  ctx.quadraticCurveTo(48, 42, 84, 24);
  ctx.strokeStyle = a.manePrimary;
  ctx.lineWidth = 8;
  ctx.stroke();

  drawStar(ctx, 48, 36, 10, 4.5, 5);
  ctx.fillStyle = '#ffe066';
  ctx.fill();
}

function drawHornDecoration(ctx: CanvasRenderingContext2D, a: UnicornAppearance): void {
  if (a.hornDecoration === 'none') return;
  drawStar(ctx, 38, 52, 11, 4.5, 5);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = '#ff8cc6';
  ctx.lineWidth = 2;
  ctx.stroke();
}

export function buildUnicornTextureSet(
  scene: Phaser.Scene,
  idPrefix: string,
  appearance: UnicornAppearance,
): UnicornTextureSet {
  const expressions: UnicornExpression[] = [
    'happy',
    'blinking',
    'delighted',
    'surprised',
    'enjoying',
    'sleepy',
  ];

  const eyes = {} as Record<UnicornExpression, string>;
  for (const expr of expressions) {
    eyes[expr] = createHiDpiTexture(scene, `${idPrefix}-eyes-${expr}`, 230, 190, (ctx) =>
      drawEyesAndMouth(ctx, appearance, expr),
    );
  }

  return {
    keyPrefix: idPrefix,
    tail: createHiDpiTexture(scene, `${idPrefix}-tail`, 200, 235, (ctx) =>
      drawTailLayer(ctx, appearance),
    ),
    backLegs: createHiDpiTexture(scene, `${idPrefix}-back-legs`, 240, 130, (ctx) => {
      drawLeg(ctx, 32, 8, 38, 114, appearance, true);
      drawLeg(ctx, 152, 10, 38, 112, appearance, true);
    }),
    body: createHiDpiTexture(scene, `${idPrefix}-body`, 280, 200, (ctx) =>
      drawBodyLayer(ctx, appearance),
    ),
    frontLegs: createHiDpiTexture(scene, `${idPrefix}-front-legs`, 240, 135, (ctx) => {
      drawLeg(ctx, 56, 12, 42, 118, appearance, false);
      drawLeg(ctx, 174, 14, 42, 116, appearance, false);
    }),
    backMane: createHiDpiTexture(scene, `${idPrefix}-back-mane`, 150, 220, (ctx) =>
      drawBackMane(ctx, appearance),
    ),
    head: createHiDpiTexture(scene, `${idPrefix}-head`, 230, 190, (ctx) =>
      drawHeadLayer(ctx, appearance),
    ),
    earBack: createHiDpiTexture(scene, `${idPrefix}-ear-back`, 60, 72, (ctx) =>
      drawEar(ctx, appearance, true),
    ),
    earFront: createHiDpiTexture(scene, `${idPrefix}-ear-front`, 60, 72, (ctx) =>
      drawEar(ctx, appearance, false),
    ),
    horn: createHiDpiTexture(scene, `${idPrefix}-horn`, 76, 110, (ctx) =>
      drawHorn(ctx, appearance),
    ),
    frontMane: createHiDpiTexture(scene, `${idPrefix}-front-mane`, 210, 140, (ctx) =>
      drawFrontMane(ctx, appearance),
    ),
    eyes,
    hairAccessory: createHiDpiTexture(scene, `${idPrefix}-hair-acc`, 110, 56, (ctx) =>
      drawHairAccessory(ctx, appearance),
    ),
    neckAccessory: createHiDpiTexture(scene, `${idPrefix}-neck-acc`, 100, 56, (ctx) =>
      drawNeckAccessory(ctx, appearance),
    ),
    hornDecoration: createHiDpiTexture(scene, `${idPrefix}-horn-dec`, 76, 110, (ctx) =>
      drawHornDecoration(ctx, appearance),
    ),
  };
}
