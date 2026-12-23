import React from 'react';
import type { CareIndicators } from '@/data/types';
import { VALLEY_LOCATIONS, type ValleyLocation } from '@/data/animals';
import {
  DropletIcon,
  HeartIcon,
  HomeIcon,
  SettingsIcon,
  SoundIcon,
  StarIcon,
  SunIcon,
} from './Icons';

interface ValleyHudProps {
  playerName: string;
  animalName: string;
  stars: number;
  completedLevelsCount: number;
  care: CareIndicators;
  muted: boolean;
  noticeText: string | null;
  onSelectLocation: (loc: ValleyLocation) => void;
  onSwitchProfile: () => void;
  onGoHome: () => void;
  onToggleMute: () => void;
  onOpenSettings: () => void;
}

export const ValleyHud: React.FC<ValleyHudProps> = ({
  playerName,
  animalName,
  stars,
  completedLevelsCount,
  care,
  muted,
  noticeText,
  onSelectLocation,
  onSwitchProfile,
  onGoHome,
  onToggleMute,
  onOpenSettings,
}) => {
  return (
    <div className="rv-overlay rv-valley-overlay">
      <div className="rv-hud-bar">
        <div className="rv-hud-left">
          <button type="button" className="rv-circle-btn" onClick={onGoHome} aria-label="Title screen">
            <HomeIcon size={22} />
          </button>
          <button
            type="button"
            className="rv-pill-btn rv-player-pill"
            onClick={onSwitchProfile}
            aria-label={`Switch player profile (currently ${playerName})`}
          >
            <span className="rv-mini-avatar">{playerName.charAt(0)}</span>
            <span>{playerName}</span>
          </button>
          <div className="rv-unicorn-badge">
            <span className="rv-unicorn-badge-name">{animalName}</span>
            <div className="rv-care-meters" aria-label="Care indicators">
              <span className="rv-care-chip" title="Happiness">
                <HeartIcon size={16} />
                <span>{Math.round(care.happiness)}%</span>
              </span>
              <span className="rv-care-chip" title="Cleanliness">
                <DropletIcon size={16} />
                <span>{Math.round(care.cleanliness)}%</span>
              </span>
              <span className="rv-care-chip" title="Energy">
                <SunIcon size={16} />
                <span>{Math.round(care.energy)}%</span>
              </span>
            </div>
          </div>
        </div>

        <div className="rv-hud-right">
          <div className="rv-star-pill" aria-label={`${stars} stars`}>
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

      {/* Illustrated Rainbow Valley Landmark Hotspots */}
      <div className="rv-valley-map-layer">
        {VALLEY_LOCATIONS.map((loc) => (
          <button
            key={loc.id}
            type="button"
            className={`rv-landmark-pin ${loc.available ? 'is-featured' : 'is-upcoming'}`}
            style={{
              left: `${loc.x * 100}%`,
              top: `${loc.y * 100}%`,
              ['--pin-accent' as string]: loc.accentColor,
            }}
            onClick={() => onSelectLocation(loc)}
          >
            <span className="rv-landmark-dot" />
            <span className="rv-landmark-text">
              <strong>{loc.label}</strong>
              <small>
                {loc.id === 'levels'
                  ? `${completedLevelsCount}/6 Completed`
                  : loc.subtitle}
              </small>
            </span>
          </button>
        ))}
      </div>

      {noticeText && (
        <div className="rv-toast" role="status" aria-live="polite">
          <StarIcon size={20} />
          <span>{noticeText}</span>
        </div>
      )}
    </div>
  );
};
