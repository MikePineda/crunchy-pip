# Crunchy PiP

MV3 browser extension that re-enables Picture-in-Picture on Crunchyroll.
Public repo. Read `CONTRIBUTING.md` for commands and rules.

## Layout

- `src/unlock.js` content script (all frames, document_start): strips `disablepictureinpicture` from videos and keeps it stripped.
- `src/background.js` service worker: toolbar click / Alt+Shift+P injects `togglePictureInPicture` into all frames.
- `tests/unit` Vitest + jsdom, runs the real `src/` files. `tests/e2e` Playwright, loads `dist/extension` against routed fixture pages.
- `scripts/build.mjs` builds `dist/extension/` and the store zip from an allowlist.
- `docs/store/` store listing copy. `docs/internal/` is gitignored: private notes and the privacy patterns file.

## Rules for agents

- TDD: write or update the failing test first, then the code. `npm run verify` must pass.
- Never add network calls, remote code or permissions; tests guard these on purpose.
- Code comments and docs in English.
- No personal names, e-mails or locations anywhere in the repo or commit messages; use roles ("the user", "the maintainer"). Never copy the privacy patterns into tracked files.
- Conventional commits; main accepts rebase merges only.
