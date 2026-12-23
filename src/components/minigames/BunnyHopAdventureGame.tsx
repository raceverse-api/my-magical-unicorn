import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { DifficultyTier } from '@/data/types';
import { audioEngine } from '@/game/systems/audioEngine';
import type { MiniGamePlayProps } from './RainbowRaceGame';

interface HopTile {
  index: number;
  kind: 'pad' | 'gap' | 'toadstool' | 'finish';
  hasBerry: boolean;
}

const HOP_CONFIG: Record<DifficultyTier, { length: number; allowDirectTap: boolean }> = {
  'little-explorer': { length: 10, allowDirectTap: true },
  'magical-helper': { length: 14, allowDirectTap: false },
  'master-caretaker': { length: 18, allowDirectTap: false },
};

function buildCourse(length: number, difficulty: DifficultyTier): HopTile[] {
  const tiles: HopTile[] = [];
  for (let i = 0; i <= length; i++) {
    if (i === 0) {
      tiles.push({ index: i, kind: 'pad', hasBerry: false });
    } else if (i === length) {
      tiles.push({ index: i, kind: 'finish', hasBerry: false });
    } else {
      const prevKind = tiles[i - 1].kind;
      // Never place 2 gaps in a row so every course is 100% completable!
      const isGap =
        prevKind !== 'gap' &&
        i < length - 1 &&
        ((difficulty === 'little-explorer' && i % 4 === 2) ||
          (difficulty === 'magical-helper' && i % 3 === 2) ||
          (difficulty === 'master-caretaker' && (i % 3 === 1 || i % 5 === 3)));
      const isToadstool = !isGap && i % 5 === 0;
      tiles.push({
        index: i,
        kind: isGap ? 'gap' : isToadstool ? 'toadstool' : 'pad',
        hasBerry: !isGap && i % 2 === 1,
      });
    }
  }
  return tiles;
}

export const BunnyHopAdventureGame: React.FC<MiniGamePlayProps> = ({
  difficulty,
  animalPortrait,
  animalName,
  onFinish,
}) => {
  const cfg = HOP_CONFIG[difficulty];
  const course = useMemo(() => buildCourse(cfg.length, difficulty), [cfg.length, difficulty]);

  const [pos, setPos] = useState(0);
  const [score, setScore] = useState(0);
  const [lifts, setLifts] = useState(0);
  const [collectedBerries, setCollectedBerries] = useState<Set<number>>(() => new Set());
  const [feedback, setFeedback] = useState('Choose Short Hop (+1) or Big Hop (+2)!');

  const posRef = useRef(0);
  const scoreRef = useRef(0);
  const liftsRef = useRef(0);
  const finishedRef = useRef(false);
  const startTimeRef = useRef(Date.now());

  const doHop = useCallback(
    (steps: 1 | 2) => {
      if (finishedRef.current) return;
      const targetIdx = Math.min(cfg.length, posRef.current + steps);
      const tile = course[targetIdx];
      if (!tile) return;

      if (tile.kind === 'gap') {
        audioEngine.playBubblePop();
        liftsRef.current += 1;
        setLifts(liftsRef.current);
        setFeedback('Butterfly Lift! Try Big Hop (+2) over the puddle!');
        return;
      }

      posRef.current = targetIdx;
      setPos(targetIdx);

      let gained = tile.kind === 'toadstool' ? 25 : 10;
      if (tile.hasBerry && !collectedBerries.has(targetIdx)) {
        gained += 15;
        setCollectedBerries((prev) => new Set(prev).add(targetIdx));
      }

      scoreRef.current += gained;
      setScore(scoreRef.current);
      audioEngine.playSparkleChime();

      if (tile.kind === 'finish') {
        finishedRef.current = true;
        const finishBonus = 50 + (liftsRef.current === 0 ? 60 : 0);
        const ach = liftsRef.current === 0 ? ['cloud-hopper'] : [];
        audioEngine.playCelebration();
        onFinish({
          score: scoreRef.current + finishBonus,
          streak: cfg.length,
          durationMs: Date.now() - startTimeRef.current,
          unlockedAchievements: ach,
        });
      } else {
        setFeedback(
          tile.kind === 'toadstool'
            ? `Springy Toadstool! +${gained}`
            : `Nice hop! +${gained}`,
        );
      }
    },
    [cfg.length, collectedBerries, course, onFinish],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'ArrowRight') {
        e.preventDefault();
        doHop(1);
      } else if (e.key === 'ArrowUp' || e.key === 'Shift') {
        e.preventDefault();
        doHop(2);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [doHop]);

  // Show a 6-tile sliding window around current position
  const windowStart = Math.max(0, Math.min(cfg.length - 5, pos - 1));
  const visibleTiles = course.slice(windowStart, windowStart + 6);

  return (
    <div className="rv-mg-arena rv-hop-arena">
      <div className="rv-mg-hud-strip">
        <span>Score: <strong>{score}</strong></span>
        <span>Progress: <strong>{pos}/{cfg.length}</strong></span>
        <span>Butterfly Lifts: <strong>{lifts}</strong></span>
        <span className="rv-mg-feedback">{feedback}</span>
      </div>

      <div className="rv-hop-course" role="region" aria-label="Bunny Hop Adventure path">
        {visibleTiles.map((tile) => {
          const isHere = tile.index === pos;
          const isNextReachable =
            cfg.allowDirectTap && tile.index > pos && tile.index <= pos + 2 && tile.kind !== 'gap';
          return (
            <button
              key={tile.index}
              type="button"
              className={`rv-hop-tile is-${tile.kind} ${isHere ? 'is-here' : ''} ${isNextReachable ? 'is-hint' : ''}`}
              disabled={!isNextReachable}
              onPointerDown={() => {
                if (!isNextReachable) return;
                doHop((tile.index - pos) as 1 | 2);
              }}
            >
              {isHere && (
                <span className="rv-hop-avatar">
                  <img src={animalPortrait} alt={animalName} />
                </span>
              )}
              <span className="rv-hop-glyph">
                {tile.kind === 'finish'
                  ? '🥕'
                  : tile.kind === 'gap'
                    ? '💧'
                    : tile.kind === 'toadstool'
                      ? '🍄'
                      : tile.hasBerry && !collectedBerries.has(tile.index)
                        ? '★'
                        : '🍀'}
              </span>
            </button>
          );
        })}
      </div>

      <div className="rv-hop-controls">
        <button
          type="button"
          className="rv-mg-ctrl-btn rv-hop-short-btn"
          onPointerDown={(e) => {
            e.preventDefault();
            doHop(1);
          }}
        >
          Short Hop (+1)
        </button>
        <button
          type="button"
          className="rv-mg-ctrl-btn rv-hop-big-btn"
          onPointerDown={(e) => {
            e.preventDefault();
            doHop(2);
          }}
        >
          Big Hop (+2)
        </button>
      </div>
    </div>
  );
};
