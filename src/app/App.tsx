import React, { useCallback, useEffect, useRef, useState } from 'react';
import type {
  AalsmeerProgress,
  AnimalAppearance,
  AnimalId,
  AudioSettings,
  GameSceneId,
  GardenPlotState,
  HairAccessoryId,
  LevelId,
  PlayerProfileId,
  SaveData,
} from '@/data/types';
import { ANIMAL_PRESETS, PLAYER_PROFILES, type ValleyLocation } from '@/data/animals';
import { getLevelById } from '@/data/levels';
import {
  createDefaultProfileData,
  loadSaveData,
  persistSaveData,
  updateProfileInSave,
} from '@/persistence/saveStore';
import { createUnicornGame, type UnicornGameController } from '@/game/createGame';
import { audioEngine } from '@/game/systems/audioEngine';
import { gameEvents } from '@/game/systems/eventBus';
import { ProfileSelectOverlay } from '@/components/ProfileSelectOverlay';
import { TitleOverlay } from '@/components/TitleOverlay';
import { AdoptUnicornModal } from '@/components/AdoptUnicornModal';
import { ValleyHud } from '@/components/ValleyHud';
import { LevelSelectOverlay } from '@/components/LevelSelectOverlay';
import { SpaHud } from '@/components/SpaHud';
import { SalonOverlay } from '@/components/SalonOverlay';
import { StableOverlay } from '@/components/StableOverlay';
import { GardenOverlay } from '@/components/GardenOverlay';
import { CastleOverlay } from '@/components/CastleOverlay';
import { MiniGamesOverlay } from '@/components/MiniGamesOverlay';
import { PhotoStudioOverlay } from '@/components/PhotoStudioOverlay';
import { AalsmeerOverlay } from '@/components/AalsmeerOverlay';
import { SettingsModal } from '@/components/SettingsModal';

const QUICK_ACCESSORIES: HairAccessoryId[] = [
  'flower-crown',
  'butterfly-bow',
  'star-clip',
  'pearl-ribbon',
];

function portraitForAnimal(animalId: AnimalId): string {
  if (animalId === 'dino') return './assets/ui/portrait-barnaby.jpg';
  if (animalId === 'bunny') return './assets/ui/portrait-clover.jpg';
  return './assets/ui/portrait-luna.png';
}

export const App: React.FC = () => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const gameCtrlRef = useRef<UnicornGameController | null>(null);

  const [saveData, setSaveData] = useState<SaveData | null>(null);
  const [activeScene, setActiveScene] = useState<GameSceneId>('profiles');
  const [activeLevelId, setActiveLevelId] = useState<LevelId>(1);
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    let mounted = true;
    void loadSaveData().then((loaded) => {
      if (!mounted) return;
      setSaveData(loaded);
      const profileId = loaded.activeProfileId ?? 'sarah';
      audioEngine.updateSettings(loaded.profiles[profileId].settings);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const currentProfileId: PlayerProfileId = saveData?.activeProfileId ?? 'sarah';
  const activeProfile = saveData ? saveData.profiles[currentProfileId] : null;
  const profileMeta =
    PLAYER_PROFILES.find((p) => p.id === currentProfileId) ?? PLAYER_PROFILES[0];

  useEffect(() => {
    if (!saveData || !activeProfile || !stageRef.current || gameCtrlRef.current) return;

    const animalId = activeProfile.selectedAnimalId;
    const preset = ANIMAL_PRESETS[animalId];
    const ctrl = createUnicornGame(stageRef.current, {
      activeScene: 'profiles',
      activeLevelId: 1,
      animalId,
      species: preset.species,
      appearance: activeProfile.customizations[animalId],
      animalName: activeProfile.animalNames[animalId],
    });
    gameCtrlRef.current = ctrl;

    return () => {
      ctrl.destroy();
      gameCtrlRef.current = null;
    };
  }, [saveData !== null]);

  const updateAndPersist = useCallback((updater: (prev: SaveData) => SaveData) => {
    setSaveData((prev) => {
      if (!prev) return prev;
      const next = updater(prev);
      void persistSaveData(next);
      return next;
    });
  }, []);

  const syncAnimalToPhaser = useCallback(
    (animalId: AnimalId, appearance: AnimalAppearance, name: string) => {
      const preset = ANIMAL_PRESETS[animalId];
      gameCtrlRef.current?.updateAnimal(animalId, preset.species, appearance, name);
    },
    [],
  );

  const navigateTo = useCallback((nextScene: GameSceneId, levelId?: LevelId) => {
    audioEngine.unlockAndStartMusic();
    audioEngine.playButtonPop();
    setActiveScene(nextScene);
    if (levelId !== undefined) setActiveLevelId(levelId);
    gameCtrlRef.current?.navigate(nextScene, levelId);
    if (nextScene === 'title' || nextScene === 'adopt' || nextScene === 'profiles') {
      window.dispatchEvent(new CustomEvent('rv:title-layout', { detail: nextScene }));
    }
  }, []);

  useEffect(() => {
    return gameEvents.on('spa:completed', ({ levelId, rewardStars }) => {
      updateAndPersist((prev) => {
        const pid = prev.activeProfileId ?? 'sarah';
        return updateProfileInSave(prev, pid, (prof) => {
          const completedSet = new Set<LevelId>(prof.completedLevels);
          completedSet.add(levelId);
          return {
            ...prof,
            stars: prof.stars + rewardStars,
            spaCompletedCount: prof.spaCompletedCount + 1,
            completedLevels: Array.from(completedSet).sort((a, b) => a - b),
            levelBestStars: {
              ...prof.levelBestStars,
              [levelId]: 3,
            },
            care: {
              happiness: 100,
              cleanliness: 100,
              energy: Math.min(100, prof.care.energy + 10),
            },
          };
        });
      });
    });
  }, [updateAndPersist]);

  const handleSelectProfile = useCallback(
    (profileId: PlayerProfileId) => {
      if (!saveData) return;
      audioEngine.unlockAndStartMusic();
      audioEngine.playSparkleChime();
      const prof = saveData.profiles[profileId];
      audioEngine.updateSettings(prof.settings);
      updateAndPersist((prev) => ({ ...prev, activeProfileId: profileId }));
      const aid = prof.selectedAnimalId;
      syncAnimalToPhaser(aid, prof.customizations[aid], prof.animalNames[aid]);
      navigateTo('title');
    },
    [navigateTo, saveData, syncAnimalToPhaser, updateAndPersist],
  );

  const handlePlayFromTitle = useCallback(() => {
    if (!activeProfile) return;
    navigateTo(activeProfile.hasAdopted ? 'valley' : 'adopt');
  }, [activeProfile, navigateTo]);

  const handlePreviewAnimal = useCallback(
    (id: AnimalId) => {
      if (!activeProfile) return;
      audioEngine.unlockAndStartMusic();
      audioEngine.playSparkleChime();
      syncAnimalToPhaser(id, activeProfile.customizations[id], activeProfile.animalNames[id]);
    },
    [activeProfile, syncAnimalToPhaser],
  );

  const handleConfirmAdopt = useCallback(
    (id: AnimalId, chosenName: string) => {
      audioEngine.unlockAndStartMusic();
      audioEngine.playCelebration();
      updateAndPersist((prev) => {
        const pid = prev.activeProfileId ?? 'sarah';
        return updateProfileInSave(prev, pid, (prof) => {
          const unlocked = Array.from(new Set([...prof.unlockedAnimals, id]));
          const nextProf = {
            ...prof,
            hasAdopted: true,
            selectedAnimalId: id,
            unlockedAnimals: unlocked,
            animalNames: { ...prof.animalNames, [id]: chosenName },
          };
          syncAnimalToPhaser(id, nextProf.customizations[id], chosenName);
          return nextProf;
        });
      });
      navigateTo('valley');
    },
    [navigateTo, syncAnimalToPhaser, updateAndPersist],
  );

  const handleStartLevel = useCallback(
    (levelId: LevelId) => {
      if (!activeProfile) return;
      const lvl = getLevelById(levelId);
      if (lvl.featuredAnimalId) {
        const fid = lvl.featuredAnimalId;
        updateAndPersist((prev) => {
          const pid = prev.activeProfileId ?? 'sarah';
          return updateProfileInSave(prev, pid, (prof) => ({
            ...prof,
            selectedAnimalId: fid,
            unlockedAnimals: Array.from(new Set([...prof.unlockedAnimals, fid])),
          }));
        });
        syncAnimalToPhaser(fid, activeProfile.customizations[fid], activeProfile.animalNames[fid]);
      }
      navigateTo('spa', levelId);
    },
    [activeProfile, navigateTo, syncAnimalToPhaser, updateAndPersist],
  );

  const handleSelectValleyLocation = useCallback(
    (loc: ValleyLocation) => {
      if (!activeProfile) return;
      if (loc.id === 'spa') {
        const nextUnfinished = ([1, 2, 3, 4, 5, 6] as LevelId[]).find(
          (lvl) => !activeProfile.completedLevels.includes(lvl),
        );
        handleStartLevel(nextUnfinished ?? 1);
        return;
      }
      navigateTo(loc.id);
    },
    [activeProfile, handleStartLevel, navigateTo],
  );

  const handleSelectAnimalInSalon = useCallback(
    (id: AnimalId) => {
      if (!activeProfile) return;
      audioEngine.playSparkleChime();
      updateAndPersist((prev) => {
        const pid = prev.activeProfileId ?? 'sarah';
        return updateProfileInSave(prev, pid, (prof) => ({ ...prof, selectedAnimalId: id }));
      });
      syncAnimalToPhaser(id, activeProfile.customizations[id], activeProfile.animalNames[id]);
    },
    [activeProfile, syncAnimalToPhaser, updateAndPersist],
  );

  const handleUnlockAnimalInSalon = useCallback(
    (id: AnimalId) => {
      if (!activeProfile) return;
      const cost = ANIMAL_PRESETS[id].unlockCostStars;
      if (activeProfile.stars < cost) return;
      audioEngine.playCelebration();
      updateAndPersist((prev) => {
        const pid = prev.activeProfileId ?? 'sarah';
        return updateProfileInSave(prev, pid, (prof) => ({
          ...prof,
          stars: prof.stars - cost,
          selectedAnimalId: id,
          unlockedAnimals: Array.from(new Set([...prof.unlockedAnimals, id])),
        }));
      });
      syncAnimalToPhaser(id, activeProfile.customizations[id], activeProfile.animalNames[id]);
    },
    [activeProfile, syncAnimalToPhaser, updateAndPersist],
  );

  const handleUpdateAppearance = useCallback(
    (nextAppearance: AnimalAppearance) => {
      if (!activeProfile) return;
      const aid = activeProfile.selectedAnimalId;
      audioEngine.playButtonPop();
      updateAndPersist((prev) => {
        const pid = prev.activeProfileId ?? 'sarah';
        return updateProfileInSave(prev, pid, (prof) => ({
          ...prof,
          customizations: { ...prof.customizations, [aid]: nextAppearance },
        }));
      });
      syncAnimalToPhaser(aid, nextAppearance, activeProfile.animalNames[aid]);
    },
    [activeProfile, syncAnimalToPhaser, updateAndPersist],
  );

  const handleApplyQuickAccessory = useCallback(() => {
    if (!activeProfile) return;
    const aid = activeProfile.selectedAnimalId;
    const current = activeProfile.customizations[aid];
    const idx = QUICK_ACCESSORIES.indexOf(current.hairAccessory);
    const nextAccessory = QUICK_ACCESSORIES[(idx + 1) % QUICK_ACCESSORIES.length];
    handleUpdateAppearance({ ...current, hairAccessory: nextAccessory });
  }, [activeProfile, handleUpdateAppearance]);

  const handleStableCare = useCallback(
    (kind: 'feed' | 'water' | 'pet' | 'sleep') => {
      updateAndPersist((prev) => {
        const pid = prev.activeProfileId ?? 'sarah';
        return updateProfileInSave(prev, pid, (prof) => ({
          ...prof,
          stars: prof.stars + (kind === 'sleep' ? 0 : 1),
          care: {
            happiness: Math.min(100, prof.care.happiness + (kind === 'pet' || kind === 'feed' ? 8 : 4)),
            cleanliness: prof.care.cleanliness,
            energy: Math.min(100, prof.care.energy + (kind === 'sleep' || kind === 'feed' ? 12 : 4)),
          },
        }));
      });
    },
    [updateAndPersist],
  );

  const handleGardenPlots = useCallback(
    (nextPlots: GardenPlotState[], gainedPetals: number, gainedStars: number) => {
      updateAndPersist((prev) => {
        const pid = prev.activeProfileId ?? 'sarah';
        return updateProfileInSave(prev, pid, (prof) => ({
          ...prof,
          gardenPlots: nextPlots,
          petals: prof.petals + gainedPetals,
          stars: prof.stars + gainedStars,
        }));
      });
    },
    [updateAndPersist],
  );

  const handleCastleFind = useCallback(
    (itemId: string, rewardStars: number) => {
      updateAndPersist((prev) => {
        const pid = prev.activeProfileId ?? 'sarah';
        return updateProfileInSave(prev, pid, (prof) => ({
          ...prof,
          castleFoundItems: Array.from(new Set([...prof.castleFoundItems, itemId])),
          stars: prof.stars + rewardStars,
        }));
      });
    },
    [updateAndPersist],
  );

  const handleCastleReset = useCallback(() => {
    updateAndPersist((prev) => {
      const pid = prev.activeProfileId ?? 'sarah';
      return updateProfileInSave(prev, pid, (prof) => ({
        ...prof,
        castleFoundItems: [],
      }));
    });
  }, [updateAndPersist]);

  const handleMiniGameComplete = useCallback(
    (game: 'bubbleCatch' | 'butterflyChase' | 'magicalMemory', score: number, earnedStars: number) => {
      updateAndPersist((prev) => {
        const pid = prev.activeProfileId ?? 'sarah';
        return updateProfileInSave(prev, pid, (prof) => ({
          ...prof,
          stars: prof.stars + earnedStars,
          miniGameBestScores: {
            ...prof.miniGameBestScores,
            [game]: Math.max(prof.miniGameBestScores[game], score),
          },
        }));
      });
    },
    [updateAndPersist],
  );

  const handleUpdateAalsmeer = useCallback(
    (nextAalsmeer: AalsmeerProgress, gainedStars: number, equipFlowerCrown?: boolean) => {
      updateAndPersist((prev) => {
        const pid = prev.activeProfileId ?? 'sarah';
        return updateProfileInSave(prev, pid, (prof) => {
          const aid = prof.selectedAnimalId;
          const nextCustom = equipFlowerCrown
            ? {
                ...prof.customizations,
                [aid]: { ...prof.customizations[aid], hairAccessory: 'flower-crown' as const },
              }
            : prof.customizations;
          if (equipFlowerCrown) {
            syncAnimalToPhaser(aid, nextCustom[aid], prof.animalNames[aid]);
          }
          return {
            ...prof,
            stars: prof.stars + gainedStars,
            aalsmeer: nextAalsmeer,
            customizations: nextCustom,
          };
        });
      });
    },
    [syncAnimalToPhaser, updateAndPersist],
  );

  const handleUpdateAudio = useCallback(
    (nextAudio: AudioSettings) => {
      audioEngine.updateSettings(nextAudio);
      updateAndPersist((prev) => {
        const pid = prev.activeProfileId ?? 'sarah';
        return updateProfileInSave(prev, pid, (prof) => ({ ...prof, settings: nextAudio }));
      });
    },
    [updateAndPersist],
  );

  const handleToggleMute = useCallback(() => {
    if (!activeProfile) return;
    audioEngine.unlockAndStartMusic();
    handleUpdateAudio({ ...activeProfile.settings, muted: !activeProfile.settings.muted });
  }, [activeProfile, handleUpdateAudio]);

  const handleImportSave = useCallback(
    (imported: SaveData) => {
      setSaveData(imported);
      void persistSaveData(imported);
      const pid = imported.activeProfileId ?? 'sarah';
      const prof = imported.profiles[pid];
      audioEngine.updateSettings(prof.settings);
      const aid = prof.selectedAnimalId;
      syncAnimalToPhaser(aid, prof.customizations[aid], prof.animalNames[aid]);
    },
    [syncAnimalToPhaser],
  );

  const handleResetCurrentProfile = useCallback(() => {
    if (!saveData) return;
    const pid = saveData.activeProfileId ?? 'sarah';
    const freshProf = createDefaultProfileData(pid);
    updateAndPersist((prev) => ({
      ...prev,
      profiles: { ...prev.profiles, [pid]: freshProf },
    }));
    const aid = freshProf.selectedAnimalId;
    syncAnimalToPhaser(aid, freshProf.customizations[aid], freshProf.animalNames[aid]);
    setSettingsOpen(false);
    navigateTo('title');
  }, [navigateTo, saveData, syncAnimalToPhaser, updateAndPersist]);

  if (!saveData || !activeProfile) {
    return (
      <div className="rv-loading-screen">
        <span>Opening Rainbow Valley...</span>
      </div>
    );
  }

  const activeAnimalId = activeProfile.selectedAnimalId;
  const activeAnimalName = activeProfile.animalNames[activeAnimalId];

  return (
    <main className="rv-shell">
      <div ref={stageRef} className="rv-stage-host" aria-label="My Magical Unicorn game canvas" />

      {activeScene === 'profiles' && (
        <ProfileSelectOverlay saveData={saveData} onSelectProfile={handleSelectProfile} />
      )}

      {activeScene === 'title' && (
        <TitleOverlay
          playerName={activeProfile.displayName}
          playerPortrait={profileMeta.portraitSrc}
          hasAdopted={activeProfile.hasAdopted}
          animalName={activeAnimalName}
          muted={activeProfile.settings.muted}
          onPlay={handlePlayFromTitle}
          onSwitchProfile={() => navigateTo('profiles')}
          onToggleMute={handleToggleMute}
          onOpenSettings={() => setSettingsOpen(true)}
        />
      )}

      {activeScene === 'adopt' && (
        <AdoptUnicornModal
          playerName={activeProfile.displayName}
          selectedId={activeAnimalId}
          initialName={activeAnimalName}
          onPreviewAnimal={handlePreviewAnimal}
          onConfirmAdopt={handleConfirmAdopt}
          onBack={() => navigateTo('title')}
        />
      )}

      {activeScene === 'valley' && (
        <ValleyHud
          playerName={activeProfile.displayName}
          playerPortrait={profileMeta.portraitSrc}
          stars={activeProfile.stars}
          muted={activeProfile.settings.muted}
          onSelectLocation={handleSelectValleyLocation}
          onSwitchProfile={() => navigateTo('profiles')}
          onGoHome={() => navigateTo('title')}
          onToggleMute={handleToggleMute}
          onOpenSettings={() => setSettingsOpen(true)}
        />
      )}

      {activeScene === 'levels' && (
        <LevelSelectOverlay
          completedLevels={activeProfile.completedLevels}
          stars={activeProfile.stars}
          onSelectLevel={handleStartLevel}
          onBack={() => navigateTo('valley')}
        />
      )}

      {activeScene === 'spa' && (
        <SpaHud
          levelId={activeLevelId}
          animalName={activeAnimalName}
          celebrationPortrait={portraitForAnimal(activeAnimalId)}
          stars={activeProfile.stars}
          muted={activeProfile.settings.muted}
          onApplyQuickAccessory={handleApplyQuickAccessory}
          onOpenSalon={() => navigateTo('salon')}
          onNextLevel={handleStartLevel}
          onReplayLevel={() => gameEvents.emit('spa:replay', { levelId: activeLevelId })}
          onBackToValley={() => navigateTo('valley')}
          onToggleMute={handleToggleMute}
          onOpenSettings={() => setSettingsOpen(true)}
        />
      )}

      {activeScene === 'salon' && (
        <SalonOverlay
          selectedAnimalId={activeAnimalId}
          unlockedAnimals={activeProfile.unlockedAnimals}
          animalNames={activeProfile.animalNames}
          appearance={activeProfile.customizations[activeAnimalId]}
          stars={activeProfile.stars}
          onSelectAnimal={handleSelectAnimalInSalon}
          onUnlockAnimal={handleUnlockAnimalInSalon}
          onUpdateAppearance={handleUpdateAppearance}
          onBack={() => navigateTo('valley')}
        />
      )}

      {activeScene === 'stable' && (
        <StableOverlay
          animalName={activeAnimalName}
          care={activeProfile.care}
          stars={activeProfile.stars}
          onCareAction={handleStableCare}
          onBack={() => navigateTo('valley')}
        />
      )}

      {activeScene === 'garden' && (
        <GardenOverlay
          plots={activeProfile.gardenPlots}
          petals={activeProfile.petals}
          stars={activeProfile.stars}
          onUpdatePlots={handleGardenPlots}
          onBack={() => navigateTo('valley')}
        />
      )}

      {activeScene === 'castle' && (
        <CastleOverlay
          foundItems={activeProfile.castleFoundItems}
          stars={activeProfile.stars}
          onFindItem={handleCastleFind}
          onResetHunt={handleCastleReset}
          onBack={() => navigateTo('valley')}
        />
      )}

      {activeScene === 'minigames' && (
        <MiniGamesOverlay
          stars={activeProfile.stars}
          bestScores={activeProfile.miniGameBestScores}
          onCompleteGame={handleMiniGameComplete}
          onBack={() => navigateTo('valley')}
        />
      )}

      {activeScene === 'photo' && (
        <PhotoStudioOverlay
          animalName={activeAnimalName}
          onBack={() => navigateTo('valley')}
        />
      )}

      {activeScene === 'aalsmeer' && (
        <AalsmeerOverlay
          animalName={activeAnimalName}
          stars={activeProfile.stars}
          progress={activeProfile.aalsmeer}
          onUpdateAalsmeer={handleUpdateAalsmeer}
          onBack={() => navigateTo('valley')}
        />
      )}

      {settingsOpen && (
        <SettingsModal
          saveData={saveData}
          activeProfile={activeProfile}
          onUpdateAudio={handleUpdateAudio}
          onImportSave={handleImportSave}
          onResetProfile={handleResetCurrentProfile}
          onClose={() => setSettingsOpen(false)}
        />
      )}

      <div className="rv-rotate-overlay" role="status" aria-live="polite">
        <div className="rv-rotate-card">
          <div className="rv-rotate-phone-icon" aria-hidden="true" />
          <h2>Please Rotate Your Device</h2>
          <p>Turn your phone or tablet sideways to explore Rainbow Valley!</p>
        </div>
      </div>
    </main>
  );
};
