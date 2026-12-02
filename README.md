# Crunchy PiP

A tiny browser extension that re-enables **Picture-in-Picture** on Crunchyroll.

Crunchyroll marks its video player with `disablePictureInPicture`, which hides the
browser's native PiP option and makes generic PiP extensions ignore the video.
Crunchy PiP clears that flag and adds a toolbar button and shortcut to toggle PiP.

## Privacy

- No network requests. No analytics. No data collection of any kind.
- Runs only on `crunchyroll.com` pages.
- The whole extension is two small files in `src/`. Read them.

## Permissions

| Permission | Why |
| --- | --- |
| `*://*.crunchyroll.com/*` | Run the unlock script on Crunchyroll pages, including the player iframe. |
| `scripting` | Toggle PiP in the player frame when you click the button or press the shortcut. |

## Install (unpacked)

1. Open `chrome://extensions` (or `brave://extensions`, `edge://extensions`).
2. Turn on **Developer mode**.
3. Click **Load unpacked** and select this folder.

## Usage

Start an episode, then click the toolbar button or press **Alt+Shift+P**
(**⌥⇧P** on macOS). Press it again to close the PiP window.

You can change the shortcut at `chrome://extensions/shortcuts`.

Once installed, the browser's own PiP controls (and other PiP extensions) also work
on Crunchyroll, because the flag that blocked them is gone.

### Known limitation

Crunchyroll renders subtitles outside the `<video>` element, so they do not appear in
the PiP window.

## Disclaimer

Not affiliated with, endorsed by, or sponsored by Crunchyroll. "Crunchyroll" is a
trademark of its respective owner.

## License

[MIT](LICENSE)
