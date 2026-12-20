# Unsolved — independent fan archive

Responsive static site, with six explicitly fictional starter cases, category filtering, search, case dialogs, schematic geographic exploration and opt-in synthesized ambient audio. No show assets or music are used. Not affiliated with Unsolved Mysteries.

## Preview
Run `python -m http.server 8080` in this directory, then open http://localhost:8080. No build dependencies. Google Fonts is optional; system serif/sans fallbacks work offline.

## Content
Edit the `cases` array in app.js. All current content is invented demonstration material. Verify and cite authoritative sources before adding real cases; include status review dates and distinguish evidence from speculation. The map is schematic and not geospatially accurate.

## Hosting
GitHub Pages deploys via .github/workflows/pages.yml on pushes to main. Enable Pages with GitHub Actions as the source. Original CSS scenery scales without image downloads. Ambient sound starts only on request and suspends in background tabs.
