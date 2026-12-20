# Unsolved Mysteries — Codex archive design

This design is isolated on `codex/folder-atlas` in `C:/Users/m3 lib/Documents/ChatGPT/Unsolved Mysteries - Codex Archive`. Preview: http://localhost:8081. The shared main branch and root GitHub Pages deployment are not changed by this iteration. Another builder reports a separate cloud workspace; do not merge or publish either design into shared main without agreeing the layout.

## Run and verify
Run `python -m http.server 8081`. No build dependencies. Run `python scripts/verify_data.py` for catalog/review/location/image integrity. JavaScript syntax can be checked with `node --check app.js`, `node --check map.js`, and `node --check audio.js`.

## Content coverage
- 411 official public-gallery records, matching the gallery sitemap/listing at retrieval on December 20, 2026. This is not a verified list of every broadcast segment, podcast or season.
- 46 independently source-reviewed files;365 await review. Seven reviewed files still have no independently verified current disposition. Dates distinguish source findings from dates checked; no update found never means unresolved.
- Five expanded synopses/timelines, including Oliver Munson. Other entries carry brief source metadata and independently researched later developments where available. Court decisions, police resolutions and allegations are distinguished; no claim that all outstanding questions are resolved.
- 54 sourced public city references across52 city centers. Pins are approximate city centers, not exact incident/private addresses.357 cases have no mapped location in this edition.
-56 cases have licensed/public-domain visual sources:26 archival subject images, one FBI composite and29 location-context photographs. Credits, licenses and image types appear in dossiers. Remaining355 use distinct factual typographic index art, not simulated evidence. All411 have links to original official case-image sources; source images without established reuse permission are linked rather than copied. Remote media may fail; fallback labels disclose that fact.

## Interface
Brown manila folders open with a top-hinged flap into cream case dossiers. Current status findings and post-broadcast developments are prominent and separated from historical show labels. Keyboard, reduced-motion and mobile behavior are supported. Discovery URLs preserve search/category/show-label/review-state/sort/page and case ID. Browser Back closes or navigates dossiers.

The real Leaflet map uses standard OpenStreetMap tiles with attribution and normal browser caching, no prefetch or offline tile storage. Clusters, pan/zoom, fit/reset, case previews and an accessible list synchronize with search/filters. Source references disclose coordinate accuracy. Tile/CDN failure retains the list.

## Imagery and music
The Robert Stack hero is an original AI tribute regenerated using three inspected original-host-era reference photographs. Reference files are ignored and are not published as licensed site assets. It is not an authentic broadcast photo or endorsement.

The previous synthesized hum is removed. `Signals After Midnight` was created in the user's Suno account and verified complete (205.96 seconds). An official click-to-open embed provides play/pause/seeking; Mute/stop removes it immediately. No autoplay or restricted audio extraction. The official embed has no volume slider; use system volume or Suno's own page. Free plan has no download credits and music is for personal noncommercial use. See SOUNDTRACK.md for song links, rights, brief and listening assessment.

## Data and maintenance
`catalog.json` and `coverage.json`: original metadata/provenance.
`research/reviews-*.json` -> `python scripts/merge_reviews.py` -> current-reviews.json, review-queue.json, review-coverage.json. Review queue covers every411 record with explicit awaiting-review state.
`locations.json`: case/coordinate references and accuracy.
`case-images.json`: licensed image metadata; `research/case-images.json` is the sourcing record.
`python scripts/build_case_index_art.py`:411 original per-case index illustrations.

## Sources and techniques
Official catalog: https://unsolved.com/multi-gallery/ and https://unsolved.com/gallery-sitemap.xml
Leaflet: https://leafletjs.com/reference.html
Clustering: https://github.com/Leaflet/Leaflet.markercluster
OSM usage: https://operations.osmfoundation.org/policies/tiles/
Native disclosure: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/details
Shareable state: https://developer.mozilla.org/en-US/docs/Web/API/History/replaceState
Touch targets: https://www.w3.org/WAI/WCAG22/Techniques/css/C44
Suno usage: https://help.suno.com/en/articles/9601601

Roles used: implementation lead, visual/folder/map specialist, current-case researchers, imagery sourcing specialist, UI research specialist, and independent accessibility/browser tester. This is an independent fan project, not affiliated with the series or host's estate.
