# Unsolved Mysteries — independent fan case archive

Cinematic responsive fan site with original AI Robert Stack tribute artwork, four category illustrations, optional synthesized atmosphere, and searchable official public-gallery metadata. Not affiliated with or endorsed by the series or host's estate. Generated art is illustrative, never documentary evidence.

## Preview
Run `python -m http.server 8080` and open http://localhost:8080. No build dependencies. Internet required only for optional Google Fonts; system fallbacks work.

## Exact content coverage
411 distinct official public gallery pages imported, zero failures. This matches the official gallery's displayed All 411 and its sitemap at retrieval on December 20, 2026. **This is not a verified inventory of every segment ever broadcast.** News, podcast and season pages are outside the gallery import scope. See `coverage.json` for provenance and gaps.

361 source records are labeled Open, 49 Solved, one Conviction 2022. These are historical source labels, not independently verified current police statuses. Broad source categories are retained in sourceCategories; useful display categories are mapped by the importer. Location is only populated where separately researched, so geographic search has limited coverage and the map shows four expanded files only.

Four expanded case files: Patricia Meehan, Berkshires UFO, Resurrection Mary and Mia Zapata. Other entries show brief official metadata and direct source links, with clear distinction from expanded research. Full narratives and public comments are not copied. Case descriptions are attributed to the official source; witness/folklore claims do not establish supernatural causes.

## Files and maintenance
- `catalog.json`: bulk title/category/status/short metadata and provenance.
- `real-cases.json`: four expanded source-based files.
- `coverage.json`: retrieval scope, counts and limitations.
- `scripts/import_catalog.py`: reproducible import; Python + requests. See scripts/README.md.
- `app.js`: search, combined filters, sorting, 12-result pagination, source dialogs, related cases, direct share links and schematic map.
- `audio.js`: original opt-in oscillator atmosphere with background suspension and error handling.
- `assets/`: five original AI-generated WebP images. No series music or footage.

## Hosting
Repository: https://github.com/m3libere28/unsolved-mysteries-archive
Live: https://m3libere28.github.io/unsolved-mysteries-archive/
GitHub Pages deploys via `.github/workflows/pages.yml` on main pushes.

## Validation and roles
Implementation lead integrated visual design, case research/import and accessibility/testing specialists. Chromium checks cover pagination, search, filters/reset, no-results state, source dialogs/Escape/related-case focus, four map markers, audio context start/stop, loading failure and mobile overflow. Desktop/mobile screenshots are visually reviewed. Audio generation is checked programmatically, not perceptually audited. Statuses and geographic metadata are not exhaustive current investigative data.

## UI research implemented
The discovery URL preserves keyword/category/status/sort/page and case ID. Search updates use debounced History.replaceState; opening a case adds a history entry so Back can close it. Native details/summary groups filters (initially collapsed on phones) and coverage notes. Controls use 44px touch targets and a mobile return-to-search shortcut. Clipboard APIs have readable failure feedback; no view-transition support is required and reduced motion disables smooth scrolling.

Research sources:
- https://developer.mozilla.org/en-US/docs/Web/API/URLSearchParams
- https://developer.mozilla.org/en-US/docs/Web/API/History/replaceState
- https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/details
- https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum
- https://www.w3.org/WAI/WCAG22/Techniques/css/C44

A UI research specialist reviewed current documentation. Optional view transitions were considered and deferred to keep discovery immediate and compatibility broad.
