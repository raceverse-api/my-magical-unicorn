import React from 'react';
import type { LevelId } from '@/data/types';
import { SPA_LEVELS } from '@/data/levels';
import { BackIcon, StarIcon } from './Icons';

interface LevelSelectOverlayProps {
  completedLevels: LevelId[];
  stars: number;
  onSelectLevel: (id: LevelId) => void;
  onBack: () => void;
}

export const LevelSelectOverlay: React.FC<LevelSelectOverlayProps> = ({
  completedLevels,
  stars,
  onSelectLevel,
  onBack,
}) => {
  return (
    <div className="rv-overlay rv-levels-overlay">
      <div className="rv-hud-bar">
        <button type="button" className="rv-pill-btn" onClick={onBack}>
          <BackIcon size={22} />
          <span>Rainbow Valley</span>
        </button>
        <div className="rv-star-pill">
          <StarIcon size={22} />
          <span>{stars}</span>
        </div>
      </div>

      <section className="rv-levels-panel" aria-label="Spa adventure levels">
        <div className="rv-levels-header">
          <h2>Rainbow Valley Spa Adventures</h2>
          <p>Play all 6 levels to earn stars and unlock magical friends!</p>
        </div>

        <div className="rv-levels-grid">
          {SPA_LEVELS.map((lvl) => {
            const done = completedLevels.includes(lvl.id);
            return (
              <button
                key={lvl.id}
                type="button"
                className={`rv-level-card ${done ? 'is-done' : ''}`}
                style={{ ['--lvl-accent' as string]: lvl.accentColor }}
                onClick={() => onSelectLevel(lvl.id)}
              >
                <div className="rv-level-top">
                  <span className="rv-level-badge">{lvl.subtitle}</span>
                  <span className="rv-level-reward">
                    <StarIcon size={16} />+{lvl.rewardStars}
                  </span>
                </div>
                <strong className="rv-level-title">{lvl.title}</strong>
                <span className="rv-level-desc">{lvl.description}</span>
                <span className="rv-level-cta">{done ? 'Replay Level' : 'Play Now'}</span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
