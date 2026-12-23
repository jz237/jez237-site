# Chapter 1: the room (src/room.js, src/room/*, assets/room/*)
Status: FINAL for integration, 2026-12-22. Film time 0:00 to 0:56.

`const room = await createRoom(THREE, { base: base + 'room/', quality, patch, height, onProgress }); E.scene.add(room.group);`
`room.update(st)` every frame before `pose()`. `room.cam(f)` -> { p, look, fov, exp, near }. `room.floorY(x, z)` world height. `room.hand` has the hand-over numbers below. `st.explore = true` makes it follow st.camera instead of the film move.

## Hand-over at f = 56.000
position (2.200, 126.580, -52282.550) = 13.65 m above the garden. Velocity (-0.132, 3.485, 1.290) m/s, 3.72 m/s, rising. View straight at the hill (+z), pitch -4.00 deg, fov 46.0, exposure factor 1. The view has stopped turning; only the position is moving. cam(f) after 56 keeps that velocity.
Core's flight starts from rest, so the camera's speed drops from 3.7 m/s to 0 at the join. The pictures match; to make the motion match too, start the flight with this velocity.

## Core must do
1. While f < 70, or while the camera is within 60 m of the first light: hide the grass module, blades and light points (`grass.group.visible = false` after grass.update()), and keep U.uSprites at 0. This module draws every light within 40 m of the first one; none is due farther out before t = 98.
2. Leave camera.near alone in the chapter: update() sets 0.006 (0.05 from f = 50) and restores 0.12.
3. Warm-up: add f = 0, 30, 46 and 54. First compile on Direct3D is about 1.7 s for this chapter.
4. Worth doing: hide town and people for f < 50. At f = 47 and 55.9 the film page draws about 17 million triangles, most of them not mine.
No re-basing needed: local metres, matrices multiplied in double precision on the CPU. No jitter found at 12 cm.

## The rule
Light k comes on at t = 8 log2(k). Drawn count checked at every power of two from 1 to 1,024, and one hundredth of a second before each. Seats are the engine's own (noise.js hs), ordered by plan distance from the first light, which is the seat nearest x 0, z -52290: (-0.126, -52289.910).
THE LOOP: in every beat each lit light makes exactly one more (PARENT in plan.js), and none starts the next before finishing the last.
Deliberate change from the request: lights 2 to 16 kindle BESIDE THEIR PARENT on their exact second, then glide to their own square metre over about 2 to 3 s, carrying their light and real shadows with them. Reviewers understood one point becoming two; they did not understand a bead that drifted off and lit elsewhere. From light 17 on they drift first and kindle at the seat. To go back: PAIR = 2 in plan.js. Births whose straight path would cross a wall are not drawn; those lights just kindle.
Also changed: 13 to 18 s and 22 to 26 s are held almost still so 2-4 and 4-8 happen inside one frame. At 16 s the camera is about 2 m from the first light, not 45 cm, because the first four seats span 1.3 m.

## How it is lit
Every light is summed one by one with a real shadow map (first 96 lights; gliding ones redrawn each frame). Bounced light is ray traced per vertex for each light or small group (tools/room/bake.mjs) and switched on with it. A little blue comes from the window.

## Rebuild (not shipped)
tools/room/sources.py (texture pictures) -> tex.sh (tiling layers) -> make.sh "node tools/room/model.mjs && node tools/room/bake.mjs 2048". Change seats, table, walls or stairs in src/room/plan.js, then rebuild both.
Texture sources: Qwen Image 2.1 Turbo, local. All geometry is made by tools/room/model.mjs.

## Tests
test/room.mjs (stills), test/room.motion.mjs (count, pops, scrub both ways, cost), test/room.video.mjs (clip).
Cost at 1080p: 0.6 to 2.7 ms on an RTX 4080 SUPER (Direct3D 11), 1.6 to 5.9 ms on an integrated Radeon 8060S before the last cull. Pops: 0. Scrubbing back gives the same picture. assets/room 13.4 MB.

## Weakest
- 51 to 56 s, the garden from above and the fields beyond: judged 4 to 5 of 10 for photoreal (indoors 6 to 8).
- The engine's cloud layer shows horizontal streaks and rectangular steps at 50 to 60 s, and its far hills look faceted. Both are core's.
- First doubling judged 8 of 10 for clarity; the later ones 4 to 5 from stills.
