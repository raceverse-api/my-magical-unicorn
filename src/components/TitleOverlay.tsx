import React from 'react';
import { SettingsIcon, SoundIcon, StarIcon } from './Icons';

interface TitleOverlayProps {
  playerName: string;
  hasAdopted: boolean;
  animalName: string;
  muted: boolean;
  onPlay: () => void;
  onSwitchProfile: () => void;
  onToggleMute: () => void;
  onOpenSettings: () => void;
}

export const TitleOverlay: React.FC<TitleOverlayProps> = ({
  playerName,
  hasAdopted,
  animalName,
  muted,
  onPlay,
  onSwitchProfile,
  onToggleMute,
  onOpenSettings,
}) => {
  return (
    <div className="rv-overlay rv-title-overlay">
      <div className="rv-top-actions">
        <button
          type="button"
          className="rv-pill-btn rv-player-pill"
          onClick={onSwitchProfile}
          aria-label={`Switch player profile (currently ${playerName})`}
        >
          <span className="rv-mini-avatar">{playerName.charAt(0)}</span>
          <span>{playerName}</span>
        </button>

        <div className="rv-icon-group">
          <button
            type="button"
            className="rv-circle-btn"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute sound' : 'Mute sound'}
          >
            <SoundIcon size={24} muted={muted} />
          </button>
          <button
            type="button"
            className="rv-circle-btn"
            onClick={onOpenSettings}
            aria-label="Settings and Install Guide"
          >
            <SettingsIcon size={24} />
          </button>
        </div>
      </div>

      <header className="rv-title-banner">
        <h1 className="rv-title-main">MY MAGICAL UNICORN</h1>
        <p className="rv-title-sub">RAINBOW VALLEY</p>
      </header>

      <div className="rv-title-footer">
        <button type="button" className="rv-primary-cta" onClick={onPlay}>
          <StarIcon size={26} />
          <span>{hasAdopted ? `PLAY WITH ${animalName.toUpperCase()}` : "LET'S PLAY"}</span>
        </button>
      </div>
    </div>
  );
};
