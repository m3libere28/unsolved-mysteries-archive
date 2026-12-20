# Independent readability review

Inspected current local site at localhost:8081 on 20 December 2026 after typography commit 9ebfaa2. Chromium screenshots and actual DOM interactions at 1440,390,320 pixels; reduced motion enabled for initial captures. This is a focused readability check, not a full accessibility audit or a photoreal folder score.

## Verified

- Main page and opened Roswell dossier have no document horizontal overflow at all three widths.
- Main approved Robert Stack portrait remains present. At390px, navigation wraps intentionally onto a separate row, title fits and search is readable.
- Roswell status Details disclosure opens at all widths. Current finding remains visible before expanding.
- Five chapter controls are present. Escape closes the dossier in the initial check.
- Story text at320px is legible, with comfortable line spacing; paper distress does not cross the story text heavily.

## Remaining concerns

- At320px, finding headline wraps to three lines because Details occupies the right side. It is readable but consumes substantial vertical room. Consider putting Details below the heading only at <=340px.
- Previous/Next labels wrap onto two lines at320px; smaller concise labels would reduce persistent chrome without reducing target sizes.
- Source-image provenance and Watch here sit below the initially visible image portion at320px; user must scroll. This is acceptable in a scrollable case page, but should be checked with less patient readers.
- These captures use reduced motion, so they cannot establish physical page-turn fidelity. A subsequent normal-motion chapter test was initiated but did not complete during this review; no passing claim is made for it.
- No screen-reader, slow network, full-grid image coverage, or all-case source audit was performed. No new folder quality score assigned.

## Evidence

artifacts/independent-read-main-1440.png
artifacts/independent-read-main-390.png
artifacts/independent-read-main-320.png
artifacts/independent-read-story-1440.png
artifacts/independent-read-story-390.png
artifacts/independent-read-story-320.png
