# Quality refinement: independent 9.0 checkpoint

Following the prior 8.3 overall / 8.5 folder review, four evidence-based refinement rounds reached an independent 9.0/10 overall and 9.0/10 folder assessment. The same reviewer and anchored criteria were retained: 7 means polished with material gaps, 9 exceptional execution supported by evidence, 10 a rare benchmark. Scores are expert judgments, not awards, certification or a promise of universal user preference.

## What changed
- Calibrated perspective preserves flat-page registration while lifted sheets gain real depth. Quieter ivory paper, thinner edges and contact shadows replace stacked gold framing. Moving shadow density responds to page lift. Reading remains selectable, still HTML.
- Phone users can jump directly to all five chapters with a native selector. Very narrow phones get full-width status text, location details inside disclosure, and concise Prev/Next labels with complete accessible chapter names. Sources no longer prints an empty review date.
- The transient empty Watch here box was removed only from the turn bitmap; the actual small YouTube tab remains in the reading page.
- Search fields, discovery controls and the real geographic map now share a coherent dark treatment. Tile filtering leaves controls/attribution clear. Supplementary broadcast lookup follows the primary result folders. Full catalog access and truthful source/coordinate notes remain.
- Initial loading uses a compact searchable index of all 411 records. Full per-case dossier/watch/context payloads load on demand, with hover/focus prefetch. An uncached opening retains the matching textured cover, case image and shared lift before the physical opening. Pending audio control and Close remain available; cancellation and stale-response guards preserve navigation.
- A blocked autoplay attempt no longer downloads the full soundtrack unnecessarily. Sound still starts on load where the browser permits, or on normal interaction where required. Saved mute preferences remain; only mute/unmute is exposed.
- Existing typefaces are self-hosted with their original SIL OFL notices. No external font requests are needed. Compact runtime data retains canonical fields; verification regenerates and checks the published bootstrap and all 411 per-case payloads.
- Added ten researched dossiers/review records, including the reported November 2025 reopening of Keith Warren’s investigation and the April 2011 identification of Michael Riemer’s remains in the Diana Robertson file. Seventeen research-check timestamps were removed from historical story timelines; check dates remain in record metadata.

## Evidence
Independent reviewer inspected actual 1440/390/320 layouts, native phone chapter access, actual turns, dark map and delayed uncached touch loading. A delayed Roswell request was cancelled with Escape; late completion stayed closed and reopening loaded the correct file. Final local report: artifacts/quality-round4-review.md; screenshot families quality-round4-*.png.

Root validation: no detected axe WCAG-tag violations on tested desktop/phone splash, archive and reader screens. Browser accessibility tree contains the correctly named Roswell dialog and Case chapter combobox. Representative control/text contrast samples were 4.9:1 to 11.39:1 against specified opaque or conservative warm-paper reference backgrounds. These samples do not certify every image-background state. Reduced-motion screenshots were identical; content remains readable with WebGL disabled. Autoplay-allowed and gesture-required audio policies, mute persistence, initial network failure/retry, case retry and cancellation were tested.

Under the same simulated 1.6 Mbps / 150 ms latency / 4x CPU slowdown local uncompressed test, searchable archive readiness improved from about 19.8 seconds at the original audit to 6.54 seconds. Sampled LCP was 2.420 seconds, CLS 0, and reduced-motion Roswell opening 1.528 seconds. These are development lab samples, not field Core Web Vitals or guaranteed device performance. Raw report: artifacts/quality-performance-final.json.

## Remaining limits
The six-second slow-network wait is still noticeable. Folder materials and lighting are a web simulation, not indistinguishable physical photography. No real-device Safari or NVDA/VoiceOver certification was performed. Research remains incomplete: 112/411 independently reviewed (299 pending; 43 reviewed outcomes remain unconfirmed), 115 expanded dossiers (296 pending), 62 sourced-image files plus 349 labeled context illustrations, 79 city references at 76 coordinate pairs, and 380 YouTube references with only 7 upload-metadata-reviewed. The supplementary 1,774 broadcast occurrences include repeats and aliases. The 9.0 design checkpoint does not erase those editorial gaps.

## Sources and implementation references
- Keith Warren reporting: https://mocoshow.com/2025/11/07/investigation-reopens-into-1986-death-of-montgomery-county-teen-found-hanging-from-a-tree/
- Diana Robertson / Riemer reporting: https://lewiscountysirens.com/?p=5889
- LCP methodology: https://web.dev/articles/optimize-lcp
- Audio autoplay policy: https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay
- Fonts and original licenses: assets/fonts/*-OFL.txt and assets/fonts/sources.json.

Only /codex/ is published. The shared root design and hosting settings remain preserved.
