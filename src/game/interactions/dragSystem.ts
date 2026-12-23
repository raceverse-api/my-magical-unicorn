export interface Point2D {
  x: number;
  y: number;
}

/**
 * Generates evenly spaced sample points along a drag segment so rapid child
 * touch gestures across the unicorn never skip collision detection between frames.
 */
export function interpolateDragSegment(
  from: Point2D,
  to: Point2D,
  stepPx = 14,
): Point2D[] {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dist = Math.hypot(dx, dy);

  if (dist <= stepPx) {
    return [to];
  }

  const steps = Math.max(1, Math.ceil(dist / stepPx));
  const points: Point2D[] = [];
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    points.push({
      x: from.x + dx * t,
      y: from.y + dy * t,
    });
  }
  return points;
}

export interface DragSessionCallbacks {
  onStart?: (pt: Point2D) => void;
  onMoveSample: (pt: Point2D, deltaMs: number) => void;
  onEnd?: () => void;
}

/**
 * Multi-touch safe, focus-loss safe drag tracker for Phaser/DOM interactive tools.
 */
export class SafeDragController {
  private activePointerId: number | null = null;
  private lastPoint: Point2D | null = null;
  private lastTimeMs = 0;

  constructor(
    private readonly callbacks: DragSessionCallbacks,
    private readonly stepPx = 14,
  ) {}

  public isActive(): boolean {
    return this.activePointerId !== null;
  }

  public start(pointerId: number, pt: Point2D, nowMs = performance.now()): boolean {
    if (this.activePointerId !== null && this.activePointerId !== pointerId) {
      return false; // Ignore secondary finger while primary tool drag is active
    }
    this.activePointerId = pointerId;
    this.lastPoint = pt;
    this.lastTimeMs = nowMs;
    this.callbacks.onStart?.(pt);
    return true;
  }

  public move(pointerId: number, pt: Point2D, nowMs = performance.now()): void {
    if (this.activePointerId !== pointerId || !this.lastPoint) return;
    const deltaMs = Math.max(1, Math.min(100, nowMs - this.lastTimeMs));
    const samples = interpolateDragSegment(this.lastPoint, pt, this.stepPx);
    const perSampleDelta = deltaMs / samples.length;
    for (const sample of samples) {
      this.callbacks.onMoveSample(sample, perSampleDelta);
    }
    this.lastPoint = pt;
    this.lastTimeMs = nowMs;
  }

  public end(pointerId?: number): void {
    if (pointerId !== undefined && this.activePointerId !== pointerId) return;
    if (this.activePointerId === null) return;
    this.activePointerId = null;
    this.lastPoint = null;
    this.callbacks.onEnd?.();
  }
}
