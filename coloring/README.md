# Pixel Studio

An original, family-friendly color-by-number web app that runs on phones, tablets, and desktop browsers. It is a separate application within this repository; Jeff's Randomizer remains at the repository root.

## Open and install

Published URL: https://jeffstallard.github.io/randomizer/coloring/

Open it in Chrome on Android and install it using the browser's Install app or Add to Home screen option. Pixel Studio has its own icon, app manifest, service worker, and local storage.

## Features

- 31 original pixel-art pictures in five categories.
- Easy, medium, and hard versions (16, 24, and 40 pixels along the longest dimension).
- Select a numbered color and tap or drag to paint only matching squares.
- Pinch, mouse wheel, zoom buttons, fit-to-screen, and a dedicated Move mode.
- Hint, Fill color, Undo, progress tracking, reset, and PNG export.
- Photo importing with local resizing and palette reduction (8–24 colors).
- Explore and My art galleries with completed, in-progress, and photo filters.
- Responsive phone and tablet layouts, including a side palette on larger screens.
- Offline app files cached by a scoped service worker; pictures and progress are stored locally.

No advertisement scripts, external dependencies, sign-ins, server-side photo uploads, or paid features. Online community sharing is not included.

## Use

1. Pick a picture from Explore, or choose From a photo to import a personal image.
2. Choose a difficulty and select a numbered color from the palette.
3. Tap or drag over matching cells. On a touchscreen, pinch to zoom and use Move to pan; on a desktop, the mouse wheel also zooms.
4. Use Hint to locate a matching square, Fill color to finish the selected color, or Undo to reverse the last stroke.
5. Return to My art to resume a saved picture. Export PNG downloads the current artwork.

Progress and imported artwork are associated with this browser's local storage. Clearing the app's site data removes those local records. Export a finished picture to keep a separate copy. An internet connection is required for the first load and app updates.

## Source

- `index.html`, `styles.css`: responsive gallery and coloring workspace.
- `app.js`: touch and mouse interaction, gallery, storage, PNG exports, and import controls.
- `engine.js`: image resizing, palette quantization, painting and progress functions.
- `art-data.js`: 31 original drawings represented as indexed pixel arrays.
- `tools/generate-art.py`: source for the original illustrations and app icons (Python + Pillow; not required for running the app).
- `manifest.webmanifest`, `sw.js`, `icons/`: installability and offline support.

Run the engine tests with `node coloring/tests/engine.test.cjs`.

The art and interface are original, rather than copied from a commercial coloring app.
