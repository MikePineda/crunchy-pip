import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';

export const ROOT = fileURLToPath(new URL('..', import.meta.url));

export const readSource = (relativePath) => readFileSync(new URL(`../${relativePath}`, import.meta.url), 'utf8');

export const readManifest = () => JSON.parse(readSource('manifest.json'));

/** Creates a jsdom window that can run scripts we eval into it, like a content script would. */
export const createWindow = (html = '<!doctype html><html><body></body></html>') =>
  new JSDOM(html, { runScripts: 'outside-only', url: 'https://www.crunchyroll.com/watch/example' }).window;

/** Lets pending MutationObserver callbacks run. */
export const flushMutations = () => new Promise((resolve) => setTimeout(resolve, 0));

/**
 * Loads src/background.js in an isolated context with a fake `chrome` API and
 * returns what it registered, so tests can drive it like the browser would.
 */
export const loadBackground = ({ executeScript }) => {
  const listeners = [];
  const sandbox = {
    console: { debug: () => {}, warn: () => {}, log: () => {} },
    chrome: {
      action: { onClicked: { addListener: (listener) => listeners.push(listener) } },
      scripting: { executeScript },
    },
  };
  vm.createContext(sandbox);
  vm.runInContext(readSource('src/background.js'), sandbox);
  return { listeners, togglePictureInPicture: sandbox.togglePictureInPicture };
};

/**
 * Makes a jsdom <video> look like a loaded, laid-out browser video and records
 * PiP requests made on it. jsdom implements neither layout nor PiP.
 */
export const fakePlayableVideo = (video, { width = 640, height = 360, readyState = 4 } = {}) => {
  Object.defineProperty(video, 'readyState', { value: readyState, configurable: true });
  video.getBoundingClientRect = () => ({ width, height, top: 0, left: 0, right: width, bottom: height });
  video.pipRequests = 0;
  video.requestPictureInPicture = () => {
    video.pipRequests += 1;
    return Promise.resolve();
  };
  return video;
};
