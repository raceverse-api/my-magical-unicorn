import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { UnicornExpression } from '@/data/types';
import { audioEngine } from '@/game/systems/audioEngine';
import {
  canUseNativeFileShare,
  capturePhotoFromCanvas,
  downloadCapturedPhoto,
  revokeCapturedPhoto,
  shareCapturedPhoto,
  type CapturedPhoto,
  type PhotoActionResult,
  type PhotoDecorationId,
} from '@/game/systems/photoExport';
import { MonoIcon, type MonoIconName } from './Icons';
import '@/styles/photo-studio.css';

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

const DECORATIONS: Array<{ id: PhotoDecorationId; label: string; icon: MonoIconName }> = [
  { id: 'sparkles', label: 'Sparkles', icon: 'sparkles' },
  { id: 'hearts', label: 'Hearts', icon: 'heart' },
  { id: 'flowers', label: 'Flowers', icon: 'flower' },
  { id: 'none', label: 'No Decor', icon: 'check' },
];

export const PhotoStudioOverlay: React.FC<PhotoStudioOverlayProps> = ({
  animalName,
  onBack,
}) => {
  const [activeBg, setActiveBg] = useState('bg-valley');
  const [activePose, setActivePose] = useState<UnicornExpression>('happy');
  const [frameOn, setFrameOn] = useState(true);
  const [decorationId, setDecorationId] = useState<PhotoDecorationId>('sparkles');
  const [flash, setFlash] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const [capturedPhoto, setCapturedPhoto] = useState<CapturedPhoto | null>(null);
  const [actionStatus, setActionStatus] = useState<PhotoActionResult | null>(null);
  const [captureError, setCaptureError] = useState<string | null>(null);

  const capturedPhotoRef = useRef<CapturedPhoto | null>(null);
  const flashTimerRef = useRef<number | null>(null);

  useEffect(() => {
    capturedPhotoRef.current = capturedPhoto;
  }, [capturedPhoto]);

  // Revoke any active Blob URL when PhotoStudioOverlay unmounts to prevent memory leaks
  useEffect(() => {
    return () => {
      if (flashTimerRef.current !== null) {
        window.clearTimeout(flashTimerRef.current);
      }
      revokeCapturedPhoto(capturedPhotoRef.current);
    };
  }, []);

  const selectBg = (key: string) => {
    audioEngine.playButtonPop();
    setActiveBg(key);
    window.dispatchEvent(new CustomEvent('rv:dest-action', { detail: { type: 'bg', bgKey: key } }));
  };

  const selectPose = (pose: UnicornExpression) => {
    audioEngine.playButtonPop();
    setActivePose(pose);
    window.dispatchEvent(
      new CustomEvent('rv:dest-action', { detail: { type: 'pose', expression: pose } }),
    );
  };

  const cycleDecoration = () => {
    audioEngine.playButtonPop();
    const idx = DECORATIONS.findIndex((d) => d.id === decorationId);
    const next = DECORATIONS[(idx + 1) % DECORATIONS.length];
    setDecorationId(next.id);
  };

  const dismissPreview = useCallback(() => {
    audioEngine.playButtonPop();
    setCapturedPhoto((prev) => {
      revokeCapturedPhoto(prev);
      return null;
    });
    setActionStatus(null);
    setCaptureError(null);
  }, []);

  const handleTakePhoto = useCallback(async () => {
    if (capturing) return;
    setCapturing(true);
    setCaptureError(null);
    setActionStatus(null);

    audioEngine.playSparkleChime();
    setFlash(true);
    if (flashTimerRef.current !== null) {
      window.clearTimeout(flashTimerRef.current);
    }
    flashTimerRef.current = window.setTimeout(() => {
      setFlash(false);
      flashTimerRef.current = null;
    }, 260);

    const canvas = document.querySelector<HTMLCanvasElement>('.rv-stage-host canvas');
    if (!canvas) {
      setCapturing(false);
      setCaptureError('Camera stage is still warming up — please tap Take Photo again!');
      return;
    }

    try {
      const nextPhoto = await capturePhotoFromCanvas(canvas, {
        animalName,
        frameEnabled: frameOn,
        decorationId,
      });
      setCapturedPhoto((prev) => {
        revokeCapturedPhoto(prev);
        return nextPhoto;
      });
    } catch {
      setCaptureError('Could not snap the photo right now. Please try again!');
    } finally {
      setCapturing(false);
    }
  }, [animalName, capturing, decorationId, frameOn]);

  const nativeShareAvailable = capturedPhoto ? canUseNativeFileShare(capturedPhoto.file) : false;

  const handleSavePhoto = useCallback(() => {
    if (!capturedPhoto) return;
    audioEngine.playButtonPop();

    // On iPadOS / iOS / Android with Web Share file support, invoke navigator.share
    // directly inside this click gesture so the native sheet (with "Save Image") opens reliably.
    if (canUseNativeFileShare(capturedPhoto.file)) {
      void shareCapturedPhoto(capturedPhoto, animalName).then((res) => {
        setActionStatus(res);
      });
      return;
    }

    // Fallback: Blob URL download (never opens a data: URL or leaves the preview)
    const result = downloadCapturedPhoto(capturedPhoto);
    setActionStatus(result);
  }, [animalName, capturedPhoto]);

  const handleSharePhoto = useCallback(() => {
    if (!capturedPhoto) return;
    audioEngine.playButtonPop();

    if (canUseNativeFileShare(capturedPhoto.file)) {
      void shareCapturedPhoto(capturedPhoto, animalName).then((res) => {
        setActionStatus(res);
      });
      return;
    }

    // Graceful fallback when native Web Share API is unavailable
    const result = downloadCapturedPhoto(capturedPhoto);
    setActionStatus({
      status: result.status,
      message:
        result.status === 'downloaded'
          ? `Native Share is unavailable here — downloaded ${capturedPhoto.filename} instead!`
          : result.message,
    });
  }, [animalName, capturedPhoto]);

  const activeDecor = DECORATIONS.find((d) => d.id === decorationId) ?? DECORATIONS[0];

  return (
    <div className="rv-overlay rv-photo-screen">
      {!capturedPhoto && frameOn && <div className="rv-photo-frame" aria-hidden="true" />}

      {!capturedPhoto && decorationId !== 'none' && (
        <div className="rv-photo-decor-layer" aria-hidden="true">
          {(['pos-tl', 'pos-tr', 'pos-bl', 'pos-br'] as const).map((pos) => (
            <span key={pos} className={`rv-photo-corner-accent is-${decorationId} ${pos}`}>
              <MonoIcon name={activeDecor.icon} size={26} />
            </span>
          ))}
        </div>
      )}

      {flash && <div className="rv-shutter-flash" aria-hidden="true" />}

      {!capturedPhoto && (
        <>
          <div className="rv-hud-top">
            <div className="rv-spa-title-block">
              <button
                type="button"
                className="rv-icon-btn"
                onClick={onBack}
                aria-label="Back to Valley"
              >
                <MonoIcon name="back" size={22} />
              </button>
              <div className="rv-spa-title-meta">
                <span className="rv-spa-level-tag">Photo Studio</span>
                <span className="rv-spa-level-name">{animalName}</span>
              </div>
            </div>

            <button
              type="button"
              className="rv-cta-primary rv-photo-shutter-btn"
              onClick={handleTakePhoto}
              disabled={capturing}
              aria-label="Take Photo"
            >
              <MonoIcon name="camera" size={22} />
              <span>{capturing ? 'Snapping…' : 'Take Photo'}</span>
            </button>
          </div>

          {captureError && (
            <div className="rv-floating-notice" role="status">
              {captureError}
            </div>
          )}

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
                onClick={() => {
                  audioEngine.playButtonPop();
                  setFrameOn((f) => !f);
                }}
              >
                Frame
              </button>
              <button
                type="button"
                className={`rv-opt-btn ${decorationId !== 'none' ? 'is-active' : ''}`}
                onClick={cycleDecoration}
                aria-label={`Decoration: ${activeDecor.label}`}
              >
                {activeDecor.label}
              </button>
            </div>
          </div>
        </>
      )}

      {capturedPhoto && (
        <div
          className="rv-photo-preview-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`${animalName}'s Photo Preview`}
        >
          <div className="rv-photo-preview-shell">
            <div className="rv-photo-preview-header">
              <div className="rv-photo-preview-heading">
                <span className="rv-photo-preview-sparkle-badge" aria-hidden="true">
                  <MonoIcon name="sparkles" size={20} />
                </span>
                <div>
                  <span className="rv-photo-preview-eyebrow">Magical Snapshot Ready!</span>
                  <h2 className="rv-photo-preview-title">{animalName}&apos;s Photo</h2>
                </div>
              </div>

              <button
                type="button"
                className="rv-photo-preview-back-btn"
                onClick={dismissPreview}
              >
                <MonoIcon name="back" size={18} />
                <span>Back to Studio</span>
              </button>
            </div>

            <div className="rv-photo-stage-card">
              <span className="rv-photo-sparkle-float s1" aria-hidden="true">
                <MonoIcon name="sparkles" size={20} />
              </span>
              <span className="rv-photo-sparkle-float s2" aria-hidden="true">
                <MonoIcon name="star-solid" size={16} />
              </span>
              <span className="rv-photo-sparkle-float s3" aria-hidden="true">
                <MonoIcon name="sparkles" size={18} />
              </span>
              <img
                src={capturedPhoto.objectUrl}
                alt={`Captured photograph of ${animalName}`}
                className="rv-photo-preview-img"
              />
            </div>

            {actionStatus && (
              <div
                className={`rv-photo-status-banner ${
                  actionStatus.status === 'downloaded' || actionStatus.status === 'shared'
                    ? 'is-success'
                    : actionStatus.status === 'error'
                      ? 'is-error'
                      : ''
                }`}
                role="status"
              >
                {actionStatus.message}
              </div>
            )}

            <div className="rv-photo-preview-actions">
              <button
                type="button"
                className="rv-photo-action-btn is-primary"
                onClick={handleSavePhoto}
              >
                <MonoIcon name="camera" size={20} />
                <span>{nativeShareAvailable ? 'Save Photo' : 'Download PNG'}</span>
              </button>

              <button
                type="button"
                className="rv-photo-action-btn is-share"
                onClick={handleSharePhoto}
              >
                <MonoIcon name="sparkles" size={20} />
                <span>Share</span>
              </button>

              <button
                type="button"
                className="rv-photo-action-btn is-secondary"
                onClick={dismissPreview}
              >
                <MonoIcon name="replay" size={19} />
                <span>Take Another</span>
              </button>
            </div>

            <p className="rv-photo-preview-hint">
              {nativeShareAvailable
                ? 'Tap Save Photo or Share, then choose "Save Image" to add it to your iPad Photos.'
                : 'Your photo stays right here on this device — tap Download PNG to save a copy.'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
