import React, { useMemo, useRef, useState } from 'react';
import type { DifficultyTier } from '@/data/types';
import { audioEngine } from '@/game/systems/audioEngine';
import type { MiniGamePlayProps } from './RainbowRaceGame';

const HUNT_CONFIG: Record<
  DifficultyTier,
  { size: number; gems: number; parTaps: number; lockPieces: number }
> = {
  'little-explorer': { size: 3, gems: 3, parTaps: 6, lockPieces: 2 },
  'magical-helper': { size: 4, gems: 4, parTaps: 10, lockPieces: 3 },
  'master-caretaker': { size: 5, gems: 6, parTaps: 14, lockPieces: 4 },
};

function generateGemIndices(size: number, count: number): Set<number> {
  const total = size * size;
  const picks = new Set<number>();
  // Deterministic-friendly spread with light randomness
  let cursor = Math.floor(Math.random() * total);
  while (picks.size < count) {
    picks.add(cursor % total);
    cursor += 3 + Math.floor(Math.random() * 2);
  }
  return picks;
}

export const DragonTreasureHuntGame: React.FC<MiniGamePlayProps> = ({ difficulty, onFinish }) => {
  const cfg = HUNT_CONFIG[difficulty];
  const gemPositions = useMemo(
    () => generateGemIndices(cfg.size, cfg.gems),
    [cfg.gems, cfg.size],
  );

  const [stage, setStage] = useState<'dig' | 'lock'>('dig');
  const [revealed, setRevealed] = useState<Set<number>>(() => new Set());
  const [foundGems, setFoundGems] = useState(0);
  const [taps, setTaps] = useState(0);
  const [score, setScore] = useState(0);
  const [lockAngles, setLockAngles] = useState<number[]>(() =>
    Array.from({ length: cfg.lockPieces }, (_, i) => ((i + 1) * 90) % 360 || 90),
  );
  const [feedback, setFeedback] = useState('Tap crystals to uncover hidden Rainbow Gems!');

  const finishedRef = useRef(false);
  const startTimeRef = useRef(Date.now());

  const minDistanceToUnfoundGem = (idx: number): number => {
    const r = Math.floor(idx / cfg.size);
    const c = idx % cfg.size;
    let best = 99;
    for (const g of gemPositions) {
      if (revealed.has(g)) continue;
      const gr = Math.floor(g / cfg.size);
      const gc = g % cfg.size;
      const d = Math.abs(r - gr) + Math.abs(c - gc);
      if (d < best) best = d;
    }
    return best;
  };

  const handleDigTile = (idx: number) => {
    if (finishedRef.current || stage !== 'dig' || revealed.has(idx)) return;
    const nextRevealed = new Set(revealed);
    nextRevealed.add(idx);
    setRevealed(nextRevealed);

    const nextTaps = taps + 1;
    setTaps(nextTaps);

    if (gemPositions.has(idx)) {
      audioEngine.playSparkleChime();
      const nextFound = foundGems + 1;
      const nextScore = score + 25;
      setFoundGems(nextFound);
      setScore(nextScore);
      setFeedback(`Rainbow Gem found! (${nextFound}/${cfg.gems})`);

      if (nextFound >= cfg.gems) {
        const effBonus = Math.max(0, cfg.parTaps - nextTaps) * 10;
        setScore(nextScore + effBonus);
        setStage('lock');
        setFeedback('All gems found! Rotate the crystal lock pieces to align!');
      }
    } else {
      audioEngine.playButtonPop();
      const dist = minDistanceToUnfoundGem(idx);
      setFeedback(
        dist <= 1
          ? 'Warm golden glow — a gem is right next door!'
          : dist === 2
            ? 'Aqua shimmer — a gem is 2 steps away!'
            : 'Soft lavender mist — try exploring farther!',
      );
    }
  };

  const handleRotateLock = (pieceIdx: number) => {
    if (finishedRef.current || stage !== 'lock') return;
    audioEngine.playButtonPop();
    const nextAngles = lockAngles.map((deg, i) => (i === pieceIdx ? (deg + 90) % 360 : deg));
    setLockAngles(nextAngles);

    if (nextAngles.every((deg) => deg === 0)) {
      finishedRef.current = true;
      const finalScore = score + 50;
      const ach = taps <= cfg.parTaps ? ['crystal-detective'] : [];
      audioEngine.playCelebration();
      onFinish({
        score: finalScore,
        streak: cfg.gems,
        durationMs: Date.now() - startTimeRef.current,
        unlockedAchievements: ach,
      });
    }
  };

  return (
    <div className="rv-mg-arena rv-hunt-arena">
      <div className="rv-mg-hud-strip">
        <span>Score: <strong>{score}</strong></span>
        <span>Gems: <strong>{foundGems}/{cfg.gems}</strong></span>
        <span>Taps: <strong>{taps}</strong> (Par {cfg.parTaps})</span>
        <span className="rv-mg-feedback">{feedback}</span>
      </div>

      {stage === 'dig' ? (
        <div
          className="rv-hunt-grid"
          style={{ gridTemplateColumns: `repeat(${cfg.size}, 1fr)` }}
          role="grid"
          aria-label="Dragon Treasure Hunt crystal grid"
        >
          {Array.from({ length: cfg.size * cfg.size }, (_, idx) => {
            const isOpen = revealed.has(idx);
            const isGem = gemPositions.has(idx);
            const dist = isOpen && !isGem ? minDistanceToUnfoundGem(idx) : 99;
            const warmthClass =
              isOpen && !isGem
                ? dist <= 1
                  ? 'is-warm'
                  : dist === 2
                    ? 'is-aqua'
                    : 'is-cool'
                : '';

            return (
              <button
                key={idx}
                type="button"
                className={`rv-hunt-tile ${isOpen ? 'is-open' : ''} ${isOpen && isGem ? 'is-gem' : warmthClass}`}
                aria-label={`Crystal tile ${idx + 1}`}
                onPointerDown={(e) => {
                  e.preventDefault();
                  handleDigTile(idx);
                }}
              >
                {!isOpen ? '◇' : isGem ? '💎' : dist <= 1 ? '✦' : '·'}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="rv-hunt-lock-stage">
          <p className="rv-hunt-lock-title">Tap each crystal prism until all beams point straight up (▲)!</p>
          <div className="rv-hunt-lock-row">
            {lockAngles.map((deg, idx) => (
              <button
                key={idx}
                type="button"
                className={`rv-hunt-lock-piece ${deg === 0 ? 'is-aligned' : ''}`}
                aria-label={`Rotate crystal lock piece ${idx + 1}`}
                onPointerDown={(e) => {
                  e.preventDefault();
                  handleRotateLock(idx);
                }}
              >
                <span style={{ display: 'inline-block', transform: `rotate(${deg}deg)` }}>▲</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
