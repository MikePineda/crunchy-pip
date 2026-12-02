# Contributing

Thanks for helping. This extension is deliberately tiny, so the bar for new
features is "does it make PiP on Crunchyroll work better without new permissions?"

## Setup

```sh
npm ci                                 # also installs the git hooks
npx playwright install chromium        # once, for the e2e tests
```

## Checks

```sh
npm run lint
npm test            # unit tests (Vitest + jsdom)
npm run test:e2e    # builds dist/ and loads it into Chromium (Playwright)
npm run verify      # all of the above
```

Write the test first. Unit tests run the real `src/` files in jsdom; e2e tests
load the packaged extension against a local stand-in for the Crunchyroll pages,
so they never touch the real site.

## Rules

- **No network code, no remote code, no new permissions** without an issue
  discussing why. Tests enforce the current permission list and the no-network
  promise; changing them must be intentional.
- **Conventional commits** (`feat:`, `fix:`, `docs:` ...). Main is rebase-merged,
  so each commit lands as written and drives the changelog and version.
- Keep personal details (names, e-mails, locations) out of the code, docs and history.
