import { ATTRIBUTE, OTHER_SITE_URL, PLAYER_URL, WATCH_URL, expect, playerFrame, test } from './fixtures.js';

const hasFlag = (frame, selector) =>
  frame.locator(selector).evaluate((video, attribute) => video.hasAttribute(attribute), ATTRIBUTE);

test('loads as a Manifest V3 service worker', async ({ serviceWorker }) => {
  expect(serviceWorker.url()).toMatch(/^chrome-extension:\/\/[a-p]{32}\/src\/background\.js$/);
});

test('unlocks PiP on the watch page and inside the player iframe', async ({ page }) => {
  await page.goto(WATCH_URL);
  await expect.poll(() => playerFrame(page)?.url()).toBe(PLAYER_URL);

  await expect.poll(() => hasFlag(page.mainFrame(), '#preview')).toBe(false);
  await expect.poll(() => hasFlag(playerFrame(page), '#main')).toBe(false);
});

test('keeps PiP unlocked when the player re-applies the flag or swaps the video', async ({ page }) => {
  await page.goto(WATCH_URL);
  await expect.poll(() => playerFrame(page)?.url()).toBe(PLAYER_URL);
  const frame = playerFrame(page);

  await frame.evaluate((attribute) => {
    document.getElementById('main').setAttribute(attribute, '');
    const next = document.createElement('video');
    next.id = 'next';
    next.setAttribute(attribute, '');
    document.body.append(next);
  }, ATTRIBUTE);

  await expect.poll(() => hasFlag(frame, '#main')).toBe(false);
  await expect.poll(() => hasFlag(frame, '#next')).toBe(false);
});

test('does not run on other sites', async ({ page }) => {
  await page.goto(OTHER_SITE_URL);
  // Give a content script time to run if it were (wrongly) injected here.
  await page.waitForTimeout(500);

  expect(await hasFlag(page.mainFrame(), '#other')).toBe(true);
});

test('the toolbar toggle requests PiP on the playing video in the player frame', async ({ context, page, serviceWorker }) => {
  const pipAttempts = [];
  page.on('console', (message) => {
    if (message.text().includes('[crunchy-pip]')) pipAttempts.push(message.text());
  });
  await page.goto(WATCH_URL);
  await expect.poll(() => playerFrame(page)?.url()).toBe(PLAYER_URL);
  const frame = playerFrame(page);

  // Feed the player a live canvas stream so it has real frames, like a playing episode.
  await frame.evaluate(async () => {
    const canvas = Object.assign(document.createElement('canvas'), { width: 160, height: 90 });
    canvas.getContext('2d').fillRect(0, 0, 160, 90);
    const video = document.getElementById('main');
    video.muted = true;
    video.srcObject = canvas.captureStream();
    await video.play();
  });

  // Same call the action listener makes on a toolbar click or Alt+Shift+P.
  await serviceWorker.evaluate(async (url) => {
    const [tab] = await chrome.tabs.query({ url });
    // eslint-disable-next-line no-undef -- defined globally by src/background.js.
    await chrome.scripting.executeScript({ target: { tabId: tab.id, allFrames: true }, func: togglePictureInPicture });
  }, WATCH_URL);

  // Without a real user gesture the browser refuses to open the window, and the
  // extension logs that refusal. Either outcome proves PiP was requested on the video.
  await expect
    .poll(async () => pipAttempts.length > 0 || (await frame.evaluate(() => document.pictureInPictureElement?.id)) === 'main')
    .toBe(true);
  expect(context.unexpectedRequests).toEqual([]);
});

test('makes no network requests of its own', async ({ context, page }) => {
  await page.goto(WATCH_URL);
  await expect.poll(() => playerFrame(page)?.url()).toBe(PLAYER_URL);
  await page.waitForTimeout(500);

  expect(context.unexpectedRequests).toEqual([]);
});
