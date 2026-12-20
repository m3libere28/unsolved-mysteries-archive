# Separate entrance: research and final direction

Researched 2026-12-20 through current web search and page reads. The intro is a separate `intro.html` document. Its desk scene does not replace or duplicate the approved Robert Stack hero on the main page.

## References examined

- [Palmer, Awwwards project record](https://www.awwwards.com/sites/palmer), July 2025: restrained near-monochrome palette and an explicit canvas-to-grid mode transition are documented. Adopt the coherent physical-material vocabulary and clear passage into useful content; do not copy its assets or require a heavy canvas preload.
- [CANALS, Awwwards project record](https://www.awwwards.com/sites/canals): editorial historical storytelling and restrained palette. Adopt a strong reading hierarchy and one place-based visual scene. The project record is historical, consulted today; its awards do not validate our usability.
- [Creative Bloq: parallax examples](https://www.creativebloq.com/web-design/parallax-scrolling-1131762), current 2026 article: Canals, The Goonies and editorial storytelling examples. Adopt the relationship between visual setting and story invitation, not scrolling spectacle or copied compositions. The Goonies direct Awwwards page was unavailable, so no claim of a full live audit.
- [NN/g: Homepage Design Principles](https://www.nngroup.com/articles/homepage-design-principles/), March2024: make purpose and next actions apparent. Adopt a concrete promise: original cases, source-linked evidence and dated findings beyond the broadcast; add useful category routes rather than mystery-only slogans.
- [NN/g: Making Hated Design Elements Work](https://www.nngroup.com/articles/making-hated-design-elements-work/): intro screens can obstruct visitors. This is a counterweight, not endorsement of splash gates. Keep Enter, Search and Skip usable immediately, remember entry, let direct links bypass via main routing, and retain main-page replay.
- [W3C: Animation from Interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html): avoid nonessential motion and support reduced motion. Removed the draft's entrance-wide headline animation. No loading timer, scroll hijacking, forced sound, or animated text.
- [web.dev: Optimize LCP](https://web.dev/articles/optimize-lcp): discover important images early. Added one high-priority backdrop preload, moved font discovery into HTML with display=swap, retained system fallbacks. No video or3D downloads on this separate page. No field LCP claim.

## Adopted art direction

A midnight reading room, one warm desk lamp and a blank manila folder establish a threshold into the archive. Large ivory serif copy contrasts with small typed navigation. Main-page Robert Stack photography remains reserved for the main hero. Intro art is an original AI illustration with no case photographs or fabricated evidence; its credit explicitly says so. Desktop leaves the folder and lamp visible to the right; mobile uses a quieter crop and smaller headline so actions remain prominent.

The emotional hook remains “Some questions never leave us.” It is immediately grounded by the archive's actual offering and three useful category paths. All text is selectable DOM, buttons and links are standard controls, and navigation works without JavaScript. JS only remembers the entry preference. No audio is started on this page; cross-document autoplay cannot be guaranteed.

## Bounded validation

Actual Chromium desktop1440 and phone390 screenshots and transition recordings follow source-led refinement. Check Enter→index with main hero, Search query, Skip anchor, category URLs, keyboard order, no horizontal overflow, reduced-motion layout and JS-disabled links. This is implementation validation, not a usability study, assistive-technology certification or independent design score.
