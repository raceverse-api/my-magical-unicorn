import React, { useState } from 'react';
import type { AalsmeerProgress, GardenFlowerType, SavedBouquet } from '@/data/types';
import { audioEngine } from '@/game/systems/audioEngine';
import { MonoIcon, type MonoIconName } from './Icons';

interface AalsmeerOverlayProps {
  animalName: string;
  stars: number;
  progress: AalsmeerProgress;
  onUpdateAalsmeer: (
    next: AalsmeerProgress,
    gainedStars: number,
    equipFlowerCrown?: boolean,
  ) => void;
  onBack: () => void;
}

type AalsmeerActivity = 'hub' | 'picking' | 'bouquet' | 'canal' | 'greenhouse' | 'festival';

const TULIP_COLORS = [
  { id: 'pink', label: 'Pink Tulip', color: '#ff7eb6' },
  { id: 'gold', label: 'Gold Tulip', color: '#ffc645' },
  { id: 'lavender', label: 'Lilac Tulip', color: '#b992ff' },
  { id: 'coral', label: 'Coral Tulip', color: '#ff7c66' },
];

const ACTIVITIES: Array<{ id: AalsmeerActivity; label: string; icon: MonoIconName }> = [
  { id: 'picking', label: 'Pick Flowers', icon: 'tulip' },
  { id: 'bouquet', label: 'Bouquets', icon: 'bow' },
  { id: 'canal', label: 'Canal Boat', icon: 'boat' },
  { id: 'greenhouse', label: 'Greenhouse', icon: 'flower' },
  { id: 'festival', label: 'Festival', icon: 'crown' },
];

export const AalsmeerOverlay: React.FC<AalsmeerOverlayProps> = ({
  animalName,
  stars,
  progress,
  onUpdateAalsmeer,
  onBack,
}) => {
  const [activity, setActivity] = useState<AalsmeerActivity>('picking');
  const [status, setStatus] = useState('Welcome to Magical Aalsmeer Flower Village!');

  // 1. Flower Picking state
  const [fieldTulips, setFieldTulips] = useState(() =>
    Array.from({ length: 6 }, (_, i) => ({
      id: i,
      color: TULIP_COLORS[i % TULIP_COLORS.length].color,
      picked: false,
    })),
  );

  // 2. Bouquet Studio state
  const [bouquetFlowers, setBouquetFlowers] = useState<string[]>(['#ff7eb6', '#ffc645', '#b992ff']);
  const [wrapColor, setWrapColor] = useState('#ffe5f1');
  const [ribbonColor, setRibbonColor] = useState('#ff5c97');

  // 3. Canal Boat Adventure state
  const [boatLane, setBoatLane] = useState<0 | 1 | 2>(1);
  const [canalStep, setCanalStep] = useState(0);

  // 5. Festival Parade state
  const [paradeActive, setParadeActive] = useState(false);

  const handlePickTulip = (id: number) => {
    audioEngine.playBubblePop();
    const updated = fieldTulips.map((t) => (t.id === id ? { ...t, picked: true } : t));
    const allPicked = updated.every((t) => t.picked);
    if (allPicked) {
      window.dispatchEvent(new CustomEvent('rv:dest-action', { detail: { type: 'celebrate' } }));
      setStatus('Basket full of Dutch tulips! +3 Stars!');
      onUpdateAalsmeer(
        { ...progress, pickedFlowers: progress.pickedFlowers + 1 },
        3,
      );
      window.setTimeout(() => {
        setFieldTulips(updated.map((t) => ({ ...t, picked: false })));
      }, 900);
    } else {
      setFieldTulips(updated);
      setStatus(`Picked a tulip! Total: ${progress.pickedFlowers + 1}`);
      onUpdateAalsmeer({ ...progress, pickedFlowers: progress.pickedFlowers + 1 }, 0);
    }
  };

  const handleSaveBouquet = () => {
    const bouquet: SavedBouquet = {
      id: `bq-${Date.now()}`,
      flowers: [...bouquetFlowers],
      wrapColor,
      ribbonColor,
      createdAt: Date.now(),
    };
    window.dispatchEvent(new CustomEvent('rv:dest-action', { detail: { type: 'celebrate' } }));
    setStatus('Saved your Aalsmeer bouquet! +3 Stars!');
    onUpdateAalsmeer(
      { ...progress, savedBouquets: [bouquet, ...progress.savedBouquets].slice(0, 12) },
      3,
    );
  };

  const handleSteerCanal = (lane: 0 | 1 | 2) => {
    audioEngine.playWaterSplash();
    setBoatLane(lane);
    const nextStep = canalStep + 1;
    if (nextStep >= 5) {
      setCanalStep(0);
      window.dispatchEvent(new CustomEvent('rv:dest-action', { detail: { type: 'celebrate' } }));
      setStatus('Canal boat reached the windmill bridge! +5 Stars!');
      onUpdateAalsmeer(
        { ...progress, canalCompletedCount: progress.canalCompletedCount + 1 },
        5,
      );
    } else {
      setCanalStep(nextStep);
      setStatus(`Gliding past Aalsmeer canals... (${nextStep}/5 bridges)`);
    }
  };

  const handleGreenhousePlot = (idx: number) => {
    const nextPlots = progress.greenhousePlots.map((p) => ({ ...p }));
    const plot = nextPlots[idx];
    const seedOrder: GardenFlowerType[] = ['rainbow', 'moon', 'star', 'crystal'];

    if (!plot.flowerType) {
      nextPlots[idx] = { id: idx, flowerType: seedOrder[idx % 4], stage: 1 };
      setStatus('Planted a rare Dutch tulip bulb!');
      onUpdateAalsmeer({ ...progress, greenhousePlots: nextPlots }, 0);
    } else if (plot.stage < 3) {
      nextPlots[idx] = { ...plot, stage: plot.stage + 1 };
      audioEngine.playWaterSplash();
      setStatus(nextPlots[idx].stage === 3 ? 'Greenhouse tulip bloomed! Tap to harvest!' : 'Watered!');
      onUpdateAalsmeer({ ...progress, greenhousePlots: nextPlots }, 0);
    } else {
      nextPlots[idx] = { id: idx, flowerType: null, stage: 0 };
      window.dispatchEvent(new CustomEvent('rv:dest-action', { detail: { type: 'celebrate' } }));
      setStatus('Harvested a magical Greenhouse Tulip! +3 Stars!');
      onUpdateAalsmeer({ ...progress, greenhousePlots: nextPlots }, 3);
    }
  };

  const handleStartFestival = () => {
    setParadeActive(true);
    window.dispatchEvent(new CustomEvent('rv:dest-action', { detail: { type: 'celebrate' } }));
    setStatus(`${animalName} shines in the Aalsmeer Flower Parade! +6 Stars!`);
    onUpdateAalsmeer(
      { ...progress, festivalCount: progress.festivalCount + 1 },
      6,
      true,
    );
    window.setTimeout(() => setParadeActive(false), 2200);
  };

  return (
    <div className="rv-overlay rv-aalsmeer-screen">
      <div className="rv-scrim-top" />

      <header className="rv-spa-header">
        <div className="rv-spa-title-block">
          <button type="button" className="rv-icon-btn" onClick={onBack} aria-label="Back to Valley">
            <MonoIcon name="back" size={22} />
          </button>
          <div className="rv-spa-title-meta">
            <span className="rv-spa-level-tag">Magical Aalsmeer</span>
            <span className="rv-spa-level-name">Flower Village</span>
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

      {/* Right-side compact translucent glass activity stage */}
      <aside className="rv-glass-tray rv-aalsmeer-tray" aria-label="Aalsmeer activities">
        {activity === 'picking' && (
          <div className="rv-custom-stack">
            <p className="rv-tray-label">Flower Picking · {progress.pickedFlowers} Collected</p>
            <div className="rv-tulip-grid">
              {fieldTulips.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  disabled={t.picked}
                  className={`rv-tulip-btn ${t.picked ? 'is-picked' : ''}`}
                  style={{ ['--tulip-color' as string]: t.color }}
                  onClick={() => handlePickTulip(t.id)}
                  aria-label="Pick Dutch tulip"
                >
                  <MonoIcon name="tulip" size={26} />
                </button>
              ))}
            </div>
          </div>
        )}

        {activity === 'bouquet' && (
          <div className="rv-custom-stack">
            <p className="rv-tray-label">Bouquet Studio · {progress.savedBouquets.length} Saved</p>
            <div className="rv-bouquet-preview" style={{ background: wrapColor, borderColor: ribbonColor }}>
              {bouquetFlowers.map((c, idx) => (
                <span key={idx} className="rv-bouquet-bloom" style={{ color: c }}>
                  <MonoIcon name="tulip" size={28} />
                </span>
              ))}
            </div>
            <div className="rv-swatch-strip">
              {TULIP_COLORS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className="rv-swatch-orb"
                  style={{ background: c.color }}
                  aria-label={`Add ${c.label}`}
                  onClick={() => setBouquetFlowers((prev) => [...prev.slice(-4), c.color])}
                />
              ))}
              {['#ffe5f1', '#e8f7ff', '#fff4d6'].map((w) => (
                <button
                  key={w}
                  type="button"
                  className={`rv-swatch-orb ${wrapColor === w ? 'is-active' : ''}`}
                  style={{ background: w }}
                  aria-label="Wrap color"
                  onClick={() => setWrapColor(w)}
                />
              ))}
              {['#ff5c97', '#7c5ce6', '#ffc645'].map((r) => (
                <button
                  key={r}
                  type="button"
                  className={`rv-swatch-orb ${ribbonColor === r ? 'is-active' : ''}`}
                  style={{ background: r }}
                  aria-label="Ribbon color"
                  onClick={() => setRibbonColor(r)}
                />
              ))}
            </div>
            <button type="button" className="rv-cta-primary rv-cta-full" onClick={handleSaveBouquet}>
              <MonoIcon name="sparkles" size={18} />
              <span>Save Bouquet</span>
            </button>
          </div>
        )}

        {activity === 'canal' && (
          <div className="rv-custom-stack">
            <p className="rv-tray-label">
              Canal Boat Adventure · {progress.canalCompletedCount} Trips
            </p>
            <div className="rv-canal-lanes">
              {([0, 1, 2] as const).map((lane) => (
                <button
                  key={lane}
                  type="button"
                  className={`rv-canal-lane ${boatLane === lane ? 'is-boat' : ''}`}
                  onClick={() => handleSteerCanal(lane)}
                >
                  <MonoIcon name={boatLane === lane ? 'boat' : 'tulip'} size={26} />
                  <span>{lane === 0 ? 'Left' : lane === 1 ? 'Bridge' : 'Windmill'}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {activity === 'greenhouse' && (
          <div className="rv-custom-stack">
            <p className="rv-tray-label">Greenhouse Magic</p>
            <div className="rv-garden-plots">
              {progress.greenhousePlots.map((plot, idx) => (
                <button
                  key={plot.id}
                  type="button"
                  className={`rv-garden-plot stage-${plot.stage}`}
                  onClick={() => handleGreenhousePlot(idx)}
                >
                  <MonoIcon
                    name={plot.stage === 0 ? 'leaf' : plot.stage < 3 ? 'droplet' : 'tulip'}
                    size={24}
                  />
                  <span className="rv-plot-label">
                    {plot.stage === 0 ? 'Plant' : plot.stage < 3 ? 'Water' : 'Harvest'}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {activity === 'festival' && (
          <div className="rv-custom-stack">
            <p className="rv-tray-label">Flower Festival · {progress.festivalCount} Parades</p>
            <button
              type="button"
              className="rv-cta-primary rv-cta-full"
              onClick={handleStartFestival}
            >
              <MonoIcon name="crown" size={20} />
              <span>{paradeActive ? 'Parade Sparkles!' : 'Wear Crown & Parade'}</span>
            </button>
          </div>
        )}
      </aside>

      {/* Bottom Monochrome Activity Switcher Capsule */}
      <nav className="rv-spa-capsule" aria-label="Aalsmeer activities">
        {ACTIVITIES.map((a) => (
          <button
            key={a.id}
            type="button"
            className={`rv-tool-item ${activity === a.id ? 'is-active' : ''}`}
            onClick={() => {
              audioEngine.playButtonPop();
              setActivity(a.id);
            }}
            aria-label={a.label}
            title={a.label}
          >
            <MonoIcon name={a.icon} size={22} />
          </button>
        ))}
      </nav>
    </div>
  );
};
