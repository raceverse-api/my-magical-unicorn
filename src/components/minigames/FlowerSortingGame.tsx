import React, { useMemo, useRef, useState } from 'react';
import type { DifficultyTier } from '@/data/types';
import { audioEngine } from '@/game/systems/audioEngine';
import type { MiniGamePlayProps } from './RainbowRaceGame';

interface FlowerSpec {
  id: string;
  label: string;
  color: string;
  symbol: string;
}

const FLOWER_TYPES: FlowerSpec[] = [
  { id: 'rose-tulip', label: 'Rose Tulip', color: '#ff6ea8', symbol: '🌷' },
  { id: 'sun-lily', label: 'Sun Lily', color: '#ffbe3b', symbol: '🌼' },
  { id: 'moon-daisy', label: 'Moon Daisy', color: '#9c78ff', symbol: '🌸' },
  { id: 'aqua-bloom', label: 'Crystal Rose', color: '#3bc2e8', symbol: '💠' },
];

const SORT_CONFIG: Record<DifficultyTier, { baskets: number; totalFlowers: number }> = {
  'little-explorer': { baskets: 2, totalFlowers: 8 },
  'magical-helper': { baskets: 3, totalFlowers: 12 },
  'master-caretaker': { baskets: 4, totalFlowers: 16 },
};

export const FlowerSortingGame: React.FC<MiniGamePlayProps> = ({ difficulty, onFinish }) => {
  const cfg = SORT_CONFIG[difficulty];
  const activeTypes = useMemo(() => FLOWER_TYPES.slice(0, cfg.baskets), [cfg.baskets]);

  const queue = useMemo(
    () =>
      Array.from({ length: cfg.totalFlowers }, (_, i) => activeTypes[(i * 3 + (i % 2)) % activeTypes.length]),
    [activeTypes, cfg.totalFlowers],
  );

  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [hintBasketId, setHintBasketId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState('Tap or drag the blossom to its matching basket!');

  const bestStreakRef = useRef(0);
  const mistakesRef = useRef(0);
  const finishedRef = useRef(false);
  const startTimeRef = useRef(Date.now());

  const currentFlower = queue[index];

  const handleSortIntoBasket = (basketId: string) => {
    if (finishedRef.current || !currentFlower) return;

    if (basketId === currentFlower.id) {
      audioEngine.playSparkleChime();
      const nextStreak = streak + 1;
      bestStreakRef.current = Math.max(bestStreakRef.current, nextStreak);
      setStreak(nextStreak);
      setHintBasketId(null);

      const bonus = Math.min(25, (nextStreak - 1) * 5);
      const nextScore = score + 20 + bonus;
      setScore(nextScore);
      setFeedback(`Lovely match! +${20 + bonus}`);

      const nextIdx = index + 1;
      if (nextIdx >= queue.length) {
        finishedRef.current = true;
        const perfectBonus = mistakesRef.current === 0 ? 60 : 0;
        const ach = bestStreakRef.current >= 8 ? ['aalsmeer-florist'] : [];
        audioEngine.playCelebration();
        onFinish({
          score: nextScore + perfectBonus,
          streak: bestStreakRef.current,
          durationMs: Date.now() - startTimeRef.current,
          unlockedAchievements: ach,
          bonusPetals: 5,
        });
      } else {
        setIndex(nextIdx);
      }
    } else {
      audioEngine.playButtonPop();
      mistakesRef.current += 1;
      setStreak(0);
      setHintBasketId(currentFlower.id);
      setFeedback(`Try the glowing ${currentFlower.label} basket!`);
    }
  };

  return (
    <div className="rv-mg-arena rv-sort-arena">
      <div className="rv-mg-hud-strip">
        <span>Score: <strong>{score}</strong></span>
        <span>Sorted: <strong>{index}/{queue.length}</strong></span>
        <span>Streak: <strong>{streak}</strong></span>
        <span className="rv-mg-feedback">{feedback}</span>
      </div>

      <div className="rv-sort-bench">
        {currentFlower && (
          <div
            className="rv-sort-active-flower"
            draggable
            onDragStart={(e) => e.dataTransfer.setData('text/plain', currentFlower.id)}
            style={{ borderColor: currentFlower.color }}
          >
            <span className="rv-sort-flower-dot" style={{ background: currentFlower.color }}>
              {currentFlower.symbol}
            </span>
            <strong>{currentFlower.label}</strong>
          </div>
        )}
      </div>

      <div className="rv-sort-baskets" role="group" aria-label="Flower baskets">
        {activeTypes.map((b) => (
          <button
            key={b.id}
            type="button"
            className={`rv-sort-basket ${hintBasketId === b.id ? 'is-hint' : ''}`}
            style={{ ['--basket-accent' as string]: b.color }}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              handleSortIntoBasket(b.id);
            }}
            onPointerDown={(e) => {
              e.preventDefault();
              handleSortIntoBasket(b.id);
            }}
          >
            <span className="rv-sort-basket-icon" style={{ background: b.color }}>
              {b.symbol}
            </span>
            <span>{b.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};
