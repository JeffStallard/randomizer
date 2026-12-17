# Jeff's Randomizer

A mobile-friendly picker that settles who showers first. Configure 2–20 choices. Each choice has an equal chance, independent of previous draws.

## Use the app

After GitHub Pages is enabled, visit [jeffstallard.github.io/randomizer](https://jeffstallard.github.io/randomizer/).

1. Select **Edit choices**. Add or remove choices and enter their names (2–20 choices).
2. Tap **Save choices**.
3. Tap **Pick randomly**. The selected person is highlighted and announced.

To install on Android, open the site in Chrome, then use **Install app** or **Add to Home screen** in the browser's menu. The app may also display an install button. Once the page reports that offline use is ready, it is designed to work without an internet connection.

The first visit or an updated version requires a network connection. Choices are saved in local browser storage on the device. The public repository contains generic placeholders only, not family names.

## Deployment

In the repository's **Settings → Pages**, choose **Deploy from a branch**, select the `main` branch and `/(root)`, and save. GitHub Pages hosts the static files without a build process.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | App interface |
| `styles.css` | Responsive styling |
| `app.js` | Independent random draws, names, and installation UI |
| `manifest.webmanifest` | PWA metadata and icon references |
| `sw.js` | Service worker for offline caching |
| `icons/` | Android home-screen icons |
| `.nojekyll` | Serve the static files as written |

The app does not need a backend, account, external scripts, or advertising.

## Background

The project started as a two-option randomizer in a ChatGPT conversation and was developed into an installable web app for everyday use.

## Additional app: Pixel Studio

A separate, original color-by-number app for phones and tablets: [Open Pixel Studio](https://jeffstallard.github.io/randomizer/coloring/).

The application source and instructions are in [`coloring/`](coloring/README.md). It has its own installation icon, manifest, and offline service worker.
