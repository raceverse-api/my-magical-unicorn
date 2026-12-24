import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { LevelId, SpaToolId } from '@/data/types';
import { getLevelById } from '@/data/levels';
import type { SpaChecklistStatus } from '@/game/systems/spaState';
import { gameEvents } from '@/game/systems/eventBus';
import { MonoIcon } from './Icons';
import { SpaToolIllustration } from './SpaToolIllustration';
import '@/styles/interactive-ux.css';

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

const SWIPE_CANCEL_PX = 12;

/**
 * Approved Option A — Sunlit Storybook Bottom Dock:
 * Large 64px tablet touch targets (56px compact landscape), recognizable
 * illustrated tools, readable labels, automatic next-tool reveal, horizontal
 * scrolling with swipe-vs-tap disambiguation, and unobstructed animal stage.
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

  const toolButtonRefs = useRef<Partial<Record<SpaToolId, HTMLButtonElement | null>>>({});
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);
  const wasSwipingRef = useRef(false);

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

  const recommendedNextTool = useMemo<SpaToolId | null>(() => {
    if (!status) return 'hand';
    if (!status.leavesDone) return 'hand';
    if (!status.mudCleanDone) return 'sponge';
    if (!status.dryDone) return 'towel';
    if (!status.brushDone) return 'brush';
    return null;
  }, [status]);

  // Automatically reveal the next required tool in the horizontal dock on compact screens
  useEffect(() => {
    if (!recommendedNextTool) return;
    const btn = toolButtonRefs.current[recommendedNextTool];
    if (btn && typeof btn.scrollIntoView === 'function') {
      try {
        btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      } catch {
        // jsdom / fallback
      }
    }
  }, [recommendedNextTool]);

  const handleSelectTool = (tool: SpaToolId) => {
    if (wasSwipingRef.current) {
      wasSwipingRef.current = false;
      return;
    }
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

  const handleDockPointerDown = (e: React.PointerEvent) => {
    pointerStartRef.current = { x: e.clientX, y: e.clientY };
    wasSwipingRef.current = false;
  };

  const handleDockPointerMove = (e: React.PointerEvent) => {
    if (!pointerStartRef.current) return;
    const dx = Math.abs(e.clientX - pointerStartRef.current.x);
    if (dx > SWIPE_CANCEL_PX) {
      wasSwipingRef.current = true;
    }
  };

  const handleDockPointerUp = () => {
    pointerStartRef.current = null;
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

      {/* Option A: Sunlit Storybook Bottom Dock (64px tablet / 56px compact targets) */}
      <nav
        className="rv-spa-storybook-dock"
        role="toolbar"
        aria-label="Spa tools"
        onPointerDown={handleDockPointerDown}
        onPointerMove={handleDockPointerMove}
        onPointerUp={handleDockPointerUp}
        onPointerCancel={handleDockPointerUp}
      >
        <div className="rv-spa-dock-scroll">
          {WASH_TOOLS.map((tool) => {
            const active = selectedTool === tool.id;
            const done = isToolDone(tool.id);
            const suggested = recommendedNextTool === tool.id && !active && !done;
            return (
              <button
                key={tool.id}
                ref={(el) => {
                  toolButtonRefs.current[tool.id] = el;
                }}
                type="button"
                data-tool={tool.id}
                className={`rv-dock-tool-btn ${active ? 'is-active' : ''} ${
                  done ? 'is-done' : ''
                } ${suggested ? 'is-suggested' : ''}`}
                onClick={() => handleSelectTool(tool.id)}
                aria-label={tool.label}
                aria-pressed={active}
                title={tool.label}
              >
                <span className="rv-dock-tool-art">
                  <SpaToolIllustration tool={tool.id} size={34} />
                  {done && (
                    <span className="rv-dock-done-badge" aria-hidden="true">
                      <MonoIcon name="check" size={11} />
                    </span>
                  )}
                </span>
                <span className="rv-dock-tool-label">{tool.label}</span>
              </button>
            );
          })}

          <span className="rv-dock-divider" aria-hidden="true" />

          {PLAY_TOOLS.map((tool) => {
            const active = selectedTool === tool.id;
            return (
              <button
                key={tool.id}
                ref={(el) => {
                  toolButtonRefs.current[tool.id] = el;
                }}
                type="button"
                data-tool={tool.id}
                className={`rv-dock-tool-btn is-play ${active ? 'is-active' : ''}`}
                onClick={() => handleSelectTool(tool.id)}
                aria-label={tool.label}
                aria-pressed={active}
                title={tool.label}
              >
                <span className="rv-dock-tool-art">
                  <SpaToolIllustration tool={tool.id} size={34} />
                </span>
                <span className="rv-dock-tool-label">{tool.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Frameless Sunlit Spotlight Celebration */}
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
