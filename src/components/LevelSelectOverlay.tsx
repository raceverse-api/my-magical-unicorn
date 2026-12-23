import React from 'react';
import type { LevelId } from '@/data/types';
import { SPA_LEVELS } from '@/data/levels';
import { MonoIcon } from './Icons';

interface LevelSelectOverlayProps {
  completedLevels: LevelId[];
  stars: number;
  onSelectLevel: (id: LevelId) => void;
  onBack: () => void;
}

/**
 * Approved Scenic 6-Node Rainbow Trail (no generic card grid).
 */
export const LevelSelectOverlay: React.FC<LevelSelectOverlayProps> = ({
  completedLevels,
  stars,
  onSelectLevel,
  onBack,
}) => {
  const firstUnfinished =
    ([1, 2, 3, 4, 5, 6] as LevelId[]).find((id) => !completedLevels.includes(id)) ?? 1;

  return (
    <div className="rv-overlay rv-trail-screen">
      <div className="rv-scrim-full-soft" />

      <div className="rv-hud-top">
        <button type="button" className="rv-icon-btn" onClick={onBack} aria-label="Back to Valley">
          <MonoIcon name="back" size={22} />
        </button>
        <div className="rv-star-counter">
          <MonoIcon name="star-solid" size={18} />
          <span>{stars}</span>
        </div>
      </div>

      <div className="rv-trail-stage">
        <h1 className="rv-trail-title">Spa Adventures</h1>

        <div className="rv-trail-nodes">
          {SPA_LEVELS.map((lvl) => {
            const done = completedLevels.includes(lvl.id);
            const current = lvl.id === firstUnfinished;
            return (
              <button
                key={lvl.id}
                type="button"
                className={`rv-trail-node ${done ? 'is-done' : ''} ${current ? 'is-current' : ''}`}
                onClick={() => onSelectLevel(lvl.id)}
              >
                <span className="rv-node-medallion">
                  {done ? (
                    <MonoIcon name="check" size={26} />
                  ) : current ? (
                    <MonoIcon name="play" size={26} />
                  ) : (
                    <span>{lvl.id}</span>
                  )}
                </span>
                <span className="rv-node-title">{lvl.title}</span>
                <span className="rv-node-stars">+{lvl.rewardStars} ★</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
