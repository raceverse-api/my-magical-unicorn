import React, { useState } from 'react';
import type { CareIndicators } from '@/data/types';
import { MonoIcon, type MonoIconName } from './Icons';

interface StableOverlayProps {
  animalName: string;
  care: CareIndicators;
  stars: number;
  onCareAction: (kind: 'feed' | 'water' | 'pet' | 'sleep', itemLabel: string) => void;
  onBack: () => void;
}

const STABLE_ACTIONS: Array<{
  id: string;
  kind: 'feed' | 'water' | 'pet' | 'sleep';
  label: string;
  icon: MonoIconName;
}> = [
  { id: 'hay', kind: 'feed', label: 'Sweet Hay', icon: 'leaf' },
  { id: 'apple', kind: 'feed', label: 'Crisp Apple', icon: 'treat' },
  { id: 'berry', kind: 'feed', label: 'Magic Berry', icon: 'sparkles' },
  { id: 'water', kind: 'water', label: 'Water Bowl', icon: 'droplet' },
  { id: 'pet', kind: 'pet', label: 'Cuddle', icon: 'heart' },
  { id: 'sleep', kind: 'sleep', label: 'Cozy Nap', icon: 'moon' },
];

export const StableOverlay: React.FC<StableOverlayProps> = ({
  animalName,
  care,
  stars,
  onCareAction,
  onBack,
}) => {
  const [sleeping, setSleeping] = useState(false);
  const [feedback, setFeedback] = useState<string>(`Care for ${animalName}`);

  const handleAction = (item: (typeof STABLE_ACTIONS)[number]) => {
    if (item.kind === 'sleep') {
      const nextSleep = !sleeping;
      setSleeping(nextSleep);
      window.dispatchEvent(
        new CustomEvent('rv:dest-action', { detail: { type: nextSleep ? 'sleep' : 'wake' } }),
      );
      setFeedback(nextSleep ? `${animalName} is taking a cozy nap...` : `${animalName} woke up refreshed!`);
      onCareAction('sleep', item.label);
      return;
    }

    if (sleeping) {
      setSleeping(false);
      window.dispatchEvent(new CustomEvent('rv:dest-action', { detail: { type: 'wake' } }));
    }

    window.dispatchEvent(
      new CustomEvent('rv:dest-action', {
        detail: { type: item.kind === 'water' ? 'water' : 'feed' },
      }),
    );
    setFeedback(
      item.kind === 'feed'
        ? `${animalName} loved the ${item.label}!`
        : item.kind === 'water'
          ? `${animalName} drank fresh water!`
          : `${animalName} loves cuddles!`,
    );
    onCareAction(item.kind, item.label);
  };

  return (
    <div className={`rv-overlay rv-stable-screen ${sleeping ? 'is-sleeping' : ''}`}>
      <div className="rv-scrim-top" />

      <header className="rv-spa-header">
        <div className="rv-spa-title-block">
          <button type="button" className="rv-icon-btn" onClick={onBack} aria-label="Back to Valley">
            <MonoIcon name="back" size={22} />
          </button>
          <div className="rv-spa-title-meta">
            <span className="rv-spa-level-tag">Cozy Stable</span>
            <span className="rv-spa-level-name">{animalName}</span>
          </div>
        </div>

        <div className="rv-spa-objective-cluster">
          <span className="rv-spa-objective-text">{feedback}</span>
          <div className="rv-care-inline">
            <span>
              <MonoIcon name="heart" size={14} /> {Math.round(care.happiness)}%
            </span>
            <span>
              <MonoIcon name="droplet" size={14} /> {Math.round(care.cleanliness)}%
            </span>
            <span>
              <MonoIcon name="moon" size={14} /> {Math.round(care.energy)}%
            </span>
          </div>
        </div>

        <div className="rv-spa-right">
          <div className="rv-star-counter">
            <MonoIcon name="star-solid" size={18} />
            <span>{stars}</span>
          </div>
        </div>
      </header>

      <nav className="rv-spa-capsule" aria-label="Stable care actions">
        {STABLE_ACTIONS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`rv-tool-item ${item.kind === 'sleep' && sleeping ? 'is-active' : ''}`}
            onClick={() => handleAction(item)}
            aria-label={item.label}
            title={item.label}
          >
            <MonoIcon name={item.icon} size={22} />
          </button>
        ))}
      </nav>
    </div>
  );
};
