import { describe, expect, it } from 'vitest';
import { createWindow, flushMutations, readSource } from '../helpers.js';

const ATTRIBUTE = 'disablepictureinpicture';
const unlockScript = readSource('src/unlock.js');

const runUnlock = (window) => window.eval(unlockScript);

describe('unlock content script', () => {
  it('clears the flag from videos already in the page', () => {
    const window = createWindow(`<video ${ATTRIBUTE}></video><video ${ATTRIBUTE}></video>`);

    runUnlock(window);

    const videos = [...window.document.querySelectorAll('video')];
    expect(videos).toHaveLength(2);
    videos.forEach((video) => expect(video.hasAttribute(ATTRIBUTE)).toBe(false));
  });

  it('clears the flag from videos the player adds later', async () => {
    const window = createWindow();
    runUnlock(window);

    const video = window.document.createElement('video');
    video.setAttribute(ATTRIBUTE, '');
    window.document.body.append(video);
    await flushMutations();

    expect(video.hasAttribute(ATTRIBUTE)).toBe(false);
  });

  it('clears the flag from videos nested inside added containers', async () => {
    const window = createWindow();
    runUnlock(window);

    const container = window.document.createElement('div');
    container.innerHTML = `<section><video ${ATTRIBUTE}></video></section>`;
    window.document.body.append(container);
    await flushMutations();

    expect(container.querySelector('video').hasAttribute(ATTRIBUTE)).toBe(false);
  });

  it('clears the flag again when the player re-applies it', async () => {
    const window = createWindow('<video></video>');
    runUnlock(window);
    const video = window.document.querySelector('video');

    video.setAttribute(ATTRIBUTE, '');
    await flushMutations();

    expect(video.hasAttribute(ATTRIBUTE)).toBe(false);
  });

  it('leaves the same attribute alone on elements that are not videos', async () => {
    const window = createWindow(`<div ${ATTRIBUTE}></div>`);
    runUnlock(window);
    await flushMutations();

    expect(window.document.querySelector('div').hasAttribute(ATTRIBUTE)).toBe(true);
  });

  it('does not touch anything else on the video', () => {
    const window = createWindow(`<video ${ATTRIBUTE} controls muted class="player"></video>`);

    runUnlock(window);

    const video = window.document.querySelector('video');
    expect(video.getAttributeNames().sort()).toEqual(['class', 'controls', 'muted']);
  });

  it('does not leak globals into the page', () => {
    const window = createWindow();
    const before = new Set(Object.keys(window));

    runUnlock(window);

    expect(Object.keys(window).filter((key) => !before.has(key))).toEqual([]);
  });
});
