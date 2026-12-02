import { test as base, chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const EXTENSION_PATH = fileURLToPath(new URL('../../dist/extension', import.meta.url));

export const ATTRIBUTE = 'disablepictureinpicture';
export const WATCH_URL = 'https://www.crunchyroll.com/watch/fixture-episode';
export const PLAYER_URL = 'https://static.crunchyroll.com/player/fixture.html';
export const OTHER_SITE_URL = 'https://video.example.com/watch';

// A stand-in for Crunchyroll: the watch page embeds the player in a
// cross-origin iframe, and both disable PiP the way the real site does.
const PAGES = {
  [WATCH_URL]: `<!doctype html><html><body>
    <video id="preview" ${ATTRIBUTE}></video>
    <iframe id="player" src="${PLAYER_URL}"></iframe>
  </body></html>`,
  [PLAYER_URL]: `<!doctype html><html><body>
    <video id="main" ${ATTRIBUTE}></video>
  </body></html>`,
  [OTHER_SITE_URL]: `<!doctype html><html><body><video id="other" ${ATTRIBUTE}></video></body></html>`,
};

export const test = base.extend({
  // eslint-disable-next-line no-empty-pattern -- Playwright requires the destructuring pattern.
  context: async ({}, use) => {
    const context = await chromium.launchPersistentContext('', {
      channel: 'chromium',
      args: [`--disable-extensions-except=${EXTENSION_PATH}`, `--load-extension=${EXTENSION_PATH}`],
    });

    // Serve the fixtures; any other request is recorded and refused.
    context.unexpectedRequests = [];
    await context.route('**/*', (route) => {
      const url = route.request().url();
      if (PAGES[url]) {
        return route.fulfill({ status: 200, contentType: 'text/html', body: PAGES[url] });
      }
      context.unexpectedRequests.push(url);
      return route.abort();
    });

    await use(context);
    await context.close();
  },

  serviceWorker: async ({ context }, use) => {
    const [worker] = context.serviceWorkers();
    await use(worker ?? (await context.waitForEvent('serviceworker')));
  },
});

export const expect = test.expect;

export const playerFrame = (page) => page.frames().find((frame) => frame.url() === PLAYER_URL);
