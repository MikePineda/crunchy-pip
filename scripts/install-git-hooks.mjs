/**
 * npm "prepare" hook: installs the lefthook git hooks inside a git checkout.
 * A silent no-op in CI, so `npm ci` never fails there.
 */
import { existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

if (existsSync('.git') && process.env.CI !== 'true') {
  const result = spawnSync('npx', ['--no-install', 'lefthook', 'install'], { stdio: 'inherit' });
  if (result.status !== 0) {
    console.warn('lefthook install failed; git hooks are not active locally');
  }
}
