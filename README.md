# Shower Randomizer

A mobile-friendly, two-person picker that settles who showers first. Each draw has an equal 50/50 chance, independent of previous draws.

## Use the app

After GitHub Pages is enabled, visit [jeffstallard.github.io/randomizer](https://jeffstallard.github.io/randomizer/).

1. Select **Edit names** and enter two names.
2. Tap **Save names**.
3. Tap **Pick randomly**. The selected person is highlighted and announced.

To install on Android, open the site in Chrome, then use **Install app** or **Add to Home screen** in the browser's menu. The app may also display an install button. Once the page reports that offline use is ready, it is designed to work without an internet connection.

The first visit or an updated version requires a network connection. Names are saved in local browser storage on the device. The public repository contains generic placeholders only, not family names.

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
