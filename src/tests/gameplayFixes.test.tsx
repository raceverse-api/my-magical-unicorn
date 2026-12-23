import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MiniGamesOverlay } from '@/components/MiniGamesOverlay';
import { SalonOverlay } from '@/components/SalonOverlay';
import { ALL_ANIMAL_IDS, ANIMAL_PRESETS, cloneAnimalAppearance } from '@/data/animals';
import type { AnimalId } from '@/data/types';

// Enable React 19 act environment
(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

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
});

function clickButtonByText(text: string): void {
  const btn = Array.from(container.querySelectorAll('button')).find((b) =>
    b.textContent?.includes(text),
  );
  if (!btn) throw new Error(`Button containing "${text}" not found`);
  act(() => {
    btn.click();
  });
}

describe('Defect 1 & 2 — MiniGamesOverlay completion, replay, and pointerdown input', () => {
  it('completes Bubble Catch via pointerdown, dismisses Great Job on More Games, prevents duplicate rewards, and replays twice', () => {
    const onCompleteGame = vi.fn();
    const onBack = vi.fn();

    act(() => {
      root.render(
        <MiniGamesOverlay
          stars={10}
          bestScores={{ bubbleCatch: 0, butterflyChase: 0, magicalMemory: 0 }}
          onCompleteGame={onCompleteGame}
          onBack={onBack}
        />,
      );
    });

    // Run Bubble Catch TWICE to verify full replay and menu dismissal
    for (let round = 1; round <= 2; round++) {
      clickButtonByText('Bubble Catch');

      for (let hit = 0; hit < 10; hit++) {
        const target = container.querySelector<HTMLButtonElement>('.rv-floating-target');
        expect(target).not.toBeNull();
        act(() => {
          // Double pointerdown on the same target must only score ONCE
          target!.dispatchEvent(new Event('pointerdown', { bubbles: true, cancelable: true }));
          target!.dispatchEvent(new Event('pointerdown', { bubbles: true, cancelable: true }));
        });
      }

      // Completion dialog is shown and reward granted exactly once per round
      expect(container.textContent).toContain('Great Job!');
      expect(onCompleteGame).toHaveBeenCalledTimes(round);
      expect(onCompleteGame).toHaveBeenLastCalledWith('bubbleCatch', 10, 4);

      // Clicking "More Games" must dismiss the completion overlay and restore menu
      clickButtonByText('More Games');
      expect(container.textContent).not.toContain('Great Job!');
      expect(container.textContent).toContain('Mini-Games');
      expect(container.textContent).toContain('Butterfly Chase');
    }
  });
});

describe('Defect 3 — SalonOverlay locked animal feedback', () => {
  it('shows animal name, required stars, and additional stars needed without unlocking or changing selection', () => {
    const onSelectAnimal = vi.fn();
    const onUnlockAnimal = vi.fn();
    const onUpdateAppearance = vi.fn();
    const onBack = vi.fn();

    const animalNames = Object.fromEntries(
      ALL_ANIMAL_IDS.map((id) => [id, ANIMAL_PRESETS[id].defaultName]),
    ) as Record<AnimalId, string>;

    act(() => {
      root.render(
        <SalonOverlay
          selectedAnimalId="luna"
          unlockedAnimals={['luna', 'rosie', 'starlight', 'dino', 'dragon', 'bunny']}
          animalNames={animalNames}
          appearance={cloneAnimalAppearance('luna')}
          stars={5}
          onSelectAnimal={onSelectAnimal}
          onUnlockAnimal={onUnlockAnimal}
          onUpdateAppearance={onUpdateAppearance}
          onBack={onBack}
        />,
      );
    });

    // Switch to Animals tab
    const animalsTab = container.querySelector<HTMLButtonElement>('button[aria-label="Animals"]');
    expect(animalsTab).not.toBeNull();
    act(() => {
      animalsTab!.click();
    });

    // Click locked Sunny (costs 10 stars, player has 5 -> needs 5 more)
    clickButtonByText('Sunny');

    const feedback = container.querySelector('.rv-locked-feedback');
    const scrollArea = container.querySelector('.rv-salon-scroll');
    expect(feedback).not.toBeNull();
    expect(scrollArea?.contains(feedback)).toBe(false);
    expect(feedback?.textContent).toContain('Sunny');
    expect(feedback?.textContent).toContain('10 ★');
    expect(feedback?.textContent).toContain('5 more ★');

    // Must NOT unlock or switch selection
    expect(onUnlockAnimal).not.toHaveBeenCalled();
    expect(onSelectAnimal).not.toHaveBeenCalled();

    // Selecting an unlocked animal clears the notice and switches cleanly
    clickButtonByText('Rosie');
    expect(container.querySelector('.rv-locked-feedback')).toBeNull();
    expect(onSelectAnimal).toHaveBeenCalledWith('rosie');
  });
});
