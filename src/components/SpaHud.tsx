import React, { useEffect, useState } from 'react';
import type { LevelId, SpaToolId } from '@/data/types';
import { getLevelById } from '@/data/levels';
import type { SpaChecklistStatus } from '@/game/systems/spaState';
import { gameEvents } from '@/game/systems/eventBus';
import { BackIcon, SettingsIcon, SoundIcon, SpaToolSvg, StarIcon } from './Icons';

interface SpaHudProps {
  levelId: LevelId;
  animalName: string;
  stars: number;
  muted: boolean;
  onApplyQuickAccessory: () => void;
  onOpenSalon: () => void;
  onNextLevel: (nextId: LevelId) => void;
  onReplayLevel: () => void;
  onBackToValley: () => void;
  onToggleMute: () => void;
  onOpenSettings: () => void;
}

const SPA_TOOLS: Array<{ id: SpaToolId; label: string }> = [
  { id: 'hand', label: 'Leaves' },
  { id: 'shower', label: 'Shower' },
  { id: 'shampoo', label: 'Shampoo' },
  { id: 'sponge', label: 'Sponge' },
  { id: 'towel', label: 'Towel' },
  { id: 'brush', label: 'Brush' },
  { id: 'tickle', label: 'Tickle' },
  { id: 'treat', label: 'Treat' },
  { id: 'accessory', label: 'Dress Up' },
];

export const SpaHud: React.FC<SpaHudProps> = ({
  levelId,
  animalName,
  stars,
  muted,
  onApplyQuickAccessory,
  onOpenSalon,
  onNextLevel,
  onReplayLevel,
  onBackToValley,
  onToggleMute,
  onOpenSettings,
}) => {
  const [selectedTool, setSelectedTool] = useState<SpaToolId>('hand');
  const [status, setStatus] = useState<SpaChecklistStatus | null>(null);
  const [completedReward, setCompletedReward] = useState<number | null>(null);

  const levelDef = getLevelById(levelId);

  useEffect(() => {
    setSelectedTool('hand');
    setCompletedReward(null);
    const unsubProgress = gameEvents.on('spa:progress', (payload) => {
      setStatus(payload.status);
    });
    const unsubDone = gameEvents.on('spa:completed', (payload) => {
      setCompletedReward(payload.rewardStars);
    });
    return () => {
      unsubProgress();
      unsubDone();
    };
  }, [levelId]);

  const handleSelectTool = (tool: SpaToolId) => {
    setSelectedTool(tool);
    if (tool === 'accessory') {
      onApplyQuickAccessory();
      gameEvents.emit('spa:trigger-accessory', {});
      return;
    }
    if (tool === 'treat') {
      gameEvents.emit('spa:trigger-treat', {});
      return;
    }
    gameEvents.emit('spa:tool-change', { tool });
  };

  const nextLevelId = (levelId < 6 ? levelId + 1 : 1) as LevelId;

  return (
    <div className="rv-overlay rv-spa-overlay">
      <div className="rv-hud-bar">
        <div className="rv-hud-left">
          <button type="button" className="rv-pill-btn" onClick={onBackToValley}>
            <BackIcon size={22} />
            <span>Valley</span>
          </button>
          <div className="rv-spa-title-chip">
            <strong>
              {levelDef.subtitle}: {levelDef.title} ({animalName})
            </strong>
            <span>{status?.nextHint ?? levelDef.description}</span>
          </div>
        </div>

        <div className="rv-hud-right">
          <div className="rv-progress-pill" aria-label="Spa completion progress">
            <div className="rv-progress-track">
              <div
                className="rv-progress-fill"
                style={{ width: `${status?.overallPercent ?? 0}%` }}
              />
            </div>
            <span>{status?.overallPercent ?? 0}%</span>
          </div>
          <div className="rv-star-pill">
            <StarIcon size={20} />
            <span>{stars}</span>
          </div>
          <button
            type="button"
            className="rv-circle-btn"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute sound' : 'Mute sound'}
          >
            <SoundIcon size={22} muted={muted} />
          </button>
          <button
            type="button"
            className="rv-circle-btn"
            onClick={onOpenSettings}
            aria-label="Settings"
          >
            <SettingsIcon size={22} />
          </button>
        </div>
      </div>

      {/* Bottom Interactive Spa Tool Dock */}
      <div className="rv-spa-dock" role="toolbar" aria-label="Spa washing and fun tools">
        {SPA_TOOLS.map((tool) => (
          <button
            key={tool.id}
            type="button"
            className={`rv-spa-tool-btn ${selectedTool === tool.id ? 'is-active' : ''}`}
            onClick={() => handleSelectTool(tool.id)}
          >
            <SpaToolSvg tool={tool.id} size={28} />
            <span>{tool.label}</span>
          </button>
        ))}
      </div>

      {completedReward !== null && (
        <div className="rv-modal-backdrop" role="dialog" aria-modal="true" aria-label="Level complete">
          <div className="rv-celebration-card">
            <div className="rv-celebration-stars">
              <StarIcon size={38} />
              <StarIcon size={48} />
              <StarIcon size={38} />
            </div>
            <h2>BEAUTIFUL!</h2>
            <p>
              {animalName} is sparkling clean! You earned <strong>+{completedReward} Stars</strong>!
            </p>
            <div className="rv-celebration-actions">
              <button
                type="button"
                className="rv-primary-cta"
                onClick={() => {
                  setCompletedReward(null);
                  onNextLevel(nextLevelId);
                }}
              >
                <StarIcon size={22} />
                <span>{levelId < 6 ? `PLAY LEVEL ${nextLevelId}` : 'PLAY AGAIN'}</span>
              </button>
              <div className="rv-celebration-sub-actions">
                <button
                  type="button"
                  className="rv-secondary-btn"
                  onClick={() => {
                    setCompletedReward(null);
                    onReplayLevel();
                  }}
                >
                  Wash Again
                </button>
                <button type="button" className="rv-secondary-btn" onClick={onOpenSalon}>
                  Beauty Salon
                </button>
                <button type="button" className="rv-secondary-btn" onClick={onBackToValley}>
                  Rainbow Valley
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
