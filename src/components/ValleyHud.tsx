import React from 'react';
import { VALLEY_LOCATIONS, type ValleyLocation } from '@/data/animals';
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

/**
 * Approved Modern Rainbow Valley Hub:
 * Contextual monochrome world beacons anchored directly on illustrated landmarks —
 * zero Coming Soon placeholders, zero floating white pill clutter.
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

      <div className="rv-world-beacons">
        {VALLEY_LOCATIONS.map((loc) => (
          <button
            key={loc.id}
            type="button"
            className={`rv-world-beacon ${loc.featured ? 'is-featured' : ''}`}
            style={{ left: `${loc.x * 100}%`, top: `${loc.y * 100}%` }}
            onClick={() => onSelectLocation(loc)}
          >
            <span className="rv-beacon-disc">
              <MonoIcon name={loc.icon} size={24} />
            </span>
            <span className="rv-beacon-label">{loc.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};
