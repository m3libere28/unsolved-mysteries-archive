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
