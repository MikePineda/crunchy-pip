import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROOT, readManifest, readSource } from '../helpers.js';

const manifest = readManifest();
const packageJson = JSON.parse(readSource('package.json'));

describe('manifest.json', () => {
  it('is Manifest V3', () => {
    expect(manifest.manifest_version).toBe(3);
  });

  it('keeps its version in sync with package.json', () => {
    expect(manifest.version).toMatch(/^\d+\.\d+\.\d+$/);
    expect(manifest.version).toBe(packageJson.version);
  });

  // Every new permission widens what the extension can do and triggers a
  // deeper store review. Changing this list must be a deliberate decision.
  it('asks only for the permissions it needs', () => {
    expect(manifest.permissions).toEqual(['scripting']);
    expect(manifest.host_permissions).toEqual(['*://*.crunchyroll.com/*']);
    expect(manifest.optional_permissions).toBeUndefined();
    expect(manifest.optional_host_permissions).toBeUndefined();
    expect(manifest.externally_connectable).toBeUndefined();
    expect(manifest.web_accessible_resources).toBeUndefined();
  });

  it('runs content scripts only on Crunchyroll, in every frame, before the player loads', () => {
    expect(manifest.content_scripts).toHaveLength(1);
    const [script] = manifest.content_scripts;
    expect(script.matches).toEqual(['*://*.crunchyroll.com/*']);
    expect(script.all_frames).toBe(true);
    expect(script.run_at).toBe('document_start');
  });

  it('points only at files that exist', () => {
    const referenced = [
      manifest.background.service_worker,
      ...manifest.content_scripts.flatMap((script) => script.js ?? []),
      ...Object.values(manifest.icons),
      ...Object.values(manifest.action.default_icon),
    ];
    referenced.forEach((file) => expect(existsSync(join(ROOT, file)), file).toBe(true));
  });

  it('ships the icon sizes the Chrome Web Store requires', () => {
    expect(Object.keys(manifest.icons).sort()).toEqual(['128', '16', '48']);
  });

  it('keeps the description within the store limit', () => {
    expect(manifest.description.length).toBeLessThanOrEqual(132);
  });
});

describe('privacy promise', () => {
  const sources = readdirSync(join(ROOT, 'src')).map((file) => [file, readSource(`src/${file}`)]);

  // The README promises no network requests. This keeps that promise honest.
  it.each(sources)('%s makes no network requests and loads no remote code', (_file, code) => {
    const forbidden = [
      /\bfetch\s*\(/,
      /XMLHttpRequest/,
      /\bWebSocket\b/,
      /sendBeacon/,
      /EventSource/,
      /\bimportScripts\b/,
      /\beval\s*\(/,
      /new\s+Function\b/,
      /https?:\/\//,
      /document\.cookie/,
      /chrome\.cookies/,
    ];
    forbidden.forEach((pattern) => expect(code, String(pattern)).not.toMatch(pattern));
  });
});
