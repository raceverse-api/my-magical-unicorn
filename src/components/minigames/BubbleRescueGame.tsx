import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { DifficultyTier } from '@/data/types';
import { audioEngine } from '@/game/systems/audioEngine';
import type { MiniGamePlayProps } from './RainbowRaceGame';

interface RescueBubble {
  id: number;
  x: number; // 12..88 %
  y: number; // 18..90 %
  speed: number;
  colorIndex: number;
  kind: 'treasure' | 'golden' | 'slime';
}

const BUBBLE_COLORS = ['#ff7eb8', '#56d6f5', '#ffd24c', '#b68dff'];
const TREASURE_GLYPHS = ['✦', '❖', '✿', '♛'];

const RESCUE_CONFIG: Record<
  DifficultyTier,
  { goal: number; colorCount: number; slimeChance: number; baseSpeed: number; sizePx: number }
> = {
  'little-explorer': { goal: 10, colorCount: 2, slimeChance: 0, baseSpeed: 10, sizePx: 74 },
  'magical-helper': { goal: 14, colorCount: 3, slimeChance: 0.14, baseSpeed: 14, sizePx: 66 },
  'master-caretaker': { goal: 18, colorCount: 4, slimeChance: 0.22, baseSpeed: 18, sizePx: 60 },
};

export const BubbleRescueGame: React.FC<MiniGamePlayProps> = ({ difficulty, onFinish }) => {
  const cfg = RESCUE_CONFIG[difficulty];
  const [bubbles, setBubbles] = useState<RescueBubble[]>([]);
  const [rescued, setRescued] = useState(0);
  const [score, setScore] = useState(0);
  const [chain, setChain] = useState(0);
  const [feedback, setFeedback] = useState('Pop matching color bubbles for a chain!');

  const nextIdRef = useRef(1);
  const poppedRef = useRef<Set<number>>(new Set());
  const rescuedRef = useRef(0);
  const scoreRef = useRef(0);
  const lastColorRef = useRef<number | null>(null);
  const chainRef = useRef(0);
  const bestChainRef = useRef(0);
  const finishedRef = useRef(false);
  const startTimeRef = useRef(Date.now());

  const spawnBubble = useCallback(
    (yStart?: number): RescueBubble => {
      const r = Math.random();
      const kind: RescueBubble['kind'] =
        r < cfg.slimeChance ? 'slime' : r < cfg.slimeChance + 0.18 ? 'golden' : 'treasure';
      return {
        id: nextIdRef.current++,
        x: 12 + Math.random() * 76,
        y: yStart ?? 88 + Math.random() * 10,
        speed: cfg.baseSpeed + Math.random() * 5,
        colorIndex: Math.floor(Math.random() * cfg.colorCount),
        kind,
      };
    },
    [cfg.baseSpeed, cfg.colorCount, cfg.slimeChance],
  );

  useEffect(() => {
    const initial = Array.from({ length: 7 }, (_, idx) => spawnBubble(30 + idx * 9));
    setBubbles(initial);

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      if (finishedRef.current) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      setBubbles((prev) =>
        prev.map((b) => {
          const ny = b.y - b.speed * dt;
          if (ny < 12) {
            return spawnBubble(92);
          }
          return { ...b, y: ny };
        }),
      );

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [spawnBubble]);

  const handlePop = (bubble: RescueBubble) => {
    if (finishedRef.current || poppedRef.current.has(bubble.id)) return;
    poppedRef.current.add(bubble.id);

    setBubbles((prev) => [...prev.filter((b) => b.id !== bubble.id), spawnBubble(90)]);

    if (bubble.kind === 'slime') {
      audioEngine.playBubblePop();
      chainRef.current = 0;
      lastColorRef.current = null;
      setChain(0);
      setFeedback('Bloop! Sleepy slime giggle!');
      return;
    }

    audioEngine.playSparkleChime();
    const sameColor = lastColorRef.current === bubble.colorIndex;
    const nextChain = sameColor ? chainRef.current + 1 : 1;
    lastColorRef.current = bubble.colorIndex;
    chainRef.current = nextChain;
    bestChainRef.current = Math.max(bestChainRef.current, nextChain);
    setChain(nextChain);

    const basePts = bubble.kind === 'golden' ? 40 : 15;
    const chainPts = nextChain >= 2 ? nextChain * 10 : 0;
    scoreRef.current += basePts + chainPts;
    setScore(scoreRef.current);

    rescuedRef.current += 1;
    setRescued(rescuedRef.current);
    setFeedback(
      nextChain >= 2
        ? `${nextChain}× Color Chain! +${basePts + chainPts}`
        : bubble.kind === 'golden'
          ? `Golden Treasure! +${basePts}`
          : `Rescued! +${basePts}`,
    );

    if (rescuedRef.current >= cfg.goal && !finishedRef.current) {
      finishedRef.current = true;
      const ach: string[] = [];
      if (bestChainRef.current >= 4) ach.push('bubble-alchemist');
      audioEngine.playCelebration();
      onFinish({
        score: scoreRef.current,
        streak: bestChainRef.current,
        durationMs: Date.now() - startTimeRef.current,
        unlockedAchievements: ach,
      });
    }
  };

  return (
    <div className="rv-mg-arena rv-rescue-arena">
      <div className="rv-mg-hud-strip">
        <span>Score: <strong>{score}</strong></span>
        <span>Rescued: <strong>{rescued}/{cfg.goal}</strong></span>
        <span>Chain: <strong>{chain}×</strong></span>
        <span className="rv-mg-feedback">{feedback}</span>
      </div>

      <div className="rv-rescue-field" role="region" aria-label="Magical Bubble Rescue playfield">
        {bubbles.map((b) => (
          <button
            key={b.id}
            type="button"
            className={`rv-rescue-bubble is-${b.kind}`}
            style={{
              left: `${b.x}%`,
              top: `${b.y}%`,
              width: `${cfg.sizePx}px`,
              height: `${cfg.sizePx}px`,
              background:
                b.kind === 'golden'
                  ? 'radial-gradient(circle at 30% 30%, #fff9d6, #ffc636)'
                  : b.kind === 'slime'
                    ? 'radial-gradient(circle at 30% 30%, #d9f9d4, #6cd07f)'
                    : `radial-gradient(circle at 30% 30%, #ffffff, ${BUBBLE_COLORS[b.colorIndex]})`,
            }}
            aria-label={b.kind === 'slime' ? 'Sleepy slime bubble' : 'Rescue treasure bubble'}
            onPointerDown={(e) => {
              e.preventDefault();
              handlePop(b);
            }}
          >
            <span>
              {b.kind === 'golden' ? '♛' : b.kind === 'slime' ? '◡' : TREASURE_GLYPHS[b.colorIndex]}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};
