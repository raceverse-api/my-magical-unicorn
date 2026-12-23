import React, { useState } from 'react';
import type { AnimalId, DifficultyTier } from '@/data/types';
import { ALL_ANIMAL_IDS, ANIMAL_PRESETS, getAnimalPortraitSrc } from '@/data/animals';
import {
  DEFAULT_DIFFICULTY_TIER,
  DIFFICULTY_CONFIGS,
  DIFFICULTY_TIERS,
} from '@/data/difficulty';
import { PROFILE_ACCENT_SWATCHES } from '@/persistence/saveStore';

interface AddPlayerModalProps {
  profileCount: number;
  maxProfiles: number;
  onCreate: (options: {
    displayName: string;
    avatarAnimalId: AnimalId;
    avatarAccent: string;
    preferredDifficulty: DifficultyTier;
  }) => void;
  onCancel: () => void;
}

const SUGGESTED_NAMES = ['Maya', 'Leo', 'Emma', 'Noah', 'Sam', 'Mia'];

export const AddPlayerModal: React.FC<AddPlayerModalProps> = ({
  profileCount,
  maxProfiles,
  onCreate,
  onCancel,
}) => {
  const [displayName, setDisplayName] = useState('');
  const [avatarAnimalId, setAvatarAnimalId] = useState<AnimalId>('sunny');
  const [avatarAccent, setAvatarAccent] = useState<string>(PROFILE_ACCENT_SWATCHES[3].hex);
  const [preferredDifficulty, setPreferredDifficulty] =
    useState<DifficultyTier>(DEFAULT_DIFFICULTY_TIER);

  const previewName = displayName.trim() || 'New Player';
  const preset = ANIMAL_PRESETS[avatarAnimalId];
  const diffConfig = DIFFICULTY_CONFIGS[preferredDifficulty];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalName = displayName.trim() || 'Player';
    onCreate({
      displayName: finalName,
      avatarAnimalId,
      avatarAccent,
      preferredDifficulty,
    });
  };

  return (
    <div
      className="rv-modal-backdrop rv-add-player-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Add Player"
    >
      <form className="rv-add-player-card" onSubmit={handleSubmit}>
        <div className="rv-add-player-preview">
          <span
            className="rv-portrait-ring rv-add-preview-ring"
            style={{ ['--ring-accent' as string]: avatarAccent }}
          >
            <img src={getAnimalPortraitSrc(avatarAnimalId)} alt={preset.defaultName} />
          </span>
          <h2 className="rv-add-preview-name">{previewName}</h2>
          <p className="rv-add-preview-pet">
            {preset.defaultName} · {preset.speciesLabel}
          </p>
          <span className="rv-add-preview-diff">{diffConfig.label}</span>
          <p className="rv-add-preview-note">
            Saved locally on this device ({profileCount}/{maxProfiles} profiles).
          </p>
        </div>

        <div className="rv-add-player-form">
          <div className="rv-add-player-scroll">
            <div className="rv-add-section">
            <label className="rv-add-label" htmlFor="rv-new-player-name">
              1. Player Name
            </label>
            <input
              id="rv-new-player-name"
              type="text"
              className="rv-add-name-input"
              maxLength={16}
              placeholder="Enter name..."
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              autoFocus
            />
            <div className="rv-add-name-chips" aria-label="Quick name suggestions">
              {SUGGESTED_NAMES.map((name) => (
                <button
                  key={name}
                  type="button"
                  className={`rv-name-chip ${displayName === name ? 'is-active' : ''}`}
                  onClick={() => setDisplayName(name)}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>

          <div className="rv-add-section">
            <span className="rv-add-label">2. Choose Companion Avatar</span>
            <div className="rv-avatar-picker-grid" role="radiogroup" aria-label="Companion avatars">
              {ALL_ANIMAL_IDS.map((aid) => {
                const animal = ANIMAL_PRESETS[aid];
                const selected = avatarAnimalId === aid;
                return (
                  <button
                    key={aid}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    aria-label={`${animal.defaultName} (${animal.speciesLabel})`}
                    className={`rv-avatar-pick-btn ${selected ? 'is-selected' : ''}`}
                    onClick={() => setAvatarAnimalId(aid)}
                  >
                    <img src={getAnimalPortraitSrc(aid)} alt={animal.defaultName} />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rv-add-row-split">
            <div className="rv-add-section">
              <span className="rv-add-label">3. Ring Accent</span>
              <div className="rv-accent-swatch-row">
                {PROFILE_ACCENT_SWATCHES.map((sw) => (
                  <button
                    key={sw.id}
                    type="button"
                    aria-label={sw.label}
                    className={`rv-accent-swatch ${avatarAccent === sw.hex ? 'is-selected' : ''}`}
                    style={{ backgroundColor: sw.hex }}
                    onClick={() => setAvatarAccent(sw.hex)}
                  />
                ))}
              </div>
            </div>

            <div className="rv-add-section">
              <span className="rv-add-label">4. Difficulty</span>
              <div className="rv-diff-pill-row" role="radiogroup" aria-label="Starting difficulty">
                {DIFFICULTY_TIERS.map((tier) => {
                  const cfg = DIFFICULTY_CONFIGS[tier];
                  return (
                    <button
                      key={tier}
                      type="button"
                      role="radio"
                      aria-checked={preferredDifficulty === tier}
                      className={`rv-diff-pill ${preferredDifficulty === tier ? 'is-active' : ''}`}
                      onClick={() => setPreferredDifficulty(tier)}
                    >
                      {cfg.shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          </div>

          <div className="rv-add-actions">
            <button type="submit" className="rv-add-submit-btn">
              Create Profile &amp; Play
            </button>
            <button type="button" className="rv-add-cancel-btn" onClick={onCancel}>
              Cancel
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
