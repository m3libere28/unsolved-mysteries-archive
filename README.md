# Unsolved — independent fan archive

A responsive static fan site exploring four actual cases featured by Unsolved Mysteries. Includes category filtering, search, detailed case dialogs, direct source links, a schematic location map and opt-in synthesized ambient sound. No show assets or music are used. Not affiliated with or endorsed by the series.

## Preview
Run `python -m http.server 8080`, then open http://localhost:8080. No build dependencies. Google Fonts is optional; system fonts work offline.

## Content and source limits
Cases: Patricia Meehan, Berkshires UFO, Resurrection Mary and Mia Zapata. Status follows the linked official series archive reviewed December 20, 2026; it is not live police confirmation. Witness claims and folklore are qualified, and speculative accusations are excluded. The map is schematic and positions approximate. Original CSS scenery is illustrative, not documentary case imagery.

`real-cases.json` holds the researched content; `app.js` includes the same data for dependency-free static delivery. Update both when editing cases. Include direct sources and a new review date when revising status.

## Hosting
GitHub Pages deploys via `.github/workflows/pages.yml` on pushes to main. Repository: https://github.com/m3libere28/unsolved-mysteries-archive
Live site: https://m3libere28.github.io/unsolved-mysteries-archive/

## Validation
Browser checks cover case rendering, categories, search and empty results, modal opening/closing and Escape, map markers, audio context start/stop and oscillator creation, desktop/mobile horizontal overflow, and runtime errors. Audio is programmatically verified, not perceptually audited. Desktop and mobile screenshots are generated for visual review. Accessibility specialist review added skip navigation and dialog naming; design specialist review improved spacing, mobile hero composition, cards, and source readability.
