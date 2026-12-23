import React, { useState } from 'react';
import type { AnimalId } from '@/data/types';
import {
  ANIMAL_PRESETS,
  pickRandomAnimalName,
  STARTER_ANIMAL_IDS,
} from '@/data/animals';
import { MonoIcon } from './Icons';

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

  const cleanName = name.trim() || ANIMAL_PRESETS[chosenId].defaultName;

  return (
    <div className="rv-overlay rv-adopt-screen">
      <div className="rv-scrim-top" />
      <div className="rv-hud-top">
        <button type="button" className="rv-icon-btn" onClick={onBack} aria-label="Back to Title">
          <MonoIcon name="back" size={22} />
        </button>
      </div>

      <section className="rv-glass-tray rv-adopt-tray" aria-label="Choose your companion">
        <header className="rv-tray-head">
          <span className="rv-eyebrow-dark">Hi {playerName}</span>
          <h2>Choose Your Friend</h2>
        </header>

        <div className="rv-starter-grid">
          {STARTER_ANIMAL_IDS.map((id) => {
            const preset = ANIMAL_PRESETS[id];
            const active = chosenId === id;
            return (
              <button
                key={id}
                type="button"
                className={`rv-starter-item ${active ? 'is-active' : ''}`}
                onClick={() => handleSelect(id)}
              >
                <span
                  className="rv-swatch-orb"
                  style={{
                    background: `linear-gradient(135deg, ${preset.appearance.bodyColor} 0%, ${preset.appearance.manePrimary} 60%, ${preset.appearance.maneSecondary} 100%)`,
                  }}
                />
                <strong>{preset.defaultName}</strong>
                <small>{preset.speciesLabel}</small>
              </button>
            );
          })}
        </div>

        <div className="rv-name-row">
          <input
            id="animal-name-input"
            type="text"
            maxLength={18}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Name"
            aria-label="Companion name"
            className="rv-name-input"
          />
          <button
            type="button"
            className="rv-icon-btn is-dark"
            onClick={() => setName(pickRandomAnimalName(name))}
            aria-label="Random name"
          >
            <MonoIcon name="dice" size={20} />
          </button>
        </div>

        <button
          type="button"
          className="rv-cta-primary rv-cta-full"
          onClick={() => onConfirmAdopt(chosenId, cleanName)}
        >
          <MonoIcon name="play" size={20} />
          <span>Adopt {cleanName}</span>
        </button>
      </section>
    </div>
  );
};
