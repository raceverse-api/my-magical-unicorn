import Phaser from 'phaser';
import type { AnimalAppearance, AnimalSpecies, UnicornExpression } from '@/data/types';

export interface AnimalTextureSet {
  keyPrefix: string;
  species: AnimalSpecies;
  tail: string;
  wingBack: string;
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

const SOFT_INK = 'rgba(92, 62, 118, 0.44)';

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

function drawTail(
  ctx: CanvasRenderingContext2D,
  species: AnimalSpecies,
  a: AnimalAppearance,
): void {
  if (species === 'bunny') {
    // Big fluffy cotton-puff bunny tail
    const g = ctx.createRadialGradient(148, 86, 8, 146, 94, 42);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.6, a.tailPrimary);
    g.addColorStop(1, a.bodyShadeColor);
    ctx.beginPath();
    ctx.arc(154, 86, 26, 0, Math.PI * 2);
    ctx.arc(136, 96, 22, 0, Math.PI * 2);
    ctx.arc(150, 108, 22, 0, Math.PI * 2);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = SOFT_INK;
    ctx.lineWidth = 2;
    ctx.stroke();
    return;
  }

  if (species === 'panda') {
    const g = ctx.createRadialGradient(152, 88, 5, 154, 92, 24);
    g.addColorStop(0, '#6a6384');
    g.addColorStop(1, a.tailPrimary);
    ctx.beginPath();
    ctx.arc(154, 92, 20, 0, Math.PI * 2);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = SOFT_INK;
    ctx.lineWidth = 2;
    ctx.stroke();
    return;
  }

  if (species === 'dinosaur') {
    // Bouncy tapered baby dino tail with rounded pastel plates
    const g = ctx.createLinearGradient(178, 46, 26, 128);
    g.addColorStop(0, a.bodyColor);
    g.addColorStop(0.7, a.bodyColor);
    g.addColorStop(1, a.bodyShadeColor);

    // Cute dorsal spikes along top of tail
    const spikes = [
      { x: 146, y: 52, r: 13 },
      { x: 112, y: 66, r: 12 },
      { x: 78, y: 84, r: 10 },
    ];
    for (const sp of spikes) {
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
      ctx.fillStyle = a.manePrimary;
      ctx.fill();
      ctx.strokeStyle = SOFT_INK;
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.moveTo(182, 50);
    ctx.bezierCurveTo(130, 52, 74, 82, 32, 114);
    ctx.bezierCurveTo(22, 122, 28, 134, 44, 132);
    ctx.bezierCurveTo(92, 124, 146, 118, 184, 102);
    ctx.closePath();
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = SOFT_INK;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    return;
  }

  if (species === 'dragon') {
    // Curved dragon tail with heart-spade tip
    const g = ctx.createLinearGradient(180, 56, 36, 120);
    g.addColorStop(0, a.bodyColor);
    g.addColorStop(1, a.bodyShadeColor);
    ctx.beginPath();
    ctx.moveTo(180, 62);
    ctx.bezierCurveTo(132, 66, 86, 110, 52, 92);
    ctx.bezierCurveTo(42, 86, 42, 72, 54, 72);
    ctx.bezierCurveTo(88, 92, 136, 98, 180, 96);
    ctx.closePath();
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = SOFT_INK;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Cute heart/spade tip
    ctx.beginPath();
    ctx.moveTo(46, 78);
    ctx.bezierCurveTo(24, 52, 14, 88, 36, 104);
    ctx.bezierCurveTo(54, 96, 58, 72, 46, 78);
    ctx.fillStyle = a.manePrimary;
    ctx.fill();
    ctx.stroke();
    return;
  }

  if (species === 'kitten') {
    // Graceful upright curly magical kitten tail
    const g = ctx.createLinearGradient(176, 92, 62, 22);
    g.addColorStop(0, a.bodyColor);
    g.addColorStop(0.6, a.tailPrimary);
    g.addColorStop(1, a.tailSecondary);
    ctx.beginPath();
    ctx.moveTo(176, 86);
    ctx.bezierCurveTo(124, 104, 86, 70, 74, 38);
    ctx.bezierCurveTo(64, 12, 96, 6, 104, 24);
    ctx.bezierCurveTo(96, 36, 104, 62, 134, 66);
    ctx.bezierCurveTo(154, 68, 170, 62, 180, 62);
    ctx.closePath();
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = SOFT_INK;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    return;
  }

  // Unicorn lush multi-ribbon tail (varies by tailStyle)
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
    ctx.strokeStyle = SOFT_INK;
    ctx.lineWidth = 2.1;
    ctx.stroke();
  };

  drawStrand(
    () => {
      ctx.moveTo(170, 44);
      ctx.bezierCurveTo(110, 14, 52, 48, 38, 114);
      ctx.bezierCurveTo(26, 168, 56, 212, 98, 220);
      ctx.bezierCurveTo(66, 188, 72, 146, 104, 122);
      ctx.bezierCurveTo(132, 100, 162, 82, 178, 62);
      ctx.closePath();
    },
    a.tailSecondary,
    a.tailPrimary,
    170,
    40,
    40,
    210,
  );

  drawStrand(
    () => {
      ctx.moveTo(174, 46);
      ctx.bezierCurveTo(126, 30, 86, 68, 76, 124);
      ctx.bezierCurveTo(68, 168, 94, 200, 136, 208);
      ctx.bezierCurveTo(110, 178, 114, 140, 140, 114);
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

  // Soft sunlit hair sheen
  ctx.beginPath();
  ctx.moveTo(154, 52);
  ctx.bezierCurveTo(114, 54, 92, 86, 88, 130);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.58)';
  ctx.lineWidth = 6;
  ctx.stroke();

  if (a.tailStyle === 'ribbon') {
    ctx.beginPath();
    ctx.arc(154, 56, 10, 0, Math.PI * 2);
    ctx.fillStyle = '#ff6ea8';
    ctx.fill();
  } else if (a.tailStyle === 'sparkle') {
    drawStar(ctx, 84, 142, 11, 4.5, 4);
    ctx.fillStyle = '#fff5b8';
    ctx.fill();
    drawStar(ctx, 118, 96, 8, 3, 4);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  }
}

function drawDragonWings(
  ctx: CanvasRenderingContext2D,
  species: AnimalSpecies,
  a: AnimalAppearance,
): void {
  if (species !== 'dragon') return;
  const g = ctx.createLinearGradient(90, 110, 20, 10);
  g.addColorStop(0, a.manePrimary);
  g.addColorStop(0.6, a.maneSecondary);
  g.addColorStop(1, a.maneAccent);

  ctx.beginPath();
  ctx.moveTo(106, 112);
  ctx.bezierCurveTo(68, 96, 20, 48, 22, 18);
  ctx.bezierCurveTo(54, 24, 88, 36, 116, 62);
  ctx.bezierCurveTo(96, 72, 100, 92, 106, 112);
  ctx.closePath();
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = SOFT_INK;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Soft wing highlight
  ctx.beginPath();
  ctx.moveTo(42, 34);
  ctx.quadraticCurveTo(72, 48, 94, 72);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.lineWidth = 4;
  ctx.stroke();
}

function drawLegSet(
  ctx: CanvasRenderingContext2D,
  species: AnimalSpecies,
  a: AnimalAppearance,
  isBack: boolean,
): void {
  const isStubby =
    species === 'dinosaur' || species === 'dragon' || species === 'bunny' || species === 'panda';
  const legW = isStubby ? 46 : 40;
  const legH = isStubby ? 88 : 114;
  const positions = isBack
    ? [
        { x: 34, y: isStubby ? 26 : 8 },
        { x: 150, y: isStubby ? 28 : 10 },
      ]
    : [
        { x: 56, y: isStubby ? 28 : 10 },
        { x: 170, y: isStubby ? 30 : 12 },
      ];

  for (const pos of positions) {
    ctx.save();
    ctx.translate(pos.x, pos.y);

    const legColor = species === 'panda' ? a.manePrimary : a.bodyColor;
    const legShade = species === 'panda' ? '#2c2740' : a.bodyShadeColor;

    const grad = ctx.createLinearGradient(0, 0, legW, 0);
    if (isBack) {
      grad.addColorStop(0, legShade);
      grad.addColorStop(0.65, legColor);
      grad.addColorStop(1, legShade);
    } else {
      grad.addColorStop(0, legColor);
      grad.addColorStop(0.45, species === 'panda' ? '#585175' : '#fffdf8');
      grad.addColorStop(1, legShade);
    }

    // Soft organic leg blending seamlessly into body at top (no top seam!)
    ctx.beginPath();
    ctx.moveTo(2, 0);
    ctx.lineTo(legW, 0);
    ctx.bezierCurveTo(legW + 4, legH * 0.55, legW + 2, legH - 12, legW - 6, legH);
    ctx.quadraticCurveTo(legW * 0.5, legH + 5, 6, legH);
    ctx.bezierCurveTo(-2, legH - 12, -2, legH * 0.55, 2, 0);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    // Subtle organic side strokes only below the hip/shoulder blend
    ctx.strokeStyle = SOFT_INK;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(1, 22);
    ctx.bezierCurveTo(-1, legH * 0.58, 1, legH - 12, 6, legH);
    ctx.quadraticCurveTo(legW * 0.5, legH + 5, legW - 6, legH);
    ctx.bezierCurveTo(legW + 2, legH - 12, legW + 3, legH * 0.58, legW + 1, 22);
    ctx.stroke();

    if (species === 'unicorn') {
      // Pearlescent glossy hoof
      const hoofGrad = ctx.createLinearGradient(4, legH - 24, legW, legH);
      hoofGrad.addColorStop(0, a.hoofColor);
      hoofGrad.addColorStop(0.5, '#ffffff');
      hoofGrad.addColorStop(1, a.hoofColor);
      ctx.beginPath();
      ctx.moveTo(4, legH - 22);
      ctx.lineTo(legW - 4, legH - 22);
      ctx.quadraticCurveTo(legW + 2, legH - 4, legW - 6, legH);
      ctx.quadraticCurveTo(legW * 0.5, legH + 4, 6, legH);
      ctx.quadraticCurveTo(-2, legH - 4, 4, legH - 22);
      ctx.closePath();
      ctx.fillStyle = hoofGrad;
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(legW * 0.35, legH - 12, 4, 6, -0.25, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.fill();
    } else if (species === 'dinosaur' || species === 'dragon') {
      // Three adorable rounded dino/dragon toes
      for (let t = 0; t < 3; t++) {
        ctx.beginPath();
        ctx.ellipse(10 + t * 12, legH - 2, 6, 4.5, 0, 0, Math.PI * 2);
        ctx.fillStyle = a.muzzleColor;
        ctx.fill();
        ctx.strokeStyle = SOFT_INK;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
    } else {
      // Soft padded paw toes for bunny / panda / kitten
      ctx.beginPath();
      ctx.ellipse(legW * 0.5, legH - 3, legW * 0.42, 8, 0, 0, Math.PI * 2);
      ctx.fillStyle = species === 'panda' ? '#2c2740' : a.hoofColor;
      ctx.fill();
    }

    ctx.restore();
  }
}

function drawBody(
  ctx: CanvasRenderingContext2D,
  species: AnimalSpecies,
  a: AnimalAppearance,
): void {
  const bodyGrad = ctx.createRadialGradient(126, 86, 16, 146, 118, 134);
  bodyGrad.addColorStop(0, species === 'dinosaur' || species === 'dragon' ? a.bodyColor : '#fffdf9');
  bodyGrad.addColorStop(0.55, a.bodyColor);
  bodyGrad.addColorStop(1, a.bodyShadeColor);

  ctx.beginPath();
  if (species === 'dinosaur' || species === 'dragon') {
    // Plump pear-shaped cozy dino/dragon torso
    ctx.moveTo(42, 118);
    ctx.bezierCurveTo(36, 68, 86, 48, 142, 56);
    ctx.bezierCurveTo(176, 58, 192, 34, 202, 14);
    ctx.lineTo(244, 34);
    ctx.bezierCurveTo(264, 78, 256, 142, 224, 168);
    ctx.bezierCurveTo(186, 192, 92, 192, 56, 166);
    ctx.bezierCurveTo(36, 152, 36, 134, 42, 118);
  } else if (species === 'bunny' || species === 'panda') {
    // Round roly-poly plush torso
    ctx.moveTo(46, 116);
    ctx.bezierCurveTo(44, 62, 102, 46, 164, 52);
    ctx.bezierCurveTo(214, 56, 250, 88, 242, 136);
    ctx.bezierCurveTo(234, 178, 144, 190, 84, 174);
    ctx.bezierCurveTo(50, 164, 42, 142, 46, 116);
  } else if (species === 'kitten') {
    // Sleek cute kitten body
    ctx.moveTo(46, 112);
    ctx.bezierCurveTo(42, 66, 94, 54, 146, 62);
    ctx.bezierCurveTo(178, 66, 192, 44, 200, 26);
    ctx.lineTo(238, 38);
    ctx.bezierCurveTo(254, 76, 250, 128, 224, 154);
    ctx.bezierCurveTo(192, 180, 102, 182, 64, 162);
    ctx.bezierCurveTo(42, 150, 40, 130, 46, 112);
  } else {
    // Graceful sunlit unicorn foal body
    ctx.moveTo(42, 108);
    ctx.bezierCurveTo(36, 60, 84, 46, 136, 58);
    ctx.bezierCurveTo(166, 62, 178, 36, 188, 14);
    ctx.lineTo(234, 24);
    ctx.bezierCurveTo(254, 64, 258, 112, 236, 146);
    ctx.bezierCurveTo(208, 182, 112, 188, 66, 166);
    ctx.bezierCurveTo(38, 152, 34, 128, 42, 108);
  }
  ctx.closePath();

  ctx.fillStyle = bodyGrad;
  ctx.fill();
  ctx.strokeStyle = SOFT_INK;
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Species-specific torso details
  if (species === 'dinosaur' || species === 'dragon') {
    // Soft cream belly patch with cozy horizontal tummy stripes
    ctx.beginPath();
    ctx.ellipse(208, 122, 36, 48, 0.18, 0, Math.PI * 2);
    ctx.fillStyle = a.muzzleColor;
    ctx.fill();

    ctx.strokeStyle = hexToRgba(a.bodyShadeColor, 0.35);
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(186, 102 + i * 18);
      ctx.quadraticCurveTo(212, 108 + i * 18, 234, 100 + i * 18);
      ctx.stroke();
    }

    if (species === 'dinosaur') {
      // Cute pastel dino spots on hip
      ctx.fillStyle = hexToRgba(a.bodyShadeColor, 0.45);
      ctx.beginPath();
      ctx.arc(92, 104, 12, 0, Math.PI * 2);
      ctx.arc(116, 122, 8, 0, Math.PI * 2);
      ctx.arc(76, 126, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species === 'panda') {
    // Iconic dark panda shoulder saddle
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(186, 102, 46, 56, 0.2, 0, Math.PI * 2);
    ctx.fillStyle = a.manePrimary;
    ctx.fill();
    ctx.restore();
  } else if (species === 'kitten') {
    // Soft tabby stripes on back
    ctx.strokeStyle = hexToRgba(a.manePrimary, 0.45);
    ctx.lineWidth = 7;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(84 + i * 24, 62);
      ctx.quadraticCurveTo(88 + i * 24, 82, 98 + i * 24, 92);
      ctx.stroke();
    }
  } else if (species === 'unicorn') {
    // Flank star emblem
    ctx.save();
    ctx.globalAlpha = 0.72;
    drawStar(ctx, 88, 112, 13, 5.5, 5);
    const starGrad = ctx.createLinearGradient(74, 98, 102, 126);
    starGrad.addColorStop(0, a.manePrimary);
    starGrad.addColorStop(1, a.maneSecondary);
    ctx.fillStyle = starGrad;
    ctx.fill();
    drawStar(ctx, 108, 96, 5.5, 2.2, 4);
    ctx.fillStyle = a.hornColor;
    ctx.fill();
    ctx.restore();
  }

  // Warm sunlit top-back rim light (integrates character into sunlit environments!)
  ctx.beginPath();
  ctx.moveTo(64, 72);
  ctx.bezierCurveTo(106, 56, 146, 62, 174, 72);
  ctx.strokeStyle = 'rgba(255, 252, 232, 0.75)';
  ctx.lineWidth = 7;
  ctx.stroke();
}

function drawEar(
  ctx: CanvasRenderingContext2D,
  species: AnimalSpecies,
  a: AnimalAppearance,
  isBack: boolean,
): void {
  if (species === 'dinosaur') return; // Dinos don't have external mammal ears

  if (species === 'bunny') {
    // Long adorable floppy bunny ear
    const grad = ctx.createLinearGradient(10, 96, 46, 4);
    grad.addColorStop(0, isBack ? a.bodyShadeColor : a.bodyColor);
    grad.addColorStop(1, '#ffffff');
    ctx.beginPath();
    ctx.ellipse(30, 50, 17, 46, -0.1, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = SOFT_INK;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(30, 52, 9, 34, -0.1, 0, Math.PI * 2);
    ctx.fillStyle = hexToRgba(a.cheekColor, 0.55);
    ctx.fill();
    return;
  }

  if (species === 'panda') {
    // Round plush dark panda ear
    ctx.beginPath();
    ctx.arc(30, 38, 22, 0, Math.PI * 2);
    ctx.fillStyle = a.manePrimary;
    ctx.fill();
    ctx.strokeStyle = SOFT_INK;
    ctx.lineWidth = 2;
    ctx.stroke();
    return;
  }

  if (species === 'dragon') {
    // Little scalloped dragon ear fin
    ctx.beginPath();
    ctx.moveTo(14, 56);
    ctx.bezierCurveTo(8, 28, 26, 14, 46, 22);
    ctx.bezierCurveTo(44, 42, 34, 56, 14, 56);
    ctx.closePath();
    ctx.fillStyle = a.manePrimary;
    ctx.fill();
    ctx.strokeStyle = SOFT_INK;
    ctx.lineWidth = 2;
    ctx.stroke();
    return;
  }

  // Unicorn & Kitten pointed soft ears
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
  ctx.strokeStyle = SOFT_INK;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  const innerGrad = ctx.createLinearGradient(20, 56, 34, 16);
  innerGrad.addColorStop(0, hexToRgba(a.cheekColor, 0.72));
  innerGrad.addColorStop(1, '#ffe6f0');
  ctx.beginPath();
  ctx.moveTo(20, 56);
  ctx.bezierCurveTo(15, 36, 20, 20, 31, 14);
  ctx.bezierCurveTo(40, 24, 42, 42, 34, 56);
  ctx.closePath();
  ctx.fillStyle = innerGrad;
  ctx.fill();
}

function drawHornOrCrest(
  ctx: CanvasRenderingContext2D,
  species: AnimalSpecies,
  a: AnimalAppearance,
): void {
  if (species === 'bunny' || species === 'panda') return;

  if (species === 'kitten') {
    // Glowing magical forehead star gem
    const aura = ctx.createRadialGradient(38, 76, 2, 38, 76, 24);
    aura.addColorStop(0, hexToRgba(a.hornGlow, 0.85));
    aura.addColorStop(1, hexToRgba(a.hornGlow, 0));
    ctx.fillStyle = aura;
    ctx.fillRect(0, 44, 76, 64);

    drawStar(ctx, 38, 76, 13, 5.5, 4);
    ctx.fillStyle = a.hornColor;
    ctx.fill();
    ctx.strokeStyle = 'rgba(186, 128, 42, 0.65)';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    return;
  }

  if (species === 'dinosaur') {
    // Cute trio of bouncy pastel head crest plates
    const plates = [
      { x: 24, y: 86, r: 12 },
      { x: 38, y: 68, r: 14 },
      { x: 52, y: 56, r: 11 },
    ];
    for (const p of plates) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = a.manePrimary;
      ctx.fill();
      ctx.strokeStyle = SOFT_INK;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    return;
  }

  if (species === 'dragon') {
    // Pair of cute curved baby dragon horns
    const drawMiniHorn = (ox: number, oy: number) => {
      const g = ctx.createLinearGradient(ox, oy + 34, ox + 18, oy);
      g.addColorStop(0, a.hornColor);
      g.addColorStop(1, '#ffffff');
      ctx.beginPath();
      ctx.moveTo(ox, oy + 36);
      ctx.quadraticCurveTo(ox + 2, oy + 12, ox + 16, oy);
      ctx.quadraticCurveTo(ox + 20, oy + 16, ox + 18, oy + 36);
      ctx.closePath();
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = 'rgba(166, 120, 48, 0.6)';
      ctx.lineWidth = 1.8;
      ctx.stroke();
    };
    drawMiniHorn(14, 54);
    drawMiniHorn(40, 58);
    return;
  }

  // Unicorn glowing pearlescent spiral horn
  const aura = ctx.createRadialGradient(36, 48, 4, 36, 56, 46);
  aura.addColorStop(0, hexToRgba(a.hornGlow, 0.68));
  aura.addColorStop(1, hexToRgba(a.hornGlow, 0));
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, 76, 110);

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
  ctx.strokeStyle = 'rgba(176, 130, 58, 0.58)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.lineWidth = 3;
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

function drawHead(
  ctx: CanvasRenderingContext2D,
  species: AnimalSpecies,
  a: AnimalAppearance,
): void {
  const headGrad = ctx.createRadialGradient(94, 72, 16, 112, 106, 112);
  headGrad.addColorStop(0, species === 'dinosaur' || species === 'dragon' ? a.bodyColor : '#fffdf9');
  headGrad.addColorStop(0.55, a.bodyColor);
  headGrad.addColorStop(1, a.bodyShadeColor);

  ctx.beginPath();
  if (species === 'dinosaur' || species === 'dragon') {
    // Big goofy endearing snouted dino/dragon head
    ctx.moveTo(46, 98);
    ctx.bezierCurveTo(42, 42, 86, 22, 138, 34);
    ctx.bezierCurveTo(176, 44, 206, 66, 214, 102);
    ctx.bezierCurveTo(222, 134, 204, 162, 170, 168);
    ctx.bezierCurveTo(126, 176, 78, 170, 56, 148);
    ctx.bezierCurveTo(42, 134, 42, 116, 46, 98);
  } else if (species === 'bunny' || species === 'panda' || species === 'kitten') {
    // Super-cute plush round chubby-cheeked head
    ctx.moveTo(46, 104);
    ctx.bezierCurveTo(44, 46, 92, 24, 138, 32);
    ctx.bezierCurveTo(186, 40, 206, 80, 198, 126);
    ctx.bezierCurveTo(192, 162, 154, 176, 114, 174);
    ctx.bezierCurveTo(72, 172, 46, 148, 46, 104);
  } else {
    // Sculpted unicorn head
    ctx.moveTo(46, 98);
    ctx.bezierCurveTo(38, 44, 82, 20, 134, 30);
    ctx.bezierCurveTo(166, 36, 178, 66, 198, 94);
    ctx.bezierCurveTo(216, 114, 212, 146, 186, 160);
    ctx.bezierCurveTo(156, 174, 114, 176, 78, 162);
    ctx.bezierCurveTo(50, 150, 40, 126, 46, 98);
  }
  ctx.closePath();

  ctx.fillStyle = headGrad;
  ctx.fill();
  ctx.strokeStyle = SOFT_INK;
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Panda signature dark eye patches
  if (species === 'panda') {
    ctx.fillStyle = a.manePrimary;
    ctx.beginPath();
    ctx.ellipse(128, 100, 28, 32, -0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(174, 96, 17, 26, 0.16, 0, Math.PI * 2);
    ctx.fill();
  }

  // Soft sunlit muzzle highlight
  const muzzleGrad = ctx.createRadialGradient(182, 124, 6, 180, 128, 34);
  muzzleGrad.addColorStop(0, a.muzzleColor);
  muzzleGrad.addColorStop(1, hexToRgba(a.muzzleColor, 0));
  ctx.beginPath();
  ctx.ellipse(178, 128, 30, 24, -0.15, 0, Math.PI * 2);
  ctx.fillStyle = muzzleGrad;
  ctx.fill();

  // Warm rosy cheek blush
  const blushGrad = ctx.createRadialGradient(126, 134, 3, 126, 134, 24);
  blushGrad.addColorStop(0, hexToRgba(a.cheekColor, 0.56));
  blushGrad.addColorStop(1, hexToRgba(a.cheekColor, 0));
  ctx.beginPath();
  ctx.arc(126, 134, 24, 0, Math.PI * 2);
  ctx.fillStyle = blushGrad;
  ctx.fill();

  // Species nose / whiskers
  if (species === 'bunny' || species === 'kitten') {
    ctx.beginPath();
    ctx.moveTo(164, 118);
    ctx.lineTo(176, 118);
    ctx.lineTo(170, 126);
    ctx.closePath();
    ctx.fillStyle = '#ff78a8';
    ctx.fill();

    // Delicate whiskers
    ctx.strokeStyle = 'rgba(116, 86, 138, 0.42)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(140, 126);
    ctx.lineTo(116, 122);
    ctx.moveTo(140, 134);
    ctx.lineTo(118, 138);
    ctx.moveTo(188, 124);
    ctx.lineTo(208, 120);
    ctx.moveTo(188, 132);
    ctx.lineTo(206, 136);
    ctx.stroke();
  } else if (species === 'panda') {
    ctx.beginPath();
    ctx.ellipse(168, 122, 9, 6.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#3d3452';
    ctx.fill();
  } else {
    // Unicorn / Dino / Dragon gentle nostril
    ctx.beginPath();
    ctx.ellipse(186, 116, 4.2, 3, -0.35, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(120, 76, 128, 0.46)';
    ctx.fill();
  }

  // Forehead warm sunlight bounce
  ctx.beginPath();
  ctx.ellipse(98, 52, 28, 12, -0.2, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 252, 236, 0.56)';
  ctx.fill();
}

function drawEyesAndMouth(
  ctx: CanvasRenderingContext2D,
  species: AnimalSpecies,
  a: AnimalAppearance,
  expression: UnicornExpression,
): void {
  const drawSingleEye = (cx: number, cy: number, rx: number, ry: number) => {
    if (expression === 'blinking' || expression === 'enjoying' || expression === 'giggling') {
      ctx.beginPath();
      ctx.moveTo(cx - rx * 0.88, cy + 2);
      ctx.quadraticCurveTo(cx, cy - ry * 0.9, cx + rx * 0.88, cy + 2);
      ctx.strokeStyle = species === 'panda' ? '#ffffff' : '#472c69';
      ctx.lineWidth = 4.2;
      ctx.stroke();
      return;
    }

    if (expression === 'shivering') {
      // Funny squiggly cold-water > < eyes!
      ctx.strokeStyle = species === 'panda' ? '#ffffff' : '#472c69';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx - rx * 0.7, cy - ry * 0.45);
      ctx.lineTo(cx + rx * 0.45, cy);
      ctx.lineTo(cx - rx * 0.7, cy + ry * 0.45);
      ctx.stroke();
      return;
    }

    // Sclera
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = '#533575';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Glossy multi-layered iris
    const irisR = Math.min(rx, ry) * 0.78;
    const pupilOffsetX = expression === 'silly' ? (cx < 150 ? 6 : -4) : 2;
    const irisGrad = ctx.createRadialGradient(
      cx + pupilOffsetX,
      cy - 3,
      irisR * 0.15,
      cx + pupilOffsetX,
      cy + 2,
      irisR,
    );
    irisGrad.addColorStop(0, '#ffffff');
    irisGrad.addColorStop(0.28, a.eyeColor);
    irisGrad.addColorStop(0.82, '#3a2263');
    irisGrad.addColorStop(1, '#241442');

    ctx.beginPath();
    ctx.ellipse(cx + pupilOffsetX, cy + 1, irisR * 0.92, irisR, 0, 0, Math.PI * 2);
    ctx.fillStyle = irisGrad;
    ctx.fill();

    // Deep glossy pupil
    ctx.beginPath();
    ctx.ellipse(
      cx + pupilOffsetX + 0.5,
      cy + 1,
      irisR * (expression === 'surprised' ? 0.35 : 0.48),
      irisR * (expression === 'surprised' ? 0.4 : 0.55),
      0,
      0,
      Math.PI * 2,
    );
    ctx.fillStyle = '#1b0e33';
    ctx.fill();

    // Lower luminous crescent
    ctx.beginPath();
    ctx.arc(cx + pupilOffsetX, cy + irisR * 0.36, irisR * 0.45, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Dual Pixar-style specular catchlights
    ctx.beginPath();
    ctx.ellipse(
      cx + pupilOffsetX - irisR * 0.3,
      cy - irisR * 0.35,
      irisR * 0.32,
      irisR * 0.25,
      -0.3,
      0,
      Math.PI * 2,
    );
    ctx.fillStyle = '#ffffff';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx + pupilOffsetX + irisR * 0.32, cy + irisR * 0.28, irisR * 0.14, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.fill();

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

    // Soft friendly upper lash arc
    ctx.beginPath();
    ctx.ellipse(cx, cy - 1, rx * 1.02, ry * 1.02, 0, Math.PI * 1.08, Math.PI * 1.92);
    ctx.strokeStyle = '#3d245e';
    ctx.lineWidth = 3.8;
    ctx.stroke();
  };

  drawSingleEye(130, 96, 20, 24);
  drawSingleEye(172, 94, 11.5, 18.5);

  // Expressive mouth
  ctx.strokeStyle = '#5c3b7a';
  ctx.lineWidth = 3.2;

  if (expression === 'delighted' || expression === 'giggling') {
    ctx.beginPath();
    ctx.moveTo(156, 138);
    ctx.quadraticCurveTo(174, 158, 192, 138);
    ctx.quadraticCurveTo(174, 144, 156, 138);
    ctx.fillStyle = '#ff85b3';
    ctx.fill();
    ctx.stroke();
  } else if (expression === 'silly') {
    // Nose-boop playful tongue-out smile!
    ctx.beginPath();
    ctx.moveTo(158, 138);
    ctx.quadraticCurveTo(174, 148, 190, 138);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(174, 149, 7, 9, 0.1, 0, Math.PI * 2);
    ctx.fillStyle = '#ff72a6';
    ctx.fill();
    ctx.stroke();
  } else if (expression === 'surprised') {
    ctx.beginPath();
    ctx.ellipse(174, 144, 8, 9.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#ff85b3';
    ctx.fill();
    ctx.stroke();
  } else if (expression === 'shivering') {
    // Wavy brrr mouth
    ctx.beginPath();
    ctx.moveTo(158, 144);
    ctx.quadraticCurveTo(166, 138, 174, 144);
    ctx.quadraticCurveTo(182, 150, 190, 144);
    ctx.stroke();
  } else if (expression === 'sleepy') {
    ctx.beginPath();
    ctx.moveTo(164, 142);
    ctx.quadraticCurveTo(174, 145, 184, 141);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(160, 138);
    ctx.quadraticCurveTo(176, 152, 192, 136);
    ctx.stroke();
  }
}

function drawBackMane(
  ctx: CanvasRenderingContext2D,
  species: AnimalSpecies,
  a: AnimalAppearance,
): void {
  if (species === 'dinosaur') {
    // Cute rounded pastel neck plates
    const plates = [
      { x: 96, y: 42, r: 13 },
      { x: 84, y: 72, r: 14 },
      { x: 76, y: 104, r: 13 },
    ];
    for (const p of plates) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = a.manePrimary;
      ctx.fill();
      ctx.strokeStyle = SOFT_INK;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    return;
  }

  if (species !== 'unicorn') return;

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
  ctx.strokeStyle = SOFT_INK;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(92, 42);
  ctx.bezierCurveTo(54, 62, 42, 108, 56, 162);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.48)';
  ctx.lineWidth = 6.5;
  ctx.stroke();
}

function drawFrontMane(
  ctx: CanvasRenderingContext2D,
  species: AnimalSpecies,
  a: AnimalAppearance,
): void {
  if (species !== 'unicorn') {
    // Cute little pastel hair tuft for bunny/kitten/dragon/panda/dino when styled
    if (species === 'bunny' || species === 'kitten') {
      ctx.beginPath();
      ctx.moveTo(106, 42);
      ctx.quadraticCurveTo(124, 22, 142, 44);
      ctx.quadraticCurveTo(128, 48, 116, 54);
      ctx.closePath();
      ctx.fillStyle = a.manePrimary;
      ctx.fill();
    }
    return;
  }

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
    ctx.moveTo(88, 22);
    ctx.bezierCurveTo(128, 4, 174, 18, 186, 58);
    ctx.bezierCurveTo(164, 52, 146, 58, 130, 74);
    ctx.bezierCurveTo(116, 88, 96, 114, 62, 122);
    ctx.bezierCurveTo(48, 86, 58, 40, 88, 22);
  }
  ctx.closePath();

  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = SOFT_INK;
  ctx.lineWidth = 2.2;
  ctx.stroke();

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

  ctx.beginPath();
  ctx.moveTo(106, 26);
  ctx.bezierCurveTo(132, 20, 152, 26, 166, 40);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.lineWidth = 5;
  ctx.stroke();
}

function drawHairAccessory(ctx: CanvasRenderingContext2D, a: AnimalAppearance): void {
  if (a.hairAccessory === 'none') return;

  if (a.hairAccessory === 'flower-crown') {
    const blossoms = [
      { x: 30, y: 30, c: '#ff7eb6' },
      { x: 55, y: 20, c: '#ffd966' },
      { x: 80, y: 28, c: '#7ee8ff' },
    ];
    for (const b of blossoms) {
      for (let i = 0; i < 5; i++) {
        const ang = (i * Math.PI * 2) / 5;
        ctx.beginPath();
        ctx.arc(b.x + Math.cos(ang) * 7.5, b.y + Math.sin(ang) * 7.5, 6.2, 0, Math.PI * 2);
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

  if (a.hairAccessory === 'butterfly-bow') {
    ctx.fillStyle = '#ff5fa2';
    ctx.strokeStyle = '#b82e6c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(38, 28, 17, 12, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(72, 28, 17, 12, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(55, 28, 8, 0, Math.PI * 2);
    ctx.fillStyle = '#ffd6e8';
    ctx.fill();
    ctx.stroke();
    return;
  }

  if (a.hairAccessory === 'pearl-ribbon') {
    ctx.strokeStyle = '#ff8cc6';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(22, 34);
    ctx.quadraticCurveTo(55, 12, 88, 34);
    ctx.stroke();
    for (const px of [34, 48, 62, 76]) {
      ctx.beginPath();
      ctx.arc(px, 24, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
    }
    return;
  }

  // Star clip
  drawStar(ctx, 56, 26, 17, 7.5, 5);
  ctx.fillStyle = '#ffd95e';
  ctx.fill();
  ctx.strokeStyle = '#d48d24';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawNeckAccessory(ctx: CanvasRenderingContext2D, a: AnimalAppearance): void {
  if (a.neckAccessory === 'none') return;

  ctx.beginPath();
  ctx.moveTo(14, 18);
  ctx.quadraticCurveTo(50, 44, 86, 22);
  ctx.strokeStyle = a.neckAccessory === 'rainbow-ribbon' ? '#ff6ea8' : a.manePrimary;
  ctx.lineWidth = 8;
  ctx.stroke();

  if (a.neckAccessory === 'daisy-garland') {
    for (const [fx, fy] of [
      [30, 28],
      [50, 34],
      [70, 28],
    ]) {
      ctx.beginPath();
      ctx.arc(fx, fy, 7, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(fx, fy, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = '#ffd45c';
      ctx.fill();
    }
  } else {
    drawStar(ctx, 50, 36, 11, 5, 5);
    ctx.fillStyle = '#ffe066';
    ctx.fill();
    ctx.strokeStyle = '#c98818';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
}

function drawHornDecoration(ctx: CanvasRenderingContext2D, a: AnimalAppearance): void {
  if (a.hornDecoration === 'none') return;
  drawStar(ctx, 38, 52, 12, 5, 5);
  ctx.fillStyle = a.hornDecoration === 'crystal-sparkle' ? '#9bf0ff' : '#fff6b8';
  ctx.fill();
  ctx.strokeStyle = '#ff8cc6';
  ctx.lineWidth = 2;
  ctx.stroke();
}

export function buildAnimalTextureSet(
  scene: Phaser.Scene,
  idPrefix: string,
  species: AnimalSpecies,
  appearance: AnimalAppearance,
): AnimalTextureSet {
  const expressions: UnicornExpression[] = [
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

  const eyes = {} as Record<UnicornExpression, string>;
  for (const expr of expressions) {
    eyes[expr] = createHiDpiTexture(scene, `${idPrefix}-eyes-${expr}`, 230, 190, (ctx) =>
      drawEyesAndMouth(ctx, species, appearance, expr),
    );
  }

  return {
    keyPrefix: idPrefix,
    species,
    tail: createHiDpiTexture(scene, `${idPrefix}-tail`, 200, 235, (ctx) =>
      drawTail(ctx, species, appearance),
    ),
    wingBack: createHiDpiTexture(scene, `${idPrefix}-wing`, 130, 130, (ctx) =>
      drawDragonWings(ctx, species, appearance),
    ),
    backLegs: createHiDpiTexture(scene, `${idPrefix}-back-legs`, 240, 130, (ctx) =>
      drawLegSet(ctx, species, appearance, true),
    ),
    body: createHiDpiTexture(scene, `${idPrefix}-body`, 280, 200, (ctx) =>
      drawBody(ctx, species, appearance),
    ),
    frontLegs: createHiDpiTexture(scene, `${idPrefix}-front-legs`, 240, 135, (ctx) =>
      drawLegSet(ctx, species, appearance, false),
    ),
    backMane: createHiDpiTexture(scene, `${idPrefix}-back-mane`, 150, 220, (ctx) =>
      drawBackMane(ctx, species, appearance),
    ),
    head: createHiDpiTexture(scene, `${idPrefix}-head`, 230, 190, (ctx) =>
      drawHead(ctx, species, appearance),
    ),
    earBack: createHiDpiTexture(scene, `${idPrefix}-ear-back`, 64, 102, (ctx) =>
      drawEar(ctx, species, appearance, true),
    ),
    earFront: createHiDpiTexture(scene, `${idPrefix}-ear-front`, 64, 102, (ctx) =>
      drawEar(ctx, species, appearance, false),
    ),
    horn: createHiDpiTexture(scene, `${idPrefix}-horn`, 76, 110, (ctx) =>
      drawHornOrCrest(ctx, species, appearance),
    ),
    frontMane: createHiDpiTexture(scene, `${idPrefix}-front-mane`, 210, 140, (ctx) =>
      drawFrontMane(ctx, species, appearance),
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
