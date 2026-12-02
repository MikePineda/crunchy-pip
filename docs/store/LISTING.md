# Chrome Web Store listing

Copy for the developer dashboard. Keep it in sync with the extension's behavior.

## Store listing

**Name:** Crunchy PiP

**Summary (from manifest, max 132 chars):**
Re-enables Picture-in-Picture on Crunchyroll. No tracking, no network requests.

**Category:** Entertainment

**Description:**

> Watch Crunchyroll in a floating Picture-in-Picture window while you work, chat or browse.
>
> Crunchyroll's player turns off the browser's Picture-in-Picture feature. Crunchy PiP turns it back on, and adds a button and a shortcut to open it.
>
> HOW TO USE
> • Start an episode.
> • Click the Crunchy PiP button, or press Alt+Shift+P (⌥⇧P on Mac).
> • Press it again to close the floating window.
>
> PRIVATE BY DESIGN
> • No data collection, analytics or tracking. Nothing is stored or sent anywhere.
> • No network requests at all, enforced by automated tests.
> • Runs only on crunchyroll.com.
> • Open source (MIT): https://github.com/MikePineda/crunchy-pip
>
> KNOWN LIMITATION
> Crunchyroll draws subtitles outside the video, so they don't appear in the floating window.
>
> Not affiliated with, endorsed by, or sponsored by Crunchyroll. "Crunchyroll" is a trademark of its respective owner.

**Graphics:**
- Icon 128×128: `icons/icon128.png`
- Small promo tile 440×280: `docs/store/promo-tile-440x280.png`
- Screenshots 1280×800 (at least one): take them with PiP open over an episode.

## Privacy practices tab

**Single purpose:**
Re-enable the browser's Picture-in-Picture feature for videos on crunchyroll.com, and provide a button and keyboard shortcut to toggle it.

**Permission justifications:**
- `scripting`: Injects a small function into the Crunchyroll player frame to open or close the Picture-in-Picture window when the user clicks the toolbar button or presses the shortcut.
- Host permission `*://*.crunchyroll.com/*`: Runs the content script that removes the `disablepictureinpicture` attribute from Crunchyroll's video elements, including inside the player iframe. No other sites are accessed.

**Remote code:** No, I am not using remote code.

**Data usage:** No data collected (leave every category unchecked). Certify all three disclosures.

**Privacy policy URL:** https://github.com/MikePineda/crunchy-pip/blob/main/PRIVACY.md
