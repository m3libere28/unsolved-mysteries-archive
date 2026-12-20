# Folder reassessment — rendered first-use review

Review scope: local isolated preview, Roswell, desktop 1440x1000 and phone 390x1000. This reviewer implemented the snapshot-origin fix, so this is a separately performed reassessment, NOT a fully independent implementer-blind award judgment. No claim to universal 9/10 quality.

## Anchored rubric
10 = exceptionally convincing physical object and frictionless documentary reading across tested devices; 9 = excellent with only small polish gaps; 8 = strong, still visibly digital or with meaningful ergonomic compromises; 5 = functional but conspicuously synthetic/problematic.

| Axis | Score | Observed evidence |
|---|---:|---|
| Material and art direction | 8.8 | Ivory fibers, edge abrasion and layered folder stack now appear in first-use turning sheet. Edges remain somewhat uniformly distressed, like a reusable theatrical prop. |
| Physical continuity and motion | 8.7 | Articulated curved sheet carries actual source text/image; former flat tan interruption fixed. One 250ms frame shows strong bending and perspective. No full temporal realism endorsement from stills alone. |
| Readability and hierarchy | 8.5 | Story text is legible, actual photo and compact Watch here present. Phone header/status/chrome leaves a narrow reading window; opening story ends mid-sentence above scroll boundary. |
| Navigation and discovery within file | 9.0 | Direct chapter tabs plus Previous/Next; Next activated using keyboard moves to Timeline and focuses its tab. Mobile Sources tab requires horizontal chapter scrolling, with explicit hint. |
| Accessibility and graceful fallback | 8.8 | Keyboard Enter/Next and Escape close pass. Reduced-motion mode retains readable chapter transitions. Blocking html2canvas still leaves readable DOM and functional Next/Escape. No page errors in three runs. Screen reader speech and full focus-cycle audit not performed. |
| Reliability and performance | 8.5 | Normal source snapshots ~215–220ms in latest fresh runs. An earlier ~472ms run exceeded existing budget and used text fallback, so heavy-load physical consistency still needs attention. No low-end physical device or network-throttled benchmark. |

**Mean: 8.7/10.** This does not meet the requested >=9 target yet. The major tan-paper defect is resolved, but it does not by itself make the entire folder exceptional.

## Highest-value remaining improvements
1. Reduce phone persistent status/header footprint while preserving clear status, giving story/photo more of the usable page; keep full status details available.
2. Replace fallback decorative sheet text during slow capture with DOM-only transition or prepared genuine page texture; never let a slow first-use capture show a different invented sheet.
3. Vary physical sheet edges/handling subtly; current distressed border is attractive but consistently repeated.
4. Obtain an independent visual/motion review of a real temporal recording, plus a phone touch session and screen-reader audit before awarding >=9.

## Actual checks and artifacts
Fresh browser grid -> Roswell -> Next: first-grid-1440.png and first-grid-390.png contain mid-turn frame; corresponding -0.png/-1.png contain source canvases. Source stock now visibly ivory with fibers instead of flat tan. Last normal run: desktop220ms, phone215ms, both dom-snapshot.

Normal, reduced motion and blocked html2canvas test: keyboard Next reached Page2of5; Escape closed dialog in all three; no pageerror events. Tests waited1200ms after Next to inspect final content. Reduced motion stage state absent is expected DOM route, not a missing file.

Exact artifact directory:
C:/Users/m3lib/Documents/ChatGPT/Unsolved Mysteries - Codex Archive/artifacts/

Proof files:
first-grid-1440.png
first-grid-1440-0.png
first-grid-390.png
first-grid-390-0.png
reassessment-normal-open.png
reassessment-normal-next.png
reassessment-reduced-open.png
reassessment-reduced-next.png
reassessment-blocked-open.png
reassessment-blocked-next.png

No splash edits, git pushes or shared deployment changes made during review.
