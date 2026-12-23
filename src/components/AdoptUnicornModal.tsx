import React, { useState } from 'react';
import type { AnimalId } from '@/data/types';
import {
  ANIMAL_PRESETS,
  pickRandomAnimalName,
  STARTER_ANIMAL_IDS,
} from '@/data/animals';
import { BackIcon, SparkleDiceIcon, StarIcon } from './Icons';

interface AdoptUnicornModalProps {
  playerName: string;
  selectedId: AnimalId;
  initialName: string;
  onPreviewAnimal: (id: AnimalId) => void;
  onConfirmAdopt: (id: AnimalId, name: string) => void;
  onBack: () => void;
}

export const AdoptUnicornModal: React.FC<AdoptUnicornModalProps> = ({
  playerName,
  selectedId,
  initialName,
  onPreviewAnimal,
  onConfirmAdopt,
  onBack,
}) => {
  const [chosenId, setChosenId] = useState<AnimalId>(selectedId);
  const [name, setName] = useState<string>(initialName || ANIMAL_PRESETS[selectedId].defaultName);

  const handleSelect = (id: AnimalId) => {
    setChosenId(id);
    setName(ANIMAL_PRESETS[id].defaultName);
    onPreviewAnimal(id);
  };

  const handleRandomName = () => {
    setName(pickRandomAnimalName(name));
  };

  const cleanName = name.trim() || ANIMAL_PRESETS[chosenId].defaultName;

  return (
    <div className="rv-overlay rv-adopt-overlay">
      <div className="rv-top-actions">
        <button type="button" className="rv-pill-btn" onClick={onBack}>
          <BackIcon size={22} />
          <span>Title</span>
        </button>
      </div>

      <section className="rv-adopt-card" aria-label="Choose your first magical friend">
        <div className="rv-adopt-header">
          <h2>Hi {playerName}! Choose a Friend</h2>
          <p>Tap any unicorn or magical pet to meet them!</p>
        </div>

        <div className="rv-starter-grid rv-starter-grid-6">
          {STARTER_ANIMAL_IDS.map((id) => {
            const preset = ANIMAL_PRESETS[id];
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
                <span className="rv-starter-tag">{preset.speciesLabel}</span>
              </button>
            );
          })}
        </div>

        <div className="rv-name-row">
          <label className="rv-name-label" htmlFor="animal-name-input">
            Pet Name
          </label>
          <div className="rv-name-input-wrap">
            <input
              id="animal-name-input"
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
              aria-label="Pick a random pet name"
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
