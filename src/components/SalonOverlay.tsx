import React, { useEffect, useMemo, useRef, useState } from 'react';
import type {
  AnimalAppearance,
  AnimalId,
  HairAccessoryId,
  HornDecorationId,
  NeckAccessoryId,
} from '@/data/types';
import {
  ALL_ANIMAL_IDS,
  ANIMAL_PRESETS,
  BODY_COLOR_SWATCHES,
  cloneAnimalAppearance,
  CLOVER_EAR_POSITION_OPTIONS,
  CLOVER_FUR_COLOR_SWATCHES,
  CLOVER_FUR_PATTERN_OPTIONS,
  CLOVER_TAIL_STYLE_OPTIONS,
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
import '@/styles/interactive-ux.css';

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

interface DraggingAccessory {
  slot: 'hair' | 'neck' | 'horn';
  id: string;
  label: string;
  thumbPath: string;
  x: number;
  y: number;
  overSnapZone: boolean;
}

const DRAG_START_THRESHOLD_PX = 10;

/**
 * V1.1 Beauty Salon:
 * - Species-aware customization tabs (never shows dead options that produce no visible effect)
 * - Full Clover the Bunny customization (4 ear positions, 6 fur colors, 5 fur patterns,
 *   3 bunny tail styles, and all illustrated accessories)
 * - Illustrated Accessory Gallery with real PNG thumbnails, Tap-to-Equip, AND
 *   Drag-to-Equip with magnetic snapping onto the character stage and safe cancellation.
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
  const [dragging, setDragging] = useState<DraggingAccessory | null>(null);
  const [snapToast, setSnapToast] = useState<string | null>(null);

  const dragOriginRef = useRef<{
    slot: 'hair' | 'neck' | 'horn';
    id: string;
    label: string;
    thumbPath: string;
    startX: number;
    startY: number;
    active: boolean;
  } | null>(null);
  const suppressNextClickRef = useRef(false);
  const snapToastTimerRef = useRef<number | null>(null);

  const species = ANIMAL_PRESETS[selectedAnimalId].species;
  const isUnicorn = species === 'unicorn';
  const isBunny = species === 'bunny';
  const isDragon = species === 'dragon';
  const hasStylesTab = isUnicorn || isBunny;

  const visibleTabs = useMemo<Array<{ id: SalonTab; icon: MonoIconName; label: string }>>(() => {
    const list: Array<{ id: SalonTab; icon: MonoIconName; label: string }> = [
      { id: 'pets', icon: 'paw', label: 'Animals' },
      { id: 'colors', icon: 'palette', label: 'Colors' },
    ];
    if (hasStylesTab) {
      list.push({ id: 'styles', icon: 'brush', label: isBunny ? 'Ears & Tail' : 'Styles' });
    }
    list.push({ id: 'accessories', icon: 'bow', label: 'Dress Up' });
    return list;
  }, [hasStylesTab, isBunny]);

  const effectiveTab: SalonTab =
    tab === 'styles' && !hasStylesTab ? 'colors' : tab;

  const patch = (partial: Partial<AnimalAppearance>) => {
    audioEngine.playButtonPop();
    onUpdateAppearance({ ...appearance, ...partial });
  };

  const showSnapFeedback = (label: string) => {
    setSnapToast(`Equipped ${label}!`);
    if (snapToastTimerRef.current !== null) {
      window.clearTimeout(snapToastTimerRef.current);
    }
    snapToastTimerRef.current = window.setTimeout(() => {
      setSnapToast(null);
      snapToastTimerRef.current = null;
    }, 1500);
  };

  const equipAccessory = (slot: 'hair' | 'neck' | 'horn', id: string, label?: string) => {
    if (slot === 'hair') {
      const next = (appearance.hairAccessory === id ? 'none' : id) as HairAccessoryId;
      patch({ hairAccessory: next });
      if (next !== 'none' && label) showSnapFeedback(label);
    } else if (slot === 'neck') {
      const next = (appearance.neckAccessory === id ? 'none' : id) as NeckAccessoryId;
      patch({ neckAccessory: next });
      if (next !== 'none' && label) showSnapFeedback(label);
    } else if (slot === 'horn' && isUnicorn) {
      const next = (appearance.hornDecoration === id ? 'none' : id) as HornDecorationId;
      patch({ hornDecoration: next });
      if (next !== 'none' && label) showSnapFeedback(label);
    }
  };

  const isInsideCharacterSnapZone = (clientX: number, clientY: number): boolean => {
    const w = typeof window !== 'undefined' ? window.innerWidth : 1280;
    const h = typeof window !== 'undefined' ? window.innerHeight : 800;
    return clientX >= 24 && clientX <= w * 0.62 && clientY >= 64 && clientY <= h - 36;
  };

  const handleGalleryPointerDown = (
    e: React.PointerEvent<HTMLButtonElement>,
    slot: 'hair' | 'neck' | 'horn',
    id: string,
    label: string,
    thumbPath: string,
  ) => {
    if (id === 'none') return;
    dragOriginRef.current = {
      slot,
      id,
      label,
      thumbPath,
      startX: e.clientX,
      startY: e.clientY,
      active: false,
    };
    suppressNextClickRef.current = false;
  };

  const appearanceRef = useRef(appearance);
  appearanceRef.current = appearance;
  const onUpdateAppearanceRef = useRef(onUpdateAppearance);
  onUpdateAppearanceRef.current = onUpdateAppearance;
  const isUnicornRef = useRef(isUnicorn);
  isUnicornRef.current = isUnicorn;

  useEffect(() => {
    const onWinMove = (e: PointerEvent) => {
      const origin = dragOriginRef.current;
      if (!origin) return;
      const dist = Math.hypot(e.clientX - origin.startX, e.clientY - origin.startY);
      if (!origin.active && dist >= DRAG_START_THRESHOLD_PX) {
        origin.active = true;
        suppressNextClickRef.current = true;
      }
      if (origin.active) {
        setDragging({
          slot: origin.slot,
          id: origin.id,
          label: origin.label,
          thumbPath: origin.thumbPath,
          x: e.clientX,
          y: e.clientY,
          overSnapZone: isInsideCharacterSnapZone(e.clientX, e.clientY),
        });
      }
    };

    const onWinUp = (e: PointerEvent) => {
      const origin = dragOriginRef.current;
      dragOriginRef.current = null;
      if (!origin) return;

      if (origin.active) {
        const snapped = isInsideCharacterSnapZone(e.clientX, e.clientY);
        setDragging(null);
        if (snapped) {
          audioEngine.playSparkleChime();
          const cur = appearanceRef.current;
          if (origin.slot === 'hair') {
            onUpdateAppearanceRef.current({ ...cur, hairAccessory: origin.id as HairAccessoryId });
          } else if (origin.slot === 'neck') {
            onUpdateAppearanceRef.current({ ...cur, neckAccessory: origin.id as NeckAccessoryId });
          } else if (origin.slot === 'horn' && isUnicornRef.current) {
            onUpdateAppearanceRef.current({ ...cur, hornDecoration: origin.id as HornDecorationId });
          }
          showSnapFeedback(origin.label);
        }
      }
    };

    const onWinCancel = () => {
      dragOriginRef.current = null;
      setDragging(null);
    };

    window.addEventListener('pointermove', onWinMove);
    window.addEventListener('pointerup', onWinUp);
    window.addEventListener('pointercancel', onWinCancel);
    return () => {
      window.removeEventListener('pointermove', onWinMove);
      window.removeEventListener('pointerup', onWinUp);
      window.removeEventListener('pointercancel', onWinCancel);
    };
  }, []);

  const coatSwatches = isBunny ? CLOVER_FUR_COLOR_SWATCHES : BODY_COLOR_SWATCHES;
  const activeEarPos = appearance.earPosition ?? 'upright-alert';
  const activeFurPattern = appearance.furPattern ?? 'solid';
  const activeBunnyTail = appearance.bunnyTailStyle ?? 'cotton-puff';

  return (
    <div className="rv-overlay rv-salon-screen">
      <div className="rv-scrim-top" />

      {/* Magnetic Character Drop Target during Accessory Drag */}
      {dragging && (
        <div
          className={`rv-salon-magnetic-zone ${dragging.overSnapZone ? 'is-snapping' : ''}`}
          aria-live="polite"
        >
          <span>
            {dragging.overSnapZone
              ? `Drop to wear ${dragging.label}!`
              : `Drag ${dragging.label} onto ${animalNames[selectedAnimalId]}`}
          </span>
        </div>
      )}

      {dragging && (
        <div
          className="rv-salon-drag-ghost"
          style={{ left: `${dragging.x}px`, top: `${dragging.y}px` }}
          aria-hidden="true"
        >
          <img src={dragging.thumbPath} alt="" />
        </div>
      )}

      {snapToast && (
        <div className="rv-salon-snap-toast" role="status" aria-live="polite">
          <MonoIcon name="sparkles" size={16} />
          <span>{snapToast}</span>
        </div>
      )}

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
          {visibleTabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={effectiveTab === t.id}
              aria-label={t.label}
              title={t.label}
              className={`rv-salon-cat-btn ${effectiveTab === t.id ? 'is-active' : ''}`}
              onClick={() => {
                setTab(t.id);
                setLockedNotice(null);
              }}
            >
              <MonoIcon name={t.icon} size={20} />
            </button>
          ))}
        </div>

        {effectiveTab === 'pets' && lockedNotice && (
          <div className="rv-locked-feedback" role="status" aria-live="polite">
            <MonoIcon name="lock" size={16} />
            <span>
              <strong>{lockedNotice.name}</strong> needs {lockedNotice.requiredStars} ★ — earn{' '}
              <strong>{lockedNotice.neededStars} more ★</strong> to unlock!
            </span>
          </div>
        )}

        <div className="rv-salon-scroll">
          {effectiveTab === 'pets' && (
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
          )}

          {effectiveTab === 'colors' && (
            <div className="rv-custom-stack">
              <div>
                <p className="rv-tray-label">{isBunny ? 'Bunny Fur Color' : 'Coat'}</p>
                <div className="rv-swatch-strip">
                  {coatSwatches.map((s) => (
                    <button
                      key={s.label}
                      type="button"
                      className={`rv-swatch-orb ${appearance.bodyColor === s.body ? 'is-active' : ''}`}
                      style={{ background: s.body }}
                      aria-label={`${isBunny ? 'Fur' : 'Coat'} ${s.label}`}
                      title={s.label}
                      onClick={() => patch({ bodyColor: s.body, bodyShadeColor: s.shade })}
                    />
                  ))}
                </div>
              </div>

              {isBunny && (
                <div>
                  <p className="rv-tray-label">Fur Pattern</p>
                  <div className="rv-option-row">
                    {CLOVER_FUR_PATTERN_OPTIONS.map((pat) => (
                      <button
                        key={pat.id}
                        type="button"
                        className={`rv-opt-btn rv-pattern-btn ${
                          activeFurPattern === pat.id ? 'is-active' : ''
                        }`}
                        onClick={() => patch({ furPattern: pat.id })}
                      >
                        <span className="rv-pattern-dot" style={{ background: pat.swatch }} />
                        <span>{pat.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {(isUnicorn || isDragon) && (
                <div>
                  <p className="rv-tray-label">{isDragon ? 'Wing Colors' : 'Mane & Tail'}</p>
                  <div className="rv-swatch-strip">
                    {MANE_COLOR_SWATCHES.map((s) => (
                      <button
                        key={s.label}
                        type="button"
                        className={`rv-swatch-orb ${appearance.manePrimary === s.primary ? 'is-active' : ''}`}
                        style={{ background: `linear-gradient(135deg, ${s.primary}, ${s.secondary})` }}
                        aria-label={`${isDragon ? 'Wings' : 'Mane'} ${s.label}`}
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
              )}

              <div>
                <p className="rv-tray-label">{isUnicorn ? 'Eyes & Horn' : 'Eye Color'}</p>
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
                  {isUnicorn &&
                    HORN_COLOR_SWATCHES.slice(0, 3).map((s) => (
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

          {effectiveTab === 'styles' && isBunny && (
            <div className="rv-custom-stack">
              <div>
                <p className="rv-tray-label">Bunny Ear Position</p>
                <div className="rv-option-row">
                  {CLOVER_EAR_POSITION_OPTIONS.map((ear) => (
                    <button
                      key={ear.id}
                      type="button"
                      className={`rv-opt-btn ${activeEarPos === ear.id ? 'is-active' : ''}`}
                      onClick={() => patch({ earPosition: ear.id })}
                    >
                      {ear.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="rv-tray-label">Bunny Tail Style</p>
                <div className="rv-option-row">
                  {CLOVER_TAIL_STYLE_OPTIONS.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      className={`rv-opt-btn ${activeBunnyTail === t.id ? 'is-active' : ''}`}
                      onClick={() => patch({ bunnyTailStyle: t.id })}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {effectiveTab === 'styles' && isUnicorn && (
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

          {effectiveTab === 'accessories' && (
            <div className="rv-custom-stack">
              <p className="rv-gallery-hint">Tap or drag an accessory onto {animalNames[selectedAnimalId]}!</p>

              <div>
                <p className="rv-tray-label">Headwear</p>
                <div className="rv-accessory-gallery">
                  {HAIR_ACCESSORY_OPTIONS.map((o) => {
                    const active = appearance.hairAccessory === o.id;
                    return (
                      <button
                        key={o.id}
                        type="button"
                        data-accessory-id={o.id}
                        className={`rv-acc-card ${active ? 'is-active' : ''}`}
                        onPointerDown={(e) =>
                          o.thumbPath && handleGalleryPointerDown(e, 'hair', o.id, o.label, o.thumbPath)
                        }
                        onClick={() => {
                          if (suppressNextClickRef.current) {
                            suppressNextClickRef.current = false;
                            return;
                          }
                          if (o.id === 'none') patch({ hairAccessory: 'none' });
                          else equipAccessory('hair', o.id, o.label);
                        }}
                      >
                        <span className="rv-acc-thumb">
                          {o.thumbPath ? (
                            <img src={o.thumbPath} alt={o.label} draggable={false} />
                          ) : (
                            <span className="rv-acc-none-mark">✕</span>
                          )}
                        </span>
                        <span className="rv-acc-name">{o.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="rv-tray-label">Neckwear &amp; Scarves</p>
                <div className="rv-accessory-gallery">
                  {NECK_ACCESSORY_OPTIONS.map((o) => {
                    const active = appearance.neckAccessory === o.id;
                    return (
                      <button
                        key={o.id}
                        type="button"
                        data-accessory-id={o.id}
                        className={`rv-acc-card ${active ? 'is-active' : ''}`}
                        onPointerDown={(e) =>
                          o.thumbPath && handleGalleryPointerDown(e, 'neck', o.id, o.label, o.thumbPath)
                        }
                        onClick={() => {
                          if (suppressNextClickRef.current) {
                            suppressNextClickRef.current = false;
                            return;
                          }
                          if (o.id === 'none') patch({ neckAccessory: 'none' });
                          else equipAccessory('neck', o.id, o.label);
                        }}
                      >
                        <span className="rv-acc-thumb">
                          {o.thumbPath ? (
                            <img src={o.thumbPath} alt={o.label} draggable={false} />
                          ) : (
                            <span className="rv-acc-none-mark">✕</span>
                          )}
                        </span>
                        <span className="rv-acc-name">{o.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {isUnicorn && (
                <div>
                  <p className="rv-tray-label">Horn Magic</p>
                  <div className="rv-accessory-gallery">
                    {HORN_DECORATION_OPTIONS.map((o) => {
                      const active = appearance.hornDecoration === o.id;
                      return (
                        <button
                          key={o.id}
                          type="button"
                          data-accessory-id={o.id}
                          className={`rv-acc-card ${active ? 'is-active' : ''}`}
                          onPointerDown={(e) =>
                            o.thumbPath && handleGalleryPointerDown(e, 'horn', o.id, o.label, o.thumbPath)
                          }
                          onClick={() => {
                            if (suppressNextClickRef.current) {
                              suppressNextClickRef.current = false;
                              return;
                            }
                            if (o.id === 'none') patch({ hornDecoration: 'none' });
                            else equipAccessory('horn', o.id, o.label);
                          }}
                        >
                          <span className="rv-acc-thumb">
                            {o.thumbPath ? (
                              <img src={o.thumbPath} alt={o.label} draggable={false} />
                            ) : (
                              <span className="rv-acc-none-mark">✕</span>
                            )}
                          </span>
                          <span className="rv-acc-name">{o.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
};
