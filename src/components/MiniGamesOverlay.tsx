import React, { useCallback, useEffect, useRef, useState } from 'react';
import type {
  DifficultyTier,
  MiniGameId,
  PlayerProfileDataV4,
  SaveDataV4,
} from '@/data/types';
import { getAnimalPortraitSrc } from '@/data/animals';
import {
  DEFAULT_DIFFICULTY_TIER,
  DIFFICULTY_CONFIGS,
  DIFFICULTY_TIERS,
} from '@/data/difficulty';
import {
  ACHIEVEMENT_LABELS,
  MINI_GAME_BY_ID,
  MINI_GAME_CATALOG,
  type MiniGameRoundSubmission,
} from '@/data/miniGames';
import { audioEngine } from '@/game/systems/audioEngine';
import { createRoundNonce, type EvaluateRoundRewardOutcome } from '@/game/systems/rewardGuard';
import { MonoIcon, type MonoIconName } from './Icons';
import { LeaderboardOverlay } from './LeaderboardOverlay';
import { RainbowRaceGame } from './minigames/RainbowRaceGame';
import { BubbleRescueGame } from './minigames/BubbleRescueGame';
import { FlowerSortingGame } from './minigames/FlowerSortingGame';
import { UnicornDancePartyGame } from './minigames/UnicornDancePartyGame';
import { BunnyHopAdventureGame } from './minigames/BunnyHopAdventureGame';
import { DragonTreasureHuntGame } from './minigames/DragonTreasureHuntGame';

interface MiniGamesOverlayProps {
  stars: number;
  bestScores: { bubbleCatch: number; butterflyChase: number; magicalMemory: number };
  onCompleteGame: (
    game: 'bubbleCatch' | 'butterflyChase' | 'magicalMemory',
    score: number,
    earnedStars: number,
  ) => void;
  onBack: () => void;
  /** Optional V1.1 props (backward-compatible with V1 callers & unit tests) */
  saveData?: SaveDataV4;
  activeProfile?: PlayerProfileDataV4;
  onCompleteRound?: (submission: MiniGameRoundSubmission) => EvaluateRoundRewardOutcome | null;
  onUpdateDifficulty?: (difficulty: DifficultyTier) => void;
}

type OverlayView = 'menu' | 'leaderboard' | MiniGameId;

interface FloatingTarget {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  hue: string;
}

interface MemoryCard {
  uid: number;
  icon: MonoIconName;
  flipped: boolean;
  matched: boolean;
}

interface CompletionSummary {
  gameId: MiniGameId;
  score: number;
  starsAwarded: number;
  isNewPersonalBest: boolean;
  previousBestScore: number;
  newlyUnlockedAchievements: string[];
}

const MEMORY_ICONS: MonoIconName[] = ['star', 'flower', 'crown', 'heart'];

function createMemoryDeck(pairCount: number): MemoryCard[] {
  const chosen = MEMORY_ICONS.slice(0, pairCount);
  return [...chosen, ...chosen]
    .sort(() => Math.random() - 0.5)
    .map((icon, uid) => ({ uid, icon, flipped: false, matched: false }));
}

function createTarget(
  id: number,
  mode: 'bubbleCatch' | 'butterflyChase',
  idx: number,
  difficulty: DifficultyTier,
): FloatingTarget {
  const colors =
    mode === 'bubbleCatch'
      ? ['#56d6f5', '#ff8bc2', '#b992ff', '#ffd65c']
      : ['#ff7eb6', '#ffd966', '#5cb4ff', '#62d99a'];
  const speedMult =
    difficulty === 'master-caretaker' ? 1.45 : difficulty === 'magical-helper' ? 1.2 : 1.0;
  const angle = Math.random() * Math.PI * 2;
  const speed = (mode === 'bubbleCatch' ? 3.8 + Math.random() * 2.4 : 4.4 + Math.random() * 2.8) * speedMult;
  return {
    id,
    x: 15 + Math.random() * 70,
    y: 23 + Math.random() * 54,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    hue: colors[idx % colors.length],
  };
}

function renderCardArtwork(gameId: MiniGameId): React.ReactNode {
  switch (gameId) {
    case 'rainbowRace':
      return (
        <svg viewBox="0 0 180 70" className="rv-mg-card-svg" aria-hidden="true">
          <path d="M12 62 Q90 4 168 62" fill="none" stroke="#ff6ea8" strokeWidth="8" strokeLinecap="round" />
          <path d="M22 62 Q90 16 158 62" fill="none" stroke="#ffd24c" strokeWidth="7" strokeLinecap="round" />
          <path d="M32 62 Q90 28 148 62" fill="none" stroke="#56d6f5" strokeWidth="6" strokeLinecap="round" />
          <circle cx="90" cy="24" r="10" fill="#fff7cc" stroke="#f2a629" strokeWidth="2.5" />
          <circle cx="140" cy="40" r="8" fill="#ffffff" opacity="0.9" />
          <circle cx="42" cy="44" r="8" fill="#ffffff" opacity="0.9" />
        </svg>
      );
    case 'bubbleRescue':
      return (
        <svg viewBox="0 0 180 70" className="rv-mg-card-svg" aria-hidden="true">
          <circle cx="52" cy="40" r="18" fill="#7ce5ff" fillOpacity="0.65" stroke="#fff" strokeWidth="2" />
          <circle cx="96" cy="28" r="22" fill="#ff9ed0" fillOpacity="0.68" stroke="#fff" strokeWidth="2" />
          <circle cx="136" cy="44" r="15" fill="#ffd96b" fillOpacity="0.72" stroke="#fff" strokeWidth="2" />
          <text x="96" y="34" textAnchor="middle" fontSize="16" fill="#fff">♛</text>
        </svg>
      );
    case 'flowerSorting':
      return (
        <svg viewBox="0 0 180 70" className="rv-mg-card-svg" aria-hidden="true">
          <rect x="26" y="42" width="38" height="20" rx="8" fill="#d99a5b" />
          <rect x="72" y="42" width="38" height="20" rx="8" fill="#e5ae70" />
          <rect x="118" y="42" width="38" height="20" rx="8" fill="#c98b4e" />
          <circle cx="45" cy="30" r="11" fill="#ff6ea8" />
          <circle cx="91" cy="28" r="11" fill="#ffbe3b" />
          <circle cx="137" cy="30" r="11" fill="#9c78ff" />
        </svg>
      );
    case 'unicornDanceParty':
      return (
        <svg viewBox="0 0 180 70" className="rv-mg-card-svg" aria-hidden="true">
          <circle cx="40" cy="44" r="15" fill="#ff7eb8" stroke="#fff" strokeWidth="2.5" />
          <circle cx="76" cy="34" r="15" fill="#ffd24c" stroke="#fff" strokeWidth="2.5" />
          <circle cx="112" cy="34" r="15" fill="#56d6f5" stroke="#fff" strokeWidth="2.5" />
          <circle cx="148" cy="44" r="15" fill="#b084ff" stroke="#fff" strokeWidth="2.5" />
          <text x="76" y="40" textAnchor="middle" fontSize="14" fill="#fff">♪</text>
          <text x="112" y="40" textAnchor="middle" fontSize="14" fill="#fff">★</text>
        </svg>
      );
    case 'bunnyHopAdventure':
      return (
        <svg viewBox="0 0 180 70" className="rv-mg-card-svg" aria-hidden="true">
          <ellipse cx="38" cy="52" rx="22" ry="9" fill="#5fd08a" />
          <ellipse cx="92" cy="46" rx="24" ry="9" fill="#46be76" />
          <ellipse cx="146" cy="52" rx="22" ry="9" fill="#5fd08a" />
          <path d="M40 42 Q66 8 92 36" fill="none" stroke="#ff9438" strokeWidth="3" strokeDasharray="5 4" />
          <circle cx="146" cy="34" r="9" fill="#ff9438" />
        </svg>
      );
    case 'dragonTreasureHunt':
      return (
        <svg viewBox="0 0 180 70" className="rv-mg-card-svg" aria-hidden="true">
          <polygon points="90,10 112,34 90,60 68,34" fill="#8b6eff" stroke="#fff" strokeWidth="2.5" />
          <polygon points="46,24 58,40 46,56 34,40" fill="#56d6f5" stroke="#fff" strokeWidth="2" />
          <polygon points="134,24 146,40 134,56 122,40" fill="#ff7eb8" stroke="#fff" strokeWidth="2" />
        </svg>
      );
    case 'bubbleCatch':
      return (
        <svg viewBox="0 0 180 70" className="rv-mg-card-svg" aria-hidden="true">
          <circle cx="58" cy="38" r="16" fill="#56d6f5" fillOpacity="0.7" stroke="#fff" strokeWidth="2" />
          <circle cx="104" cy="28" r="19" fill="#ff8bc2" fillOpacity="0.7" stroke="#fff" strokeWidth="2" />
          <circle cx="136" cy="46" r="12" fill="#ffd65c" fillOpacity="0.75" stroke="#fff" strokeWidth="2" />
        </svg>
      );
    case 'butterflyChase':
      return (
        <svg viewBox="0 0 180 70" className="rv-mg-card-svg" aria-hidden="true">
          <ellipse cx="76" cy="32" rx="18" ry="13" fill="#ff7eb6" />
          <ellipse cx="104" cy="32" rx="18" ry="13" fill="#ffd966" />
          <ellipse cx="80" cy="46" rx="12" ry="9" fill="#b992ff" />
          <ellipse cx="100" cy="46" rx="12" ry="9" fill="#5cb4ff" />
          <rect x="88" y="22" width="4" height="28" rx="2" fill="#4b355e" />
        </svg>
      );
    case 'magicalMemory':
      return (
        <svg viewBox="0 0 180 70" className="rv-mg-card-svg" aria-hidden="true">
          <rect x="44" y="14" width="38" height="46" rx="8" fill="#ffffff" stroke="#a685ff" strokeWidth="2.5" />
          <rect x="98" y="14" width="38" height="46" rx="8" fill="#ffeaf5" stroke="#ff7eb8" strokeWidth="2.5" />
          <text x="63" y="43" textAnchor="middle" fontSize="18" fill="#a685ff">★</text>
          <text x="117" y="43" textAnchor="middle" fontSize="18" fill="#ff7eb8">★</text>
        </svg>
      );
  }
}

export const MiniGamesOverlay: React.FC<MiniGamesOverlayProps> = ({
  stars,
  bestScores,
  onCompleteGame,
  onBack,
  saveData,
  activeProfile,
  onCompleteRound,
  onUpdateDifficulty,
}) => {
  const [view, setView] = useState<OverlayView>('menu');
  const [localDifficulty, setLocalDifficulty] = useState<DifficultyTier>(
    activeProfile?.preferredDifficulty ?? DEFAULT_DIFFICULTY_TIER,
  );
  const [roundKey, setRoundKey] = useState(1);
  const [score, setScore] = useState(0);
  const [targets, setTargets] = useState<FloatingTarget[]>([]);
  const [memoryLevel, setMemoryLevel] = useState<2 | 3 | 4>(2);
  const [cards, setCards] = useState<MemoryCard[]>([]);
  const [selectedIdx, setSelectedIdx] = useState<number[]>([]);
  const [roundWon, setRoundWon] = useState(false);
  const [summary, setSummary] = useState<CompletionSummary | null>(null);

  const activeDifficulty: DifficultyTier = activeProfile?.preferredDifficulty ?? localDifficulty;
  const targetGoal =
    activeDifficulty === 'master-caretaker' ? 14 : activeDifficulty === 'magical-helper' ? 12 : 10;

  // Synchronous guards prevent duplicate scoring or duplicate star rewards per round
  const nextTargetIdRef = useRef(1);
  const scoreRef = useRef(0);
  const tappedIdsRef = useRef<Set<number>>(new Set());
  const rewardGrantedRef = useRef(false);
  const roundNonceRef = useRef<string>('');
  const roundStartRef = useRef<number>(Date.now());
  const memoryMismatchTimerRef = useRef<number | null>(null);
  const hubDragStartRef = useRef<{ x: number; y: number } | null>(null);
  const hubDraggedRef = useRef(false);

  const clearPendingMemoryTimer = useCallback(() => {
    if (memoryMismatchTimerRef.current !== null) {
      window.clearTimeout(memoryMismatchTimerRef.current);
      memoryMismatchTimerRef.current = null;
    }
  }, []);

  const resetRoundState = useCallback(() => {
    clearPendingMemoryTimer();
    tappedIdsRef.current.clear();
    scoreRef.current = 0;
    rewardGrantedRef.current = false;
    roundStartRef.current = Date.now();
    setScore(0);
    setSelectedIdx([]);
    setRoundWon(false);
    setSummary(null);
  }, [clearPendingMemoryTimer]);

  const handleSetDifficulty = (nextTier: DifficultyTier) => {
    audioEngine.playButtonPop();
    setLocalDifficulty(nextTier);
    onUpdateDifficulty?.(nextTier);
  };

  const returnToMenu = useCallback(() => {
    audioEngine.playButtonPop();
    resetRoundState();
    setTargets([]);
    setCards([]);
    setView('menu');
  }, [resetRoundState]);

  const finalizeRound = useCallback(
    (
      gameId: MiniGameId,
      finalScore: number,
      opts?: { streak?: number; durationMs?: number; unlockedAchievements?: string[]; bonusPetals?: number },
    ) => {
      if (rewardGrantedRef.current) return;
      rewardGrantedRef.current = true;
      setRoundWon(true);
      audioEngine.playCelebration();

      if (onCompleteRound) {
        const outcome = onCompleteRound({
          roundNonce: roundNonceRef.current || createRoundNonce(gameId, activeDifficulty),
          gameId,
          difficulty: activeDifficulty,
          score: finalScore,
          streak: opts?.streak,
          durationMs: opts?.durationMs ?? Date.now() - roundStartRef.current,
          unlockedAchievements: opts?.unlockedAchievements,
          bonusPetals: opts?.bonusPetals,
        });
        setSummary({
          gameId,
          score: finalScore,
          starsAwarded: outcome?.starsAwarded ?? 4,
          isNewPersonalBest: outcome?.isNewPersonalBest ?? false,
          previousBestScore: outcome?.previousBestScore ?? 0,
          newlyUnlockedAchievements: outcome?.newlyUnlockedAchievements ?? [],
        });
      } else {
        if (gameId === 'bubbleCatch' || gameId === 'butterflyChase' || gameId === 'magicalMemory') {
          onCompleteGame(gameId, finalScore, 4);
        }
        setSummary({
          gameId,
          score: finalScore,
          starsAwarded: 4,
          isNewPersonalBest: false,
          previousBestScore: 0,
          newlyUnlockedAchievements: [],
        });
      }
    },
    [activeDifficulty, onCompleteGame, onCompleteRound],
  );

  const startGame = useCallback(
    (gameId: MiniGameId, overridePairs?: 2 | 3 | 4) => {
      audioEngine.playButtonPop();
      resetRoundState();
      roundNonceRef.current = createRoundNonce(gameId, activeDifficulty);
      setRoundKey((k) => k + 1);

      if (gameId === 'bubbleCatch' || gameId === 'butterflyChase') {
        const spawned = Array.from({ length: 7 }, (_, idx) => {
          const id = nextTargetIdRef.current++;
          return createTarget(id, gameId, idx, activeDifficulty);
        });
        setTargets(spawned);
      } else if (gameId === 'magicalMemory') {
        const pairs: 2 | 3 | 4 =
          overridePairs ??
          (activeDifficulty === 'master-caretaker'
            ? 4
            : activeDifficulty === 'magical-helper'
              ? 3
              : 2);
        setMemoryLevel(pairs);
        setCards(createMemoryDeck(pairs));
      }
      setView(gameId);
    },
    [activeDifficulty, resetRoundState],
  );

  const replayCurrentGame = useCallback(() => {
    if (view === 'menu' || view === 'leaderboard') return;
    startGame(view, view === 'magicalMemory' ? memoryLevel : undefined);
  }, [memoryLevel, startGame, view]);

  // Smooth rAF drift for Bubble Catch & Butterfly Chase
  useEffect(() => {
    if ((view !== 'bubbleCatch' && view !== 'butterflyChase') || roundWon) return;

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      setTargets((prev) =>
        prev.map((t) => {
          let nx = t.x + t.vx * dt;
          let ny = t.y + t.vy * dt;
          let nvx = t.vx;
          let nvy = t.vy;

          if (nx < 13) {
            nx = 13;
            nvx = Math.abs(nvx);
          } else if (nx > 87) {
            nx = 87;
            nvx = -Math.abs(nvx);
          }
          if (ny < 22) {
            ny = 22;
            nvy = Math.abs(nvy);
          } else if (ny > 80) {
            ny = 80;
            nvy = -Math.abs(nvy);
          }

          return { ...t, x: nx, y: ny, vx: nvx, vy: nvy };
        }),
      );

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [roundWon, view]);

  useEffect(() => clearPendingMemoryTimer, [clearPendingMemoryTimer]);

  const handleTapTarget = useCallback(
    (id: number) => {
      if (view !== 'bubbleCatch' && view !== 'butterflyChase') return;
      if (rewardGrantedRef.current || tappedIdsRef.current.has(id)) return;

      tappedIdsRef.current.add(id);
      audioEngine.playBubblePop();

      const replacementId = nextTargetIdRef.current++;
      setTargets((prev) => [
        ...prev.filter((t) => t.id !== id),
        createTarget(replacementId, view, replacementId, activeDifficulty),
      ]);

      const nextScore = scoreRef.current + 1;
      scoreRef.current = nextScore;
      setScore(nextScore);

      if (nextScore >= targetGoal && !rewardGrantedRef.current) {
        finalizeRound(view, nextScore, {
          streak: nextScore,
          unlockedAchievements: [
            view === 'bubbleCatch' ? 'bubble-pop-pro' : 'meadow-chaser',
          ],
        });
      }
    },
    [activeDifficulty, finalizeRound, targetGoal, view],
  );

  const handleFlipCard = useCallback(
    (idx: number) => {
      if (rewardGrantedRef.current) return;
      if (selectedIdx.length >= 2 || cards[idx]?.flipped || cards[idx]?.matched) return;

      audioEngine.playButtonPop();
      const nextCards = cards.map((c, i) => (i === idx ? { ...c, flipped: true } : c));
      const nextSel = [...selectedIdx, idx];
      setCards(nextCards);
      setSelectedIdx(nextSel);

      if (nextSel.length === 2) {
        const [a, b] = nextSel;
        if (nextCards[a].icon === nextCards[b].icon) {
          audioEngine.playSparkleChime();
          const matched = nextCards.map((c, i) =>
            i === a || i === b ? { ...c, matched: true } : c,
          );
          setCards(matched);
          setSelectedIdx([]);
          if (matched.every((c) => c.matched) && !rewardGrantedRef.current) {
            finalizeRound('magicalMemory', memoryLevel * 2, {
              streak: memoryLevel,
              unlockedAchievements: ['memory-spark'],
            });
          }
        } else {
          clearPendingMemoryTimer();
          memoryMismatchTimerRef.current = window.setTimeout(() => {
            setCards((curr) =>
              curr.map((c, i) => (i === a || i === b ? { ...c, flipped: false } : c)),
            );
            setSelectedIdx([]);
            memoryMismatchTimerRef.current = null;
          }, 620);
        }
      }
    },
    [cards, clearPendingMemoryTimer, finalizeRound, memoryLevel, selectedIdx],
  );

  if (view === 'leaderboard' && saveData && activeProfile) {
    return (
      <LeaderboardOverlay
        saveData={saveData}
        activeProfileId={activeProfile.id}
        initialDifficulty={activeDifficulty}
        onBack={() => {
          audioEngine.playButtonPop();
          setView('menu');
        }}
      />
    );
  }

  const activeAnimalId = activeProfile?.selectedAnimalId ?? 'luna';
  const activeAnimalPortrait = getAnimalPortraitSrc(activeAnimalId);
  const activeAnimalName = activeProfile?.animalNames[activeAnimalId] ?? 'Luna';

  const getPersonalBestForCard = (gameId: MiniGameId): { best: number; bestStars: number } => {
    const rec = activeProfile?.miniGameRecords[gameId]?.byDifficulty[activeDifficulty];
    if (rec) {
      return { best: rec.bestScore, bestStars: rec.bestStars };
    }
    if (gameId === 'bubbleCatch' || gameId === 'butterflyChase' || gameId === 'magicalMemory') {
      return { best: bestScores[gameId], bestStars: bestScores[gameId] > 0 ? 1 : 0 };
    }
    return { best: 0, bestStars: 0 };
  };

  return (
    <div className="rv-overlay rv-minigames-screen">
      <div className="rv-scrim-full-soft" />

      <div className="rv-hud-top">
        <button
          type="button"
          className="rv-mg-back-btn"
          onClick={view === 'menu' ? onBack : returnToMenu}
          aria-label={view === 'menu' ? 'Back to Rainbow Valley' : 'Back to Mini-Games'}
        >
          <MonoIcon name="back" size={18} />
          <span>Back</span>
        </button>

        <div className="rv-scene-heading">
          <span className="rv-eyebrow">
            {view === 'menu' ? 'Rainbow Valley Arcade' : DIFFICULTY_CONFIGS[activeDifficulty].label}
          </span>
          <h2>{view === 'menu' || view === 'leaderboard' ? 'Mini-Games' : MINI_GAME_BY_ID[view].title}</h2>
        </div>

        <div className="rv-hud-actions">
          {view === 'menu' && saveData && activeProfile && (
            <button
              type="button"
              className="rv-hall-btn"
              onClick={() => {
                audioEngine.playButtonPop();
                setView('leaderboard');
              }}
            >
              <MonoIcon name="crown" size={16} />
              <span>Family Hall of Stars</span>
            </button>
          )}
          <div className="rv-star-stat" aria-label={`${stars} stars`}>
            <MonoIcon name="star-solid" size={16} />
            <span>{stars}</span>
          </div>
        </div>
      </div>

      {view === 'menu' && (
        <div className="rv-mg-hub-wrap">
          <div className="rv-mg-diff-bar" role="radiogroup" aria-label="Mini-game difficulty">
            {DIFFICULTY_TIERS.map((tier) => {
              const cfg = DIFFICULTY_CONFIGS[tier];
              const isSelected = activeDifficulty === tier;
              return (
                <button
                  key={tier}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  className={`rv-mg-diff-pill ${isSelected ? 'is-active' : ''}`}
                  onClick={() => handleSetDifficulty(tier)}
                >
                  {cfg.label}
                </button>
              );
            })}
          </div>

          <div
            className="rv-mg-grid-9"
            aria-label="Nine Mini-Games"
            onWheel={(e) => {
              e.stopPropagation();
            }}
            onPointerDown={(e) => {
              hubDragStartRef.current = { x: e.clientX, y: e.clientY };
              hubDraggedRef.current = false;
            }}
            onPointerMove={(e) => {
              const start = hubDragStartRef.current;
              if (!start) return;
              if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 10) {
                hubDraggedRef.current = true;
              }
            }}
            onPointerUp={() => {
              hubDragStartRef.current = null;
            }}
            onPointerCancel={() => {
              hubDragStartRef.current = null;
              hubDraggedRef.current = false;
            }}
          >
            {MINI_GAME_CATALOG.map((item) => {
              const { best, bestStars } = getPersonalBestForCard(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  className="rv-mg-card-v11"
                  onClick={() => {
                    if (hubDraggedRef.current) {
                      hubDraggedRef.current = false;
                      return;
                    }
                    startGame(item.id);
                  }}
                >
                  <div className="rv-mg-card-banner" style={{ background: item.bannerGradient }}>
                    {item.isNew && <span className="rv-mg-new-badge">NEW</span>}
                    <span className="rv-mg-tier-badge">
                      {DIFFICULTY_CONFIGS[activeDifficulty].shortLabel}
                    </span>
                    {renderCardArtwork(item.id)}
                  </div>
                  <div className="rv-mg-card-body">
                    <h3>{item.title}</h3>
                    <p>{item.tagline}</p>
                    <div className="rv-mg-card-footer">
                      <span className="rv-mg-card-pb">
                        Best: {best} {item.metricUnit}
                      </span>
                      <span className="rv-mg-card-stars" aria-label={`${bestStars} of 3 stars`}>
                        {'★'.repeat(bestStars)}
                        {'☆'.repeat(Math.max(0, 3 - bestStars))}
                      </span>
                      <span className="rv-mg-play-pill">Play</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {(view === 'bubbleCatch' || view === 'butterflyChase') && (
        <div className="rv-minigame-playfield">
          <div className="rv-minigame-counter">
            {score} / {targetGoal}
          </div>
          {targets.map((t) => (
            <button
              key={t.id}
              type="button"
              className="rv-floating-target"
              style={{
                left: `${t.x}%`,
                top: `${t.y}%`,
                background: t.hue,
              }}
              aria-label={view === 'bubbleCatch' ? 'Pop bubble' : 'Catch butterfly'}
              onPointerDown={(e) => {
                e.preventDefault();
                handleTapTarget(t.id);
              }}
            >
              <MonoIcon name={view === 'bubbleCatch' ? 'droplet' : 'sparkles'} size={24} />
            </button>
          ))}
        </div>
      )}

      {view === 'magicalMemory' && (
        <div className="rv-memory-stage">
          <div className="rv-memory-levels">
            {([2, 3, 4] as const).map((pairs) => (
              <button
                key={pairs}
                type="button"
                className={`rv-pill-choice ${memoryLevel === pairs ? 'is-active' : ''}`}
                onClick={() => startGame('magicalMemory', pairs)}
              >
                {pairs * 2} Cards
              </button>
            ))}
          </div>
          <div className="rv-memory-grid" style={{ gridTemplateColumns: `repeat(${memoryLevel}, 1fr)` }}>
            {cards.map((card, idx) => (
              <button
                key={card.uid}
                type="button"
                className={`rv-memory-card ${card.flipped || card.matched ? 'is-open' : ''}`}
                onClick={() => handleFlipCard(idx)}
                aria-label={card.flipped || card.matched ? card.icon : 'Hidden card'}
              >
                <MonoIcon name={card.flipped || card.matched ? card.icon : 'sparkles'} size={28} />
              </button>
            ))}
          </div>
        </div>
      )}

      {view === 'rainbowRace' && !roundWon && (
        <RainbowRaceGame
          key={roundKey}
          difficulty={activeDifficulty}
          animalPortrait={activeAnimalPortrait}
          animalName={activeAnimalName}
          onFinish={(res) => finalizeRound('rainbowRace', res.score, res)}
        />
      )}

      {view === 'bubbleRescue' && !roundWon && (
        <BubbleRescueGame
          key={roundKey}
          difficulty={activeDifficulty}
          animalPortrait={activeAnimalPortrait}
          animalName={activeAnimalName}
          onFinish={(res) => finalizeRound('bubbleRescue', res.score, res)}
        />
      )}

      {view === 'flowerSorting' && !roundWon && (
        <FlowerSortingGame
          key={roundKey}
          difficulty={activeDifficulty}
          animalPortrait={activeAnimalPortrait}
          animalName={activeAnimalName}
          onFinish={(res) => finalizeRound('flowerSorting', res.score, res)}
        />
      )}

      {view === 'unicornDanceParty' && !roundWon && (
        <UnicornDancePartyGame
          key={roundKey}
          difficulty={activeDifficulty}
          animalPortrait={activeAnimalPortrait}
          animalName={activeAnimalName}
          onFinish={(res) => finalizeRound('unicornDanceParty', res.score, res)}
        />
      )}

      {view === 'bunnyHopAdventure' && !roundWon && (
        <BunnyHopAdventureGame
          key={roundKey}
          difficulty={activeDifficulty}
          animalPortrait={activeAnimalPortrait}
          animalName={activeAnimalName}
          onFinish={(res) => finalizeRound('bunnyHopAdventure', res.score, res)}
        />
      )}

      {view === 'dragonTreasureHunt' && !roundWon && (
        <DragonTreasureHuntGame
          key={roundKey}
          difficulty={activeDifficulty}
          animalPortrait={activeAnimalPortrait}
          animalName={activeAnimalName}
          onFinish={(res) => finalizeRound('dragonTreasureHunt', res.score, res)}
        />
      )}

      {roundWon && (
        <div className="rv-celebration-backdrop">
          <div className="rv-celebration-card rv-mg-win-card">
            {summary?.isNewPersonalBest && (
              <div className="rv-pb-banner">
                ★ NEW PERSONAL BEST!{' '}
                {summary.previousBestScore > 0
                  ? `${summary.previousBestScore} → ${summary.score}`
                  : summary.score}
              </div>
            )}
            <h2>Great Job!</h2>
            <p className="rv-celebration-sub">
              Score: <strong>{summary?.score ?? score}</strong> · You earned{' '}
              <strong>+{summary?.starsAwarded ?? 4} ★</strong>!
            </p>
            {summary && summary.newlyUnlockedAchievements.length > 0 && (
              <div className="rv-win-achievements">
                {summary.newlyUnlockedAchievements.map((id) => (
                  <span key={id} className="rv-lb-ach-chip">
                    ✦ Unlocked: {ACHIEVEMENT_LABELS[id] ?? id}
                  </span>
                ))}
              </div>
            )}
            <div className="rv-celebration-actions">
              <button type="button" className="rv-btn-primary" onClick={replayCurrentGame}>
                Play Again
              </button>
              <button type="button" className="rv-btn-ghost" onClick={returnToMenu}>
                More Games
              </button>
              {saveData && activeProfile && (
                <button
                  type="button"
                  className="rv-btn-ghost"
                  onClick={() => {
                    resetRoundState();
                    setView('leaderboard');
                  }}
                >
                  Hall of Stars
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
