# Unsolved Mysteries — Codex archive design

This design lives on `codex/folder-atlas` in `C:/Users/m3lib/Documents/ChatGPT/Unsolved Mysteries - Codex Archive`. Preview: http://localhost:8081/. The published design is isolated under /codex/; the shared root design is preserved. See ISOLATION.md.

## Run and verify

Run `python -m http.server 8081`. The site is static, with no build dependencies. Run `python scripts/merge_reviews.py` after adding independent research, then `python scripts/verify_data.py`. The verifier checks catalog IDs, dates, sources, rich dossier fields, related IDs, image provenance and coordinates, and regenerates editorial coverage/queue files. Check JavaScript with `node --check`.

## Honest coverage

- 411 official public-gallery records, matching that gallery's sitemap/listing at retrieval on December 20, 2026. Some pages discuss overlapping events. This is NOT a verified list of every broadcast segment, season or podcast episode.
- 112 source-reviewed records; 299 await review. 43 reviewed outcomes remain unconfirmed. Unknown finding dates remain unknown; checked dates are separate. No-update findings never establish an open case.
- 115 expanded original on-site dossiers; 296 need expansion. Most have roughly 190–280 words plus facts/chronology; Roswell is deeper. This is substantial partial coverage, not archive-wide completion.
- 79 sourced public city references at 76 unique coordinate points; 332 unmapped. Public city references never certify exact incident/private address precision.
- All 411 folders now have a visual: 62 sourced images and 349 explicitly labeled original AI context illustrations. No primary Story/index-text placeholders remain. Source photographs/artifacts take priority; illustrations do not depict actual evidence, possessions, people or exact locations. All411 primary image URLs passed Chromium loading;8potentially misleading generated panels were replaced after visual review.
- 380 case-linked YouTube references: 7 upload-metadata-reviewed; 373 directly publisher-linked, with playback/upload metadata/timing not independently checked. 31 unmatched.

`editorial-coverage.json` and `editorial-queue.json` track depth, review, imagery and map gaps for every record. These are progress reports, not a claim that the archive-wide work is finished.

## Reading and discovery

The main archive's textured manila folder is the same object that lifts into a portrait overlay and opens its top-hinged cover. One reader contains selectable DOM pages for The Story, Timeline, Evidence, Developments and Sources. Real chapter content appears on the curled sheet during a turn. Long chapters scroll within the sheet; this is chapter navigation rather than exact printed-page typesetting. No nested demonstration viewer. Actual image hover enlarges without layout movement; tap or keyboard opens zoom with captions/provenance.

Three.js is loaded only when needed. The current cover uses an actual Blender 5.2.1 LTS model with evaluated warped/beveled geometry, stock albedo/height maps and raytraced material masters shared by the grid and reader. Optimized runtime geometry is approximately 250 KB compressed, with a 378 KB raw fallback; the large source export is never fetched by the browser. Unreal was not used. See assets/3d/README.md for the source and reproduction steps. Reduced motion or dependency failure retains readable DOM pages. Closing, Escape and browser Back preserve archive/search state and restore the trigger. URL state stores filters, sort, view, page and case ID.

Search is available in the hero and compact discovery controls. Folder/Map view is shareable in the URL. The real Leaflet map uses standard OpenStreetMap tiles with attribution and normal browser caching, no prefetch or offline tile storage. Clusters, pan/zoom, fit/reset, selected-case side panels (bottom sheets on phone) and an accessible list synchronize with filtered cases. Approximate coordinate accuracy is disclosed. A dossier can navigate to its public city reference without claiming an event-site coordinate. Leaflet/tiles load when needed; CDN failure retains the list.

Files remember their chapter locally and provide direct chapter tabs as well as turns. Source-backed timeline events expand, a dated What changed section links to developments, and images can be inspected/zoomed with provenance. Authentic document/clipping acquisition remains incomplete: two official Roswell PDFs returned 403; no substitute document image was fabricated. Three curated development cards use actual dated events, not live-notice check dates.

380 files carry case-to-video references with verification levels described above. No unverified timestamps or playback claims. A lazy supplemental episode guide indexes 1,774 candidate subject-group occurrences (1,311 normalized labels) from dated pre-2008 secondary-source rows. It includes updates/repeats/joint subjects; 320 ambiguous groups are quarantined. These are not 1,774 unique verified cases and do not establish complete broadcast coverage. See research/broadcast-scope-audit.json and research/WATCH_LINKS.md.

Each of the 411 files has four additional source-derived editorial diagrams, one per non-Story chapter (1,644 diagrams). Story retains the 57 sourced images or 354 original index illustrations. This supplies 2,055 renderable chapter visual surfaces, not 2,055 photographs or fully researched narratives. Missing events/coordinates/developments are explicit gaps, not invented content. Generated aged-paper materials add fibers/creases/edge wear with deterministic variations; the reading text remains selectable.

## Art, motion and audio

The Robert Stack hero is an original AI tribute informed by three inspected host-era reference photographs, not a broadcast photograph or endorsement. Reference files are ignored. The owner approved the generated photographic-style fog plate, layered at different depths and masked behind the host, with pause/reduced-motion behavior. The road's existing reflections have a separately masked slow irregular light variation.

The owner-supplied recording's audio is now native MP3 playback with direct mute, stop and volume. Browser autoplay rejection falls back to one natural entry interaction. Saved mute is respected. No Suno card/embed or synthesized hum remains. See SOUNDTRACK.md.

## Quality and limits

The independent overall bounded review improved from 6.7 to 7.2/10. Folder-specific passes improved from 7.7 to 8.2 to 8.5/10; the requested 9 target remains unmet. The latest review still observes a darker moving-paper rectangle, despite improved DOM composition and material edges. These are not final acceptance or award claims. Browser Back/focus, native audio, image inspection, reading memory and map selection were verified on desktop/phone. See QUALITY_REVIEW_RESULTS.md and TEST_MATRIX.md. Real-device GPU performance, Safari, screen-reader use and a full rights/fact audit remain unestablished. Research depth, authentic imagery, broadcast-catalog completeness and geographic coverage are incomplete. Tree-sway experiments remain disabled because the separated foliage/clean background still show artifacts; labelled experimental clips are review artifacts only.

The user selected the Transmission splash. intro.html is the accepted separate room entrance, with the approved Robert Stack hero preserved on index.html. Native user-supplied montage footage is fitted to the curved CRT; the room has aged surfaces, dust, lamp flicker and video-driven light bounce. Only mute/unmute remains visible for soundtrack control. Autoplay follows browser policy and saved mute preference.

## Maintenance and sources

`catalog.json`/`coverage.json`: source metadata and exact catalog scope. `research/reviews-*.json` compile into current-reviews/review-queue/review-coverage. `rich-*.json`: original on-site reading. `locations.json`: case/coordinate references and accuracy. `case-images.json` and research/case-images.json: imagery source/usage basis. `scripts/build_case_index_art.py`: distinct index illustrations.

Official gallery: https://unsolved.com/multi-gallery/ and https://unsolved.com/gallery-sitemap.xml
Leaflet: https://leafletjs.com/reference.html
OSM tile policy: https://operations.osmfoundation.org/policies/tiles/
Native disclosure: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/details
Shareable state: https://developer.mozilla.org/en-US/docs/Web/API/History/replaceState
Touch targets: https://www.w3.org/WAI/WCAG22/Techniques/css/C44

Specialists actually used: visual/material/3D, factual case editing, imagery sourcing, UI research, performance/accessibility testing, and independent quality review, coordinated by the implementation lead. This fan project is not affiliated with the series or host's estate.

## Interactive entrance comparison

User requested working versions of all three concepts after reviewing mockups. Visit concepts.html?concept=transmission, concepts.html?concept=file, or concepts.html?concept=inside. These prototypes do not replace intro.html or the main Stack hero. The user selected animated Transmission. intro.html is now that entrance; the main Stack hero remains unchanged. The other concepts remain comparison prototypes.

The current Transmission entrance uses the user-supplied 30-second montage through the native CRT renderer. Genuine 4:3 shots have only their uniform encoded side bars removed; widescreen shots preserve their framing. No third-party player media is extracted. A supported ordinary YouTube embed remains an optional fallback, without curved masking or distortion. Runtime assets live under assets/intro-scene and assets/video. See docs/SELECTED_MONTAGE.md and docs/INTRO_SCENE_RESOURCES.md. Current live design: https://m3libere28.github.io/unsolved-mysteries-archive/codex/ .


## Quality refinement release
Independent rendered review now rates the site 9.0/10 overall and folders 9.0/10, using the same anchored rubric as earlier rounds. This is a reviewer judgment, not an award or a claim that research is complete. See docs/QUALITY_REFINEMENT.md.

The browser starts from a compact searchable index of all 411 records and loads full case detail per file, with matching closed-cover loading feedback and cancellable navigation. Run scripts/verify_data.py after editorial changes: it rebuilds assets/data/bootstrap.json and all per-case runtime payloads, retaining canonical source JSON. Existing fonts are self-hosted without changing the typefaces; original SIL OFL notices are in assets/fonts. scripts/vendor_fonts.py can regenerate them from the font provider.
