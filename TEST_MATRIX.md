# Functional test matrix — isolated local preview

Tested 2026-12-20 using Playwright Chromium headless, local http://localhost:8081 only. Desktop 1440×1000 and mobile390×844. No deployment or implementation edits made by this validation pass.

| Behavior | Observed result |
|---|---|
| Initial atlas load | PASS: zero Leaflet/tile requests before approaching atlas |
| Normal Roswell folder | PASS: one physical-reader, one canvas, stage reaches `dom`, story photo visible |
| Next page | PASS: changes selectable DOM sheet to Page2of5 |
| Keyboard tabs | PASS: ArrowRight selects Timeline, End Sources, Home Overview |
| Escape | PASS: returns focus to exact Roswell trigger, preserves search |
| Browser Back | PASS: closes case modal |
| Reduced motion | PASS: readable tabs immediately; zero Three module requests; ArrowRight works |
| Blocked Three | PASS: readable dossier remains available |
| Blocked Leaflet CDN | PASS: honest fallback and visible sourced case list |
| Mobile overflow | PASS: document width does not exceed390px viewport |
| Pending audio | PASS: sound button hidden; zero iframes |
| Runtime errors | PASS: none observed in normal desktop/mobile pass |
| Whole modal focus cycle | QUALIFICATION: no underlying page control receives focus, but Chromium's native dialog cycle visits BODY/browser chrome after final related-case button before returning to Close. A strict in-document wrap was not observed. |

Not established by these checks: real mobile GPU behavior, screen-reader announcements, visual quality of curl texture throughout animation, precise shader disposal memory measurements, throttled-network performance, comprehensive source fact audit, or protected hero pixel comparisons. Normal stage reaches DOM; this does not prove animation visual quality. Related-case two-step history was tested in the earlier UI pass, not repeated in this final pass.

Evidence scripts: temporary final-matrix.cjs, final-fallback.cjs and trap.cjs in Windows TEMP. These are exploratory browser checks, not committed production tests. No score assigned.

## Native audio and Back regression — latest isolated preview

Supersedes earlier pending-audio row: actual user-supplied MP3 now configured. Chromium desktop1440 and mobile390 both loaded the real67.434667-second file (readyState4), and playback time advanced to about1.15 seconds after entering the archive. Mute paused playback and persisted true; unmute resumed; range changed actual volume to0.25; Stop paused and reset time to0; reload retained mute. This validates media state and controls, not subjective sound quality or real iOS autoplay behavior. Zero page errors.

Browser Back regression passed at both widths: dialog.open=false, bounding rectangle0×0, activeElement dataset.id=roswell, and search remains Roswell. Retained visual classes do not imply an open modal.

Map classifier review: Scientific finding published now uses the explanation tone rather than open. Exonerated and Victim identified still require a separately agreed legend treatment; those findings do not establish that an entire investigation is solved. No new screen-reader or GPU-memory audit performed in this regression pass.

Classifier followup: aligned Exonerated with resolved-finding tone while preserving the exact popup status. Victim identified now has a distinct teal `identified` tone and explicit legend text “Identity established (case may remain open)”. Scientific/official explanations share the explanation tone. These supersede the pending classifier note above. Syntax validation passed.

## Integrated documentary/discovery milestone

Additional Chromium checks after the matrix above: native audio controls remain usable inside the dossier; reduced-motion Martha Moxley file displayed all five real chapters, zero Three downloads and no horizontal overflow. Actual image inspection zoomed to150%, Escape closed only inspection and returned focus; a saved Developments chapter restored on reopening. Timeline events expand source-linked details. Hero search found two Roswell gallery records; Folder/Map URL view survived reload. Desktop uses three grid columns; phone one. New-development cards are a curated dated-event set, not a feed of live-notice review checks.

Selecting Roswell's sourced public-city reference closed the reader, activated map view and focused its selected-case preview at zoom9 on desktop1440 and phone390, with no overflow or JavaScript errors. The same preview opens the real dossier. The mobile floating search shortcut is hidden in map mode to avoid covering the bottom-sheet action. Map coordinates represent the municipality, not the debris recovery site.

Natural fog uses a generated alpha plate; light transitions use bounded random dwell/levels rather than repeating keyframes. A settled pause check froze both fog transform and light opacity. Background motion also pauses while the dossier is open. Central protected face pixels did not change across sampled hero frames. These are bounded headless checks, not a human visual-quality endorsement or a real-device performance certification.

## Current visual and routing checks

Separate intro and main routes were verified on1440/390: Enter preserves the full Stack hero and in Chromium starts the supplied native soundtrack without a separate player; returners bypass the intro and direct case URLs remain valid. The intro is a rejected draft, not an approved finished splash; further rebuilding is paused for reference review.

The main hero now displaces actual glyph SourceGraphic via a brief irregular SVG displacement filter; no duplicate text/noise overlay is used. Baseline and displaced letter outlines were captured separately. Pause removes the filter, and reduced motion disables it. Main-page Watch here tabs appear only for six verified matches, with episode provenance moved to Sources; no verbose watch card on Story. Desktop/phone tests confirmed exact label, one tab and no Story watch prose.

The case editor added ten further source checks, not ten agency-confirmed outcomes. Review coverage is74/411 with18 outcomes unconfirmed. Snapshot checks are excluded from development sorting and the new-development feed. Page-art builders cover all411 records with four source-derived diagrams each, preserving57 sourced Story images or354 original index illustrations. Rich/sparse all-five-page desktop/mobile checks were performed by the visual specialist; unknown sequences are shown as gaps.

Independent latest folder score remains8.5/10. Moving-sheet/background color continuity is still a visual concern; do not claim the requested9 target or complete archive-wide research. Tree experimental clips remain labelled and disabled in the main experience.
