import React, { useCallback, useEffect, useRef, useState } from 'react';
import { audioEngine } from '@/game/systems/audioEngine';
import { MonoIcon, type MonoIconName } from './Icons';

interface MiniGamesOverlayProps {
  stars: number;
  bestScores: { bubbleCatch: number; butterflyChase: number; magicalMemory: number };
  onCompleteGame: (
    game: 'bubbleCatch' | 'butterflyChase' | 'magicalMemory',
    score: number,
    earnedStars: number,
  ) => void;
  onBack: () => void;
}

type MiniGameMode = 'menu' | 'bubble' | 'butterfly' | 'memory';

interface FloatingTarget {
  id: number;
  x: number; // percentage 14..86
  y: number; // percentage 22..78
  vx: number; // percentage per second
  vy: number; // percentage per second
  hue: string;
}

const MEMORY_ICONS: MonoIconName[] = ['star', 'flower', 'crown', 'heart'];
const TARGET_GOAL = 10;

interface MemoryCard {
  uid: number;
  icon: MonoIconName;
  flipped: boolean;
  matched: boolean;
}

function createMemoryDeck(pairCount: number): MemoryCard[] {
  const chosen = MEMORY_ICONS.slice(0, pairCount);
  return [...chosen, ...chosen]
    .sort(() => Math.random() - 0.5)
    .map((icon, uid) => ({ uid, icon, flipped: false, matched: false }));
}

function createTarget(id: number, mode: 'bubble' | 'butterfly', idx: number): FloatingTarget {
  const colors =
    mode === 'bubble'
      ? ['#56d6f5', '#ff8bc2', '#b992ff', '#ffd65c']
      : ['#ff7eb6', '#ffd966', '#5cb4ff', '#62d99a'];
  const angle = Math.random() * Math.PI * 2;
  const speed = mode === 'bubble' ? 3.8 + Math.random() * 2.4 : 4.4 + Math.random() * 2.8;
  return {
    id,
    x: 15 + Math.random() * 70,
    y: 23 + Math.random() * 54,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    hue: colors[idx % colors.length],
  };
}

export const MiniGamesOverlay: React.FC<MiniGamesOverlayProps> = ({
  stars,
  bestScores,
  onCompleteGame,
  onBack,
}) => {
  const [mode, setMode] = useState<MiniGameMode>('menu');
  const [score, setScore] = useState(0);
  const [targets, setTargets] = useState<FloatingTarget[]>([]);
  const [memoryLevel, setMemoryLevel] = useState<2 | 3 | 4>(2);
  const [cards, setCards] = useState<MemoryCard[]>([]);
  const [selectedIdx, setSelectedIdx] = useState<number[]>([]);
  const [roundWon, setRoundWon] = useState(false);

  // Synchronous guards prevent duplicate scoring or duplicate star rewards per round
  const nextTargetIdRef = useRef(1);
  const scoreRef = useRef(0);
  const tappedIdsRef = useRef<Set<number>>(new Set());
  const rewardGrantedRef = useRef(false);
  const memoryMismatchTimerRef = useRef<number | null>(null);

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
    setScore(0);
    setSelectedIdx([]);
    setRoundWon(false);
  }, [clearPendingMemoryTimer]);

  const returnToMenu = useCallback(() => {
    audioEngine.playButtonPop();
    resetRoundState();
    setTargets([]);
    setCards([]);
    setMode('menu');
  }, [resetRoundState]);

  const startTargetGame = useCallback(
    (nextMode: 'bubble' | 'butterfly') => {
      audioEngine.playButtonPop();
      resetRoundState();
      const spawned = Array.from({ length: 7 }, (_, idx) => {
        const id = nextTargetIdRef.current++;
        return createTarget(id, nextMode, idx);
      });
      setTargets(spawned);
      setMode(nextMode);
    },
    [resetRoundState],
  );

  const startMemory = useCallback(
    (pairs: 2 | 3 | 4) => {
      audioEngine.playButtonPop();
      resetRoundState();
      setMemoryLevel(pairs);
      setCards(createMemoryDeck(pairs));
      setMode('memory');
    },
    [resetRoundState],
  );

  const replayCurrentGame = useCallback(() => {
    if (mode === 'bubble' || mode === 'butterfly') {
      startTargetGame(mode);
    } else if (mode === 'memory') {
      startMemory(memoryLevel);
    }
  }, [memoryLevel, mode, startMemory, startTargetGame]);

  // Smooth rAF drift keeps DOM hitboxes 100% aligned with rendered visuals (no CSS transition lag)
  useEffect(() => {
    if ((mode !== 'bubble' && mode !== 'butterfly') || roundWon) return;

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
  }, [mode, roundWon]);

  useEffect(() => clearPendingMemoryTimer, [clearPendingMemoryTimer]);

  const handleTapTarget = useCallback(
    (id: number) => {
      if (mode !== 'bubble' && mode !== 'butterfly') return;
      if (rewardGrantedRef.current || tappedIdsRef.current.has(id)) return;

      tappedIdsRef.current.add(id);
      audioEngine.playBubblePop();

      const replacementId = nextTargetIdRef.current++;
      setTargets((prev) => [
        ...prev.filter((t) => t.id !== id),
        createTarget(replacementId, mode, replacementId),
      ]);

      const nextScore = scoreRef.current + 1;
      scoreRef.current = nextScore;
      setScore(nextScore);

      if (nextScore >= TARGET_GOAL && !rewardGrantedRef.current) {
        rewardGrantedRef.current = true;
        setRoundWon(true);
        audioEngine.playCelebration();
        onCompleteGame(mode === 'bubble' ? 'bubbleCatch' : 'butterflyChase', nextScore, 4);
      }
    },
    [mode, onCompleteGame],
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
            rewardGrantedRef.current = true;
            setRoundWon(true);
            audioEngine.playCelebration();
            onCompleteGame('magicalMemory', memoryLevel * 2, 4);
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
    [cards, clearPendingMemoryTimer, memoryLevel, onCompleteGame, selectedIdx],
  );

  return (
    <div className="rv-overlay rv-minigames-screen">
      <div className="rv-scrim-full-soft" />

      <div className="rv-hud-top">
        <button
          type="button"
          className="rv-icon-btn"
          onClick={() => (mode === 'menu' ? onBack() : returnToMenu())}
          aria-label="Back"
        >
          <MonoIcon name="back" size={22} />
        </button>

        {mode !== 'menu' && (
          <div className="rv-spa-objective-cluster">
            <span className="rv-spa-objective-text">
              {mode === 'bubble'
                ? `Bubble Catch: ${score} / ${TARGET_GOAL}`
                : mode === 'butterfly'
                  ? `Butterfly Chase: ${score} / ${TARGET_GOAL}`
                  : `Magical Memory (${memoryLevel * 2} Cards)`}
            </span>
          </div>
        )}

        <div className="rv-star-counter">
          <MonoIcon name="star-solid" size={18} />
          <span>{stars}</span>
        </div>
      </div>

      {mode === 'menu' && (
        <div className="rv-profile-stage">
          <header className="rv-profile-heading">
            <p className="rv-eyebrow">Rainbow Valley</p>
            <h1>Mini-Games</h1>
          </header>

          <div className="rv-minigame-row">
            <button
              type="button"
              className="rv-glass-card"
              onClick={() => startTargetGame('bubble')}
            >
              <span className="rv-beacon-disc">
                <MonoIcon name="droplet" size={26} />
              </span>
              <strong>Bubble Catch</strong>
              <small>Best: {bestScores.bubbleCatch}</small>
            </button>

            <button
              type="button"
              className="rv-glass-card"
              onClick={() => startTargetGame('butterfly')}
            >
              <span className="rv-beacon-disc">
                <MonoIcon name="sparkles" size={26} />
              </span>
              <strong>Butterfly Chase</strong>
              <small>Best: {bestScores.butterflyChase}</small>
            </button>

            <button
              type="button"
              className="rv-glass-card"
              onClick={() => startMemory(2)}
            >
              <span className="rv-beacon-disc">
                <MonoIcon name="star" size={26} />
              </span>
              <strong>Magical Memory</strong>
              <small>Best: {bestScores.magicalMemory} cards</small>
            </button>
          </div>
        </div>
      )}

      {(mode === 'bubble' || mode === 'butterfly') && (
        <div className="rv-playfield">
          {targets.map((t) => (
            <button
              key={t.id}
              type="button"
              className="rv-floating-target"
              style={{ left: `${t.x}%`, top: `${t.y}%`, background: t.hue }}
              onPointerDown={(e) => {
                e.preventDefault();
                handleTapTarget(t.id);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleTapTarget(t.id);
                }
              }}
              aria-label={mode === 'bubble' ? 'Pop bubble' : 'Catch butterfly'}
            >
              <MonoIcon name={mode === 'bubble' ? 'droplet' : 'sparkles'} size={26} />
            </button>
          ))}
        </div>
      )}

      {mode === 'memory' && (
        <div className="rv-memory-stage">
          <div
            className="rv-memory-grid"
            style={{ gridTemplateColumns: `repeat(${memoryLevel}, 1fr)` }}
          >
            {cards.map((card, idx) => (
              <button
                key={card.uid}
                type="button"
                className={`rv-memory-card ${card.flipped || card.matched ? 'is-open' : ''}`}
                onClick={() => handleFlipCard(idx)}
                aria-label={card.flipped || card.matched ? card.icon : 'Hidden card'}
              >
                <MonoIcon name={card.flipped || card.matched ? card.icon : 'star'} size={28} />
              </button>
            ))}
          </div>
        </div>
      )}

      {roundWon && (
        <div className="rv-reward-stage" role="dialog" aria-modal="true" aria-label="Mini-game complete">
          <h2 className="rv-reward-title">Great Job!</h2>
          <p className="rv-reward-gain">+4 Stars Earned</p>
          <div className="rv-reward-actions">
            {mode === 'memory' && memoryLevel < 4 ? (
              <button
                type="button"
                className="rv-cta-primary"
                onClick={() => startMemory((memoryLevel + 1) as 3 | 4)}
              >
                <span>Play {(memoryLevel + 1) * 2} Cards</span>
              </button>
            ) : (
              <button type="button" className="rv-cta-primary" onClick={replayCurrentGame}>
                <MonoIcon name="replay" size={18} />
                <span>Play Again</span>
              </button>
            )}
            <button type="button" className="rv-ghost-link" onClick={returnToMenu}>
              <MonoIcon name="compass" size={18} />
              <span>More Games</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
