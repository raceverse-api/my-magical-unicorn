import React, { useState } from 'react';
import type { AudioSettings, DifficultyTier, PlayerProfileData, SaveData } from '@/data/types';
import { DIFFICULTY_CONFIGS, DIFFICULTY_TIERS } from '@/data/difficulty';
import { exportSaveDataJson, importSaveDataJson } from '@/persistence/saveStore';

interface SettingsModalProps {
  saveData: SaveData;
  activeProfile: PlayerProfileData;
  onUpdateAudio: (settings: AudioSettings) => void;
  onUpdateDifficulty: (difficulty: DifficultyTier) => void;
  onImportSave: (next: SaveData) => void;
  onResetProfile: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  saveData,
  activeProfile,
  onUpdateAudio,
  onUpdateDifficulty,
  onImportSave,
  onResetProfile,
  onClose,
}) => {
  const [showParentArea, setShowParentArea] = useState(false);
  const [importText, setImportText] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const { settings } = activeProfile;
  const currentDiff = DIFFICULTY_CONFIGS[activeProfile.preferredDifficulty];

  const handleExport = () => {
    const json = exportSaveDataJson(saveData);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'rainbow-valley-profiles-save-v4.json';
    link.click();
    URL.revokeObjectURL(url);
    setStatusMessage(`All ${saveData.profileOrder.length} local profiles exported!`);
  };

  const handleImport = (mode: 'replace' | 'merge') => {
    const parsed = importSaveDataJson(importText, { mode, existing: saveData });
    if (!parsed) {
      setStatusMessage('That save text could not be read. Please check the JSON.');
      return;
    }
    onImportSave(parsed);
    setImportText('');
    setStatusMessage(
      mode === 'merge' ? 'Profiles merged safely!' : 'Progress restored successfully!',
    );
  };

  return (
    <div className="rv-modal-backdrop" role="dialog" aria-modal="true" aria-label="Settings">
      <div className="rv-modal-panel">
        <div className="rv-modal-header">
          <h2>{activeProfile.displayName}&apos;s Settings &amp; Install</h2>
          <button
            type="button"
            className="rv-close-btn"
            onClick={onClose}
            aria-label="Close settings"
          >
            ×
          </button>
        </div>

        <div className="rv-settings-section">
          <h3>Difficulty Preference</h3>
          <div className="rv-diff-pill-row" role="radiogroup" aria-label="Player difficulty tier">
            {DIFFICULTY_TIERS.map((tier) => {
              const cfg = DIFFICULTY_CONFIGS[tier];
              const isSelected = activeProfile.preferredDifficulty === tier;
              return (
                <button
                  key={tier}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  className={`rv-diff-pill ${isSelected ? 'is-active' : ''}`}
                  onClick={() => onUpdateDifficulty(tier)}
                >
                  {cfg.label}
                </button>
              );
            })}
          </div>
          <p className="rv-local-hint">
            <strong>{currentDiff.ageRange}:</strong> {currentDiff.description}
          </p>
        </div>

        <div className="rv-settings-section">
          <h3>Audio</h3>
          <label className="rv-slider-row">
            <span>Music Volume</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.musicVolume}
              onChange={(e) =>
                onUpdateAudio({ ...settings, musicVolume: Number(e.target.value), muted: false })
              }
            />
          </label>
          <label className="rv-slider-row">
            <span>Sound Effects</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.sfxVolume}
              onChange={(e) =>
                onUpdateAudio({ ...settings, sfxVolume: Number(e.target.value), muted: false })
              }
            />
          </label>
          <label className="rv-toggle-row">
            <input
              type="checkbox"
              checked={settings.muted}
              onChange={(e) => onUpdateAudio({ ...settings, muted: e.target.checked })}
            />
            <span>Mute All Audio</span>
          </label>
        </div>

        <div className="rv-settings-section">
          <h3>Install as an App (Offline Ready)</h3>
          <ul className="rv-install-list">
            <li>
              <strong>iPhone / iPad (Safari):</strong> Tap <em>Share</em>, then choose{' '}
              <strong>Add to Home Screen</strong>.
            </li>
            <li>
              <strong>Android (Chrome):</strong> Tap the browser menu and select{' '}
              <strong>Install app</strong> or <strong>Add to Home screen</strong>.
            </li>
          </ul>
          <p className="rv-local-hint">
            Note: All local family profiles ({saveData.profileOrder.length} on this device) are
            saved privately in your browser with zero accounts or tracking.
          </p>
        </div>

        <div className="rv-settings-section">
          <button
            type="button"
            className="rv-secondary-btn"
            onClick={() => setShowParentArea((prev) => !prev)}
          >
            {showParentArea ? 'Hide Parent Save Tools' : 'Parent Save Tools (Export / Import)'}
          </button>

          {showParentArea && (
            <div className="rv-parent-box">
              <div className="rv-parent-actions">
                <button type="button" className="rv-secondary-btn" onClick={handleExport}>
                  Export Save JSON
                </button>
                <button type="button" className="rv-danger-btn" onClick={onResetProfile}>
                  Reset {activeProfile.displayName}&apos;s Progress
                </button>
              </div>
              <textarea
                className="rv-import-area"
                rows={3}
                placeholder="Paste exported V1–V4 save JSON here to restore..."
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
              />
              <div className="rv-parent-actions">
                <button
                  type="button"
                  className="rv-secondary-btn"
                  onClick={() => handleImport('replace')}
                >
                  Import (Replace)
                </button>
                <button
                  type="button"
                  className="rv-secondary-btn"
                  onClick={() => handleImport('merge')}
                >
                  Import (Merge Profiles)
                </button>
              </div>
              {statusMessage && <p className="rv-status-msg">{statusMessage}</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
