import React, { useEffect, useState } from 'react';
import { audioEngine } from '@/game/systems/audioEngine';
import { MonoIcon, type MonoIconName } from './Icons';

interface MiniGamesOverlayProps {
  stars: number;
  bestScores: { bubbleCatch: number; butterflyChase: number; magicalMemory: number };
  onCompleteGame: (
    game: 'bubbleCatch' | 'butterflyChase' | 'magicalMemory',
    score: number,
    earnedStars: number,
  ) => void;
  onBack: () => void;
}

type MiniGameMode = 'menu' | 'bubble' | 'butterfly' | 'memory';

const MEMORY_ICONS: MonoIconName[] = ['star', 'flower', 'crown', 'heart'];

interface MemoryCard {
  uid: number;
  icon: MonoIconName;
  flipped: boolean;
  matched: boolean;
}

function createMemoryDeck(pairCount: number): MemoryCard[] {
  const chosen = MEMORY_ICONS.slice(0, pairCount);
  const deck = [...chosen, ...chosen]
    .sort(() => Math.random() - 0.5)
    .map((icon, uid) => ({ uid, icon, flipped: false, matched: false }));
  return deck;
}

export const MiniGamesOverlay: React.FC<MiniGamesOverlayProps> = ({
  stars,
  bestScores,
  onCompleteGame,
  onBack,
}) => {
  const [mode, setMode] = useState<MiniGameMode>('menu');
  const [score, setScore] = useState(0);
  const [targets, setTargets] = useState<Array<{ id: number; x: number; y: number; hue: string }>>([]);
  const [memoryLevel, setMemoryLevel] = useState<2 | 3 | 4>(2);
  const [cards, setCards] = useState<MemoryCard[]>([]);
  const [selectedIdx, setSelectedIdx] = useState<number[]>([]);
  const [roundWon, setRoundWon] = useState(false);

  // Spawn interactive targets for Bubble Catch & Butterfly Chase
  useEffect(() => {
    if (mode !== 'bubble' && mode !== 'butterfly') return;
    setScore(0);
    setRoundWon(false);
    const colors =
      mode === 'bubble'
        ? ['#7ee8ff', '#ff9ec8', '#c6a6ff', '#fff08a']
        : ['#ff7eb6', '#ffd966', '#66d2ff', '#7be098'];

    const spawn = () =>
      Array.from({ length: 7 }, (_, idx) => ({
        id: Date.now() + idx,
        x: 14 + Math.random() * 72,
        y: 22 + Math.random() * 58,
        hue: colors[idx % colors.length],
      }));
    setTargets(spawn());

    const timer = window.setInterval(() => {
      setTargets((prev) =>
        prev.map((t) => ({
          ...t,
          x: Math.max(12, Math.min(86, t.x + (Math.random() - 0.5) * 14)),
          y: Math.max(20, Math.min(80, t.y + (Math.random() - 0.5) * 12)),
        })),
      );
    }, 950);

    return () => window.clearInterval(timer);
  }, [mode]);

  const startMemory = (pairs: 2 | 3 | 4) => {
    setMemoryLevel(pairs);
    setCards(createMemoryDeck(pairs));
    setSelectedIdx([]);
    setRoundWon(false);
    setMode('memory');
  };

  const handleTapTarget = (id: number) => {
    audioEngine.playBubblePop();
    const nextScore = score + 1;
    setScore(nextScore);
    setTargets((prev) => [
      ...prev.filter((t) => t.id !== id),
      {
        id: Date.now() + Math.random(),
        x: 14 + Math.random() * 72,
        y: 22 + Math.random() * 58,
        hue: '#ff8cc6',
      },
    ]);

    if (nextScore >= 10 && !roundWon) {
      setRoundWon(true);
      audioEngine.playCelebration();
      onCompleteGame(mode === 'bubble' ? 'bubbleCatch' : 'butterflyChase', nextScore, 4);
    }
  };

  const handleFlipCard = (idx: number) => {
    if (selectedIdx.length >= 2 || cards[idx].flipped || cards[idx].matched) return;
    audioEngine.playButtonPop();
    const nextCards = cards.map((c, i) => (i === idx ? { ...c, flipped: true } : c));
    const nextSel = [...selectedIdx, idx];
    setCards(nextCards);
    setSelectedIdx(nextSel);

    if (nextSel.length === 2) {
      const [a, b] = nextSel;
      if (nextCards[a].icon === nextCards[b].icon) {
        audioEngine.playSparkleChime();
        const matched = nextCards.map((c, i) =>
          i === a || i === b ? { ...c, matched: true } : c,
        );
        setCards(matched);
        setSelectedIdx([]);
        if (matched.every((c) => c.matched)) {
          setRoundWon(true);
          audioEngine.playCelebration();
          onCompleteGame('magicalMemory', memoryLevel * 2, 4);
        }
      } else {
        window.setTimeout(() => {
          setCards((curr) =>
            curr.map((c, i) => (i === a || i === b ? { ...c, flipped: false } : c)),
          );
          setSelectedIdx([]);
        }, 650);
      }
    }
  };

  return (
    <div className="rv-overlay rv-minigames-screen">
      <div className="rv-scrim-full-soft" />

      <div className="rv-hud-top">
        <button
          type="button"
          className="rv-icon-btn"
          onClick={() => (mode === 'menu' ? onBack() : setMode('menu'))}
          aria-label="Back"
        >
          <MonoIcon name="back" size={22} />
        </button>

        {mode !== 'menu' && (
          <div className="rv-spa-objective-cluster">
            <span className="rv-spa-objective-text">
              {mode === 'bubble'
                ? `Bubble Catch: ${score} / 10`
                : mode === 'butterfly'
                  ? `Butterfly Chase: ${score} / 10`
                  : `Magical Memory (${memoryLevel * 2} Cards)`}
            </span>
          </div>
        )}

        <div className="rv-star-counter">
          <MonoIcon name="star-solid" size={18} />
          <span>{stars}</span>
        </div>
      </div>

      {mode === 'menu' && (
        <div className="rv-profile-stage">
          <header className="rv-profile-heading">
            <p className="rv-eyebrow">Rainbow Valley</p>
            <h1>Mini-Games</h1>
          </header>

          <div className="rv-minigame-row">
            <button type="button" className="rv-glass-card" onClick={() => setMode('bubble')}>
              <span className="rv-beacon-disc">
                <MonoIcon name="droplet" size={26} />
              </span>
              <strong>Bubble Catch</strong>
              <small>Best: {bestScores.bubbleCatch}</small>
            </button>

            <button type="button" className="rv-glass-card" onClick={() => setMode('butterfly')}>
              <span className="rv-beacon-disc">
                <MonoIcon name="sparkles" size={26} />
              </span>
              <strong>Butterfly Chase</strong>
              <small>Best: {bestScores.butterflyChase}</small>
            </button>

            <button type="button" className="rv-glass-card" onClick={() => startMemory(2)}>
              <span className="rv-beacon-disc">
                <MonoIcon name="star" size={26} />
              </span>
              <strong>Magical Memory</strong>
              <small>Best: {bestScores.magicalMemory} cards</small>
            </button>
          </div>
        </div>
      )}

      {(mode === 'bubble' || mode === 'butterfly') && (
        <div className="rv-playfield">
          {targets.map((t) => (
            <button
              key={t.id}
              type="button"
              className="rv-floating-target"
              style={{ left: `${t.x}%`, top: `${t.y}%`, background: t.hue }}
              onClick={() => handleTapTarget(t.id)}
              aria-label={mode === 'bubble' ? 'Pop bubble' : 'Catch butterfly'}
            >
              <MonoIcon name={mode === 'bubble' ? 'droplet' : 'sparkles'} size={24} />
            </button>
          ))}
        </div>
      )}

      {mode === 'memory' && (
        <div className="rv-memory-stage">
          <div className="rv-memory-grid" style={{ gridTemplateColumns: `repeat(${memoryLevel}, 1fr)` }}>
            {cards.map((card, idx) => (
              <button
                key={card.uid}
                type="button"
                className={`rv-memory-card ${card.flipped || card.matched ? 'is-open' : ''}`}
                onClick={() => handleFlipCard(idx)}
                aria-label={card.flipped || card.matched ? card.icon : 'Hidden card'}
              >
                <MonoIcon name={card.flipped || card.matched ? card.icon : 'star'} size={28} />
              </button>
            ))}
          </div>
        </div>
      )}

      {roundWon && (
        <div className="rv-reward-stage">
          <h2 className="rv-reward-title">Great Job!</h2>
          <p className="rv-reward-gain">+4 Stars Earned</p>
          <div className="rv-reward-actions">
            {mode === 'memory' && memoryLevel < 4 && (
              <button
                type="button"
                className="rv-cta-primary"
                onClick={() => startMemory((memoryLevel + 1) as 3 | 4)}
              >
                <span>Play {(memoryLevel + 1) * 2} Cards</span>
              </button>
            )}
            <button type="button" className="rv-ghost-link" onClick={() => setMode('menu')}>
              <MonoIcon name="replay" size={18} />
              <span>More Games</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
