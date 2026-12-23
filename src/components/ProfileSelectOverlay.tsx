import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { AnimalId, DifficultyTier, PlayerProfileData, PlayerProfileId, SaveData } from '@/data/types';
import { ANIMAL_PRESETS, getAnimalPortraitSrc } from '@/data/animals';
import { DIFFICULTY_CONFIGS } from '@/data/difficulty';
import { MAX_PROFILES } from '@/persistence/saveStore';
import { MonoIcon } from './Icons';
import { AddPlayerModal } from './AddPlayerModal';

interface ProfileSelectOverlayProps {
  saveData: SaveData;
  onSelectProfile: (id: PlayerProfileId) => void;
  onCreateProfile: (options: {
    displayName: string;
    avatarAnimalId: AnimalId;
    avatarAccent: string;
    preferredDifficulty: DifficultyTier;
  }) => void;
  onRenameProfile: (id: PlayerProfileId, newName: string) => void;
  onDeleteProfile: (id: PlayerProfileId) => void;
}

export const ProfileSelectOverlay: React.FC<ProfileSelectOverlayProps> = ({
  saveData,
  onSelectProfile,
  onCreateProfile,
  onRenameProfile,
  onDeleteProfile,
}) => {
  const [addOpen, setAddOpen] = useState(false);
  const [manageMode, setManageMode] = useState(false);
  const [renamingProfile, setRenamingProfile] = useState<PlayerProfileData | null>(null);
  const [renameInput, setRenameInput] = useState('');
  const [deletingProfile, setDeletingProfile] = useState<PlayerProfileData | null>(null);
  const [parentAnswer, setParentAnswer] = useState('');
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const railRef = useRef<HTMLElement | null>(null);
  const swipeRef = useRef<{ startX: number; startY: number; dragged: boolean }>({
    startX: 0,
    startY: 0,
    dragged: false,
  });

  const updateScrollIndicators = useCallback(() => {
    const el = railRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 6) {
      setCanScrollLeft(false);
      setCanScrollRight(false);
      return;
    }
    setCanScrollLeft(el.scrollLeft > 6);
    setCanScrollRight(el.scrollLeft < maxScroll - 6);
  }, []);

  useEffect(() => {
    updateScrollIndicators();
    const el = railRef.current;
    if (!el) return;
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateScrollIndicators) : null;
    ro?.observe(el);
    window.addEventListener('resize', updateScrollIndicators);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', updateScrollIndicators);
    };
  }, [saveData.profileOrder.length, updateScrollIndicators]);

  const handleRailPointerDown = (e: React.PointerEvent) => {
    swipeRef.current = { startX: e.clientX, startY: e.clientY, dragged: false };
  };

  const handleRailPointerMove = (e: React.PointerEvent) => {
    if (swipeRef.current.dragged) return;
    const dx = e.clientX - swipeRef.current.startX;
    const dy = e.clientY - swipeRef.current.startY;
    if (Math.hypot(dx, dy) > 10) {
      swipeRef.current.dragged = true;
    }
  };

  const scrollRailBy = (deltaX: number) => {
    railRef.current?.scrollBy({ left: deltaX, behavior: 'smooth' });
  };

  const profiles = saveData.profileOrder
    .map((id) => saveData.profiles[id])
    .filter((p): p is PlayerProfileData => Boolean(p));

  const canAddMore = profiles.length < MAX_PROFILES;
  const totalCards = profiles.length + (canAddMore ? 1 : 0);
  const countTierClass =
    totalCards <= 4
      ? 'is-count-compact'
      : totalCards <= 6
        ? 'is-count-medium'
        : totalCards <= 8
          ? 'is-count-balanced is-multi-row'
          : 'is-count-large is-multi-row';
  const hasRailOverflow = canScrollLeft || canScrollRight;

  const handleOpenRename = (profile: PlayerProfileData) => {
    setRenamingProfile(profile);
    setRenameInput(profile.displayName);
  };

  const handleConfirmRename = (e: React.FormEvent) => {
    e.preventDefault();
    if (!renamingProfile) return;
    if (renameInput.trim()) {
      onRenameProfile(renamingProfile.id, renameInput.trim());
    }
    setRenamingProfile(null);
  };

  const handleConfirmDelete = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deletingProfile) return;
    if (parentAnswer.trim() !== '12') return;
    onDeleteProfile(deletingProfile.id);
    setDeletingProfile(null);
    setParentAnswer('');
  };

  return (
    <div className="rv-overlay rv-profile-screen">
      <div className="rv-scrim-full-soft" />

      <div className="rv-profile-top-bar">
        <span className="rv-profile-count-chip">
          {profiles.length} / {MAX_PROFILES} Local Profiles
        </span>
        <div className="rv-profile-top-actions">
          {canAddMore && (
            <button
              type="button"
              className="rv-profile-top-btn rv-profile-top-add"
              onClick={() => setAddOpen(true)}
            >
              + Add Player
            </button>
          )}
          <button
            type="button"
            className={`rv-profile-top-btn ${manageMode ? 'is-active' : ''}`}
            onClick={() => setManageMode((prev) => !prev)}
          >
            {manageMode ? 'Done' : 'Manage'}
          </button>
        </div>
      </div>

      <div className="rv-profile-stage rv-profile-stage-v4">
        <header className="rv-profile-heading">
          <p className="rv-eyebrow">Rainbow Valley · Local Family Profiles</p>
          <h1>Who is playing today?</h1>
        </header>

        <div className="rv-profile-rail-shell">
          <section
            ref={railRef}
            className={`rv-profile-grid-v4 ${countTierClass} ${hasRailOverflow ? 'has-overflow' : ''}`}
            aria-label="Player profiles"
            onScroll={updateScrollIndicators}
            onPointerDown={handleRailPointerDown}
            onPointerMove={handleRailPointerMove}
          >
            {profiles.map((profile) => {
              const petName = profile.animalNames[profile.selectedAnimalId];
              const petSpecies = ANIMAL_PRESETS[profile.avatarAnimalId]?.speciesLabel ?? 'Friend';
              const portraitSrc = getAnimalPortraitSrc(profile.avatarAnimalId);
              const diffShort = DIFFICULTY_CONFIGS[profile.preferredDifficulty]?.shortLabel ?? 'Explorer';

              return (
                <div key={profile.id} className="rv-profile-card-wrap">
                  <button
                    type="button"
                    className="rv-profile-item rv-profile-item-v4"
                    onClick={() => {
                      if (swipeRef.current.dragged) {
                        swipeRef.current.dragged = false;
                        return;
                      }
                      if (!manageMode) onSelectProfile(profile.id);
                    }}
                  >
                  <span
                    className="rv-portrait-ring"
                    style={{ ['--ring-accent' as string]: profile.avatarAccent }}
                  >
                    <img src={portraitSrc} alt={`${profile.displayName} (${petName})`} />
                    {profile.isBuiltIn && (
                      <span className="rv-builtin-badge" title="Family Original">
                        ★
                      </span>
                    )}
                  </span>
                  <span className="rv-profile-name">{profile.displayName}</span>
                  <span className="rv-profile-sub">
                    {profile.hasAdopted ? petName : petSpecies} · {diffShort}
                  </span>
                  <span className="rv-profile-progress">
                    <MonoIcon name="star-solid" size={14} />
                    <span>
                      {profile.stars} · {profile.completedLevels.length}/6
                    </span>
                  </span>
                </button>

                {manageMode && (
                  <div className="rv-profile-manage-bar">
                    {profile.isBuiltIn ? (
                      <span className="rv-original-lock">Family Original</span>
                    ) : (
                      <>
                        <button
                          type="button"
                          className="rv-manage-mini-btn"
                          onClick={() => handleOpenRename(profile)}
                        >
                          Rename
                        </button>
                        <button
                          type="button"
                          className="rv-manage-mini-btn is-danger"
                          onClick={() => {
                            setDeletingProfile(profile);
                            setParentAnswer('');
                          }}
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {canAddMore && (
            <div className="rv-profile-card-wrap">
              <button
                type="button"
                className="rv-profile-item rv-profile-item-v4 rv-add-player-tile"
                onClick={() => {
                  if (swipeRef.current.dragged) {
                    swipeRef.current.dragged = false;
                    return;
                  }
                  setAddOpen(true);
                }}
                aria-label="Add Player"
              >
                <span className="rv-add-medallion-ring">
                  <span className="rv-add-plus">+</span>
                </span>
                <span className="rv-profile-name">Add Player</span>
                <span className="rv-profile-sub">Up to {MAX_PROFILES} profiles</span>
                <span className="rv-profile-progress">
                  <span>
                    {profiles.length}/{MAX_PROFILES} used
                  </span>
                </span>
              </button>
            </div>
          )}
          </section>

          {canScrollLeft && (
            <>
              <div className="rv-rail-fade rv-rail-fade-left" aria-hidden="true" />
              <button
                type="button"
                className="rv-rail-chevron rv-rail-chevron-left"
                aria-label="Scroll profiles left"
                onClick={() => scrollRailBy(-220)}
              >
                ‹
              </button>
            </>
          )}

          {canScrollRight && (
            <>
              <div className="rv-rail-fade rv-rail-fade-right" aria-hidden="true" />
              <button
                type="button"
                className="rv-rail-chevron rv-rail-chevron-right"
                aria-label="Scroll profiles right"
                onClick={() => scrollRailBy(220)}
              >
                ›
              </button>
            </>
          )}
        </div>
      </div>

      {addOpen && (
        <AddPlayerModal
          profileCount={profiles.length}
          maxProfiles={MAX_PROFILES}
          onCreate={(opts) => {
            setAddOpen(false);
            onCreateProfile(opts);
          }}
          onCancel={() => setAddOpen(false)}
        />
      )}

      {renamingProfile && (
        <div className="rv-modal-backdrop" role="dialog" aria-modal="true" aria-label="Rename Player">
          <form className="rv-modal-panel rv-parent-confirm-panel" onSubmit={handleConfirmRename}>
            <div className="rv-modal-header">
              <h2>Rename {renamingProfile.displayName}</h2>
              <button
                type="button"
                className="rv-close-btn"
                onClick={() => setRenamingProfile(null)}
                aria-label="Close"
              >
                ×
              </button>
            </div>
            <input
              type="text"
              className="rv-add-name-input"
              maxLength={16}
              value={renameInput}
              onChange={(e) => setRenameInput(e.target.value)}
              autoFocus
            />
            <div className="rv-add-actions" style={{ marginTop: 14 }}>
              <button type="submit" className="rv-add-submit-btn">
                Save Name
              </button>
              <button
                type="button"
                className="rv-add-cancel-btn"
                onClick={() => setRenamingProfile(null)}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {deletingProfile && (
        <div
          className="rv-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Parent Confirmation to Delete Profile"
        >
          <form className="rv-modal-panel rv-parent-confirm-panel" onSubmit={handleConfirmDelete}>
            <div className="rv-modal-header">
              <h2>Parent Check · Delete Profile</h2>
              <button
                type="button"
                className="rv-close-btn"
                onClick={() => setDeletingProfile(null)}
                aria-label="Close"
              >
                ×
              </button>
            </div>
            <p className="rv-parent-warn">
              Delete <strong>{deletingProfile.displayName}</strong> ({deletingProfile.stars} ★)?
              This removes only this custom profile from this device.
            </p>
            <label className="rv-add-label" htmlFor="rv-parent-gate-input">
              Parent verification: What is 4 × 3?
            </label>
            <input
              id="rv-parent-gate-input"
              type="text"
              inputMode="numeric"
              className="rv-add-name-input"
              placeholder="Enter 12 to confirm"
              value={parentAnswer}
              onChange={(e) => setParentAnswer(e.target.value)}
              autoFocus
            />
            <div className="rv-add-actions" style={{ marginTop: 14 }}>
              <button
                type="submit"
                className="rv-danger-btn"
                disabled={parentAnswer.trim() !== '12'}
              >
                Delete {deletingProfile.displayName}
              </button>
              <button
                type="button"
                className="rv-add-cancel-btn"
                onClick={() => setDeletingProfile(null)}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
