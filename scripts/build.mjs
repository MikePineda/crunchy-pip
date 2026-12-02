/**
 * Builds the store package: dist/extension/ (unpacked) and
 * dist/crunchy-pip-<version>.zip. Only the files the extension needs are
 * shipped; an allowlist keeps tests, docs and tooling out of the zip.
 */
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const DIST = join(ROOT, 'dist');
const STAGE = join(DIST, 'extension');
const SHIPPED = ['manifest.json', 'src', 'icons', 'LICENSE'];

const { version } = JSON.parse(readFileSync(join(ROOT, 'manifest.json'), 'utf8'));
const zipPath = join(DIST, `crunchy-pip-${version}.zip`);

rmSync(DIST, { recursive: true, force: true });
mkdirSync(STAGE, { recursive: true });
SHIPPED.forEach((entry) => cpSync(join(ROOT, entry), join(STAGE, entry), { recursive: true }));

// -X drops extra file attributes; -D omits directory entries. Both keep the zip lean.
execFileSync('zip', ['-r', '-X', '-D', '-q', zipPath, '.'], { cwd: STAGE, stdio: 'inherit' });

console.log(`Built ${zipPath}`);
