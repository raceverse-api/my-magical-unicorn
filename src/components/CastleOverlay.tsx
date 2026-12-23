import React, { useState } from 'react';
import { MonoIcon, type MonoIconName } from './Icons';

interface CastleOverlayProps {
  foundItems: string[];
  stars: number;
  onFindItem: (itemId: string, rewardStars: number) => void;
  onResetHunt: () => void;
  onBack: () => void;
}

const HIDDEN_TREASURES: Array<{
  id: string;
  label: string;
  icon: MonoIconName;
  x: number;
  y: number;
}> = [
  { id: 'crown', label: 'Royal Crown', icon: 'crown', x: 19, y: 34 },
  { id: 'star', label: 'Prism Star', icon: 'star', x: 78, y: 28 },
  { id: 'bow', label: 'Velvet Bow', icon: 'bow', x: 84, y: 66 },
  { id: 'flower', label: 'Crystal Rose', icon: 'flower', x: 16, y: 74 },
  { id: 'sparkles', label: 'Magic Wand', icon: 'sparkles', x: 66, y: 78 },
];

export const CastleOverlay: React.FC<CastleOverlayProps> = ({
  foundItems,
  stars,
  onFindItem,
  onResetHunt,
  onBack,
}) => {
  const [message, setMessage] = useState('Find all 5 hidden royal treasures!');
  const allFound = foundItems.length >= HIDDEN_TREASURES.length;

  const handleTapTreasure = (item: (typeof HIDDEN_TREASURES)[number]) => {
    if (foundItems.includes(item.id)) return;
    const isLast = foundItems.length + 1 >= HIDDEN_TREASURES.length;
    window.dispatchEvent(
      new CustomEvent('rv:dest-action', { detail: { type: isLast ? 'celebrate' : 'feed' } }),
    );
    setMessage(
      isLast
        ? 'You found every royal treasure! +5 Bonus Stars!'
        : `Found the ${item.label}! +2 Stars`,
    );
    onFindItem(item.id, isLast ? 5 : 2);
  };

  return (
    <div className="rv-overlay rv-castle-screen">
      <div className="rv-scrim-top" />

      <header className="rv-spa-header">
        <div className="rv-spa-title-block">
          <button type="button" className="rv-icon-btn" onClick={onBack} aria-label="Back to Valley">
            <MonoIcon name="back" size={22} />
          </button>
          <div className="rv-spa-title-meta">
            <span className="rv-spa-level-tag">Rainbow Castle</span>
            <span className="rv-spa-level-name">
              {foundItems.length} / {HIDDEN_TREASURES.length} Found
            </span>
          </div>
        </div>

        <div className="rv-spa-objective-cluster">
          <span className="rv-spa-objective-text">{message}</span>
          <div className="rv-spa-progress-rail">
            <div
              className="rv-spa-progress-fill"
              style={{ width: `${(foundItems.length / HIDDEN_TREASURES.length) * 100}%` }}
            />
          </div>
        </div>

        <div className="rv-spa-right">
          <div className="rv-star-counter">
            <MonoIcon name="star-solid" size={18} />
            <span>{stars}</span>
          </div>
          {allFound && (
            <button
              type="button"
              className="rv-icon-btn"
              onClick={() => {
                onResetHunt();
                setMessage('Treasures hidden again! Find all 5!');
              }}
              aria-label="Play treasure hunt again"
            >
              <MonoIcon name="replay" size={20} />
            </button>
          )}
        </div>
      </header>

      {/* Interactive hidden royal treasures placed around the castle hall */}
      <div className="rv-world-beacons">
        {HIDDEN_TREASURES.map((t) => {
          const found = foundItems.includes(t.id);
          if (found) return null;
          return (
            <button
              key={t.id}
              type="button"
              className="rv-treasure-glint"
              style={{ left: `${t.x}%`, top: `${t.y}%` }}
              onClick={() => handleTapTreasure(t)}
              aria-label={`Find ${t.label}`}
            >
              <MonoIcon name={t.icon} size={22} />
            </button>
          );
        })}
      </div>
    </div>
  );
};
