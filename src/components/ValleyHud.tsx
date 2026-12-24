import React, { useEffect, useMemo, useState } from 'react';
import { VALLEY_LOCATIONS, type ValleyLocation, type ValleyLocationId } from '@/data/animals';
import {
  computeValleyWorldLayout,
  VALLEY_LANDMARKS,
} from '@/game/scenes/valleyHubWorldConfig';
import { MonoIcon } from './Icons';

interface ValleyHudProps {
  playerName: string;
  playerPortrait: string;
  stars: number;
  muted: boolean;
  onSelectLocation: (loc: ValleyLocation) => void;
  onSwitchProfile: () => void;
  onGoHome: () => void;
  onToggleMute: () => void;
  onOpenSettings: () => void;
}

const LOCATION_BY_ID = new Map<ValleyLocationId, ValleyLocation>(
  VALLEY_LOCATIONS.map((loc) => [loc.id, loc]),
);

/**
 * Approved V1.1 Alternative C — Enchanted Exploration Map Valley Hub:
 * Zero floating circular destination icons. Independent cream-and-gold storybook
 * ribbon labels locked to the exact same shared world coordinate system as the
 * interactive Phaser landmarks and dynamic central AnimalRig.
 */
export const ValleyHud: React.FC<ValleyHudProps> = ({
  playerName,
  playerPortrait,
  stars,
  muted,
  onSelectLocation,
  onSwitchProfile,
  onGoHome,
  onToggleMute,
  onOpenSettings,
}) => {
  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1280,
    h: typeof window !== 'undefined' ? window.innerHeight : 800,
  }));
  const [highlightedId, setHighlightedId] = useState<ValleyLocationId | null>(null);
  const [selectedId, setSelectedId] = useState<ValleyLocationId | null>(null);

  useEffect(() => {
    const onViewportSynced = (ev: Event) => {
      const detail = (ev as CustomEvent<{ width: number; height: number }>).detail;
      if (detail?.width && detail?.height) {
        setViewport({ w: detail.width, h: detail.height });
      }
    };

    const onPhaserLayout = (ev: Event) => {
      const detail = (ev as CustomEvent<{ viewportW: number; viewportH: number }>).detail;
      if (detail?.viewportW && detail?.viewportH) {
        setViewport({ w: detail.viewportW, h: detail.viewportH });
      }
    };

    const onLandmarkHover = (ev: Event) => {
      const detail = (ev as CustomEvent<{ id: ValleyLocationId | null }>).detail;
      setHighlightedId(detail?.id ?? null);
    };

    const onLandmarkSelected = (ev: Event) => {
      const detail = (ev as CustomEvent<{ id: ValleyLocationId }>).detail;
      if (detail?.id) setSelectedId(detail.id);
    };

    const onSelectFromWorld = (ev: Event) => {
      const detail = (ev as CustomEvent<{ id: ValleyLocationId }>).detail;
      if (!detail?.id) return;
      const loc = LOCATION_BY_ID.get(detail.id);
      if (loc) onSelectLocation(loc);
    };

    window.addEventListener('rv:viewport-synced', onViewportSynced);
    window.addEventListener('rv:valley-layout', onPhaserLayout);
    window.addEventListener('rv:valley-landmark-hover', onLandmarkHover);
    window.addEventListener('rv:valley-landmark-selected', onLandmarkSelected);
    window.addEventListener('rv:valley-select-location', onSelectFromWorld);

    return () => {
      window.removeEventListener('rv:viewport-synced', onViewportSynced);
      window.removeEventListener('rv:valley-layout', onPhaserLayout);
      window.removeEventListener('rv:valley-landmark-hover', onLandmarkHover);
      window.removeEventListener('rv:valley-landmark-selected', onLandmarkSelected);
      window.removeEventListener('rv:valley-select-location', onSelectFromWorld);
    };
  }, [onSelectLocation]);

  const layout = useMemo(
    () => computeValleyWorldLayout(viewport.w, viewport.h),
    [viewport.w, viewport.h],
  );

  const handleRibbonHover = (id: ValleyLocationId | null) => {
    setHighlightedId(id);
    window.dispatchEvent(new CustomEvent('rv:valley-label-hover', { detail: { id } }));
  };

  const handleRibbonClick = (id: ValleyLocationId) => {
    setSelectedId(id);
    window.dispatchEvent(new CustomEvent('rv:valley-label-select', { detail: { id } }));
  };

  return (
    <div className="rv-overlay rv-valley-screen">
      <div className="rv-scrim-top" />

      <div className="rv-hud-top">
        <div className="rv-hud-group">
          <button type="button" className="rv-icon-btn" onClick={onGoHome} aria-label="Home">
            <MonoIcon name="home" size={20} />
          </button>
          <button
            type="button"
            className="rv-player-chip"
            onClick={onSwitchProfile}
            aria-label={`Switch player (currently ${playerName})`}
          >
            <img src={playerPortrait} alt={playerName} />
            <span>{playerName}</span>
          </button>
          <div className="rv-star-counter" aria-label={`${stars} stars`}>
            <MonoIcon name="star-solid" size={18} />
            <span>{stars}</span>
          </div>
        </div>

        <div className="rv-hud-group">
          <button
            type="button"
            className="rv-icon-btn"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute sound' : 'Mute sound'}
          >
            <MonoIcon name={muted ? 'sound-off' : 'sound'} size={20} />
          </button>
          <button
            type="button"
            className="rv-icon-btn"
            onClick={onOpenSettings}
            aria-label="Settings"
          >
            <MonoIcon name="settings" size={20} />
          </button>
        </div>
      </div>

      <nav className="rv-map-ribbon-layer" aria-label="Rainbow Valley Destinations">
        {VALLEY_LANDMARKS.map((lm) => {
          const pos = layout.worldToViewport(lm.labelX, lm.labelY);
          const isHighlighted = highlightedId === lm.id;
          const isSelected = selectedId === lm.id;
          return (
            <button
              key={lm.id}
              type="button"
              data-destination={lm.id}
              className={`rv-map-ribbon ${isHighlighted ? 'is-highlighted' : ''} ${isSelected ? 'is-selected' : ''}`}
              style={{ left: `${pos.x}px`, top: `${pos.y}px` }}
              onMouseEnter={() => handleRibbonHover(lm.id)}
              onMouseLeave={() => handleRibbonHover(null)}
              onFocus={() => handleRibbonHover(lm.id)}
              onBlur={() => handleRibbonHover(null)}
              onClick={() => handleRibbonClick(lm.id)}
            >
              <span className="rv-map-ribbon-text">{lm.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
