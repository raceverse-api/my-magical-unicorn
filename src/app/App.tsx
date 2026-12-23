import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { AudioSettings, GameSceneId, SaveData, UnicornPresetId } from '@/data/types';
import { UNICORN_PRESETS, type ValleyLocation } from '@/data/unicorns';
import {
  createDefaultSaveData,
  loadSaveData,
  persistSaveData,
} from '@/persistence/saveStore';
import {
  createUnicornGame,
  type UnicornGameController,
} from '@/game/createGame';
import { audioEngine } from '@/game/systems/audioEngine';
import { TitleOverlay } from '@/components/TitleOverlay';
import { AdoptUnicornModal } from '@/components/AdoptUnicornModal';
import { ValleyHud } from '@/components/ValleyHud';
import { SpaHud } from '@/components/SpaHud';
import { SettingsModal } from '@/components/SettingsModal';

export const App: React.FC = () => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const gameCtrlRef = useRef<UnicornGameController | null>(null);

  const [saveData, setSaveData] = useState<SaveData | null>(null);
  const [activeScene, setActiveScene] = useState<GameSceneId>('title');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [valleyNotice, setValleyNotice] = useState<string | null>(null);

  // Load saved progress from IndexedDB on startup
  useEffect(() => {
    let mounted = true;
    void loadSaveData().then((loaded) => {
      if (!mounted) return;
      setSaveData(loaded);
      audioEngine.updateSettings(loaded.settings);
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Boot Phaser 3 once saveData is ready
  useEffect(() => {
    if (!saveData || !stageRef.current || gameCtrlRef.current) return;

    const selected = saveData.selectedUnicornId;
    const ctrl = createUnicornGame(stageRef.current, {
      activeScene: 'title',
      appearance: saveData.customizations[selected],
      unicornName: saveData.unicornNames[selected],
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

  const navigateTo = useCallback((nextScene: GameSceneId) => {
    audioEngine.unlockAndStartMusic();
    audioEngine.playButtonPop();
    setActiveScene(nextScene);
    gameCtrlRef.current?.navigate(nextScene);
    if (nextScene === 'title' || nextScene === 'adopt') {
      window.dispatchEvent(new CustomEvent('rv:title-layout', { detail: nextScene }));
    }
  }, []);

  const handlePlayFromTitle = useCallback(() => {
    if (!saveData) return;
    if (saveData.hasAdopted) {
      navigateTo('valley');
    } else {
      navigateTo('adopt');
    }
  }, [navigateTo, saveData]);

  const handlePreviewStarter = useCallback((id: UnicornPresetId) => {
    audioEngine.unlockAndStartMusic();
    audioEngine.playSparkleChime();
    const preset = UNICORN_PRESETS[id];
    gameCtrlRef.current?.updateUnicorn(preset.appearance, preset.defaultName);
  }, []);

  const handleConfirmAdopt = useCallback(
    (id: UnicornPresetId, chosenName: string) => {
      audioEngine.unlockAndStartMusic();
      audioEngine.playCelebration();
      updateAndPersist((prev) => {
        const next: SaveData = {
          ...prev,
          hasAdopted: true,
          selectedUnicornId: id,
          unicornNames: {
            ...prev.unicornNames,
            [id]: chosenName,
          },
          stars: Math.max(prev.stars, 5),
        };
        gameCtrlRef.current?.updateUnicorn(next.customizations[id], chosenName);
        return next;
      });
      setActiveScene('valley');
      gameCtrlRef.current?.navigate('valley');
    },
    [updateAndPersist],
  );

  const handleSelectValleyLocation = useCallback(
    (loc: ValleyLocation) => {
      if (loc.availableInMilestone && loc.id === 'spa') {
        navigateTo('spa');
        return;
      }
      audioEngine.unlockAndStartMusic();
      audioEngine.playSparkleChime();
      setValleyNotice(`${loc.label} opens in an upcoming Rainbow Valley update!`);
      window.setTimeout(() => {
        setValleyNotice((current) =>
          current?.startsWith(loc.label) ? null : current,
        );
      }, 2800);
    },
    [navigateTo],
  );

  const handleUpdateAudio = useCallback(
    (nextAudio: AudioSettings) => {
      audioEngine.updateSettings(nextAudio);
      updateAndPersist((prev) => ({
        ...prev,
        settings: nextAudio,
      }));
    },
    [updateAndPersist],
  );

  const handleToggleMute = useCallback(() => {
    if (!saveData) return;
    audioEngine.unlockAndStartMusic();
    handleUpdateAudio({
      ...saveData.settings,
      muted: !saveData.settings.muted,
    });
  }, [handleUpdateAudio, saveData]);

  const handleImportSave = useCallback((imported: SaveData) => {
    setSaveData(imported);
    audioEngine.updateSettings(imported.settings);
    void persistSaveData(imported);
    const id = imported.selectedUnicornId;
    gameCtrlRef.current?.updateUnicorn(imported.customizations[id], imported.unicornNames[id]);
  }, []);

  const handleResetSave = useCallback(() => {
    const fresh = createDefaultSaveData();
    setSaveData(fresh);
    audioEngine.updateSettings(fresh.settings);
    void persistSaveData(fresh);
    gameCtrlRef.current?.updateUnicorn(
      fresh.customizations[fresh.selectedUnicornId],
      fresh.unicornNames[fresh.selectedUnicornId],
    );
    setSettingsOpen(false);
    setActiveScene('title');
    gameCtrlRef.current?.navigate('title');
  }, []);

  if (!saveData) {
    return (
      <div className="rv-loading-screen">
        <span>Opening Rainbow Valley...</span>
      </div>
    );
  }

  const activeUnicornName = saveData.unicornNames[saveData.selectedUnicornId];

  return (
    <main className="rv-shell">
      <div ref={stageRef} className="rv-stage-host" aria-label="My Magical Unicorn game canvas" />

      {activeScene === 'title' && (
        <TitleOverlay
          hasAdopted={saveData.hasAdopted}
          unicornName={activeUnicornName}
          muted={saveData.settings.muted}
          onPlay={handlePlayFromTitle}
          onToggleMute={handleToggleMute}
          onOpenSettings={() => setSettingsOpen(true)}
        />
      )}

      {activeScene === 'adopt' && (
        <AdoptUnicornModal
          selectedId={saveData.selectedUnicornId}
          initialName={activeUnicornName}
          onPreviewUnicorn={handlePreviewStarter}
          onConfirmAdopt={handleConfirmAdopt}
          onBack={() => navigateTo('title')}
        />
      )}

      {activeScene === 'valley' && (
        <ValleyHud
          unicornName={activeUnicornName}
          stars={saveData.stars}
          care={saveData.care}
          muted={saveData.settings.muted}
          noticeText={valleyNotice}
          onSelectLocation={handleSelectValleyLocation}
          onGoHome={() => navigateTo('title')}
          onToggleMute={handleToggleMute}
          onOpenSettings={() => setSettingsOpen(true)}
        />
      )}

      {activeScene === 'spa' && (
        <SpaHud
          unicornName={activeUnicornName}
          stars={saveData.stars}
          muted={saveData.settings.muted}
          onBackToValley={() => navigateTo('valley')}
          onToggleMute={handleToggleMute}
          onOpenSettings={() => setSettingsOpen(true)}
        />
      )}

      {settingsOpen && (
        <SettingsModal
          saveData={saveData}
          onUpdateAudio={handleUpdateAudio}
          onImportSave={handleImportSave}
          onResetSave={handleResetSave}
          onClose={() => setSettingsOpen(false)}
        />
      )}
    </main>
  );
};
