import { describe, expect, it, vi } from 'vitest';
import { createWindow, fakePlayableVideo, loadBackground } from '../helpers.js';

const ATTRIBUTE = 'disablepictureinpicture';

/** Runs the toggle the same way executeScript does: serialized and evaluated in the page. */
const runToggleIn = (window, togglePictureInPicture) => window.eval(`(${togglePictureInPicture.toString()})()`);

describe('toolbar action', () => {
  it('injects the toggle into every frame of the clicked tab', async () => {
    const executeScript = vi.fn().mockResolvedValue([]);
    const { listeners, togglePictureInPicture } = loadBackground({ executeScript });

    expect(listeners).toHaveLength(1);
    await listeners[0]({ id: 42 });

    expect(executeScript).toHaveBeenCalledWith({
      target: { tabId: 42, allFrames: true },
      func: togglePictureInPicture,
    });
  });

  it('does not throw on tabs it has no permission for', async () => {
    const executeScript = vi.fn().mockRejectedValue(new Error('Cannot access contents of the page'));
    const { listeners } = loadBackground({ executeScript });

    await expect(listeners[0]({ id: 7 })).resolves.toBeUndefined();
  });
});

describe('togglePictureInPicture', () => {
  const { togglePictureInPicture } = loadBackground({ executeScript: vi.fn() });

  it('opens PiP on the largest loaded video, even when the site disabled it', () => {
    const window = createWindow(`<video id="small"></video><video id="main" ${ATTRIBUTE}></video>`);
    const small = fakePlayableVideo(window.document.getElementById('small'), { width: 320, height: 180 });
    const main = fakePlayableVideo(window.document.getElementById('main'), { width: 1280, height: 720 });

    runToggleIn(window, togglePictureInPicture);

    expect(main.pipRequests).toBe(1);
    expect(main.hasAttribute(ATTRIBUTE)).toBe(false);
    expect(small.pipRequests).toBe(0);
  });

  it('skips videos that have not loaded anything yet', () => {
    const window = createWindow('<video id="empty"></video><video id="loaded"></video>');
    const empty = fakePlayableVideo(window.document.getElementById('empty'), { width: 1920, height: 1080, readyState: 0 });
    const loaded = fakePlayableVideo(window.document.getElementById('loaded'), { width: 640, height: 360 });

    runToggleIn(window, togglePictureInPicture);

    expect(empty.pipRequests).toBe(0);
    expect(loaded.pipRequests).toBe(1);
  });

  it('closes PiP when this frame already has a PiP window open', () => {
    const window = createWindow('<video></video>');
    const video = fakePlayableVideo(window.document.querySelector('video'));
    const exitPictureInPicture = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(window.document, 'pictureInPictureElement', { value: video, configurable: true });
    window.document.exitPictureInPicture = exitPictureInPicture;

    runToggleIn(window, togglePictureInPicture);

    expect(exitPictureInPicture).toHaveBeenCalledOnce();
    expect(video.pipRequests).toBe(0);
  });

  it('does nothing in frames without videos', () => {
    const window = createWindow('<p>No player here</p>');

    expect(() => runToggleIn(window, togglePictureInPicture)).not.toThrow();
  });

  it('handles a rejected PiP request instead of leaving an unhandled rejection', async () => {
    const window = createWindow('<video></video>');
    const video = fakePlayableVideo(window.document.querySelector('video'));
    const warn = vi.spyOn(window.console, 'warn').mockImplementation(() => {});
    video.requestPictureInPicture = () => Promise.reject(new Error('NotAllowedError'));

    runToggleIn(window, togglePictureInPicture);
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(warn).toHaveBeenCalledWith('[crunchy-pip] requestPictureInPicture failed:', expect.any(Error));
  });
});
