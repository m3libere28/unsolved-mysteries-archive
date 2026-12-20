# Independent scene realism review

Inspected actual Blender `assets/intro-3d/intro-room-proof.png` and Unreal `unreal/render-desktop.png`, 20 December 2026. These are development preflights, not final scene acceptance. Review used the design-critique framework. No live mobile interaction or playback was assessed here.

## First impression

The dominant television at right and open left region support the intended entrance composition. The image currently reads as a modeled prop set rather than a photographed room. Merely adding higher-resolution textures will not resolve physical construction and light motivation.

## Priority fixes

1. **Unreal material mapping:** large checker patches on wall and table immediately expose an unfinished material graph. Correct connections, world-scale texture mapping and normal color space before judging the renderer. Blender tabletop grain also appears oversized and aggressively orange.
2. **Physical support:** reel-to-reel deck appears suspended on the wall without bracket, shelf, feet or cabling. Place on a believable shelf/table and establish contact shadows. Reels need dark tape packs, satin metal faces and a plausible tape path; current gold discs look like tokens.
3. **TV construction:** thick top/base rails and a uniform enamel shader suggest a welded crate. Introduce credible molded shell/veneer construction, restrained seams, thin trim and differentiated hardware. Dirt cannot substitute for plausible manufacture.
4. **Light motivation:** Unreal lamp throws a severe shadow while its shade is not convincingly lit. Use a larger warm source associated with the shade, fabric transmission and softer penumbra; retain localized contact darkness. Very restrained cooler screen spill can integrate playing footage with surrounding trim/table.
5. **Surface scale:** enamel should have fine microtexture rather than visible stone-like mottling. Wood grain, roughness and normal detail must use physical dimensions. Avoid identical damage patterns on separate cabinet pieces.
6. **Finishing:** smooth visible lamp cone facets, add subtle real construction details and limited cable traces. Keep the left region quiet for text rather than filling it with random props.

## Acceptance evidence still required

Render the corrected desktop and phone cameras, composite actual video into the exported screen quad, and inspect both while playing. Confirm readable HTML, player visibility without cabinet cropping, plausible reflected screen light, no floating props, no repeated giant texture tiles. No final photoreal score is assigned to these unfinished preflights.

Concrete feedback was sent directly to both Blender and Unreal specialists. No website files or publication settings were modified by this review.

## Professional television replacement follow-up

Inspected newly replaced Blender desktop and phone plates. The professionally textured television is a substantial advance: plausible numbered tuning dials, perforated speaker grille, trim joints, localized scratches and material variation resolve the earlier toy/crate appearance. Removing the unsupported reel deck and mixer also makes the room physically more credible. Desktop cabinet sits on the table with believable contact shadow, and left negative space remains available.

Remaining before final acceptance: tabletop grain remains unusually coarse/orange for this scale and competes with the TV. Desaturate and reduce coarse relief. Lamp shade silhouette still angular/simple; subtle fabric texture/transmission and softer motivated illumination would improve it. Phone plate is an extreme close crop: full screen appears inside frame, but knobs and most room context disappear, so verify final composition still reads as a television rather than a floating video frame. Do not equate this isolated plate with a tested final mobile splash. Screen is blank in this proof; actual embedded playback and registration remain unreviewed. Final Unreal conversion/material fidelity must be judged separately, not inherited from the Blender proof.

## Integrated Unreal web review

Independently inspected localhost:8081/intro.html in Chromium at1440x1000 and390x844 with actual official video playing. Both returned player state1 at approximately7seconds, registered-room class present, no horizontal document overflow. Enter archive navigated successfully to index.html with main hero h1 present at both sizes. No extra Play TV control appears. Reduced-motion phone check returned cued player state5/time0 (not autoplaying), as intended.

Screenshots: artifacts/independent-unreal-desktop.png and artifacts/independent-unreal-phone.png. These include real footage, not a static placeholder.

Screen/video alignment is convincing in the inspected frames: straight player edges meet the rendered inset aperture without the former floating frame mismatch. Hardware texture, trim, tuning dials and contact-lit table improve plausibility substantially. Dark scene and readable cream typography coexist successfully. This is an offline Unreal rendered plate with web video compositing; not an Unreal runtime running in the browser.

Remaining limitations: desktop cover composition at1440x1000 crops the right cabinet and part of tuning controls; phone intentionally loses almost all room context/knobs and reads more as a close screen shot. Main Enter action falls near/below the390x844 fold, although Skip to cases remains immediately visible. First7seconds show the episode disclaimer; a verified engaging official preview segment would improve first impression, without inventing timestamps. Strongly weathered surface still looks game-asset-like in places, and static lighting does not respond dynamically to footage. These are honest art-direction limits, not grounds for claiming photographic perfection. No full-browser matrix, screen-reader audit or universal final9/10 claim was performed.

### Final local recheck after composition corrections

Refreshed independent desktop1440x1000, phone390x844 and320x844 screenshots. At all three widths the actual player was running around40seconds with no document overflow. Desktop now shows the complete TV cabinet and tuning controls, title fits its left column without overlap, and video remains aligned to the inset. Phone Enter archive bottom is811.8px at390x844 and708.1px at320x844, fully inside the viewport. The opening now shows episode footage rather than the disclaimer. These changes resolve the specific cabinet-crop, above-fold action and opening-content issues identified above.

Remaining disclosed tradeoffs: phone intentionally shows an extreme TV crop with little room context; lighting is baked rather than reacting to footage; heavily aged textures still have a recognizable game-asset character in places. This is a credible substantial advance over the floating shell, not a claim of indistinguishability from filmed reality. Current screenshots overwrite independent-unreal-desktop.png and independent-unreal-phone.png; extra320proof is independent-unreal-phone320.png. Appropriate for user review/publication with those limitations, without asserting a universal9/10 or completing unrelated archive research.

Implementation follow-up: the remaining mobile footer overlap was fixed by placing the footer in normal document flow. Root browser checks at320/390px measured a24px gap after the actions, no horizontal overflow, and Enter bottom711/815px within844px viewport. These last measurements are implementation verification, not a new independent photographic score. Desktop whole-cabinet framing, earlier selected footage and phone CTA placement were independently rechecked above.

## Curved glass follow-up

Inspected current local integrated video at1440x1000 and390x844, with real player state1. Captures: artifacts/curved-glass-desktop.png and artifacts/curved-glass-phone.png. Video now extends into the glass perimeter rather than sitting inside the previous smaller rectangular insert. The rendered top/bottom contour is subtle, slightly irregular rather than a mathematically smooth bow; it follows the source asset's geometry. No conspicuous empty rectangular inset border remains in these frames. Captions are fully legible at both sizes. Screen surface does not yet optically distort the footage; this is shape clipping, not curved-refraction simulation.

The mask is applied to the viewport ancestor, not the television-episodes child (a computed mask query on that child correctly returns none). Source code confirms camera-sized mask positioning. No provider logo/share UI was visible during these particular playback frames, so this review cannot assert their edge clearance; inspect those transient states explicitly before making a full provider-UI compliance claim. No new overlay hiding branding was observed. Existing navigation, effects and sound controls remain visible. Background proof changes were not reviewed or accepted here.

## CURRENT mode separation review — supersedes earlier YouTube-mask observations

Current default intro.html uses a regular undistorted unmasked official YouTube player. Earlier curved-YouTube screenshots in this document describe superseded development behavior, not current publication. Current intro.html?crt=demo uses an ORIGINAL calibration animation with the MIT Serenity CRT shader and glass mask; it is explicitly labeled original animation, not episode footage. Curved episode playback still requires an authorized native video asset.

Independently captured default and CRT demo at1440x1000,1008x1246,390x844: artifacts/final-room-{desktop,tablet,phone}-{youtube,crt}.png. No horizontal overflow in all six captures; all three default YouTube players reported playing state1. Captions are readable and unobscured in sampled default frames. Provider branding/share overlays were not visible during these samples, so their transient states were not independently exhaustively checked. No distortion or mask on default video was visually apparent.

New actual room props create substantially more believable lived-in context. Tablet now shows full TV, lamp, bookshelf/books, clock and open binder below the heading, resolving prior missing-object crop. Desktop props sit behind the copy and slightly compete with it, but text remains readable; phone deliberately retains close-screen crop and therefore loses these context objects. CRT demo visibly bends calibration grid lines and fits the glass boundary, with legible explicit original-animation label. Both modes retain Skip, Enter, Search, effects and audio controls. This review captured frames, not a full temporal pause/reduced-motion retest; do not infer those untested states passed from these still images. Static lighting, tight phone crop and stylized heavy wear remain realism limitations. No universal photoreal score assigned.

## Physical-scale / dust temporal follow-up

Current native-demo desktop1440,tablet1008,phone390 captured twice6.5seconds apart, plus paused pairs1.5seconds apart: artifacts/real-scale-{desktop,tablet,phone}-{a,b,paused-a,paused-b}.png. Desktop/tablet paused pairs were pixel-identical, confirming actual rendered shader and dust freeze, rather than only computed animation state. Temporal left-region difference inspected visually: scattered tiny dust motes change outside TV (artifacts/real-scale-dust-difference.png amplified for diagnosis), confirming actual rendered atmospheric motion. Reduced-motion mode was not independently retested in this pass.

New common-scale books/clock/lamp improve believable proportions versus oversized television. Somber exposure and table contact work. However desktop lamp sits directly behind title, shelf post crosses lettering, book spines compete with hook/body, and clock crowds Enter. Recommended stronger left-only text scrim without shrinking props again; tablet full-room below heading avoids that collision. Existing native-asset blocker and default unmodified official-player distinction remain unchanged. No final photoreal score assigned.

Implementation follow-up: stronger left-only text scrim now fades out below the copy, preserving foreground furnishings and the unobstructed tablet composition. Root reduced-motion native capture at390px shows the calibration sample (not a blank canvas) and pixel-identical frames1.5seconds apart; dust is suppressed. Evidence: artifacts/final-reduced-crt.png and artifacts/final-proportions-dust-crt.webm. Proportions use common TV scale; original native calibration, not show episodes, is displayed in the CRT test.
