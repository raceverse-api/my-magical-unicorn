// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PhotoStudioOverlay } from '@/components/PhotoStudioOverlay';
import { buildPhotoFilename } from '@/game/systems/photoExport';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('MMU-V11-PHOTO-STUDIO-IPAD-EXPERIENCE-16 — In-Game Preview, Web Share & Blob Fallback', () => {
  let container: HTMLDivElement;
  let root: Root;
  let stageHost: HTMLDivElement;
  let objectUrlCounter = 0;
  let createObjectURLSpy: ReturnType<typeof vi.fn>;
  let revokeObjectURLSpy: ReturnType<typeof vi.fn>;
  let anchorClicks: Array<{ href: string; download: string }>;
  let origCreateElement: typeof document.createElement;

  const findButton = (text: string): HTMLButtonElement => {
    const btn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes(text),
    );
    if (!btn) throw new Error(`Button containing "${text}" not found`);
    return btn;
  };

  const clickButton = async (text: string): Promise<void> => {
    const btn = findButton(text);
    await act(async () => {
      btn.click();
      await Promise.resolve();
      await Promise.resolve();
    });
  };

  beforeEach(() => {
    objectUrlCounter = 0;
    anchorClicks = [];

    const fakeCtx = {
      drawImage: vi.fn(),
      save: vi.fn(),
      restore: vi.fn(),
      beginPath: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      quadraticCurveTo: vi.fn(),
      bezierCurveTo: vi.fn(),
      arc: vi.fn(),
      closePath: vi.fn(),
      stroke: vi.fn(),
      fill: vi.fn(),
      translate: vi.fn(),
      strokeStyle: '',
      fillStyle: '',
      lineWidth: 1,
      shadowColor: '',
      shadowBlur: 0,
    };

    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
      fakeCtx as unknown as CanvasRenderingContext2D,
    );
    vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation(function (cb, type) {
      const pngBytes = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13]);
      cb(new Blob([pngBytes], { type: type ?? 'image/png' }));
    });

    createObjectURLSpy = vi.fn(() => {
      objectUrlCounter += 1;
      return `blob:http://localhost:5187/photo-${objectUrlCounter}`;
    });
    revokeObjectURLSpy = vi.fn();

    Object.defineProperty(URL, 'createObjectURL', {
      configurable: true,
      writable: true,
      value: createObjectURLSpy,
    });
    Object.defineProperty(URL, 'revokeObjectURL', {
      configurable: true,
      writable: true,
      value: revokeObjectURLSpy,
    });

    origCreateElement = document.createElement.bind(document);
    vi.spyOn(document, 'createElement').mockImplementation(((tagName: string) => {
      const el = origCreateElement(tagName);
      if (tagName.toLowerCase() === 'a') {
        vi.spyOn(el as HTMLAnchorElement, 'click').mockImplementation(() => {
          anchorClicks.push({
            href: (el as HTMLAnchorElement).getAttribute('href') ?? '',
            download: (el as HTMLAnchorElement).getAttribute('download') ?? '',
          });
        });
      }
      return el;
    }) as typeof document.createElement);

    container = origCreateElement('div') as HTMLDivElement;
    document.body.appendChild(container);
    root = createRoot(container);

    stageHost = origCreateElement('div') as HTMLDivElement;
    stageHost.className = 'rv-stage-host';
    const stageCanvas = origCreateElement('canvas') as HTMLCanvasElement;
    stageCanvas.width = 1280;
    stageCanvas.height = 800;
    stageHost.appendChild(stageCanvas);
    document.body.appendChild(stageHost);
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
    stageHost.remove();
    vi.restoreAllMocks();
    delete (navigator as unknown as Record<string, unknown>).canShare;
    delete (navigator as unknown as Record<string, unknown>).share;
  });

  it('builds clean PNG filenames for any animal name', () => {
    expect(buildPhotoFilename('Ember')).toBe('ember-rainbow-valley.png');
    expect(buildPhotoFilename('  Star Light! ')).toBe('star-light-rainbow-valley.png');
    expect(buildPhotoFilename('')).toBe('unicorn-rainbow-valley.png');
  });

  it('captures PNG into an in-game preview without automatic download or data: URL navigation', async () => {
    act(() => {
      root.render(<PhotoStudioOverlay animalName="Ember" onBack={vi.fn()} />);
    });

    await clickButton('Take Photo');

    const previewImg = container.querySelector<HTMLImageElement>('img.rv-photo-preview-img');
    expect(previewImg).not.toBeNull();
    expect(previewImg?.getAttribute('src')).toBe('blob:http://localhost:5187/photo-1');
    expect(anchorClicks).toHaveLength(0);
    expect(findButton('Take Another')).toBeTruthy();
    expect(findButton('Back to Studio')).toBeTruthy();
  });

  it('uses Web Share API with a pre-built PNG File when supported and never falsely claims Photos save', async () => {
    const canShareMock = vi.fn(() => true);
    const shareMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'canShare', { configurable: true, value: canShareMock });
    Object.defineProperty(navigator, 'share', { configurable: true, value: shareMock });

    act(() => {
      root.render(<PhotoStudioOverlay animalName="Ember" onBack={vi.fn()} />);
    });

    await clickButton('Take Photo');
    await clickButton('Save Photo');

    expect(shareMock).toHaveBeenCalledTimes(1);
    const sharePayload = shareMock.mock.calls[0][0] as { files: File[]; title: string };
    expect(sharePayload.files).toHaveLength(1);
    expect(sharePayload.files[0]).toBeInstanceOf(File);
    expect(sharePayload.files[0].name).toBe('ember-rainbow-valley.png');
    expect(sharePayload.files[0].type).toBe('image/png');

    const status = container.querySelector('[role="status"]');
    expect(status?.textContent).toContain('Save Image');
    expect(anchorClicks).toHaveLength(0);
  });

  it('falls back to Blob URL Download PNG when Web Share is unavailable and keeps preview visible', async () => {
    act(() => {
      root.render(<PhotoStudioOverlay animalName="Clover" onBack={vi.fn()} />);
    });

    await clickButton('Take Photo');
    await clickButton('Download PNG');

    expect(anchorClicks).toHaveLength(1);
    expect(anchorClicks[0].href).toBe('blob:http://localhost:5187/photo-1');
    expect(anchorClicks[0].href.startsWith('data:')).toBe(false);
    expect(anchorClicks[0].download).toBe('clover-rainbow-valley.png');

    expect(container.querySelector('img.rv-photo-preview-img')).not.toBeNull();
    expect(container.querySelector('[role="status"]')?.textContent).toContain(
      'clover-rainbow-valley.png',
    );
  });

  it('revokes Blob URLs on Take Another, repeated captures, and unmount', async () => {
    act(() => {
      root.render(<PhotoStudioOverlay animalName="Luna" onBack={vi.fn()} />);
    });

    await clickButton('Take Photo');
    expect(container.querySelector('img.rv-photo-preview-img')?.getAttribute('src')).toBe(
      'blob:http://localhost:5187/photo-1',
    );

    await clickButton('Take Another');
    expect(revokeObjectURLSpy).toHaveBeenCalledWith('blob:http://localhost:5187/photo-1');

    await clickButton('Take Photo');
    expect(container.querySelector('img.rv-photo-preview-img')?.getAttribute('src')).toBe(
      'blob:http://localhost:5187/photo-2',
    );

    act(() => {
      root.unmount();
    });
    expect(revokeObjectURLSpy).toHaveBeenCalledWith('blob:http://localhost:5187/photo-2');
  });
});
