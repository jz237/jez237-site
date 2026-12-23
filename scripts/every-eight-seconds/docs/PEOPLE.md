# People module (src/people.js, src/people/*)
Status 2026-12-22 21:00 EST: priorities 1, 2 and 3 and core's requests are built and run in the real engine with the town. Checked on Linux/AMD and Windows/NVIDIA (Direct3D). What is not good enough is listed under Weak points.

## Use
```js
const people = await createPeople(THREE, { base, quality, patch, height, onProgress }); scene.add(people.group);
people.setTown(town);                                  // once; the step, doors, boat, ferry, fence, floors come from it
await people.warm(renderer, scene, camera);            // once, before the film (0.4 s): compiles and uploads everything, also what is still hidden
people.update(s);                                      // after town.update(s); needs s.camera (far scenes are switched off by distance)
```
- `people.anchors`: plain live arrays `kiteHand, dogHead, fingertip, girlEye, girlHead, kite`, and `flashlight {pos, dir, on}`. The pool of torch light on the grass is core's; only the torch and its lens are here.
- `people.cams.<name>()` gives `{pos, look, fov}`: `dog, gate, crowd` (from behind), `crowdFaces, nine, nineClose`.
- `people.hill`: positions on the hill. `people.hill.nine`: chapter 9 marks. `people.stageTimes.hospital` (268): when the doors scene starts again in chapter 5.
- `people.pose('girl', { x, z, yaw, visible, look:[yaw,pitch], point:[x,y,z], kite:0|1, kiteMode })`, `pose('dog', {x,z,yaw,go:metres})`, `pose('father', {on:'hill'|'step'|'fence', x, z, yaw, torch})`. `pose(name, null)` hands back to the film.
- Same second gives the same people in any order: 34 times forwards, backwards and jumping, 0 differences (`test/people_scrub.mjs`).

## Who is where (t = film seconds while the clock runs forward)
| what | when | where (x, y, z) |
|---|---|---|
| girl, dog, kite on the hill | always except below | girl (0.90, 213.3, -5.45), dog (-0.12, -, -6.05), beside her while she is under 1.3 m |
| models change | 55, 134, 207, 317 | behind cuts in the current edit |
| father works at the fence, one degree out | 90 to 192 | the town's `FENCE.hand` posts, x -15 to -36 |
| teacher writes at the board; stands aside, still | to 170; 170 to 226.4 | (-701.5, 25.45, -1638.3) |
| teacher reads the wall, 1.5 m back, one small step at 227.5 | from 226.4 | (-699.8, 25.45, -1635.05) |
| ferry: light coat sits, stands 208.2 to 209.6, looks out from 209.3; others turn 210.4 to 212 and rise at 210.5 and 211.3 | 200 to 250 | main deck, z 12.9 forward |
| father comes home: walks in from 216.6, sits 221.1 to 222.5, box beside him | 207 to 226 | step (117.04, 49.36, -927.73) |
| father on the hill, torch on from 250 and still on | 0 to 90, 192 to 207, 226 on | (-2.75, 212.9, -7.9) |
| dog: head up, ears up, looks to sea; hackles 228 to 230; small lean 230.4 to 231.6 | from 227.6 | use `cams.dog` |
| old man: stands 247.5, looks at the light, at the chain 251, goes to the bow, lets go 257.6 to 258.2 | | in the boat (250, -, -3100) |
| townspeople come out and stop | 236 to 260 | |
| girl rocked back, half a step; kite hand up 264.45 to 265.9 | 264.1 to 274 | |

### Chapter 5 (264 to 320)
- Hospital door (-430, 46.11, -1166.5): people come out from **268.0**, one about every 1.9 s, six patients; family arrives 272.6 to 285. The nurse comes out 266.2 to 270, hand to mouth 270.6 to 279.6, **looks at her empty hands from 283.5** at (-427.5, 46.1, -1164.3). Best 274 to 292. The town's landing had a 0.7 m drop, so this module adds a ramp in front of it.
- Street: 50 of the 118 people stand on the high street, z -1850 to -1950, all facing the sea from about 262. `places.street` or `cams.crowdFaces` for faces, `cams.crowd` from behind. Do not go nearer than 6 m to a face.

### Chapter 8, `s.side`
- 'true': fisherman fishing from his boat; teacher reading; father (115.3, 48.6, -926.6) and nurse (116.1, 48.6, -926.0) laughing, three children running beside them, `cams.gate`; the crowd walks and talks; birds; girl, dog and kite on the hill.
- 'off': nobody, no birds, no dog. The kite flies with its string tied to the post.

### Chapter 9 (500 to 545)
Enters 502 from (-2.7, -9.75), arrives 506 at (1.08, -8.99). Finger up 515.2 to 517.8, held by the post top to 524.2 with the fingertip about (1.42, 214.44, -8.96); drawn in 524.2 to 528.6 to (1.27, 213.94, -8.68). Eyes find us at 534.8, head follows to 536.7, blink on the turn. The light itself is core's: put it on `anchors.fingertip`; without it the hand looks empty.
**Face: 0.9 m does not hold (the hair gives it away). Best is 1.8 m, about 30 degrees off, eye level: `cams.nineClose`, fov 20.** Hold the look to camera 2 to 3 s.

## Needs a decision by core
Her age. By the clock she is 7.3 when chapter 1 reaches the hill (t=80) and 7.7 at the end (t=88), but the brief says four in both. From f=545 `people.ageOf` maps her down to 4 for the last view. Chapter 2 shows her at 7.7, so the two views do not match in size. One line to change, either way.

## Size and cost
27.8 MB in assets/people (limit 45). Girl 34 to 40 k triangles of body plus about 80 k of hair ribbons; dog 12 k plus 68 k of fur; crowd bodies 5,000 near, 1,800 far; 3,600 birds in one draw call.
People alone, 1920x1080, 4x MSAA, same frame with and without them, after warm-up (`test/people_cost.mjs`):
- RTX 4080 SUPER, Chrome 159: hill 0.3 ms, crossing 0.33, crowd 0.20, street 0.25, hospital 0.24, ferry 0.17, close-up 0.58. CPU 0.8 ms (hospital 1.4).
- Radeon 8060S : 0.1 to 0.9 ms, CPU 0.5 to 0.9 ms. Load 0.5 to 0.8 s.
- The girl is over the 60 k triangle budget because of the hair; it costs less than expected, so it stayed. About 2 KB of garbage per frame, not zero.

## Weak points
- Hair in close-up: strands over the shoulders read as ribbons, seam at the temples. Fine from 1.7 m.
- Eyes are painted, with lids, small gaze shifts and shine added in the shader. No mouth movement, so laughing is done by the body and does not carry close up.
- Crowd bodies: eight people in several coats. Nearest faces hold at 8 m, not at 3 m. Middle distance overlaps in places.
- Dog at 1 m: brow and muzzle tufts are a little stiff.
- The fish are small slivers from the river camera.
- Reviewed as stills only, through an image viewer; nobody has judged the motion played at speed.

## Sources and licences
- Reference sheets: GPT Image (requested openai/gpt-image-2.6-sunburst, medium; backend model not independently verified). 25 sheets, all invented people.
- Bodies, textures and skeletons: Meshy 7.5 through FAL, from those sheets (23 models). Tripo H3.5 and Hunyuan 3D 3.6 were tried once each on the 15-year-old and not used. Local Hunyuan3D-2 was not tested: it has no rig and is several generations older. FAL cost by list price about 34 USD.
- Clean-up, skin weights, occlusion, hair grooming, dog skeleton and coat: our scripts in tools/people, Blender 5.2.3 headless on a Windows machine.
- All movement, hair, fur, kite, birds, fish and props: our code. No motion capture, no third-party assets. MakeHuman/MPFB was looked at and not used.

## Rebuild
`tools/people/refs.sh, refs2.sh, town.sh` (pictures), `build3d.sh` (bodies, needs FAL_KEY), `prep.sh "<name> <raw.glb> <height> <tris> <colour px> <normal px> [hair=..]"` and `dog.py` (Blender). Raw bodies and sheets are in masters/people. Tests: `tools/people/run.sh <out> <shots.json> [cost] [town=1]`.
Before/after pairs: evidence/people/pair*.jpg. Final frames: evidence/people/final, grow, r9, r13, win.
