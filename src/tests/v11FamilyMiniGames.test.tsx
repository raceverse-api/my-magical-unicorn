import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MiniGamesOverlay } from '@/components/MiniGamesOverlay';
import { LeaderboardOverlay } from '@/components/LeaderboardOverlay';
import { MINI_GAME_CATALOG } from '@/data/miniGames';
import { createDefaultSaveData, updateProfileInSave } from '@/persistence/saveStore';
import { createRoundNonce, evaluateRoundReward } from '@/game/systems/rewardGuard';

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

function clickButton(text: string): void {
  const btn = Array.from(container.querySelectorAll('button')).find((b) =>
    b.textContent?.includes(text),
  );
  if (!btn) throw new Error(`Button containing "${text}" not found`);
  act(() => {
    btn.click();
  });
}

describe('MMU-V11-FAMILY-MINIGAMES-IMPLEMENTATION-05 — 9 Mini-Games, RewardGuard & Family Hall of Stars', () => {
  it('renders all 9 illustrated mini-game cards with difficulty switcher and Hall of Stars access', () => {
    const save = createDefaultSaveData();
    const onUpdateDifficulty = vi.fn();

    act(() => {
      root.render(
        <MiniGamesOverlay
          stars={save.profiles.sarah.stars}
          bestScores={save.profiles.sarah.miniGameBestScores}
          onCompleteGame={vi.fn()}
          onBack={vi.fn()}
          saveData={save}
          activeProfile={save.profiles.sarah}
          onCompleteRound={vi.fn()}
          onUpdateDifficulty={onUpdateDifficulty}
        />,
      );
    });

    expect(MINI_GAME_CATALOG).toHaveLength(9);
    for (const item of MINI_GAME_CATALOG) {
      expect(container.textContent).toContain(item.title);
    }
    expect(container.textContent).toContain('Family Hall of Stars');
    expect(container.textContent).toContain('Little Explorer');
    expect(container.textContent).toContain('Magical Helper');
    expect(container.textContent).toContain('Master Caretaker');

    clickButton('Magical Helper');
    expect(onUpdateDifficulty).toHaveBeenCalledWith('magical-helper');
  });

  it('prevents duplicate round nonces, enforces daily diminishing stars, and awards PB & achievement bonuses once', () => {
    const base = createDefaultSaveData().profiles.sarah;
    const now = 1766500000000;
    const nonce1 = createRoundNonce('flowerSorting', 'little-explorer');

    // First completion
    const r1 = evaluateRoundReward(base, {
      roundNonce: nonce1,
      gameId: 'flowerSorting',
      difficulty: 'little-explorer',
      score: 180,
      unlockedAchievements: ['aalsmeer-florist'],
      bonusPetals: 5,
      now,
    });
    expect(r1.accepted).toBe(true);
    expect(r1.baseStars).toBe(3); // little-explorer base
    expect(r1.achievementBonusStars).toBe(3);
    expect(r1.starsAwarded).toBe(6);
    expect(r1.profile.petals).toBe(5);

    // Duplicate submission of exact same roundNonce MUST be rejected
    const dup = evaluateRoundReward(r1.profile, {
      roundNonce: nonce1,
      gameId: 'flowerSorting',
      difficulty: 'little-explorer',
      score: 180,
      now: now + 50,
    });
    expect(dup.accepted).toBe(false);
    expect(dup.duplicate).toBe(true);
    expect(dup.starsAwarded).toBe(0);
    expect(dup.profile.stars).toBe(r1.profile.stars);

    // 2nd completion beating prior PB earns +2 PB bonus
    const r2 = evaluateRoundReward(r1.profile, {
      roundNonce: createRoundNonce('flowerSorting', 'little-explorer'),
      gameId: 'flowerSorting',
      difficulty: 'little-explorer',
      score: 240,
      now: now + 1000,
    });
    expect(r2.isNewPersonalBest).toBe(true);
    expect(r2.pbBonusStars).toBe(2);
    expect(r2.starsAwarded).toBe(5); // 3 base + 2 PB

    // 3rd completion (full base) & 4th completion (diminishing +1 Cheer Star)
    const r3 = evaluateRoundReward(r2.profile, {
      roundNonce: createRoundNonce('flowerSorting', 'little-explorer'),
      gameId: 'flowerSorting',
      difficulty: 'little-explorer',
      score: 200,
      now: now + 2000,
    });
    expect(r3.baseStars).toBe(3);

    const r4 = evaluateRoundReward(r3.profile, {
      roundNonce: createRoundNonce('flowerSorting', 'little-explorer'),
      gameId: 'flowerSorting',
      difficulty: 'little-explorer',
      score: 200,
      now: now + 3000,
    });
    expect(r4.baseStars).toBe(1); // diminishing daily Cheer Star
  });

  it('plays and replays Flower Sorting Challenge twice end-to-end with real touch interaction', () => {
    let save = createDefaultSaveData();
    const onCompleteRound = vi.fn((sub) => {
      const res = evaluateRoundReward(save.profiles.kate, sub);
      save = updateProfileInSave(save, 'kate', () => res.profile);
      return res;
    });

    act(() => {
      root.render(
        <MiniGamesOverlay
          stars={save.profiles.kate.stars}
          bestScores={save.profiles.kate.miniGameBestScores}
          onCompleteGame={vi.fn()}
          onBack={vi.fn()}
          saveData={save}
          activeProfile={save.profiles.kate}
          onCompleteRound={onCompleteRound}
          onUpdateDifficulty={vi.fn()}
        />,
      );
    });

    for (let round = 1; round <= 2; round++) {
      if (round === 1) {
        clickButton('Flower Sorting Challenge');
      } else {
        clickButton('Play Again');
      }

      // Little Explorer has 8 flowers across 2 baskets
      for (let i = 0; i < 8; i++) {
        const activeLabel = container.querySelector('.rv-sort-active-flower strong')?.textContent;
        expect(activeLabel).toBeTruthy();
        const basket = Array.from(container.querySelectorAll<HTMLButtonElement>('.rv-sort-basket')).find(
          (b) => b.textContent?.includes(activeLabel!),
        );
        expect(basket).toBeDefined();
        act(() => {
          basket!.dispatchEvent(new Event('pointerdown', { bubbles: true, cancelable: true }));
        });
      }

      expect(container.textContent).toContain('Great Job!');
      expect(onCompleteRound).toHaveBeenCalledTimes(round);
    }
  });

  it('displays real Family Hall of Stars rankings, tied ranks, and zero fabricated scores for unplayed games', () => {
    let save = createDefaultSaveData();
    const sRes = evaluateRoundReward(save.profiles.sarah, {
      roundNonce: createRoundNonce('rainbowRace', 'little-explorer'),
      gameId: 'rainbowRace',
      difficulty: 'little-explorer',
      score: 210,
      unlockedAchievements: ['rainbow-dash'],
    });
    save = updateProfileInSave(save, 'sarah', () => sRes.profile);

    const kRes = evaluateRoundReward(save.profiles.kate, {
      roundNonce: createRoundNonce('rainbowRace', 'little-explorer'),
      gameId: 'rainbowRace',
      difficulty: 'little-explorer',
      score: 210,
    });
    save = updateProfileInSave(save, 'kate', () => kRes.profile);

    act(() => {
      root.render(
        <LeaderboardOverlay
          saveData={save}
          activeProfileId="sarah"
          initialDifficulty="little-explorer"
          onBack={vi.fn()}
        />,
      );
    });

    // Overall board shows Sarah & Kate & Liz
    expect(container.textContent).toContain('Family Hall of Stars');
    expect(container.textContent).toContain('Rainbow Dash');

    // Switch to Rainbow Race -> Sarah and Kate both appear with 210 pts (tied #1)
    clickButton('Rainbow Race');
    expect(container.textContent).toContain('210 pts');

    // Switch to unplayed Dragon Treasure Hunt -> empty invitation, zero fake scores
    clickButton('Treasure Hunt');
    expect(container.textContent).toContain('No records yet');
  });
});
