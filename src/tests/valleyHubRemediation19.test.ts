import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { VALLEY_LANDMARKS } from '@/game/scenes/valleyHubWorldConfig';

const ROOT = path.resolve(__dirname, '../..');

describe('MMU-V11-VALLEY-HUB-P0-P1-REMEDIATION-19 — Pointer Specificity, Salon Lifecycle & Portrait Guidance', () => {
  it('ensures .rv-overlay .rv-map-ribbon-layer overrides .rv-overlay nav with pointer-events: none while keeping ribbon buttons clickable', () => {
    const css = fs.readFileSync(path.join(ROOT, 'src/styles/app.css'), 'utf8');
    expect(css).toMatch(/\.rv-overlay\s+\.rv-map-ribbon-layer\s*\{[^}]*pointer-events:\s*none;/s);
    expect(css).toMatch(
      /\.rv-overlay\s+\.rv-map-ribbon-layer\s+\.rv-map-ribbon\s*\{[^}]*pointer-events:\s*auto;/s,
    );
  });

  it('defines valid non-empty direct landmark hit polygons for all nine Rainbow Valley destinations', () => {
    const expectedIds = [
      'spa',
      'salon',
      'stable',
      'garden',
      'castle',
      'minigames',
      'photo',
      'aalsmeer',
      'levels',
    ];
    expect(VALLEY_LANDMARKS).toHaveLength(9);
    const actualIds = VALLEY_LANDMARKS.map((lm) => lm.id);
    for (const id of expectedIds) {
      expect(actualIds).toContain(id);
    }
    for (const lm of VALLEY_LANDMARKS) {
      expect(lm.polygon.length).toBeGreaterThanOrEqual(4);
      expect(lm.centerX).toBeGreaterThan(0);
      expect(lm.centerY).toBeGreaterThan(0);
    }
  });

  it('guards SalonScene callbacks with sceneReady/isSceneLive and nulls display references on SHUTDOWN', () => {
    const salonSource = fs.readFileSync(
      path.join(ROOT, 'src/game/scenes/SalonScene.ts'),
      'utf8',
    );
    expect(salonSource).toContain('private sceneReady = false');
    expect(salonSource).toContain('private isSceneLive()');
    expect(salonSource).toContain('this.sys.isActive()');
    expect(salonSource).toMatch(/SHUTDOWN[\s\S]*this\.sceneReady\s*=\s*false/);
    expect(salonSource).toMatch(/SHUTDOWN[\s\S]*this\.animal\s*=\s*null/);
    expect(salonSource).toMatch(/SHUTDOWN[\s\S]*this\.bg\s*=\s*null/);
  });

  it('shows the portrait rotation overlay for portrait tablets including 768x1024 and hides in landscape', () => {
    const css = fs.readFileSync(path.join(ROOT, 'src/styles/app.css'), 'utf8');
    expect(css).toMatch(
      /@media\s*\(orientation:\s*portrait\)\s*and\s*\(max-width:\s*1100px\)\s*\{[^}]*\.rv-rotate-overlay\s*\{\s*display:\s*flex;/s,
    );
    const appSource = fs.readFileSync(path.join(ROOT, 'src/app/App.tsx'), 'utf8');
    expect(appSource).toContain('Please Rotate Your Tablet');
    expect(appSource).toContain('rv-rotate-illustration');
  });
});
