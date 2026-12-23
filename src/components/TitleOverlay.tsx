import React from 'react';
import { MonoIcon } from './Icons';

interface TitleOverlayProps {
  playerName: string;
  playerPortrait: string;
  hasAdopted: boolean;
  animalName: string;
  muted: boolean;
  onPlay: () => void;
  onSwitchProfile: () => void;
  onToggleMute: () => void;
  onOpenSettings: () => void;
}

/**
 * Approved Home Screen — Direction A: Storybook Horizon.
 * Frameless editorial title over the sunlit Key Visual, quiet corner monochrome controls,
 * and one unmistakable bottom-center Play CTA.
 */
export const TitleOverlay: React.FC<TitleOverlayProps> = ({
  playerName,
  playerPortrait,
  hasAdopted,
  animalName,
  muted,
  onPlay,
  onSwitchProfile,
  onToggleMute,
  onOpenSettings,
}) => {
  return (
    <div className="rv-overlay rv-home-screen">
      <div className="rv-scrim-top" />
      <div className="rv-scrim-bottom" />

      <div className="rv-hud-top">
        <button
          type="button"
          className="rv-player-chip"
          onClick={onSwitchProfile}
          aria-label={`Switch player profile (currently ${playerName})`}
        >
          <img src={playerPortrait} alt={playerName} />
          <span>{playerName}</span>
        </button>

        <div className="rv-hud-group">
          <button
            type="button"
            className="rv-icon-btn"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute sound' : 'Mute sound'}
          >
            <MonoIcon name={muted ? 'sound-off' : 'sound'} size={22} />
          </button>
          <button
            type="button"
            className="rv-icon-btn"
            onClick={onOpenSettings}
            aria-label="Settings"
          >
            <MonoIcon name="settings" size={22} />
          </button>
        </div>
      </div>

      <header className="rv-home-title">
        <h1>
          My Magical
          <br />
          Unicorn
        </h1>
        <p>Rainbow Valley</p>
      </header>

      <div className="rv-home-cta-wrap">
        <button type="button" className="rv-cta-primary" onClick={onPlay}>
          <MonoIcon name="play" size={22} />
          <span>{hasAdopted ? `Play with ${animalName}` : 'Play'}</span>
        </button>
      </div>
    </div>
  );
};
