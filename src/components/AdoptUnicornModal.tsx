import React, { useState } from 'react';
import type { UnicornPresetId } from '@/data/types';
import {
  pickRandomUnicornName,
  STARTER_UNICORN_IDS,
  UNICORN_PRESETS,
} from '@/data/unicorns';
import { BackIcon, SparkleDiceIcon, StarIcon } from './Icons';

interface AdoptUnicornModalProps {
  selectedId: UnicornPresetId;
  initialName: string;
  onPreviewUnicorn: (id: UnicornPresetId) => void;
  onConfirmAdopt: (id: UnicornPresetId, name: string) => void;
  onBack: () => void;
}

export const AdoptUnicornModal: React.FC<AdoptUnicornModalProps> = ({
  selectedId,
  initialName,
  onPreviewUnicorn,
  onConfirmAdopt,
  onBack,
}) => {
  const [chosenId, setChosenId] = useState<UnicornPresetId>(selectedId);
  const [name, setName] = useState<string>(initialName || UNICORN_PRESETS[selectedId].defaultName);

  const handleSelect = (id: UnicornPresetId) => {
    setChosenId(id);
    setName(UNICORN_PRESETS[id].defaultName);
    onPreviewUnicorn(id);
  };

  const handleRandomName = () => {
    setName(pickRandomUnicornName(name));
  };

  const cleanName = name.trim() || UNICORN_PRESETS[chosenId].defaultName;

  return (
    <div className="rv-overlay rv-adopt-overlay">
      <div className="rv-top-actions">
        <button type="button" className="rv-pill-btn" onClick={onBack}>
          <BackIcon size={22} />
          <span>Title</span>
        </button>
      </div>

      <section className="rv-adopt-card" aria-label="Choose your first unicorn">
        <div className="rv-adopt-header">
          <h2>Choose Your Magical Unicorn</h2>
          <p>Tap a friend to meet them in the meadow!</p>
        </div>

        <div className="rv-starter-grid">
          {STARTER_UNICORN_IDS.map((id) => {
            const preset = UNICORN_PRESETS[id];
            const active = chosenId === id;
            return (
              <button
                key={id}
                type="button"
                className={`rv-starter-card ${active ? 'is-active' : ''}`}
                onClick={() => handleSelect(id)}
              >
                <span
                  className="rv-swatch-ring"
                  style={{
                    background: `linear-gradient(135deg, ${preset.appearance.bodyColor} 0%, ${preset.appearance.manePrimary} 55%, ${preset.appearance.maneSecondary} 100%)`,
                  }}
                />
                <span className="rv-starter-name">{preset.defaultName}</span>
                <span className="rv-starter-tag">{preset.tagline}</span>
              </button>
            );
          })}
        </div>

        <div className="rv-name-row">
          <label className="rv-name-label" htmlFor="unicorn-name-input">
            Unicorn Name
          </label>
          <div className="rv-name-input-wrap">
            <input
              id="unicorn-name-input"
              type="text"
              maxLength={18}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Luna"
              className="rv-name-input"
            />
            <button
              type="button"
              className="rv-random-btn"
              onClick={handleRandomName}
              aria-label="Pick a random unicorn name"
              title="Random Name"
            >
              <SparkleDiceIcon size={24} />
            </button>
          </div>
        </div>

        <button
          type="button"
          className="rv-primary-cta rv-adopt-confirm"
          onClick={() => onConfirmAdopt(chosenId, cleanName)}
        >
          <StarIcon size={24} />
          <span>ADOPT {cleanName.toUpperCase()}</span>
        </button>
      </section>
    </div>
  );
};
