import React from 'react';
import type { PlayerProfileId, SaveData } from '@/data/types';
import { PLAYER_PROFILES } from '@/data/animals';
import { MonoIcon } from './Icons';

interface ProfileSelectOverlayProps {
  saveData: SaveData;
  onSelectProfile: (id: PlayerProfileId) => void;
}

export const ProfileSelectOverlay: React.FC<ProfileSelectOverlayProps> = ({
  saveData,
  onSelectProfile,
}) => {
  return (
    <div className="rv-overlay rv-profile-screen">
      <div className="rv-scrim-full-soft" />
      <div className="rv-profile-stage">
        <header className="rv-profile-heading">
          <p className="rv-eyebrow">Rainbow Valley</p>
          <h1>Who is playing?</h1>
        </header>

        <section className="rv-profile-row" aria-label="Player profiles">
          {PLAYER_PROFILES.map((meta) => {
            const profile = saveData.profiles[meta.id];
            const petName = profile.animalNames[profile.selectedAnimalId];
            return (
              <button
                key={meta.id}
                type="button"
                className="rv-profile-item"
                onClick={() => onSelectProfile(meta.id)}
              >
                <span
                  className="rv-portrait-ring"
                  style={{ ['--ring-accent' as string]: meta.avatarAccent }}
                >
                  <img src={meta.portraitSrc} alt={petName} />
                </span>
                <span className="rv-profile-name">{meta.displayName}</span>
                <span className="rv-profile-sub">
                  {profile.hasAdopted ? petName : 'New Adventure'}
                </span>
                <span className="rv-profile-progress">
                  <MonoIcon name="star-solid" size={14} />
                  <span>
                    {profile.stars} · {profile.completedLevels.length}/6
                  </span>
                </span>
              </button>
            );
          })}
        </section>
      </div>
    </div>
  );
};
