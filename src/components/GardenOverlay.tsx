import React, { useState } from 'react';
import type { GardenFlowerType, GardenPlotState } from '@/data/types';
import { MonoIcon } from './Icons';

interface GardenOverlayProps {
  plots: GardenPlotState[];
  petals: number;
  stars: number;
  onUpdatePlots: (next: GardenPlotState[], gainedPetals: number, gainedStars: number) => void;
  onBack: () => void;
}

const FLOWER_META: Record<GardenFlowerType, { label: string; color: string }> = {
  rainbow: { label: 'Rainbow Flower', color: '#ff70a6' },
  moon: { label: 'Moon Flower', color: '#9c82ff' },
  star: { label: 'Star Blossom', color: '#ffc645' },
  crystal: { label: 'Crystal Rose', color: '#46c8e8' },
};

const SEED_TYPES: GardenFlowerType[] = ['rainbow', 'moon', 'star', 'crystal'];

export const GardenOverlay: React.FC<GardenOverlayProps> = ({
  plots,
  petals,
  stars,
  onUpdatePlots,
  onBack,
}) => {
  const [selectedSeed, setSelectedSeed] = useState<GardenFlowerType>('rainbow');
  const [status, setStatus] = useState('Tap a plot to plant, water, and harvest!');

  const handlePlotTap = (plotIndex: number) => {
    const plot = plots[plotIndex];
    const next = plots.map((p) => ({ ...p }));

    if (!plot.flowerType) {
      next[plotIndex] = { id: plotIndex, flowerType: selectedSeed, stage: 1 };
      setStatus(`Planted a ${FLOWER_META[selectedSeed].label}! Tap to water.`);
      onUpdatePlots(next, 0, 0);
      return;
    }

    if (plot.stage < 3) {
      next[plotIndex] = { ...plot, stage: plot.stage + 1 };
      window.dispatchEvent(new CustomEvent('rv:dest-action', { detail: { type: 'water' } }));
      setStatus(
        next[plotIndex].stage === 3
          ? `${FLOWER_META[plot.flowerType].label} bloomed! Tap to collect petals!`
          : 'Growing taller! Water once more!',
      );
      onUpdatePlots(next, 0, 0);
      return;
    }

    // Harvest full bloom!
    next[plotIndex] = { id: plotIndex, flowerType: null, stage: 0 };
    window.dispatchEvent(new CustomEvent('rv:dest-action', { detail: { type: 'celebrate' } }));
    setStatus('Collected +3 Magic Petals and +2 Stars!');
    onUpdatePlots(next, 3, 2);
  };

  return (
    <div className="rv-overlay rv-garden-screen">
      <div className="rv-scrim-top" />

      <header className="rv-spa-header">
        <div className="rv-spa-title-block">
          <button type="button" className="rv-icon-btn" onClick={onBack} aria-label="Back to Valley">
            <MonoIcon name="back" size={22} />
          </button>
          <div className="rv-spa-title-meta">
            <span className="rv-spa-level-tag">Magic Garden</span>
            <span className="rv-spa-level-name">{petals} Petals</span>
          </div>
        </div>

        <div className="rv-spa-objective-cluster">
          <span className="rv-spa-objective-text">{status}</span>
        </div>

        <div className="rv-spa-right">
          <div className="rv-star-counter">
            <MonoIcon name="star-solid" size={18} />
            <span>{stars}</span>
          </div>
        </div>
      </header>

      <aside className="rv-glass-tray rv-garden-tray" aria-label="Magic garden flower beds">
        <div className="rv-garden-plots">
          {plots.map((plot, idx) => {
            const meta = plot.flowerType ? FLOWER_META[plot.flowerType] : null;
            return (
              <button
                key={plot.id}
                type="button"
                className={`rv-garden-plot stage-${plot.stage}`}
                style={{ ['--flower-color' as string]: meta?.color ?? '#8b6e56' }}
                onClick={() => handlePlotTap(idx)}
              >
                <span className="rv-plot-visual">
                  <MonoIcon
                    name={plot.stage === 0 ? 'leaf' : plot.stage < 3 ? 'droplet' : 'flower'}
                    size={plot.stage === 3 ? 30 : 22}
                  />
                </span>
                <span className="rv-plot-label">
                  {!meta
                    ? 'Plant'
                    : plot.stage === 1
                      ? 'Water'
                      : plot.stage === 2
                        ? 'Bloom'
                        : 'Harvest!'}
                </span>
              </button>
            );
          })}
        </div>

        <div className="rv-seed-bar">
          {SEED_TYPES.map((seed) => (
            <button
              key={seed}
              type="button"
              className={`rv-opt-btn ${selectedSeed === seed ? 'is-active' : ''}`}
              onClick={() => setSelectedSeed(seed)}
            >
              <span
                className="rv-seed-dot"
                style={{ background: FLOWER_META[seed].color }}
              />
              {FLOWER_META[seed].label.split(' ')[0]}
            </button>
          ))}
        </div>
      </aside>
    </div>
  );
};
