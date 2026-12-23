import React, { useState } from 'react';
import type { AnimalAppearance, AnimalId } from '@/data/types';
import {
  ALL_ANIMAL_IDS,
  ANIMAL_PRESETS,
  BODY_COLOR_SWATCHES,
  cloneAnimalAppearance,
  EYE_COLOR_SWATCHES,
  HAIR_ACCESSORY_OPTIONS,
  HAIRSTYLE_OPTIONS,
  HORN_COLOR_SWATCHES,
  HORN_DECORATION_OPTIONS,
  MANE_COLOR_SWATCHES,
  NECK_ACCESSORY_OPTIONS,
  TAIL_STYLE_OPTIONS,
} from '@/data/animals';
import { BackIcon, StarIcon } from './Icons';

interface SalonOverlayProps {
  selectedAnimalId: AnimalId;
  unlockedAnimals: AnimalId[];
  animalNames: Record<AnimalId, string>;
  appearance: AnimalAppearance;
  stars: number;
  onSelectAnimal: (id: AnimalId) => void;
  onUnlockAnimal: (id: AnimalId) => void;
  onUpdateAppearance: (next: AnimalAppearance) => void;
  onBack: () => void;
}

type SalonTab = 'pets' | 'colors' | 'styles' | 'accessories';

export const SalonOverlay: React.FC<SalonOverlayProps> = ({
  selectedAnimalId,
  unlockedAnimals,
  animalNames,
  appearance,
  stars,
  onSelectAnimal,
  onUnlockAnimal,
  onUpdateAppearance,
  onBack,
}) => {
  const [tab, setTab] = useState<SalonTab>('pets');
  const activePreset = ANIMAL_PRESETS[selectedAnimalId];

  const patch = (partial: Partial<AnimalAppearance>) => {
    onUpdateAppearance({ ...appearance, ...partial });
  };

  return (
    <div className="rv-overlay rv-salon-overlay">
      <div className="rv-hud-bar">
        <button type="button" className="rv-pill-btn" onClick={onBack}>
          <BackIcon size={22} />
          <span>Rainbow Valley</span>
        </button>
        <div className="rv-spa-title-chip">
          <strong>{animalNames[selectedAnimalId]}&apos;s Beauty Salon</strong>
          <span>{activePreset.speciesLabel} · {activePreset.tagline}</span>
        </div>
        <div className="rv-star-pill">
          <StarIcon size={22} />
          <span>{stars}</span>
        </div>
      </div>

      <aside className="rv-salon-panel" aria-label="Animal customization panel">
        <div className="rv-salon-tabs" role="tablist">
          {(
            [
              ['pets', 'Animals'],
              ['colors', 'Colors'],
              ['styles', 'Mane & Tail'],
              ['accessories', 'Dress Up'],
            ] as Array<[SalonTab, string]>
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              className={`rv-salon-tab ${tab === id ? 'is-active' : ''}`}
              onClick={() => setTab(id)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="rv-salon-body">
          {tab === 'pets' && (
            <div className="rv-pet-collection-grid">
              {ALL_ANIMAL_IDS.map((id) => {
                const preset = ANIMAL_PRESETS[id];
                const unlocked = unlockedAnimals.includes(id);
                const active = selectedAnimalId === id;
                const canAfford = stars >= preset.unlockCostStars;
                return (
                  <button
                    key={id}
                    type="button"
                    className={`rv-pet-tile ${active ? 'is-active' : ''} ${!unlocked ? 'is-locked' : ''}`}
                    onClick={() => {
                      if (unlocked) onSelectAnimal(id);
                      else if (canAfford) onUnlockAnimal(id);
                    }}
                  >
                    <span
                      className="rv-swatch-ring"
                      style={{
                        background: `linear-gradient(135deg, ${preset.appearance.bodyColor} 0%, ${preset.appearance.manePrimary} 60%, ${preset.appearance.maneSecondary} 100%)`,
                      }}
                    />
                    <strong>{animalNames[id]}</strong>
                    <small>{preset.speciesLabel}</small>
                    {!unlocked && (
                      <span className="rv-unlock-chip">
                        <StarIcon size={14} /> {preset.unlockCostStars}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {tab === 'colors' && (
            <div className="rv-custom-groups">
              <div>
                <h4>Body Color</h4>
                <div className="rv-swatch-row">
                  {BODY_COLOR_SWATCHES.map((s) => (
                    <button
                      key={s.label}
                      type="button"
                      className={`rv-color-dot ${appearance.bodyColor === s.body ? 'is-active' : ''}`}
                      style={{ background: s.body }}
                      title={s.label}
                      aria-label={`Body color ${s.label}`}
                      onClick={() => patch({ bodyColor: s.body, bodyShadeColor: s.shade })}
                    />
                  ))}
                </div>
              </div>

              <div>
                <h4>Mane / Accent Color</h4>
                <div className="rv-swatch-row">
                  {MANE_COLOR_SWATCHES.map((s) => (
                    <button
                      key={s.label}
                      type="button"
                      className={`rv-color-dot ${appearance.manePrimary === s.primary ? 'is-active' : ''}`}
                      style={{
                        background: `linear-gradient(135deg, ${s.primary}, ${s.secondary})`,
                      }}
                      title={s.label}
                      aria-label={`Mane color ${s.label}`}
                      onClick={() =>
                        patch({
                          manePrimary: s.primary,
                          maneSecondary: s.secondary,
                          maneAccent: s.accent,
                          tailPrimary: s.primary,
                          tailSecondary: s.secondary,
                        })
                      }
                    />
                  ))}
                </div>
              </div>

              <div>
                <h4>Eye Color</h4>
                <div className="rv-swatch-row">
                  {EYE_COLOR_SWATCHES.map((s) => (
                    <button
                      key={s.label}
                      type="button"
                      className={`rv-color-dot ${appearance.eyeColor === s.color ? 'is-active' : ''}`}
                      style={{ background: s.color }}
                      title={s.label}
                      aria-label={`Eye color ${s.label}`}
                      onClick={() => patch({ eyeColor: s.color })}
                    />
                  ))}
                </div>
              </div>

              <div>
                <h4>Horn / Gem Color</h4>
                <div className="rv-swatch-row">
                  {HORN_COLOR_SWATCHES.map((s) => (
                    <button
                      key={s.label}
                      type="button"
                      className={`rv-color-dot ${appearance.hornColor === s.color ? 'is-active' : ''}`}
                      style={{ background: s.color }}
                      title={s.label}
                      aria-label={`Horn color ${s.label}`}
                      onClick={() => patch({ hornColor: s.color, hornGlow: s.glow })}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'styles' && (
            <div className="rv-custom-groups">
              <div>
                <h4>Mane Style</h4>
                <div className="rv-chip-grid">
                  {HAIRSTYLE_OPTIONS.map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      className={`rv-option-chip ${appearance.hairstyle === o.id ? 'is-active' : ''}`}
                      onClick={() => patch({ hairstyle: o.id })}
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h4>Tail Style</h4>
                <div className="rv-chip-grid">
                  {TAIL_STYLE_OPTIONS.map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      className={`rv-option-chip ${appearance.tailStyle === o.id ? 'is-active' : ''}`}
                      onClick={() => patch({ tailStyle: o.id })}
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'accessories' && (
            <div className="rv-custom-groups">
              <div>
                <h4>Bows &amp; Flowers</h4>
                <div className="rv-chip-grid">
                  {HAIR_ACCESSORY_OPTIONS.map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      className={`rv-option-chip ${appearance.hairAccessory === o.id ? 'is-active' : ''}`}
                      onClick={() => patch({ hairAccessory: o.id })}
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h4>Necklace &amp; Ribbons</h4>
                <div className="rv-chip-grid">
                  {NECK_ACCESSORY_OPTIONS.map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      className={`rv-option-chip ${appearance.neckAccessory === o.id ? 'is-active' : ''}`}
                      onClick={() => patch({ neckAccessory: o.id })}
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h4>Horn &amp; Sparkle Charm</h4>
                <div className="rv-chip-grid">
                  {HORN_DECORATION_OPTIONS.map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      className={`rv-option-chip ${appearance.hornDecoration === o.id ? 'is-active' : ''}`}
                      onClick={() => patch({ hornDecoration: o.id })}
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="rv-salon-footer">
          <button
            type="button"
            className="rv-secondary-btn"
            onClick={() => onUpdateAppearance(cloneAnimalAppearance(selectedAnimalId))}
          >
            Reset to Original
          </button>
        </div>
      </aside>
    </div>
  );
};
