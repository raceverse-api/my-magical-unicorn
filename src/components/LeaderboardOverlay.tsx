import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { DifficultyTier, MiniGameId, PlayerProfileId, SaveDataV4 } from '@/data/types';
import { getAnimalPortraitSrc } from '@/data/animals';
import { DIFFICULTY_CONFIGS, DIFFICULTY_TIERS } from '@/data/difficulty';
import { ACHIEVEMENT_LABELS, MINI_GAME_BY_ID, MINI_GAME_CATALOG } from '@/data/miniGames';
import {
  computeFamilyOverallLeaderboard,
  computeGameLeaderboard,
} from '@/game/systems/leaderboardEngine';
import { MonoIcon } from './Icons';

interface LeaderboardOverlayProps {
  saveData: SaveDataV4;
  activeProfileId: PlayerProfileId;
  initialDifficulty: DifficultyTier;
  onBack: () => void;
}

type BoardTab = 'overall' | MiniGameId;

export const LeaderboardOverlay: React.FC<LeaderboardOverlayProps> = ({
  saveData,
  activeProfileId,
  initialDifficulty,
  onBack,
}) => {
  const [selectedTab, setSelectedTab] = useState<BoardTab>('overall');
  const [difficulty, setDifficulty] = useState<DifficultyTier>(initialDifficulty);
  const [showParentInfo, setShowParentInfo] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const tabsRef = useRef<HTMLDivElement | null>(null);
  const tabDragStartRef = useRef<{ x: number; y: number } | null>(null);
  const tabDraggedRef = useRef(false);

  const updateTabScrollIndicators = useCallback(() => {
    const el = tabsRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateTabScrollIndicators();
    const el = tabsRef.current;
    if (!el) return;
    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => updateTabScrollIndicators())
        : null;
    ro?.observe(el);
    window.addEventListener('resize', updateTabScrollIndicators);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', updateTabScrollIndicators);
    };
  }, [updateTabScrollIndicators]);

  const scrollTabsBy = useCallback((delta: number) => {
    const el = tabsRef.current;
    if (!el) return;
    el.scrollBy({ left: delta, behavior: 'smooth' });
  }, []);

  const handleSelectTab = useCallback((tab: BoardTab) => {
    if (tabDraggedRef.current) {
      tabDraggedRef.current = false;
      return;
    }
    setSelectedTab(tab);
  }, []);

  const overallRows = useMemo(() => computeFamilyOverallLeaderboard(saveData), [saveData]);

  const gameRows = useMemo(
    () =>
      selectedTab === 'overall'
        ? []
        : computeGameLeaderboard(saveData, selectedTab, difficulty),
    [difficulty, saveData, selectedTab],
  );

  const selectedGameMeta = selectedTab === 'overall' ? null : MINI_GAME_BY_ID[selectedTab];

  return (
    <div className="rv-overlay rv-leaderboard-screen" role="region" aria-label="Family Hall of Stars">
      <div className="rv-scrim-full-soft" />

      <div className="rv-lb-shell">
        <header className="rv-lb-header">
          <div className="rv-lb-header-left">
            <button type="button" className="rv-lb-back-btn" onClick={onBack}>
              <MonoIcon name="back" size={18} />
              <span>Back</span>
            </button>
            <div>
              <p className="rv-lb-eyebrow">Local Offline Family Rankings</p>
              <h1 className="rv-lb-title">Family Hall of Stars</h1>
            </div>
          </div>

          <button
            type="button"
            className={`rv-lb-info-btn ${showParentInfo ? 'is-active' : ''}`}
            onClick={() => setShowParentInfo((prev) => !prev)}
            aria-expanded={showParentInfo}
          >
            Parents (i)
          </button>
        </header>

        {showParentInfo && (
          <div className="rv-lb-parent-popover" role="note">
            <strong>How Family Hall of Stars Works (100% Offline):</strong> Scores are stored
            privately on this device across your local profiles. Per-game boards rank each
            difficulty tier separately so younger players compete fairly. Overall rankings use the
            Family Mastery Score: 45% Mastery Stars, 35% Achievements, 10% Game Variety, and 10%
            Personal Bests — never raw playtime.
          </div>
        )}

        <div
          className={`rv-lb-tabs-wrap ${canScrollLeft ? 'can-scroll-left' : ''} ${canScrollRight ? 'can-scroll-right' : ''}`}
        >
          {canScrollLeft && (
            <button
              type="button"
              className="rv-lb-tabs-chevron is-left"
              aria-label="Scroll game filters left"
              onClick={() => scrollTabsBy(-220)}
            >
              <MonoIcon name="back" size={16} />
            </button>
          )}
          <div
            ref={tabsRef}
            className="rv-lb-tabs"
            role="tablist"
            aria-label="Leaderboard categories"
            onScroll={updateTabScrollIndicators}
            onPointerDown={(e) => {
              tabDragStartRef.current = { x: e.clientX, y: e.clientY };
              tabDraggedRef.current = false;
            }}
            onPointerMove={(e) => {
              const start = tabDragStartRef.current;
              if (!start) return;
              if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 10) {
                tabDraggedRef.current = true;
              }
            }}
            onPointerUp={() => {
              tabDragStartRef.current = null;
            }}
            onPointerCancel={() => {
              tabDragStartRef.current = null;
              tabDraggedRef.current = false;
            }}
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedTab === 'overall'}
              className={`rv-lb-tab ${selectedTab === 'overall' ? 'is-active' : ''}`}
              onClick={() => handleSelectTab('overall')}
            >
              <MonoIcon name="star-solid" size={13} />
              <span>Overall Family</span>
            </button>
            {MINI_GAME_CATALOG.map((g) => (
              <button
                key={g.id}
                type="button"
                role="tab"
                aria-selected={selectedTab === g.id}
                className={`rv-lb-tab ${selectedTab === g.id ? 'is-active' : ''}`}
                onClick={() => handleSelectTab(g.id)}
              >
                {g.shortTitle}
              </button>
            ))}
          </div>
          {canScrollRight && (
            <button
              type="button"
              className="rv-lb-tabs-chevron is-right"
              aria-label="Scroll game filters right"
              onClick={() => scrollTabsBy(220)}
            >
              <MonoIcon name="back" size={16} className="rv-chevron-flip" />
            </button>
          )}
        </div>

        {selectedTab !== 'overall' && (
          <div className="rv-lb-diff-bar" role="radiogroup" aria-label="Filter by difficulty">
            {DIFFICULTY_TIERS.map((tier) => (
              <button
                key={tier}
                type="button"
                role="radio"
                aria-checked={difficulty === tier}
                className={`rv-lb-diff-pill ${difficulty === tier ? 'is-active' : ''}`}
                onClick={() => setDifficulty(tier)}
              >
                {DIFFICULTY_CONFIGS[tier].label}
              </button>
            ))}
          </div>
        )}

        <div className="rv-lb-list" role="list">
          {selectedTab === 'overall' ? (
            overallRows.map((row) => {
              const prof = saveData.profiles[row.profileId];
              const isMe = row.profileId === activeProfileId;
              const ribbon =
                row.rank === 1 && row.mastery.score > 0
                  ? '1st Place'
                  : row.mastery.personalBestsCount >= 2
                    ? 'Most Improved!'
                    : row.mastery.totalMasteryStars >= 3
                      ? 'Star Collector'
                      : 'Happy Explorer';
              const topAchievements = (prof?.miniGameAchievements ?? [])
                .slice(0, 2)
                .map((id) => ACHIEVEMENT_LABELS[id] ?? id);

              return (
                <div
                  key={row.profileId}
                  role="listitem"
                  className={`rv-lb-row ${isMe ? 'is-me' : ''} ${row.rank === 1 && row.mastery.score > 0 ? 'is-first' : ''}`}
                >
                  <span className={`rv-lb-rank rank-${Math.min(4, row.rank)}`}>
                    {row.rank === 1 ? <MonoIcon name="crown" size={18} /> : `#${row.rank}`}
                  </span>
                  <span
                    className="rv-lb-avatar"
                    style={{ ['--ring-accent' as string]: row.avatarAccent }}
                  >
                    <img src={getAnimalPortraitSrc(row.avatarAnimalId)} alt={row.displayName} />
                  </span>
                  <div className="rv-lb-player-info">
                    <div className="rv-lb-player-name">
                      {row.disambiguatedLabel}
                      {isMe && <span className="rv-lb-you-tag">You</span>}
                    </div>
                    <div className="rv-lb-badges">
                      <span className="rv-lb-ribbon">{ribbon}</span>
                      {topAchievements.map((label) => (
                        <span key={label} className="rv-lb-ach-chip">
                          ✦ {label}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="rv-lb-metrics">
                    <span className="rv-lb-score">{row.mastery.score} pts</span>
                    <span className="rv-lb-stars">
                      ★ {row.mastery.totalMasteryStars}/{row.mastery.maxMasteryStars} ·{' '}
                      {row.mastery.achievementsCount}{' '}
                      {row.mastery.achievementsCount === 1 ? 'badge' : 'badges'}
                    </span>
                  </div>
                </div>
              );
            })
          ) : gameRows.length === 0 ? (
            <div className="rv-lb-empty">
              <p className="rv-lb-empty-title">
                No records yet for {selectedGameMeta?.title} ({DIFFICULTY_CONFIGS[difficulty].label})
              </p>
              <p className="rv-lb-empty-sub">
                Play a round to set the very first family Personal Best!
              </p>
            </div>
          ) : (
            gameRows.map((row) => {
              const isMe = row.profileId === activeProfileId;
              return (
                <div
                  key={row.profileId}
                  role="listitem"
                  className={`rv-lb-row ${isMe ? 'is-me' : ''} ${row.rank === 1 ? 'is-first' : ''}`}
                >
                  <span className={`rv-lb-rank rank-${Math.min(4, row.rank)}`}>
                    {row.rank === 1 ? <MonoIcon name="crown" size={18} /> : `#${row.rank}`}
                  </span>
                  <span
                    className="rv-lb-avatar"
                    style={{ ['--ring-accent' as string]: row.avatarAccent }}
                  >
                    <img src={getAnimalPortraitSrc(row.avatarAnimalId)} alt={row.displayName} />
                  </span>
                  <div className="rv-lb-player-info">
                    <div className="rv-lb-player-name">
                      {row.disambiguatedLabel}
                      {isMe && <span className="rv-lb-you-tag">You</span>}
                    </div>
                    <div className="rv-lb-badges">
                      <span className="rv-lb-ribbon">
                        {row.rank === 1 ? '1st Place' : 'Personal Best'}
                      </span>
                    </div>
                  </div>
                  <div className="rv-lb-metrics">
                    <span className="rv-lb-score">
                      {row.bestScore} {selectedGameMeta?.metricUnit ?? 'pts'}
                    </span>
                    <span className="rv-lb-stars">
                      {'★'.repeat(row.bestStars)}
                      {'☆'.repeat(Math.max(0, 3 - row.bestStars))}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
