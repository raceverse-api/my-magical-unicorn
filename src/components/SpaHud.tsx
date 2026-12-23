import React, { useEffect, useState } from 'react';
import type { LevelId, SpaToolId } from '@/data/types';
import { getLevelById } from '@/data/levels';
import type { SpaChecklistStatus } from '@/game/systems/spaState';
import { gameEvents } from '@/game/systems/eventBus';
import { MonoIcon, spaToolToIconName } from './Icons';

interface SpaHudProps {
  levelId: LevelId;
  animalName: string;
  celebrationPortrait: string;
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

const WASH_TOOLS: Array<{ id: SpaToolId; label: string }> = [
  { id: 'hand', label: 'Leaves' },
  { id: 'shower', label: 'Shower' },
  { id: 'shampoo', label: 'Shampoo' },
  { id: 'sponge', label: 'Sponge' },
  { id: 'towel', label: 'Towel' },
  { id: 'brush', label: 'Brush' },
];

const PLAY_TOOLS: Array<{ id: SpaToolId; label: string }> = [
  { id: 'tickle', label: 'Tickle' },
  { id: 'treat', label: 'Treat' },
  { id: 'accessory', label: 'Dress Up' },
];

/**
 * Approved Modern Spa HUD:
 * Separated level title, distinct objective + slender progress rail,
 * compact monochrome sunlit-glass tool capsule, and frameless spotlight celebration.
 */
export const SpaHud: React.FC<SpaHudProps> = ({
  levelId,
  animalName,
  celebrationPortrait,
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

  const isToolDone = (tool: SpaToolId): boolean => {
    if (!status) return false;
    if (tool === 'hand') return status.leavesDone;
    if (tool === 'sponge') return status.mudCleanDone;
    if (tool === 'towel') return status.dryDone;
    if (tool === 'brush') return status.brushDone;
    return false;
  };

  const nextLevelId = (levelId < 6 ? levelId + 1 : 1) as LevelId;

  return (
    <div className="rv-overlay rv-spa-screen">
      <div className="rv-scrim-top" />

      <header className="rv-spa-header">
        <div className="rv-spa-title-block">
          <button
            type="button"
            className="rv-icon-btn"
            onClick={onBackToValley}
            aria-label="Back to Rainbow Valley"
          >
            <MonoIcon name="back" size={22} />
          </button>
          <div className="rv-spa-title-meta">
            <span className="rv-spa-level-tag">{levelDef.subtitle}</span>
            <span className="rv-spa-level-name">{levelDef.title}</span>
          </div>
        </div>

        <div className="rv-spa-objective-cluster" aria-live="polite">
          <span className="rv-spa-objective-text">
            {status?.nextHint ?? levelDef.description}
          </span>
          <div className="rv-spa-progress-rail" aria-label={`Progress ${status?.overallPercent ?? 0}%`}>
            <div
              className="rv-spa-progress-fill"
              style={{ width: `${status?.overallPercent ?? 0}%` }}
            />
          </div>
        </div>

        <div className="rv-spa-right">
          <div className="rv-star-counter">
            <MonoIcon name="star-solid" size={18} />
            <span>{stars}</span>
          </div>
          <button
            type="button"
            className="rv-icon-btn is-ghost"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute sound' : 'Mute sound'}
          >
            <MonoIcon name={muted ? 'sound-off' : 'sound'} size={20} />
          </button>
          <button
            type="button"
            className="rv-icon-btn is-ghost"
            onClick={onOpenSettings}
            aria-label="Settings"
          >
            <MonoIcon name="settings" size={20} />
          </button>
        </div>
      </header>

      {/* Compact Sunlit Translucent Monochrome Glass Tool Capsule */}
      <nav className="rv-spa-capsule" role="toolbar" aria-label="Spa tools">
        {WASH_TOOLS.map((tool) => (
          <button
            key={tool.id}
            type="button"
            className={`rv-tool-item ${selectedTool === tool.id ? 'is-active' : ''} ${
              isToolDone(tool.id) ? 'is-done' : ''
            }`}
            onClick={() => handleSelectTool(tool.id)}
            aria-label={tool.label}
            title={tool.label}
          >
            <MonoIcon name={spaToolToIconName(tool.id)} size={22} />
          </button>
        ))}

        <span className="rv-tool-divider" aria-hidden="true" />

        {PLAY_TOOLS.map((tool) => (
          <button
            key={tool.id}
            type="button"
            className={`rv-tool-item ${selectedTool === tool.id ? 'is-active' : ''}`}
            onClick={() => handleSelectTool(tool.id)}
            aria-label={tool.label}
            title={tool.label}
          >
            <MonoIcon name={spaToolToIconName(tool.id)} size={22} />
          </button>
        ))}
      </nav>

      {/* Frameless Sunlit Spotlight Celebration (no white dialog box) */}
      {completedReward !== null && (
        <div className="rv-reward-stage" role="dialog" aria-modal="true" aria-label="Level complete">
          <div className="rv-reward-stars">
            <MonoIcon name="star-solid" size={32} />
            <MonoIcon name="star-solid" size={46} />
            <MonoIcon name="star-solid" size={32} />
          </div>

          <div className="rv-reward-portrait">
            <img src={celebrationPortrait} alt={animalName} />
          </div>

          <h2 className="rv-reward-title">Beautiful!</h2>
          <p className="rv-reward-gain">+{completedReward} Stars Earned</p>

          <div className="rv-reward-actions">
            <button
              type="button"
              className="rv-ghost-link"
              onClick={() => {
                setCompletedReward(null);
                onReplayLevel();
              }}
            >
              <MonoIcon name="replay" size={18} />
              <span>Replay</span>
            </button>
            <button
              type="button"
              className="rv-cta-primary"
              onClick={() => {
                setCompletedReward(null);
                onNextLevel(nextLevelId);
              }}
            >
              <MonoIcon name="play" size={20} />
              <span>{levelId < 6 ? `Level ${nextLevelId}` : 'Play Again'}</span>
            </button>
            <button type="button" className="rv-ghost-link" onClick={onOpenSalon}>
              <MonoIcon name="sparkles" size={18} />
              <span>Salon</span>
            </button>
            <button type="button" className="rv-ghost-link" onClick={onBackToValley}>
              <MonoIcon name="compass" size={18} />
              <span>Valley</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
