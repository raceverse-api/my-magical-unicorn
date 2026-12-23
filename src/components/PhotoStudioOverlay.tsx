import React, { useState } from 'react';
import type { UnicornExpression } from '@/data/types';
import { audioEngine } from '@/game/systems/audioEngine';
import { MonoIcon } from './Icons';

interface PhotoStudioOverlayProps {
  animalName: string;
  onBack: () => void;
}

const PHOTO_BACKGROUNDS = [
  { key: 'bg-valley', label: 'Valley' },
  { key: 'bg-spa', label: 'Spa' },
  { key: 'bg-stable', label: 'Stable' },
  { key: 'bg-castle', label: 'Castle' },
  { key: 'bg-aalsmeer', label: 'Aalsmeer' },
];

const POSES: Array<{ id: UnicornExpression; label: string }> = [
  { id: 'happy', label: 'Smile' },
  { id: 'delighted', label: 'Bounce' },
  { id: 'silly', label: 'Silly' },
  { id: 'enjoying', label: 'Cozy' },
  { id: 'sleepy', label: 'Sleepy' },
];

export const PhotoStudioOverlay: React.FC<PhotoStudioOverlayProps> = ({
  animalName,
  onBack,
}) => {
  const [activeBg, setActiveBg] = useState('bg-valley');
  const [activePose, setActivePose] = useState<UnicornExpression>('happy');
  const [frameOn, setFrameOn] = useState(true);
  const [flash, setFlash] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const selectBg = (key: string) => {
    setActiveBg(key);
    window.dispatchEvent(new CustomEvent('rv:dest-action', { detail: { type: 'bg', bgKey: key } }));
  };

  const selectPose = (pose: UnicornExpression) => {
    setActivePose(pose);
    window.dispatchEvent(
      new CustomEvent('rv:dest-action', { detail: { type: 'pose', expression: pose } }),
    );
  };

  const snapAndDownload = () => {
    audioEngine.playSparkleChime();
    setFlash(true);
    window.setTimeout(() => setFlash(false), 260);

    const canvas = document.querySelector<HTMLCanvasElement>('.rv-stage-host canvas');
    if (canvas) {
      try {
        const dataUrl = canvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.href = dataUrl;
        link.download = `${animalName.toLowerCase().replace(/\s+/g, '-')}-photo.png`;
        link.click();
        setSavedNotice(`Saved ${animalName}'s photo as PNG!`);
      } catch {
        setSavedNotice('Photo snapped!');
      }
    } else {
      setSavedNotice('Photo snapped!');
    }
    window.setTimeout(() => setSavedNotice(null), 2600);
  };

  return (
    <div className="rv-overlay rv-photo-screen">
      {frameOn && <div className="rv-photo-frame" aria-hidden="true" />}
      {flash && <div className="rv-shutter-flash" aria-hidden="true" />}

      <div className="rv-hud-top">
        <div className="rv-spa-title-block">
          <button type="button" className="rv-icon-btn" onClick={onBack} aria-label="Back to Valley">
            <MonoIcon name="back" size={22} />
          </button>
          <div className="rv-spa-title-meta">
            <span className="rv-spa-level-tag">Photo Studio</span>
            <span className="rv-spa-level-name">{animalName}</span>
          </div>
        </div>

        <button
          type="button"
          className="rv-cta-primary"
          onClick={snapAndDownload}
          aria-label="Take and save PNG photo"
        >
          <MonoIcon name="camera" size={22} />
          <span>Snap PNG</span>
        </button>
      </div>

      {savedNotice && <div className="rv-floating-notice">{savedNotice}</div>}

      <div className="rv-photo-controls">
        <div className="rv-spa-capsule">
          {PHOTO_BACKGROUNDS.map((bg) => (
            <button
              key={bg.key}
              type="button"
              className={`rv-opt-btn ${activeBg === bg.key ? 'is-active' : ''}`}
              onClick={() => selectBg(bg.key)}
            >
              {bg.label}
            </button>
          ))}
          <span className="rv-tool-divider" />
          {POSES.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`rv-opt-btn ${activePose === p.id ? 'is-active' : ''}`}
              onClick={() => selectPose(p.id)}
            >
              {p.label}
            </button>
          ))}
          <span className="rv-tool-divider" />
          <button
            type="button"
            className={`rv-opt-btn ${frameOn ? 'is-active' : ''}`}
            onClick={() => setFrameOn((f) => !f)}
          >
            Frame
          </button>
        </div>
      </div>
    </div>
  );
};
