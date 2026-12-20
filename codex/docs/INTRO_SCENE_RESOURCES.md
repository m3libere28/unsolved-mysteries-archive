# Splash scene source resources

Actual offline render inputs downloaded for the Blender / Unreal scene. These source maps are excluded from the website snapshot; only optimized final plates belong in runtime assets. Material scans use their stated physical scale, sRGB albedo, and linear roughness / normal data.

- wood_table: https://polyhaven.com/a/wood_table — CC0 1.0; license: https://polyhaven.com/license
- rusty_metal_02: https://polyhaven.com/a/rusty_metal_02 — CC0 1.0; license: https://polyhaven.com/license
- painted_plaster_wall: https://polyhaven.com/a/painted_plaster_wall — CC0 1.0; license: https://polyhaven.com/license
- old_depot: https://polyhaven.com/a/old_depot — CC0 1.0; license: https://polyhaven.com/license

Wood/plaster supply scanned albedo, roughness and normal detail. Corrosion maps are limited to exposed wear; the painted cabinet remains a dielectric material. The environment map is an indirect-light reference, supplemented by motivated room practicals. A professionally textured vintage TV model has also been acquired for integration: Television 01 by Gabriel Radić, https://polyhaven.com/a/Television_01 (CC0; 4K Blender file and albedo, normal, roughness and metallic maps).

Realism review: docs/SCENE_REALISM_REVIEW.md. Initial renders are development proofs, not a final photographic-quality claim. Screen alignment uses the actual render camera projection rather than an approximate CSS mask.

Room dressing uses four additional Poly Haven CC0 assets: https://polyhaven.com/a/alarm_clock_01, https://polyhaven.com/a/book_encyclopedia_set_01, https://polyhaven.com/a/binder_notebook and https://polyhaven.com/a/wooden_bookshelf_worn. The notebook and furnishings are scene context, not case evidence. The final plates receive restrained saturation/exposure grading. Native CRT shader provenance and limitations: docs/CRT_EFFECT.md. Curved masking is applied only to the original native CRT demonstration; the official YouTube player remains an undistorted, unmasked rectangle.

Physical proportion correction: furnishings now use the same3.4 staging conversion as the60cm source television, with approximately24cm books,17cm clock and40cm table lamp relative to its46cm cabinet height. The background shelf extends naturally outside the camera rather than being miniaturized. Unreal provides darker localized practical lighting and a cool physical volumetric beam. Original slow canvas dust is composited through an inverse full-TV silhouette matte, keeping cabinet and video free of particles; shared pause and reduced-motion behavior are supported.


## Aged-room surface pass
Built-in imagegen edits of the existing desktop and phone plates, saved as assets/intro-scene/room-desktop-aged.webp and room-phone-aged.webp. Original plates preserved. Prompts: preserve exact camera, framing, object proportions and empty black screen aperture; add moderate photorealistic accumulated dust in crevices/ledges, tarnished scuffed bezel, grime near controls, worn wood and book cloth, aged speckled paper, dried coffee rings, restrained cobwebs and irregular damp wall discoloration. Keep somber lighting, no new props or UI. Phone uses the same aging brief adapted to its close-up. Optimized back to original manifest resolutions. Screen geometry/masks, native Muse footage and main hero unchanged. Desktop 1440 and phone 390 inspected with active curved playback, no horizontal overflow or script errors.


## Lamp response
room-lighting.js adds a cached surface-local warm light map registered to each camera plate. The shade, nearby wall, book spines, notebook/table and facing TV rim respond to one bounded irregular lamp-energy signal. Surface-specific gradients and screen blending retain underlying age/roughness texture; no light wash is drawn over the CRT aperture. This is lightweight 2D relighting of the offline scene, not real-time engine ray tracing. The close phone camera receives restrained offscreen-lamp bounce. Irregular dwell/dip/recovery avoids repeating pulses and full blackouts. Shared pause, reduced motion, document visibility and offscreen suspension are respected. Desktop/phone playback and pause verified; screen geometry/main hero unchanged.


## Video-driven TV bounce
The tv-bounce.js module samples the user-selected native Muse video at 24x18, eight times per second. Left, center/lower and right samples drive separate colored light-response masks registered to actual screen-facing bezel surfaces, books, paper, clock and desk. Luminance controls brightness and smoothed RGB controls tint, so the response follows footage rather than a synthetic flicker. Cached surface masks retain underlying material texture via screen blending and exclude the CRT aperture. This is lightweight 2D diffuse relighting, not ray-traced reflected imagery. Only same-origin native footage is sampled; no third-party player extraction. Shared pause/reduced-motion freeze the response, and offscreen/hidden work stops. Desktop and phone checks include footage-dependent RGB changes, no script errors or overflow and stable paused response.
