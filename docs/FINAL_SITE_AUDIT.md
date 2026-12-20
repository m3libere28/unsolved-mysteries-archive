# Site audit and release - 20 December 2026

This report describes the earlier audited snapshot. For the later quality refinement, updated coverage and independent 9.0 review, see [QUALITY_REFINEMENT.md](QUALITY_REFINEMENT.md).

The requested technical/design audit is complete for this release. This is a reviewable published fan site, not a claim that every case has received complete new research or that the interface has reached an award-winning score.

## Release changes
- Replaced splash TV footage with the supplied 30-second montage, preserving all 900 frames. Removed only uniform embedded side bars from older 4:3 footage; widescreen shots retain the full picture. Existing separate soundtrack, curved CRT, aged darker room, lamp flicker and actual-video-driven light bounce remain.
- Fixed mobile Map view activation: selected map scrolls into view and its heading receives focus without losing search/filter state.
- Freed phone dossier reading space by moving Copy case/Related actions into Sources; close, direct chapters, page navigation and mute remain available. Body text was not shrunk.
- Reduced peak page curl from 0.82 to 0.62 to moderate photographic foreshortening. Sheet geometry/UVs preserve arc length; this was a motion refinement, not a confirmed bitmap stretch bug.
- Started all nine archive data requests concurrently. Mandatory data still fails clearly; optional watch/image metadata failure still allows the archive to load.
- Reduced the same fog texture from 594 KB to 198 KB without changing its composition. Corrected responsive splash preloads and fallback CSS so old room plates are not fetched unnecessarily.
- Initial reduced-motion entrance shows a meaningful still frame instead of the montage's black first frame; no-WebGL fallback also displays it.
- Added main-page description metadata, refreshed changed asset versions, and corrected stale README statements about the accepted splash and media pipeline.

## Validation
- Syntax checks and git diff whitespace checks passed. Data verifier passed: unique IDs, references, dates/provenance structure and all JSON-referenced local assets exist.
- Chromium desktop 1440, phone 390 and narrow 320 flows: search, empty search, filters, map activation, folders, chapter navigation, ArrowRight tab navigation, Escape/focus return, deep links, Back/Forward, image inspection and Sources actions.
- No horizontal overflow, page script errors or captured HTTP errors in tested flows. Static data validation covers all 411 gallery records; this is not a manual inspection of every case narrative or every remote source URL.
- Automated axe-core WCAG A/AA tag scans of splash, archive and open reader at desktop/phone widths reported zero detected violations. Manual review remains necessary for image-background contrast, audio policy and assistive technology; this is not WCAG certification.
- Equivalent 200% reflow at 720x500 had no horizontal overflow. Reduced-motion rendering and paused responses were stable. Actual NVDA/VoiceOver, Safari and real-device GPU testing were not performed.
- Allowed autoplay starts audio; gesture-required autoplay waits for ordinary interaction. Saved mute preferences persist. Only mute/unmute remains visible, as requested. Browser autoplay policy cannot guarantee sound on load everywhere.
- Simulated 1.6 Mbps download, 150 ms latency and 4x CPU slowdown: local uncompressed main archive ready time improved from 19.8 to 13.8 seconds; intro ready around 4.7 seconds. These are development-lab samples, not field Core Web Vitals or guaranteed device performance.
- Independent rendered review after fixes: overall 8.3/10; folder experience 8.5/10. The earlier requested 9/10 target is not honestly met. Remaining motion/material realism and research breadth prevent that claim.

## Exact editorial scope remaining
411 official gallery records are indexed, not a verified list of every broadcast segment. The supplementary 1,774 occurrences include repeats and aliases.

- 102 independently source-reviewed; 309 await review. 36 reviewed outcomes remain unconfirmed. Checked dates do not themselves establish a new investigative development.
- 105 expanded dossiers; 306 need expansion.
- 62 files have sourced imagery; 349 use labeled original context illustrations. All 411 have a primary visual; diagrams are not authentic case artifacts.
- 79 approximate public city references at 76 coordinate pairs; 332 lack curated location references.
- 380 YouTube references: 7 upload-metadata-reviewed and 373 publisher-linked; 31 unmatched. Publisher links are not a claim of independent playback/timestamp verification.

These are substantive ongoing editorial gaps. No fresh full-catalog factual verification, comprehensive rights audit, or guarantee of remote link availability is claimed. Experimental tree sway remains disabled because it showed visual artifacts; accepted main hero fog/lighting is preserved.

## Deployment isolation
Source branch codex/folder-atlas. Only the /codex/ snapshot is updated on GitHub Pages; shared root design and hosting settings remain intact.

Splash: https://m3libere28.github.io/unsolved-mysteries-archive/codex/intro.html?v=audit1
Archive: https://m3libere28.github.io/unsolved-mysteries-archive/codex/index.html?v=audit1

Local detailed evidence: artifacts/functional-audit.md, artifacts/independent-site-audit.md, artifacts/content-audit.md, artifacts/automated-accessibility-audit.json, artifacts/throttled-performance-audit.json. Final screenshots use audit-independent-final-* and selected-montage-desktop.png. Evidence artifacts are not published as public user-data files.
