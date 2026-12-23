# Town module (src/town.js, src/town/*)
**Status 2026-12-22: DONE. Hill shot, close-ups, the changes, and both sides of chapter 8.** Reviewed on core's real engine.

## Use
```js
const town = await createTown(THREE, { base: './assets/town/', quality, patch, height, onProgress });   // 2 to 4 s to build
E.scene.add(town.group);
town.update(s);   // after setWorld (it needs this frame's sea), before people.update (they stand on the ferry)
```
State used: f, t, age, aim, side, season, wind, camera, **sea** (function x,z -> water height, engine.js `sea`), **pixels** (height of the drawing buffer; 1080 if missing).
- `s.side`: null = the film; 'true' and 'off' = the two bays. Two updates per frame with different sides are fine (only visibility and uniforms change).
- `s.aim`: 1 = the father's one degree (the film's value for chapters 2 to 7), 0 true, 2 two degrees. If missing it is 1.
- World time stops at 390.8 for chapters 6 to 9, so what merely keeps moving (smoke, bobbing, traffic, the harbour's machines) runs on `s.f`; what changes for good runs on `s.t`.

## Exports on the returned object
- `places[name] = {pos, look, fov, on?}`: hospital, hospitalDoor, tower, towerDoor, school, schoolDoor, corridor, corridorClose, wallClose, classroom, blackboard, mill, church, step, harbor, harborWide, office, river, ferry and ferryUpper (`on:'ferry'`: in ferry coordinates), boat and boatClose (**these two ride the water: read them after update**), street, streetUp, streetDown, fence, fenceLine.
- `info`: counts, and exact positions: `hospital.door`, `school.board/.door`, `step.{pos,yaw,front}`, `office`, `bridge`.
- `floorAt(x,z)`: where feet go (ground, quay, piers, bridge). `floatHeight(x,z,s)`: water height with the small swell the boats feel.
- `boat` (Object3D of the old man's boat), `chain.{taut 0..1, free, over}`, `ferry` (Object3D), `ferryDeck.{deck,upper}` heights above its origin.
- `river.clear` 0 brown .. 1 clear, `river.straight` 0/1: core draws the water. `riverClear` is the same number, as core's main.js reads it.
- `FENCE`: `{start, dirTrue, dirOff, notch{x,z,dist}, hand[{x,z,y,t}], post{x,z,r,top,y,notchAngle}, notches[17], missAt10km}`. Notches are cut on the shoulder of the post (`notchAngle`, radians from +Z toward +X).
- `lampLight(material)`: call AFTER patch(material); the four nearest street lamps then light it too. Safe to call twice. **Recommended for the ground** and for people in town. `lights.true/.off`: [x,y,z,seed] of every lamp.

## Timeline
95 his fence begins, a post every 11 s. 99 the tractor lights up. 104 to 170 lamps turn whiter and dim when nobody is near. 96 to 200 a few more windows. 204.4 to 235.6 hospital windows. 206 to 225.7 lines of the answer reach the edge of the board, 234 they are out of the door. 208.6 to 245 tower floors from the top. 206 to 250 mill smoke thins. 233 to 270 loose gear sorts itself. 234 to 255 ribs rise left to right, one light each. 236.4 hospital doors open. 236 to 262 cranes fold and sink; boats leave empty. 238 to 262 the river clears. 238 to 241 the school goes dark. 247 to 262 traffic lights sink. 257.8 water at the old boat's rail, **258 the chain goes**. 263 to 293 the bowl of blades. 266 to 304 the 10.4 km fence. 267 to 320 the orchard, each new one started by a seed from an older one.
The notch he sights on is a real dip in core's terrain: azimuth -95.25 degrees, 11.55 km from the hill, elevation 0.56 degrees, land all the way. One degree misses it by 175 m at 10 km and 202 m at the notch.

## Numbers
- True town: 660 lots, 1,100 buildings counting each terraced house, 749 trees, 512 parked cars, 756 lamps, 53 boats including the old man's. Off town: 690 identical houses. Hospital: 255 windows in the main block, about 127 facing the hill, each with its own moment.
- From the hill, town only: 1.39M triangles and 128 draw calls at t=200, 1.42M/127 at 262, 1.63M/135 at 300, 1.64M/139 at 320, 1.34M/120 on the off side. At street level about 2.25M (budget was set for the hill).
- GPU cost of the town (frame time with it shown minus hidden) on an RTX 4080 SUPER, Chrome, Direct3D 11, 4x MSAA, 1080p / 4K in ms: hill t=200 0.45 / 0.72, t=262 0.52 / 0.80, t=300 0.57 / 0.95, off side 0.50 / 0.88, street 0.70 / 1.40, hospital 0.75 / 1.92, harbour 0.60 / 1.05, classroom 0.80 / 1.85. (t=300 was timed before its last triangle cut.) update() on the CPU: 0.2 ms median, 0.7 ms at the 95th percentile.
- Assets 13 MB. Build 2.0 s on the worker, 3.6 s on the RTX 4080 SUPER machine.
- Jumping: nine moments (t = 30, 135, 205, 240, 257.9, 259, 263, 275, 320) were rebuilt after jumping through other times and the off side; object visibility, positions and moving instances came back identical.

## Tools
`tools/town/look.sh <name> '<json shots>' ['js']` renders on the worker and brings pictures back; `node tools/town/check.mjs` checks without a browser that roads face up and nothing is NaN (run it after geometry edits: for three rounds every street was wound face-down and invisible); `test/town-time.mjs` measures GPU cost; `tools/town/pack.py` packs the texture layers.

## Sources and licences
All geometry is code in this folder. 15 texture layers are packed from Poly Haven scans (CC0): roof_slates_03, corrugated_iron_03, weathered_plank_siding, brick_wall_10, old_stone_wall, white_plaster_rough_01, asphalt_04, cobblestone_floor_08, concrete_wall_008, wood_planks_grey, rusty_painted_metal, stone_block_wall, grey_roof_01, gravel_floor_02, leafy_grass. Layer 16, the leaves and the handwriting are generated. No generated images and no Blender models were used.

## Known weaknesses
- Parked cars are simple up close, and vans blocky. Keep them out of the foreground.
- The bridge arches go very dark at the water line at blue hour.
- The answer looks like mathematics but is generated notation, not a real proof.
- Boats and hulls have no contact ripple; the sea shader would have to draw it.
- From the hill at t=300 the bowl reads as a dense comb before it reads as a bowl.
- Fine siding, ribs and wires were judged in stills only, not for shimmer in motion.
