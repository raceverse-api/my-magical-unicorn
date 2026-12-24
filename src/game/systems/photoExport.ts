/**
 * Client-side Photo Studio PNG composition, iPadOS Web Share API,
 * Blob-URL download fallback, and object-URL lifecycle utilities.
 *
 * Design guarantees:
 * - Zero `data:` URL navigation (prevents iPadOS QuickLook / file-handling takeover).
 * - PNG Blob & File are created immediately at capture time so `navigator.share`
 *   executes synchronously inside the user's Save/Share tap gesture.
 * - Exported PNG includes the exact selected frame and corner decorations so the
 *   in-game preview and saved file match 1:1.
 * - Zero photo blobs are stored in SaveDataV4 or IndexedDB.
 */

export type PhotoDecorationId = 'sparkles' | 'hearts' | 'flowers' | 'none';

export interface CapturePhotoOptions {
  animalName: string;
  frameEnabled: boolean;
  decorationId: PhotoDecorationId;
}

export interface CapturedPhoto {
  blob: Blob;
  file: File;
  objectUrl: string;
  filename: string;
  width: number;
  height: number;
  byteSize: number;
  createdAt: number;
}

export interface PhotoActionResult {
  status: 'shared' | 'downloaded' | 'cancelled' | 'unsupported' | 'error';
  message: string;
}

export function buildPhotoFilename(animalName: string): string {
  const slug = animalName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${slug || 'unicorn'}-rainbow-valley.png`;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  fill: string,
): void {
  const innerR = outerR * 0.36;
  ctx.save();
  ctx.fillStyle = fill;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4 - Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    const px = cx + Math.cos(angle) * r;
    const py = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawHeart(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  fill: string,
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(0, size * 0.35);
  ctx.bezierCurveTo(-size * 0.65, -size * 0.15, -size * 0.55, -size * 0.72, 0, -size * 0.25);
  ctx.bezierCurveTo(size * 0.55, -size * 0.72, size * 0.65, -size * 0.15, 0, size * 0.35);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawFlower(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  petalColor: string,
  centerColor: string,
): void {
  ctx.save();
  ctx.fillStyle = petalColor;
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * r * 0.62, cy + Math.sin(a) * r * 0.62, r * 0.44, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = centerColor;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.34, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function paintDecorations(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  decorationId: PhotoDecorationId,
): void {
  if (decorationId === 'none') return;
  const unit = Math.max(14, Math.round(Math.min(width, height) * 0.03));
  const insetX = Math.round(width * 0.055);
  const insetY = Math.round(height * 0.07);
  const corners = [
    { x: insetX, y: insetY },
    { x: width - insetX, y: insetY },
    { x: insetX, y: height - insetY },
    { x: width - insetX, y: height - insetY },
  ];

  ctx.save();
  ctx.shadowColor = 'rgba(42, 22, 64, 0.28)';
  ctx.shadowBlur = 10;

  if (decorationId === 'sparkles') {
    corners.forEach((pt, idx) => {
      drawFourPointStar(ctx, pt.x, pt.y, unit * 0.95, idx % 2 === 0 ? '#ffe074' : '#fff8dc');
      const offsetX = pt.x < width / 2 ? unit * 1.15 : -unit * 1.15;
      const offsetY = pt.y < height / 2 ? unit * 0.55 : -unit * 0.55;
      drawFourPointStar(ctx, pt.x + offsetX, pt.y + offsetY, unit * 0.5, '#ff9ed0');
    });
  } else if (decorationId === 'hearts') {
    corners.forEach((pt, idx) => {
      drawHeart(ctx, pt.x, pt.y, unit * 1.1, idx % 2 === 0 ? '#ff6ea8' : '#ffb3d9');
    });
  } else if (decorationId === 'flowers') {
    corners.forEach((pt, idx) => {
      drawFlower(
        ctx,
        pt.x,
        pt.y,
        unit * 0.95,
        idx % 2 === 0 ? '#ff9ed0' : '#c6a4ff',
        '#ffe074',
      );
    });
  }

  ctx.restore();
}

/**
 * Composes the live Phaser canvas together with any active storybook frame and
 * corner decorations onto an offscreen 2D canvas so the exported PNG matches
 * what the child sees in the studio and preview.
 */
export function composePhotoCanvas(
  sourceCanvas: HTMLCanvasElement,
  options: CapturePhotoOptions,
  doc: Document = document,
): HTMLCanvasElement {
  const width = sourceCanvas.width > 0 ? sourceCanvas.width : 1280;
  const height = sourceCanvas.height > 0 ? sourceCanvas.height : 800;

  const out = doc.createElement('canvas');
  out.width = width;
  out.height = height;

  const ctx = out.getContext('2d');
  if (!ctx) return out;

  ctx.drawImage(sourceCanvas, 0, 0, width, height);

  if (options.frameEnabled) {
    const pad = Math.max(12, Math.round(Math.min(width, height) * 0.022));
    const radius = Math.max(20, Math.round(Math.min(width, height) * 0.036));
    const borderW = Math.max(6, Math.round(Math.min(width, height) * 0.011));

    ctx.save();
    drawRoundedRectPath(ctx, pad, pad, width - pad * 2, height - pad * 2, radius);
    ctx.strokeStyle = 'rgba(255, 250, 244, 0.88)';
    ctx.lineWidth = borderW;
    ctx.shadowColor = 'rgba(40, 22, 60, 0.25)';
    ctx.shadowBlur = 12;
    ctx.stroke();

    // Delicate warm gold inner trim
    drawRoundedRectPath(
      ctx,
      pad + borderW * 0.9,
      pad + borderW * 0.9,
      width - (pad + borderW * 0.9) * 2,
      height - (pad + borderW * 0.9) * 2,
      Math.max(12, radius - 6),
    );
    ctx.strokeStyle = 'rgba(248, 198, 78, 0.72)';
    ctx.lineWidth = Math.max(2, Math.round(borderW * 0.32));
    ctx.shadowBlur = 0;
    ctx.stroke();
    ctx.restore();
  }

  paintDecorations(ctx, width, height, options.decorationId);

  return out;
}

function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    if (typeof canvas.toBlob === 'function') {
      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error('Failed to encode PNG photo blob.'));
          }
        },
        'image/png',
      );
      return;
    }
    reject(new Error('Canvas PNG export is unavailable in this browser.'));
  });
}

/**
 * Captures the composed photograph as a real PNG Blob + File + Object URL.
 * Call this right at shutter tap so `photo.file` is already ready before the
 * user taps Save Photo or Share on iPadOS.
 */
export async function capturePhotoFromCanvas(
  sourceCanvas: HTMLCanvasElement,
  options: CapturePhotoOptions,
  doc: Document = document,
): Promise<CapturedPhoto> {
  const composed = composePhotoCanvas(sourceCanvas, options, doc);
  const blob = await canvasToPngBlob(composed);
  const filename = buildPhotoFilename(options.animalName);
  const file = new File([blob], filename, { type: 'image/png' });
  const objectUrl = URL.createObjectURL(blob);

  return {
    blob,
    file,
    objectUrl,
    filename,
    width: composed.width,
    height: composed.height,
    byteSize: blob.size,
    createdAt: Date.now(),
  };
}

export function canUseNativeFileShare(
  file: File,
  nav: Navigator | undefined = typeof navigator !== 'undefined' ? navigator : undefined,
): boolean {
  if (!nav || typeof nav.share !== 'function' || typeof nav.canShare !== 'function') {
    return false;
  }
  try {
    return nav.canShare({ files: [file] });
  } catch {
    return false;
  }
}

/**
 * Triggers the native Web Share Sheet (iPadOS / iOS / Android) with the
 * pre-built PNG File directly inside the caller's user gesture.
 * Never claims the image was saved to Photos merely because the sheet opened.
 */
export async function shareCapturedPhoto(
  photo: CapturedPhoto,
  animalName: string,
  nav: Navigator | undefined = typeof navigator !== 'undefined' ? navigator : undefined,
): Promise<PhotoActionResult> {
  if (!canUseNativeFileShare(photo.file, nav) || !nav) {
    return {
      status: 'unsupported',
      message: 'Native sharing is unavailable here. Use Download PNG instead!',
    };
  }

  try {
    await nav.share({
      files: [photo.file],
      title: `${animalName} — Rainbow Valley`,
      text: `A magical photo of ${animalName} from Rainbow Valley!`,
    });
    return {
      status: 'shared',
      message: 'Share sheet finished! Tap "Save Image" inside the sheet to keep it in Photos.',
    };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return {
        status: 'cancelled',
        message: 'Share closed — your photo is still right here!',
      };
    }
    if (typeof err === 'object' && err !== null && 'name' in err && (err as { name?: string }).name === 'AbortError') {
      return {
        status: 'cancelled',
        message: 'Share closed — your photo is still right here!',
      };
    }
    return {
      status: 'error',
      message: 'Could not open the Share sheet right now. Try Download PNG instead.',
    };
  }
}

/**
 * Fallback PNG download using a Blob Object URL (never a `data:` URL).
 * Keeps the player inside the in-game preview without navigating away.
 */
export function downloadCapturedPhoto(
  photo: CapturedPhoto,
  doc: Document = document,
): PhotoActionResult {
  try {
    const link = doc.createElement('a');
    link.href = photo.objectUrl;
    link.download = photo.filename;
    link.rel = 'noopener';
    link.style.display = 'none';
    doc.body.appendChild(link);
    link.click();
    doc.body.removeChild(link);
    return {
      status: 'downloaded',
      message: `PNG ready! Downloaded ${photo.filename}.`,
    };
  } catch {
    return {
      status: 'error',
      message: 'Could not download the photo right now. Please try again.',
    };
  }
}

export function revokeCapturedPhoto(photo: CapturedPhoto | null): void {
  if (!photo) return;
  try {
    if (typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
      URL.revokeObjectURL(photo.objectUrl);
    }
  } catch {
    // Best-effort cleanup
  }
}
