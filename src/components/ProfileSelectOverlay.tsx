import React from 'react';
import type { PlayerProfileId, SaveData } from '@/data/types';
import { ANIMAL_PRESETS, PLAYER_PROFILES } from '@/data/animals';
import { StarIcon } from './Icons';

interface ProfileSelectOverlayProps {
  saveData: SaveData;
  onSelectProfile: (id: PlayerProfileId) => void;
}

export const ProfileSelectOverlay: React.FC<ProfileSelectOverlayProps> = ({
  saveData,
  onSelectProfile,
}) => {
  return (
    <div className="rv-overlay rv-profile-overlay">
      <header className="rv-title-banner rv-profile-banner">
        <p className="rv-title-kicker">My Magical Unicorn</p>
        <h1 className="rv-title-main">WHO IS PLAYING?</h1>
        <p className="rv-title-sub">CHOOSE YOUR PROFILE</p>
      </header>

      <section className="rv-profile-grid" aria-label="Player profiles">
        {PLAYER_PROFILES.map((meta) => {
          const profile = saveData.profiles[meta.id];
          const petName = profile.animalNames[profile.selectedAnimalId];
          const speciesLabel = ANIMAL_PRESETS[profile.selectedAnimalId].speciesLabel;
          return (
            <button
              key={meta.id}
              type="button"
              className="rv-profile-card"
              style={{ ['--profile-accent' as string]: meta.avatarAccent }}
              onClick={() => onSelectProfile(meta.id)}
            >
              <span className="rv-profile-avatar">{meta.displayName.charAt(0)}</span>
              <span className="rv-profile-name">{meta.displayName}</span>
              <span className="rv-profile-meta">
                {profile.hasAdopted ? `${petName} (${speciesLabel})` : 'New Adventure'}
              </span>
              <span className="rv-profile-stats">
                <StarIcon size={18} />
                <span>{profile.stars}</span>
                <span className="rv-profile-sep">·</span>
                <span>{profile.completedLevels.length}/6 Levels</span>
              </span>
            </button>
          );
        })}
      </section>

      <p className="rv-local-note">Saved locally on this device for Sarah, Kate, and Liz.</p>
    </div>
  );
};
