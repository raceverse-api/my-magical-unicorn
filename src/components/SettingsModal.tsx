import React, { useState } from 'react';
import type { AudioSettings, SaveData } from '@/data/types';
import { exportSaveDataJson, importSaveDataJson } from '@/persistence/saveStore';

interface SettingsModalProps {
  saveData: SaveData;
  onUpdateAudio: (settings: AudioSettings) => void;
  onImportSave: (next: SaveData) => void;
  onResetSave: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  saveData,
  onUpdateAudio,
  onImportSave,
  onResetSave,
  onClose,
}) => {
  const [showParentArea, setShowParentArea] = useState(false);
  const [importText, setImportText] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const { settings } = saveData;

  const handleExport = () => {
    const json = exportSaveDataJson(saveData);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'rainbow-valley-save.json';
    link.click();
    URL.revokeObjectURL(url);
    setStatusMessage('Save file downloaded!');
  };

  const handleImport = () => {
    const parsed = importSaveDataJson(importText);
    if (!parsed) {
      setStatusMessage('That save text could not be read. Please check the JSON.');
      return;
    }
    onImportSave(parsed);
    setImportText('');
    setStatusMessage('Progress restored successfully!');
  };

  return (
    <div className="rv-modal-backdrop" role="dialog" aria-modal="true" aria-label="Settings">
      <div className="rv-modal-panel">
        <div className="rv-modal-header">
          <h2>Sound &amp; Tablet Setup</h2>
          <button type="button" className="rv-close-btn" onClick={onClose} aria-label="Close settings">
            ×
          </button>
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
          <h3>Install on Tablet (Offline Ready)</h3>
          <ul className="rv-install-list">
            <li>
              <strong>iPad (Safari):</strong> Tap the <em>Share</em> button in Safari, then choose{' '}
              <strong>Add to Home Screen</strong>.
            </li>
            <li>
              <strong>Android Tablet (Chrome):</strong> Tap the browser menu and select{' '}
              <strong>Install App</strong> or <strong>Add to Home Screen</strong>.
            </li>
          </ul>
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
                <button type="button" className="rv-danger-btn" onClick={onResetSave}>
                  Reset All Progress
                </button>
              </div>
              <textarea
                className="rv-import-area"
                rows={3}
                placeholder="Paste exported save JSON here to restore..."
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
              />
              <button type="button" className="rv-secondary-btn" onClick={handleImport}>
                Import Save JSON
              </button>
              {statusMessage && <p className="rv-status-msg">{statusMessage}</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
