import { execFileSync } from 'node:child_process';

// E2E tests load dist/extension, so they exercise exactly what gets shipped.
export default function globalSetup() {
  execFileSync(process.execPath, ['scripts/build.mjs'], { stdio: 'inherit' });
}
