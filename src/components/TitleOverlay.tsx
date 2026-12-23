import React from 'react';
import { SettingsIcon, SoundIcon, StarIcon } from './Icons';

interface TitleOverlayProps {
  hasAdopted: boolean;
  unicornName: string;
  muted: boolean;
  onPlay: () => void;
  onToggleMute: () => void;
  onOpenSettings: () => void;
}

export const TitleOverlay: React.FC<TitleOverlayProps> = ({
  hasAdopted,
  unicornName,
  muted,
  onPlay,
  onToggleMute,
  onOpenSettings,
}) => {
  return (
    <div className="rv-overlay rv-title-overlay">
      <div className="rv-top-actions">
        <div className="rv-free-badge" aria-label="Free and ad-free game">
          <StarIcon size={18} />
          <span>100% Free &amp; Ad-Free</span>
        </div>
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
        <p className="rv-title-kicker">Welcome to</p>
        <h1 className="rv-title-main">MY MAGICAL UNICORN</h1>
        <p className="rv-title-sub">RAINBOW VALLEY</p>
      </header>

      <div className="rv-title-footer">
        <button type="button" className="rv-primary-cta" onClick={onPlay}>
          <StarIcon size={26} />
          <span>{hasAdopted ? `PLAY WITH ${unicornName.toUpperCase()}` : "LET'S PLAY"}</span>
        </button>
        <p className="rv-hint-pill">Tap the unicorn to say hello!</p>
      </div>
    </div>
  );
};
