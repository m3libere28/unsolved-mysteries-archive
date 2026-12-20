# Unsolved Mysteries — Codex archive design

This design lives on `codex/folder-atlas` in `C:/Users/m3lib/Documents/ChatGPT/Unsolved Mysteries - Codex Archive`. Preview: http://localhost:8081/. Shared main and root GitHub Pages are deliberately unchanged. See ISOLATION.md.

## Run and verify

Run `python -m http.server 8081`. The site is static, with no build dependencies. Run `python scripts/merge_reviews.py` after adding independent research, then `python scripts/verify_data.py`. The verifier checks catalog IDs, dates, sources, rich dossier fields, related IDs, image provenance and coordinates, and regenerates editorial coverage/queue files. Check JavaScript with `node --check`.

## Honest coverage

- 411 official public-gallery records, matching that gallery's sitemap/listing at retrieval on December 20, 2026. Some pages discuss overlapping events. This is NOT a verified list of every broadcast segment, season or podcast episode.
- 64 independently source-reviewed records; 347 await review. Eight reviewed files still have no independently verified disposition. A checked date is separate from the dated finding; no update found never means unresolved.
- 25 in-depth on-site dossiers with original factual synthesis, sources and chronology. Roswell is the most extensive flagship. The remaining 386 still need that depth; a few include expanded historical synopses. Sparse files are explicitly labeled research in progress, rather than filled with invented detail.
- 58 sourced public city references across 56 coordinate references. Coordinates are approximate public references, never exact private addresses. 353 records remain unmapped.
- 57 files have sourced imagery: 29 archival subjects/composites and 28 location-context photos. Credits, image type and usage basis appear in each file. The other 354 use distinct factual typographic index art, clearly not evidence. All 411 retain links to original official image sources; uncertain reuse permission means link rather than copy. Remote-image failures disclose the fallback.

`editorial-coverage.json` and `editorial-queue.json` track depth, review, imagery and map gaps for every record. These are progress reports, not a claim that the archive-wide work is finished.

## Reading and discovery

The main archive's textured manila folder is the same object that lifts into a portrait overlay and opens its top-hinged cover. One reader contains selectable DOM pages for Overview, Timeline, The record, Updates and Sources. Real chapter content appears on the curled sheet during a turn. Long chapters scroll within the sheet; this is chapter navigation rather than exact printed-page typesetting. No nested demonstration viewer.

Three.js is loaded only when needed. Reduced motion or dependency failure retains readable DOM pages. Closing, Escape and browser Back preserve archive/search state and restore the trigger. URL state stores filters, sort, page and case ID. The 3D assets are browser-native meshes; Blender was discovered locally but not used to render this implementation. Unreal was not found.

The real Leaflet map uses standard OpenStreetMap tiles with attribution and normal browser caching, no prefetch or offline tile storage. Clusters, pan/zoom, fit/reset, case previews and an accessible list synchronize with filtered cases. Approximate coordinate accuracy is disclosed. Leaflet/tiles load near the map; CDN failure retains the list.

## Art, motion and audio

The Robert Stack hero is an original AI tribute informed by three inspected host-era reference photographs, not a broadcast photograph or endorsement. Reference files are ignored. The owner approved the generated photographic-style fog plate, layered at different depths and masked behind the host, with pause/reduced-motion behavior. The road's existing reflections have a separately masked slow irregular light variation.

The owner-supplied recording's audio is now native MP3 playback with direct mute, stop and volume. Browser autoplay rejection falls back to one natural entry interaction. Saved mute is respected. No Suno card/embed or synthesized hum remains. See SOUNDTRACK.md.

## Quality and limits

The independent bounded review improved from 6.7 to 7.2/10 after concrete readability, material-continuity and disclosure changes. That is not final acceptance or an award claim. Browser Back/focus and native audio were subsequently verified on desktop/phone. See QUALITY_REVIEW_RESULTS.md and TEST_MATRIX.md. Real-device GPU performance, Safari, screen-reader use and a full rights/fact audit remain unestablished. Research depth, authentic imagery and geographic coverage are incomplete.

## Maintenance and sources

`catalog.json`/`coverage.json`: source metadata and exact catalog scope. `research/reviews-*.json` compile into current-reviews/review-queue/review-coverage. `rich-*.json`: original on-site reading. `locations.json`: case/coordinate references and accuracy. `case-images.json` and research/case-images.json: imagery source/usage basis. `scripts/build_case_index_art.py`: distinct index illustrations.

Official gallery: https://unsolved.com/multi-gallery/ and https://unsolved.com/gallery-sitemap.xml
Leaflet: https://leafletjs.com/reference.html
OSM tile policy: https://operations.osmfoundation.org/policies/tiles/
Native disclosure: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/details
Shareable state: https://developer.mozilla.org/en-US/docs/Web/API/History/replaceState
Touch targets: https://www.w3.org/WAI/WCAG22/Techniques/css/C44

Specialists actually used: visual/material/3D, factual case editing, imagery sourcing, UI research, performance/accessibility testing, and independent quality review, coordinated by the implementation lead. This fan project is not affiliated with the series or host's estate.
