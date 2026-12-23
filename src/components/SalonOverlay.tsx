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
import { audioEngine } from '@/game/systems/audioEngine';
import { MonoIcon, type MonoIconName } from './Icons';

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

const SALON_TABS: Array<{ id: SalonTab; icon: MonoIconName; label: string }> = [
  { id: 'pets', icon: 'paw', label: 'Animals' },
  { id: 'colors', icon: 'palette', label: 'Colors' },
  { id: 'styles', icon: 'brush', label: 'Styles' },
  { id: 'accessories', icon: 'bow', label: 'Dress Up' },
];

/**
 * Approved Modern Beauty Salon:
 * Full-body animated animal commands the left/center stage; compact bottom-right
 * frosted glass tray uses monochrome category icons and tactile swatches.
 */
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
  const [tab, setTab] = useState<SalonTab>('colors');
  const [lockedNotice, setLockedNotice] = useState<{
    name: string;
    requiredStars: number;
    neededStars: number;
  } | null>(null);

  const patch = (partial: Partial<AnimalAppearance>) => {
    onUpdateAppearance({ ...appearance, ...partial });
  };

  return (
    <div className="rv-overlay rv-salon-screen">
      <div className="rv-scrim-top" />

      <div className="rv-hud-top">
        <div className="rv-spa-title-block">
          <button type="button" className="rv-icon-btn" onClick={onBack} aria-label="Back to Valley">
            <MonoIcon name="back" size={22} />
          </button>
          <div className="rv-spa-title-meta">
            <span className="rv-spa-level-tag">Beauty Salon</span>
            <span className="rv-spa-level-name">{animalNames[selectedAnimalId]}</span>
          </div>
        </div>

        <div className="rv-hud-group">
          <div className="rv-star-counter">
            <MonoIcon name="star-solid" size={18} />
            <span>{stars}</span>
          </div>
          <button
            type="button"
            className="rv-icon-btn"
            onClick={() => onUpdateAppearance(cloneAnimalAppearance(selectedAnimalId))}
            aria-label="Reset to original look"
            title="Reset to Original"
          >
            <MonoIcon name="replay" size={20} />
          </button>
        </div>
      </div>

      <aside className="rv-glass-tray rv-salon-tray" aria-label="Customization">
        <div className="rv-salon-cat-strip" role="tablist">
          {SALON_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              aria-label={t.label}
              title={t.label}
              className={`rv-salon-cat-btn ${tab === t.id ? 'is-active' : ''}`}
              onClick={() => {
                setTab(t.id);
                setLockedNotice(null);
              }}
            >
              <MonoIcon name={t.icon} size={20} />
            </button>
          ))}
        </div>

        <div className="rv-salon-scroll">
          {tab === 'pets' && (
            <div className="rv-custom-stack">
              {lockedNotice && (
                <div className="rv-locked-feedback" role="status" aria-live="polite">
                  <MonoIcon name="lock" size={16} />
                  <span>
                    <strong>{lockedNotice.name}</strong> needs {lockedNotice.requiredStars} ★ — earn{' '}
                    <strong>{lockedNotice.neededStars} more ★</strong> to unlock!
                  </span>
                </div>
              )}
              <div className="rv-pet-strip">
                {ALL_ANIMAL_IDS.map((id) => {
                  const preset = ANIMAL_PRESETS[id];
                  const unlocked = unlockedAnimals.includes(id);
                  const active = selectedAnimalId === id;
                  const canAfford = stars >= preset.unlockCostStars;
                  return (
                    <button
                      key={id}
                      type="button"
                      className={`rv-pet-chip ${active ? 'is-active' : ''} ${!unlocked ? 'is-locked' : ''}`}
                      onClick={() => {
                        if (unlocked) {
                          setLockedNotice(null);
                          onSelectAnimal(id);
                        } else if (canAfford) {
                          setLockedNotice(null);
                          onUnlockAnimal(id);
                        } else {
                          audioEngine.playButtonPop();
                          setLockedNotice({
                            name: animalNames[id],
                            requiredStars: preset.unlockCostStars,
                            neededStars: preset.unlockCostStars - stars,
                          });
                        }
                      }}
                    >
                      <span
                        className="rv-swatch-orb"
                        style={{
                          background: `linear-gradient(135deg, ${preset.appearance.bodyColor} 0%, ${preset.appearance.manePrimary} 60%, ${preset.appearance.maneSecondary} 100%)`,
                        }}
                      />
                      <strong>{animalNames[id]}</strong>
                      <small>{unlocked ? preset.speciesLabel : `${preset.unlockCostStars} ★`}</small>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'colors' && (
            <div className="rv-custom-stack">
              <div>
                <p className="rv-tray-label">Coat</p>
                <div className="rv-swatch-strip">
                  {BODY_COLOR_SWATCHES.map((s) => (
                    <button
                      key={s.label}
                      type="button"
                      className={`rv-swatch-orb ${appearance.bodyColor === s.body ? 'is-active' : ''}`}
                      style={{ background: s.body }}
                      aria-label={`Coat ${s.label}`}
                      onClick={() => patch({ bodyColor: s.body, bodyShadeColor: s.shade })}
                    />
                  ))}
                </div>
              </div>

              <div>
                <p className="rv-tray-label">Mane &amp; Tail</p>
                <div className="rv-swatch-strip">
                  {MANE_COLOR_SWATCHES.map((s) => (
                    <button
                      key={s.label}
                      type="button"
                      className={`rv-swatch-orb ${appearance.manePrimary === s.primary ? 'is-active' : ''}`}
                      style={{ background: `linear-gradient(135deg, ${s.primary}, ${s.secondary})` }}
                      aria-label={`Mane ${s.label}`}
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
                <p className="rv-tray-label">Eyes &amp; Horn</p>
                <div className="rv-swatch-strip">
                  {EYE_COLOR_SWATCHES.map((s) => (
                    <button
                      key={s.label}
                      type="button"
                      className={`rv-swatch-orb ${appearance.eyeColor === s.color ? 'is-active' : ''}`}
                      style={{ background: s.color }}
                      aria-label={`Eyes ${s.label}`}
                      onClick={() => patch({ eyeColor: s.color })}
                    />
                  ))}
                  {HORN_COLOR_SWATCHES.slice(0, 3).map((s) => (
                    <button
                      key={s.label}
                      type="button"
                      className={`rv-swatch-orb ${appearance.hornColor === s.color ? 'is-active' : ''}`}
                      style={{ background: s.color }}
                      aria-label={`Horn ${s.label}`}
                      onClick={() => patch({ hornColor: s.color, hornGlow: s.glow })}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'styles' && (
            <div className="rv-custom-stack">
              <div>
                <p className="rv-tray-label">Mane Style</p>
                <div className="rv-option-row">
                  {HAIRSTYLE_OPTIONS.map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      className={`rv-opt-btn ${appearance.hairstyle === o.id ? 'is-active' : ''}`}
                      onClick={() => patch({ hairstyle: o.id })}
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="rv-tray-label">Tail Style</p>
                <div className="rv-option-row">
                  {TAIL_STYLE_OPTIONS.map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      className={`rv-opt-btn ${appearance.tailStyle === o.id ? 'is-active' : ''}`}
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
            <div className="rv-custom-stack">
              <div>
                <p className="rv-tray-label">Headwear</p>
                <div className="rv-option-row">
                  {HAIR_ACCESSORY_OPTIONS.map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      className={`rv-opt-btn ${appearance.hairAccessory === o.id ? 'is-active' : ''}`}
                      onClick={() => patch({ hairAccessory: o.id })}
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="rv-tray-label">Necklace &amp; Horn</p>
                <div className="rv-option-row">
                  {NECK_ACCESSORY_OPTIONS.map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      className={`rv-opt-btn ${appearance.neckAccessory === o.id ? 'is-active' : ''}`}
                      onClick={() => patch({ neckAccessory: o.id })}
                    >
                      {o.label}
                    </button>
                  ))}
                  {HORN_DECORATION_OPTIONS.filter((h) => h.id !== 'none').map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      className={`rv-opt-btn ${appearance.hornDecoration === o.id ? 'is-active' : ''}`}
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
      </aside>
    </div>
  );
};
