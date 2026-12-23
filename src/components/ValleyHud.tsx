import React from 'react';
import type { CareIndicators } from '@/data/types';
import { VALLEY_LOCATIONS, type ValleyLocation } from '@/data/unicorns';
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
  unicornName: string;
  stars: number;
  care: CareIndicators;
  muted: boolean;
  noticeText: string | null;
  onSelectLocation: (loc: ValleyLocation) => void;
  onGoHome: () => void;
  onToggleMute: () => void;
  onOpenSettings: () => void;
}

export const ValleyHud: React.FC<ValleyHudProps> = ({
  unicornName,
  stars,
  care,
  muted,
  noticeText,
  onSelectLocation,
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
          <div className="rv-unicorn-badge">
            <span className="rv-unicorn-badge-name">{unicornName}</span>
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
            className={`rv-landmark-pin ${loc.availableInMilestone ? 'is-featured' : 'is-upcoming'}`}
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
              <small>{loc.availableInMilestone ? loc.subtitle : 'Coming Soon'}</small>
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
