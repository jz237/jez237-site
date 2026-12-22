# Anatomy Studio: changes

Newest first. The README says what the studio does now; this says how it got there.

## 2026-12-22: finer hair, faster muscle view

- **Hair**: single combed strands with a highlight that runs across them, in place of wide strips; the hairline is loose and the lumps of the sculpted shape are smoothed away.
- **Realistic finish about twice as fast to turn**: pieces that can never be seen from outside the whole body are not drawn there (`scripts/anatomy-studio/bury.mjs` marks them `deep` in the manifest), shadows are drawn again only when something other than the camera moves, the floor reflection is drawn before the picture instead of inside it, and muscle fibres are worked out in a worker.
- **Links straight to a finish** (`?mode=skin`) start again; Skin failed with "The studio couldn't start".

## 2026-12-22: closer to the real thing

- **Loading**: the import map is gone; every module imports three.js by its path, so a browser that preloads modules before the map can no longer fail to start.
- **Stage**: matte floor and platform, a soft backdrop, and brightness is limited before the bloom, which removes the glare and the blocky glow beside the head.
- **Studies** fill more of the stage, and their labels stand in columns beside the anatomy with leader lines.
- **Sharpness**: a still view is drawn at twice the resolution; moving the window to another screen updates it.
- **Tissue**: new surface detail for bone, muscle, organs, brain and skin (`tissue.js`); muscle fibres follow each muscle and end in pale tendon; muscle is browner and less glossy.
- **Heart**: fat along the coronary grooves, colour variation, and great vessels joined to the heart without a hard seam.
- **Face**: dark pupils, wet lid margins, brows, lashes and hair made of strands (`hair.js`); pores and varied shine on the skin.
- **Shading baked into the models** (`scripts/anatomy-studio/bake.mjs`), so phones have it too. Heart vessels, and the face and hands in the zoom tier, are subdivided for smoother outlines.
- **Cut faces** show bone with marrow, muscle bundles and white matter instead of flat hatching.

## 2026-11-27: faster loading, less work per frame

- **Models about half the size** (90 MB → 47 MB in all; the opening view 16.0 MB → 9.0 MB): normals stored with meshopt's octahedral filter at the same 10-bit precision, then gzipped (`scripts/anatomy-studio/pack.mjs`), because Cloudflare does not compress glTF. The studio unzips them with the browser's DecompressionStream.
- **Everything requested at once**: `index.html` lists every module, the manifest and the opening view's models (written by `stamp.mjs`), so they no longer wait on each other. On an emulated 30 Mbit/s, 60 ms connection the studio is usable after about 3.9 s instead of 6.5 s.
- **Ambient occlusion reuses the main pass's depth** instead of drawing every piece a second time: draw calls per frame at default quality drop from about 4,960 to 2,730. `?ao=own` restores the old pass for comparison.
- **Shadows drawn once per frame**, and with the floor reflection only every other frame while just the breathing and heartbeat move.
- **Nothing is drawn while the 3D view is scrolled out of sight**, and models are decoded in worker threads.
- **Picking takes under a millisecond** instead of 20 to 90 ms: a piece the pointer reaches gets a bounding-volume tree (`vendor/three-mesh-bvh.min.js`, MIT, only the two parts used), built on the spot for small pieces and in idle time for large ones. Hovering no longer eats the main thread.
- **Depth of field reuses the main pass's depth** too, instead of drawing every piece again while a study piece is in focus.
- **Left alone for a minute** (no input, no tour or lesson), the living body redraws every third frame instead of every other.

## 2026-11-24, round 9: the whole circulation, more lessons, measuring, notes, offline

- **Blood flow** runs out to the legs, arms and head and back through the veins, and speeds up with the heart.
- **Three more lessons**: one swallow, the blood's round trip (one part of the circulation lit at a time) and a meal's route. Lessons moved out of `studio.js` into `lessons.js`.
- **Conditions that change a shape**: an enlarged heart, a collapsed lung, a narrowed leg artery.
- **Wrists** flex; with **exercise** the arteries widen, the pulse strengthens and the jaw drops for mouth breathing. The oesophagus shows its wave.
- **Quiz**: "which system?" and a sixty-second naming round; progress per system.
- **Hear the name** and **word origins** for about a hundred roots.
- **Measure** between two points; **pin notes** to pieces, carried in the link.
- **Embed** takes `&assembly=` and `&lesson=`. **Offline**: a service worker keeps a visit's files.
- Tests: the fast-forward hook no longer draws every intermediate frame (that was what made the browser suites slow and stall under software rendering); CI runs the three suites in parallel with a cached browser; screenshots are compared with references (`compare-shots.mjs`) and uploaded.
- Not done: knee and other large joint movement, "what does this attach to?" (the model has no attachment data).

## 2026-11-17, round 8: lessons, conditions, compare, an elbow

- **Calmer opening view.** Blood flow and the monitor start off; the sway and head hold still while the pointer is over the model.
- **Lessons.** *One heartbeat* and *One breath* walk through the cycle a stage at a time, each stage looping slowly with the monitor on. Tours can be read aloud (**Narrate**).
- **Conditions** for teaching: fast, slow and irregular heartbeat, shallow breathing, a leaking aortic valve. Simplified, with a disclaimer.
- **Compare**: a second finish on the far side of a draggable divider.
- **Elbows** bend a few degrees; the arm's skin and muscle follow per vertex.
- **Embed** (`?embed`): the stage, the explode slider and a link out.
- **Save image**, everyday names in search ("thigh bone"), "read more" on cut descriptions, quiz totals remembered between visits, a loading poster.
- X-ray eases down in close-up. Sound has a level meter so tests can confirm it plays.
- Accessibility: the vitals are announced as text; sliders and the scrubber say their value in words.
- Budgets (`scripts/anatomy-studio/budget.json`) for download size, draw calls and motion cost, checked by the tests; browser tests run in CI.

## 2026-11-17, round 7: vitals, valves, blood flow

- Heart valves hinge and open and shut in the right phases; the head turns, the neck bends, the eyes blink; lungs deform per vertex; gut waves follow each tube.
- **Vitals** panel: pace presets and sliders, playback speed, a heartbeat scrubber with named phases, an ECG and breathing monitor, heart sounds, blood-flow particles.
- A click in X-ray picks the organ aimed at, not the fascia over it; each system has its own X-ray strength; a checkbox per system.
- Liver, stomach, spleen, kidneys and related pieces moved from "thorax" to "abdomen".
- Tests split into `verify.mjs` and `verify-life.mjs`.

## 2026-11-17, round 6: the whole body is alive

- Postural sway, eye movements, swallowing, brain pulsation, venous calibre, ureters.
- Body-wall layers (skin, muscle, fascia) breathe per vertex, fixing muscle showing through fascia.

## 2026-11-17, round 5: breathing, heartbeat, pulse

- Ribs swing rigidly, the diaphragm descends, the heart beats atria-then-ventricles, arteries pulse, the gut ripples. Bone never changes size.

## 2026-11-17, round 4: X-ray is the opening finish

## 2026-11-17, round 3: graphics

- Selection outline, glass X-ray, depth pre-pass for see-through skin, organ and bone materials, patterned cut faces, floor reflection, bloom, depth of field, layered explode, arcing camera moves.

## 2026-11-17, round 2

- Borrowed descriptions say so; source links; stable piece numbers; stage chips for phones; naming quiz; capped cross-sections; one-system explode; minified three.js; quality step-down; CI stamp check.

## 2026-11-17, round 1

- Fixed shortcuts after a button click, picking through see-through pieces, the stale piece count, duplicate detail files, label pile-ups, short-window layout.
- Added shareable links, ranked search, focus and hide, the cross-section plane, quiz, guided tours, key facts, parallel loading, render on demand, context restore, content-hash stamps.

## 2026-09 to 2026-10

- Original studio: 2,270 pieces in ten systems, seventeen nested studies, six finishes, the all-parts board (see git history).
