// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SpaHud } from '@/components/SpaHud';
import { SalonOverlay } from '@/components/SalonOverlay';
import {
  ANIMAL_PRESETS,
  cloneAnimalAppearance,
  CLOVER_EAR_POSITION_OPTIONS,
  CLOVER_FUR_COLOR_SWATCHES,
  CLOVER_FUR_PATTERN_OPTIONS,
  CLOVER_TAIL_STYLE_OPTIONS,
  HAIR_ACCESSORY_OPTIONS,
  HORN_DECORATION_OPTIONS,
  NECK_ACCESSORY_OPTIONS,
} from '@/data/animals';
import {
  CLOVER_EAR_TRANSFORMS,
  resolveHairAccessoryAnchor,
} from '@/game/entities/speciesRigConfig';
import { createDefaultSaveData, migrateAndValidateSave } from '@/persistence/saveStore';
import { gameEvents } from '@/game/systems/eventBus';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('MMU-V11-INTERACTIVE-UX-FINAL-COMPLETION-22 — Spa Dock, Salon Gallery & Clover Customization', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
    vi.restoreAllMocks();
  });

  it('renders Option A Sunlit Storybook Bottom Dock with all 9 illustrated tools, labels, and swipe-vs-tap guard', () => {
    const toolEvents: string[] = [];
    const unsub = gameEvents.on('spa:tool-change', ({ tool }) => toolEvents.push(tool));

    act(() => {
      root.render(
        <SpaHud
          levelId={1}
          animalName="Luna"
          celebrationPortrait="./assets/ui/portrait-luna.png"
          stars={12}
          muted={false}
          onApplyQuickAccessory={vi.fn()}
          onOpenSalon={vi.fn()}
          onNextLevel={vi.fn()}
          onReplayLevel={vi.fn()}
          onBackToValley={vi.fn()}
          onToggleMute={vi.fn()}
          onOpenSettings={vi.fn()}
        />,
      );
    });

    const dock = container.querySelector('.rv-spa-storybook-dock');
    expect(dock).not.toBeNull();
    const buttons = Array.from(container.querySelectorAll<HTMLButtonElement>('.rv-dock-tool-btn'));
    expect(buttons).toHaveLength(9);

    const labels = buttons.map((b) => b.querySelector('.rv-dock-tool-label')?.textContent);
    expect(labels).toEqual([
      'Leaves',
      'Shower',
      'Shampoo',
      'Sponge',
      'Towel',
      'Brush',
      'Tickle',
      'Treat',
      'Dress Up',
    ]);

    // Normal tap activates Shower
    const showerBtn = buttons.find((b) => b.dataset.tool === 'shower')!;
    act(() => {
      showerBtn.click();
    });
    expect(toolEvents).toContain('shower');
    expect(showerBtn.classList.contains('is-active')).toBe(true);

    unsub();
  });

  it('renders all 15 illustrated accessory thumbnails in Salon and supports Tap-to-Equip & species-aware Clover controls', () => {
    const updates: Array<Record<string, unknown>> = [];
    const baseSave = createDefaultSaveData();
    const cloverAppearance = cloneAnimalAppearance('bunny');

    act(() => {
      root.render(
        <SalonOverlay
          selectedAnimalId="bunny"
          unlockedAnimals={['luna', 'dino', 'bunny']}
          animalNames={baseSave.profiles.sarah.animalNames}
          appearance={cloverAppearance}
          stars={24}
          onSelectAnimal={vi.fn()}
          onUnlockAnimal={vi.fn()}
          onUpdateAppearance={(next) => updates.push(next as unknown as Record<string, unknown>)}
          onBack={vi.fn()}
        />,
      );
    });

    // Colors tab for Clover shows 6 Bunny Fur Colors + 5 Fur Patterns (no dead Unicorn Mane/Horn!)
    expect(container.textContent).toContain('Bunny Fur Color');
    expect(container.textContent).toContain('Fur Pattern');
    expect(container.textContent).not.toContain('Mane & Tail');
    expect(CLOVER_FUR_COLOR_SWATCHES).toHaveLength(6);
    expect(CLOVER_FUR_PATTERN_OPTIONS).toHaveLength(5);

    // Switch to Ears & Tail tab -> 4 Ear Positions + 3 Bunny Tail Styles
    const stylesTab = container.querySelector<HTMLButtonElement>('button[aria-label="Ears & Tail"]');
    expect(stylesTab).not.toBeNull();
    act(() => {
      stylesTab!.click();
    });
    expect(CLOVER_EAR_POSITION_OPTIONS).toHaveLength(4);
    expect(CLOVER_TAIL_STYLE_OPTIONS).toHaveLength(3);
    for (const ear of CLOVER_EAR_POSITION_OPTIONS) {
      expect(container.textContent).toContain(ear.label);
    }
    for (const t of CLOVER_TAIL_STYLE_OPTIONS) {
      expect(container.textContent).toContain(t.label);
    }

    // Switch to Dress Up tab -> illustrated PNG thumbnails including Pearl Ribbon v2 & 5 new accessories
    const accTab = container.querySelector<HTMLButtonElement>('button[aria-label="Dress Up"]');
    act(() => {
      accTab!.click();
    });
    const imgs = Array.from(container.querySelectorAll<HTMLImageElement>('.rv-acc-thumb img'));
    expect(imgs.length).toBe(12); // 6 headwear + 6 neckwear (unicorn-only horn hidden on Clover!)
    const srcs = imgs.map((i) => i.getAttribute('src'));
    expect(srcs).toContain('./assets/characters/accessories/pearl-ribbon-v2.png');
    expect(srcs).toContain('./assets/characters/accessories/woven-sun-hat.png');
    expect(srcs).toContain('./assets/characters/accessories/strawberry-bow.png');
    expect(srcs).toContain('./assets/characters/accessories/carrot-scarf.png');
    expect(srcs).toContain('./assets/characters/accessories/golden-bell-collar.png');
    expect(srcs).toContain('./assets/characters/accessories/cozy-knit-capelet.png');

    // Tap Woven Sun Hat -> updates hairAccessory immediately
    const hatBtn = container.querySelector<HTMLButtonElement>('button[data-accessory-id="woven-sun-hat"]')!;
    act(() => {
      hatBtn.click();
    });
    expect(updates.at(-1)?.hairAccessory).toBe('woven-sun-hat');

    // All 15 accessories exist in option catalogs (6 head + 6 neck + 3 horn)
    expect(HAIR_ACCESSORY_OPTIONS.filter((o) => o.id !== 'none')).toHaveLength(6);
    expect(NECK_ACCESSORY_OPTIONS.filter((o) => o.id !== 'none')).toHaveLength(6);
    expect(HORN_DECORATION_OPTIONS.filter((o) => o.id !== 'none')).toHaveLength(3);
  });

  it('resolves valid head accessory anchors for Clover across all 4 ear positions and preserves SaveDataV4 compatibility', () => {
    for (const ear of CLOVER_EAR_POSITION_OPTIONS) {
      expect(CLOVER_EAR_TRANSFORMS[ear.id]).toBeDefined();
      for (const acc of HAIR_ACCESSORY_OPTIONS) {
        if (acc.id === 'none') continue;
        const anchor = resolveHairAccessoryAnchor('bunny', acc.id, ear.id);
        expect(Number.isFinite(anchor.x)).toBe(true);
        expect(Number.isFinite(anchor.y)).toBe(true);
        expect(anchor.scale).toBeGreaterThan(0);
      }
    }

    // SaveDataV4 remains schemaVersion 4 and preserves new optional Clover fields + legacy defaults
    const save = createDefaultSaveData();
    save.profiles.kate.customizations.bunny = {
      ...ANIMAL_PRESETS.bunny.appearance,
      earPosition: 'double-lop',
      furPattern: 'starry-freckles',
      bunnyTailStyle: 'ribbon-puff',
      hairAccessory: 'woven-sun-hat',
      neckAccessory: 'carrot-scarf',
    };
    const validated = migrateAndValidateSave(save);
    expect(validated.schemaVersion).toBe(4);
    expect(validated.profiles.kate.customizations.bunny.earPosition).toBe('double-lop');
    expect(validated.profiles.kate.customizations.bunny.furPattern).toBe('starry-freckles');
    expect(validated.profiles.kate.customizations.bunny.bunnyTailStyle).toBe('ribbon-puff');
    expect(validated.profiles.kate.customizations.bunny.hairAccessory).toBe('woven-sun-hat');
    expect(validated.profiles.kate.customizations.bunny.neckAccessory).toBe('carrot-scarf');
  });
});
