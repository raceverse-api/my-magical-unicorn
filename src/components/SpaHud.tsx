import React, { useState } from 'react';
import type { UnicornExpression } from '@/data/types';
import { BackIcon, SettingsIcon, SoundIcon, SpaToolSvg, StarIcon } from './Icons';

interface SpaHudProps {
  unicornName: string;
  stars: number;
  muted: boolean;
  onBackToValley: () => void;
  onToggleMute: () => void;
  onOpenSettings: () => void;
}

const SPA_TOOLS: Array<{
  id: 'shower' | 'shampoo' | 'sponge' | 'towel' | 'brush';
  label: string;
}> = [
  { id: 'shower', label: 'Shower' },
  { id: 'shampoo', label: 'Shampoo' },
  { id: 'sponge', label: 'Sponge' },
  { id: 'towel', label: 'Towel' },
  { id: 'brush', label: 'Brush' },
];

const EXPRESSIONS: Array<{ id: UnicornExpression; label: string }> = [
  { id: 'happy', label: 'Happy' },
  { id: 'delighted', label: 'Bounce!' },
  { id: 'enjoying', label: 'Enjoy' },
  { id: 'surprised', label: 'Ooh!' },
  { id: 'sleepy', label: 'Sleepy' },
];

export const SpaHud: React.FC<SpaHudProps> = ({
  unicornName,
  stars,
  muted,
  onBackToValley,
  onToggleMute,
  onOpenSettings,
}) => {
  const [selectedTool, setSelectedTool] = useState<'shower' | 'shampoo' | 'sponge' | 'towel' | 'brush'>('shower');
  const [activeExpr, setActiveExpr] = useState<UnicornExpression>('happy');

  const triggerExpression = (expr: UnicornExpression) => {
    setActiveExpr(expr);
    window.dispatchEvent(new CustomEvent('rv:preview-expression', { detail: expr }));
  };

  return (
    <div className="rv-overlay rv-spa-overlay">
      <div className="rv-hud-bar">
        <div className="rv-hud-left">
          <button type="button" className="rv-pill-btn" onClick={onBackToValley}>
            <BackIcon size={22} />
            <span>Rainbow Valley</span>
          </button>
          <div className="rv-spa-title-chip">
            <strong>{unicornName}&apos;s Unicorn Spa</strong>
            <span>Drag across {unicornName} for bubbles!</span>
          </div>
        </div>

        <div className="rv-hud-right">
          <div className="rv-star-pill">
            <StarIcon size={22} />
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

      {/* Expression preview rail for Phase 2 visual inspection */}
      <aside className="rv-expression-rail" aria-label="Unicorn expressions preview">
        <span className="rv-rail-label">Moods</span>
        {EXPRESSIONS.map((e) => (
          <button
            key={e.id}
            type="button"
            className={`rv-expr-btn ${activeExpr === e.id ? 'is-active' : ''}`}
            onClick={() => triggerExpression(e.id)}
          >
            {e.label}
          </button>
        ))}
      </aside>

      {/* Spa Tool Dock Architecture (Full washing mechanics arrive in Phase 3) */}
      <div className="rv-spa-dock" role="toolbar" aria-label="Spa washing tools">
        {SPA_TOOLS.map((tool) => (
          <button
            key={tool.id}
            type="button"
            className={`rv-spa-tool-btn ${selectedTool === tool.id ? 'is-active' : ''}`}
            onClick={() => setSelectedTool(tool.id)}
          >
            <SpaToolSvg tool={tool.id} size={32} />
            <span>{tool.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};
