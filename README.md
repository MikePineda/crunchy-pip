# Crunchy PiP

[![ci](https://github.com/MikePineda/crunchy-pip/actions/workflows/ci.yml/badge.svg)](https://github.com/MikePineda/crunchy-pip/actions/workflows/ci.yml)
[![codeql](https://github.com/MikePineda/crunchy-pip/actions/workflows/codeql.yml/badge.svg)](https://github.com/MikePineda/crunchy-pip/actions/workflows/codeql.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

A tiny browser extension that re-enables **Picture-in-Picture** on Crunchyroll.

Crunchyroll marks its video player with `disablePictureInPicture`, which hides the
browser's native PiP option and makes generic PiP extensions ignore the video.
Crunchy PiP clears that flag and adds a toolbar button and shortcut to toggle PiP.

## Privacy

- No network requests. No analytics. No data collection of any kind.
- Runs only on `crunchyroll.com` pages.
- The whole extension is two small files in `src/`. Read them.
- Automated tests fail the build if network code or a new permission is added.
- Release zips are built by GitHub Actions and carry a
  [build provenance attestation](https://docs.github.com/actions/security-for-github-actions/using-artifact-attestations).

See [PRIVACY.md](PRIVACY.md).

## Permissions

| Permission | Why |
| --- | --- |
| `*://*.crunchyroll.com/*` | Run the unlock script on Crunchyroll pages, including the player iframe. |
| `scripting` | Toggle PiP in the player frame when you click the button or press the shortcut. |

## Install (unpacked)

1. Download the zip from the [latest release](https://github.com/MikePineda/crunchy-pip/releases/latest) and unzip it
   (or clone this repo and run `npm ci && npm run build`, then use `dist/extension`).
2. Open `chrome://extensions` (or `brave://extensions`, `edge://extensions`).
3. Turn on **Developer mode**.
4. Click **Load unpacked** and select the unzipped folder.

## Usage

Start an episode, then click the toolbar button or press **Alt+Shift+P**
(**⌥⇧P** on macOS). Press it again to close the PiP window.

You can change the shortcut at `chrome://extensions/shortcuts`.

Once installed, the browser's own PiP controls (and other PiP extensions) also work
on Crunchyroll, because the flag that blocked them is gone.

### Known limitation

Crunchyroll renders subtitles outside the `<video>` element, so they do not appear in
the PiP window.

## Development

```sh
npm ci && npx playwright install chromium
npm run verify   # lint + unit + build + e2e
```

See [CONTRIBUTING.md](CONTRIBUTING.md).

## Disclaimer

Not affiliated with, endorsed by, or sponsored by Crunchyroll. "Crunchyroll" is a
trademark of its respective owner.

## License

[MIT](LICENSE)
