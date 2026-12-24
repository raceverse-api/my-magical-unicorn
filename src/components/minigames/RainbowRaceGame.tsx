import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { DifficultyTier } from '@/data/types';
import { audioEngine } from '@/game/systems/audioEngine';

export interface MiniGamePlayProps {
  difficulty: DifficultyTier;
  animalPortrait: string;
  animalName: string;
  onFinish: (result: {
    score: number;
    streak: number;
    durationMs: number;
    unlockedAchievements: string[];
    bonusPetals?: number;
  }) => void;
}

interface RaceItem {
  id: number;
  lane: number;
  x: number; // 0..105 %
  kind: 'ring' | 'boost' | 'cloud';
  collected?: boolean;
}

const RACE_CONFIG: Record<
  DifficultyTier,
  { lanes: number; speed: number; targetDistance: number; cloudChance: number }
> = {
  'little-explorer': { lanes: 3, speed: 34, targetDistance: 10, cloudChance: 0.14 },
  'magical-helper': { lanes: 4, speed: 44, targetDistance: 14, cloudChance: 0.24 },
  'master-caretaker': { lanes: 5, speed: 54, targetDistance: 18, cloudChance: 0.32 },
};

export const RainbowRaceGame: React.FC<MiniGamePlayProps> = ({
  difficulty,
  animalPortrait,
  animalName,
  onFinish,
}) => {
  const cfg = RACE_CONFIG[difficulty];
  const [lane, setLane] = useState(Math.floor(cfg.lanes / 2));
  const [items, setItems] = useState<RaceItem[]>([]);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [collectedCount, setCollectedCount] = useState(0);
  const [bumps, setBumps] = useState(0);
  const [feedback, setFeedback] = useState<string>('Tap a lane to gallop!');

  const laneRef = useRef(lane);
  const scoreRef = useRef(0);
  const streakRef = useRef(0);
  const bestStreakRef = useRef(0);
  const collectedRef = useRef(0);
  const bumpsRef = useRef(0);
  const nextIdRef = useRef(1);
  const finishedRef = useRef(false);
  const startTimeRef = useRef(Date.now());
  const swipeYRef = useRef<number | null>(null);

  useEffect(() => {
    laneRef.current = lane;
  }, [lane]);

  const moveLane = useCallback(
    (nextLane: number) => {
      const clamped = Math.max(0, Math.min(cfg.lanes - 1, nextLane));
      laneRef.current = clamped;
      setLane(clamped);
      audioEngine.playButtonPop();
    },
    [cfg.lanes],
  );

  // Keyboard support
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        moveLane(laneRef.current - 1);
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        moveLane(laneRef.current + 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [moveLane]);

  // Spawn & smooth rAF loop
  useEffect(() => {
    // Seed 3 initial reachable items
    const initial: RaceItem[] = [
      { id: nextIdRef.current++, lane: Math.floor(cfg.lanes / 2), x: 58, kind: 'ring' },
      { id: nextIdRef.current++, lane: 0, x: 82, kind: 'ring' },
      { id: nextIdRef.current++, lane: cfg.lanes - 1, x: 102, kind: 'boost' },
    ];
    setItems(initial);

    let rafId = 0;
    let lastTime = performance.now();
    let spawnAcc = 0;

    const tick = (now: number) => {
      if (finishedRef.current) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      spawnAcc += dt;

      setItems((prev) => {
        const next: RaceItem[] = [];
        for (const it of prev) {
          const nx = it.x - cfg.speed * dt;
          // Collision window near player avatar at x = 14%
          if (!it.collected && nx <= 20 && nx >= 9 && it.lane === laneRef.current) {
            if (it.kind === 'cloud') {
              bumpsRef.current += 1;
              setBumps(bumpsRef.current);
              streakRef.current = 0;
              setStreak(0);
              setFeedback('Boing! Fluffy cloud giggle!');
              audioEngine.playBubblePop();
            } else {
              const nextStreak = streakRef.current + 1;
              streakRef.current = nextStreak;
              bestStreakRef.current = Math.max(bestStreakRef.current, nextStreak);
              setStreak(nextStreak);
              const mult = nextStreak >= 10 ? 3 : nextStreak >= 5 ? 2 : 1;
              const pts = it.kind === 'boost' ? 25 : 10 * mult;
              scoreRef.current += pts;
              setScore(scoreRef.current);
              collectedRef.current += 1;
              setCollectedCount(collectedRef.current);
              setFeedback(it.kind === 'boost' ? `Rainbow Boost +${pts}!` : `Star Ring +${pts}!`);
              audioEngine.playSparkleChime();

              if (collectedRef.current >= cfg.targetDistance && !finishedRef.current) {
                finishedRef.current = true;
                const cleanBonus = bumpsRef.current === 0 ? 50 : 0;
                const finalScore = scoreRef.current + cleanBonus;
                const ach = bumpsRef.current === 0 ? ['rainbow-dash'] : [];
                audioEngine.playCelebration();
                onFinish({
                  score: finalScore,
                  streak: bestStreakRef.current,
                  durationMs: Date.now() - startTimeRef.current,
                  unlockedAchievements: ach,
                });
              }
            }
            continue;
          }
          if (nx > -8) {
            next.push({ ...it, x: nx });
          }
        }

        if (spawnAcc >= 0.72) {
          spawnAcc = 0;
          const r = Math.random();
          const kind: RaceItem['kind'] =
            r < cfg.cloudChance ? 'cloud' : r < cfg.cloudChance + 0.2 ? 'boost' : 'ring';
          next.push({
            id: nextIdRef.current++,
            lane: Math.floor(Math.random() * cfg.lanes),
            x: 104,
            kind,
          });
        }
        return next;
      });

      if (!finishedRef.current) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [cfg, onFinish]);

  const progressPct = Math.min(100, Math.round((collectedCount / cfg.targetDistance) * 100));

  return (
    <div
      className="rv-mg-arena rv-race-arena"
      onPointerDown={(e) => {
        swipeYRef.current = e.clientY;
      }}
      onPointerUp={(e) => {
        if (swipeYRef.current === null) return;
        const dy = e.clientY - swipeYRef.current;
        swipeYRef.current = null;
        if (Math.abs(dy) > 28) {
          moveLane(laneRef.current + (dy > 0 ? 1 : -1));
        }
      }}
    >
      <div className="rv-mg-hud-strip">
        <span>Score: <strong>{score}</strong></span>
        <span>Rings: <strong>{collectedCount}/{cfg.targetDistance}</strong></span>
        <span>Streak: <strong>×{streak >= 10 ? 3 : streak >= 5 ? 2 : 1}</strong></span>
        <span className="rv-mg-feedback">{feedback}</span>
      </div>

      <div className="rv-mg-progress-track">
        <div className="rv-mg-progress-fill" style={{ width: `${progressPct}%` }} />
      </div>

      <div className="rv-race-track" role="region" aria-label="Rainbow Race lanes">
        {Array.from({ length: cfg.lanes }, (_, idx) => (
          <button
            key={idx}
            type="button"
            className={`rv-race-lane ${lane === idx ? 'is-active' : ''}`}
            aria-label={`Gallop to lane ${idx + 1}`}
            onPointerDown={() => moveLane(idx)}
          >
            {lane === idx && (
              <span className="rv-race-runner">
                <img src={animalPortrait} alt={animalName} />
              </span>
            )}
            {items
              .filter((it) => it.lane === idx)
              .map((it) => (
                <span
                  key={it.id}
                  className={`rv-race-item is-${it.kind}`}
                  style={{ left: `${it.x}%` }}
                  aria-hidden="true"
                >
                  {it.kind === 'ring' ? '★' : it.kind === 'boost' ? '🌈' : '☁'}
                </span>
              ))}
          </button>
        ))}
      </div>

      <div className="rv-race-controls">
        <button
          type="button"
          className="rv-mg-ctrl-btn"
          aria-label="Move up"
          onPointerDown={() => moveLane(lane - 1)}
        >
          ▲ Up
        </button>
        <button
          type="button"
          className="rv-mg-ctrl-btn"
          aria-label="Move down"
          onPointerDown={() => moveLane(lane + 1)}
        >
          ▼ Down
        </button>
        <span className="rv-mg-subnote">Bumps: {bumps}</span>
      </div>
    </div>
  );
};
