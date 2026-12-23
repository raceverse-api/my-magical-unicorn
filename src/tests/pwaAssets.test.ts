import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { ALL_ANIMAL_IDS, getAnimalPortraitSrc } from '@/data/animals';

const publicDir = path.resolve(__dirname, '../../public');

describe('PWA Manifest, Approved Key Visual & Destination Assets', () => {
  it('uses relative paths in manifest.webmanifest for GitHub Pages subpath compatibility', () => {
    const manifestPath = path.join(publicDir, 'manifest.webmanifest');
    expect(fs.existsSync(manifestPath)).toBe(true);

    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
    expect(manifest.display).toBe('standalone');
    expect(manifest.orientation).toBe('landscape');
    expect(manifest.start_url).toBe('./');
    expect(manifest.scope).toBe('./');

    for (const icon of manifest.icons) {
      expect(icon.src.startsWith('./')).toBe(true);
      const iconFile = path.join(publicDir, icon.src.replace(/^\.\//, ''));
      expect(fs.existsSync(iconFile)).toBe(true);
    }
  });

  it('includes service worker and all precached UI, Rainbow Valley, and Aalsmeer assets', () => {
    const swPath = path.join(publicDir, 'sw.js');
    expect(fs.existsSync(swPath)).toBe(true);

    const requiredAssets = [
      'icons/icon-192.png',
      'icons/icon-512.png',
      'icons/apple-touch-icon.png',
      'assets/ui/home-key-visual.jpg',
      'assets/ui/portrait-luna.png',
      'assets/ui/portrait-clover.jpg',
      'assets/ui/portrait-barnaby.jpg',
      'assets/backgrounds/title-valley.jpg',
      'assets/backgrounds/rainbow-valley-hub.jpg',
      'assets/backgrounds/spa-grotto.jpg',
      'assets/backgrounds/aalsmeer-village.jpg',
      'assets/backgrounds/cozy-stable.jpg',
      'assets/backgrounds/rainbow-castle.jpg',
    ];

    for (const rel of requiredAssets) {
      expect(fs.existsSync(path.join(publicDir, rel))).toBe(true);
    }

    const swText = fs.readFileSync(swPath, 'utf-8');
    const seenPortraits = new Set<string>();
    for (const animalId of ALL_ANIMAL_IDS) {
      const portraitUrl = getAnimalPortraitSrc(animalId);
      expect(portraitUrl.startsWith('./assets/ui/portrait-')).toBe(true);
      expect(seenPortraits.has(portraitUrl), `Duplicate portrait URL for ${animalId}`).toBe(false);
      seenPortraits.add(portraitUrl);
      const rel = portraitUrl.replace(/^\.\//, '');
      expect(fs.existsSync(path.join(publicDir, rel)), `Missing portrait file: ${rel}`).toBe(true);
      expect(swText, `Missing sw.js precache for ${portraitUrl}`).toContain(`'${portraitUrl}'`);
    }
  });
});
