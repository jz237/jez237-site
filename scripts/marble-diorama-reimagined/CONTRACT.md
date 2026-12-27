# Marble Madness: the living dioramas — working contract

Seven miniature worlds from an old toymaker's cabinet, and six classic courses on the shelf below. A glass marble, a clock, and intricate little courses that
assemble themselves piece by piece. The look to hit: **a macro photograph of an exquisite hand-made model that has
come alive** — real materials, real light, tiny crafted detail, shallow depth of field. Never "default Three.js".

Run everything from this folder. Plain ES modules, no TypeScript, no framework, `three` 0.188 WebGPU build with TSL
node materials (GLSL/ShaderMaterial/onBeforeCompile do not work), Rapier 0.21. It must also run on the WebGL2 fallback.

## Checking your work (do this constantly)
- `node tools/run.mjs <course> [--trace]` drives the course with the autopilot, headless, in under a second.
  Prints time, falls, where and why. **A course is not done until the autopilot finishes it with 0 falls for marbles
  glass, steel, wood, rubber, galaxy and opal, and also with `--delay 1.3`, `--delay 2.9` and `--delay 4.4`** (moving
  parts in other phases; at most one fall in total across all of those is tolerable).
- `node tools/shot.mjs <course> --at 0,6,14 [--cam follow|title|free|replay] [--yaw 40] [--pitch -20] [--zoom 0.6]
  [--quality 0..3] [--webgl] [--build 0.5] [--out name]` renders real screenshots to `tmp/`. **Read the PNGs and be a
  harsh art director.** Always check: title view, 5+ points along the course, one `--webgl --quality 1`, one `--quality 0`.
  Console errors and warnings are printed; there must be none (the powerPreference one is harmless). ~6 s per launch,
  so put several times in one call and run separate calls in parallel. ms/frame printed is capped by vsync (16.7 = fine).
- `node --test tests/*.test.mjs`. Another agent may be mid-edit in another file: if something outside your files is
  broken, wait a minute and retry; never edit files you do not own. No git commands. Never publish.

## Coordinates
Marble radius 0.5, one floor tile = 1 unit, y up. The camera sits toward (+x,+y,+z) looking back, so **+x runs down-right
on screen, +z runs down-left, and courses should generally descend toward +x and +z**. Never put tall things on the
+x/+z side of the playable path where they would hide it (an automatic see-through window helps, but design it out).
Comfortable marble speed 5-9 u/s, top 10.5 (15 turbo). Gravity 28. A drop over 5.2 dizzies, over 9 shatters.
A marble needs a floor ≥ 3 wide to feel fair, 2 is tense, 1.4 is cruel. Clearance under things ≥ 1.6.

## Courses: `src/courses/<id>.mjs`, `export default () => courseObject`
See `src/sim/builder.mjs` (all geometry helpers are documented there) and `src/courses/practice.mjs` (first draft).
`new CourseBuilder({ id, name, classic, theme, blurb, time, grace, par:{gold,silver,bronze}, spawn:[x,y+1,z], baseY, thick, slope,
camera:{dist,pitch}, softLandings, music })`. `baseY: number` = every piece is a solid block standing on that level;
`baseY: null` = floating slabs of `thick`. A piece may override with `base` or `thick`. slope: -1 = gravity runs uphill, -0.5 = with half the weight.
- Floors: flat, ramp, terrain(h), curve(bank,dish), stairs, disc(dish,hole), funnel, channel(half|gutter|tube), patch (anything).
  Neighbouring pieces must meet at exactly the same height and edge; the joint is then perfectly smooth.
- Walls: wall, rail, edge. Rails are forgiving: use them generously on early courses, hardly at all on late ones.
- Movers: `mover({id, shape, pos, yaw, mat, motion, blink:{period,on,phase,warn}, crumble:{delay,respawn}, look})`; motions
  slide{by,period,phase,pause}, sine{by,period}, spin{axis,speed}, step{steps,period}, swing{axis,amp,period}, orbit{r,dy,period,linger 0..1,stops},
  slam{drop,period,phase}; combine in a list. shapes: box bar cyl gear ring wedge ball cone hammer cross. Marbles ride on them.
- Props: `prop`, `dominoes`: loose rigid bodies to crash through.
- Zones: wind, boost, bouncePad, launch (catapult to an exact landing point), well (gravity well / black hole), reverse, hazard,
  checkpoint({box, spawn}) (add 1-2 per course), goal({box}), crystal(...) exactly **3** per course: one easy, one off the
  racing line, one daring.
- `award({ box, points, group, pass, axis, from, step })`: points for landing in a box out of a jump (`pass: true`: for just coming through), once per marble and group; a list of points = strips `step` wide along `axis`.
- Creatures: `actor({kind:'steelie'|'ink'|'hopper'|'mini'|'glider', ...})`, see `src/sim/actors.mjs`.
- Autopilot route: `wp([x,y,z], {v, r, gate:(sim)=>bool, on:moverId, at:[dx,dy,dz], stop, turbo, strict})`. Gate = wait there until true.
  Roads that part: `name` a waypoint, `or: name` = the first one of the other road (the pilot takes the nearer), `then: name` = where a road joins again.
  `look: true` = the floor on the way there comes and goes: wait at its edge while it is away.
- Glider extras: `once: {rise, sink, rest}` flies one way, vanishes, comes again; `fatal: true` breaks a marble. Mini: `points`.
- `deco({kind, pos, yaw, scale, seed, ...})` marks places for your theme's scenery. Keep scenery off the path.
Size: a clean autopilot run of **32-50 s** at sensible speeds; span about 60-90 units each way and 22-40 of descent; 10-16 distinct
moments, each with one readable idea; at least one real alternative route (risky shortcut vs safe way), one breathing space, one
big show-off set piece in the last third. Vary width, direction, rhythm and height. Loops back under or beside itself look wonderful.

## Themes: `src/themes/<id>.mjs`, registered in `src/themes/index.mjs` (already done for you)
```js
export default { id,
  setup(kit, course) { return { env, background, sun:{dir,color,power,soft}, hemi:{sky,ground,power}, envPower, exposure, fogNode?,
      grade:{saturation,contrast,lift,gain,vignette,grain,bloom,bloomRadius,bloomThreshold,dof,gi,ao}, post?(hdrNode,{viewZ,stage}) } },
  materials(kit, course) { return { floor, floor2, ramp, channel, wall, rail, side, accent, metal, glass, ice, sticky, bouncy } }, // course:true!
  decor(course, kit, mats) { return { object, update(dt,{time,info,stage}), dispose? } },   // plinth, scenery, water, sky objects
  pieces: { mover(def,kit,mats), prop(def,..), actor(def,..), crystal(..), goal(def,..) },  // optional custom models; return null for the default
}
```
Use the helpers in `src/view/kit.mjs` (`kit.mat`, `U` uniforms, `A` vertex data, gridMask, checker, edgeDistance, wood, bump, fbm, cells,
fresnel, kit.scatter for instancing, kit.studio for image-based light, kit.sky, kit.plinth, kit.label, kit.motes).
Rules: **`course: true` on every material used for course geometry** (assembly animation). Do not write your own positionNode on those.
`channel` and `glass` need `side: THREE.DoubleSide`. The walkable surface must read instantly: a visible fine grid or tile pattern on 1-unit
spacing (this is Marble Madness), strong value contrast between tops and sides, slopes legible, edges crisply bevelled/trimmed using
edgeDistance, hazards unmistakable. `uv()` on tops is world x,z; on sides it is (distance, y). Sides deserve real design (bricks, strata,
carved panels), they fill half the screen. Transparent objects do not receive SSGI and do not write depth; use few. Emissive over ~1.6 blooms.
Budget per world: under 350 draw calls, under 1.2 M triangles, instance anything repeated; no per-frame allocation in update.
Everything opaque is drawn two to three times a frame, so: { shade: g } gives a mesh a plainer shape for its shadow (closed, unless the
material is two-sided), { cells: n } splits a big crowd into squares that can be left out, without(g, hidden) drops what lies in the ground or
against a wall, and quality.level picks the number of sides.
Each world is a **model on display**: finish it with a plinth/base visible from the title view, and something beyond it (bench, sea, sky, space).
Decor may react to the marble through U.marble / U.marbleV (grass parting, lanterns lighting, leaves swirling) — do at least one such thing.
World-specific charm matters more than quantity: tiny crafted details a person would lean in to look at. No text except plates/labels.
No downloaded assets or photos; everything is modelled and shaded in code. No real brands.

## Frames, events (for shell, fx, audio)
`sim.writeFrame(Float32Array)`: [t, then 10 floats per entity: px py pz qx qy qz qw a b c] for marbles, movers, props, actors in order.
marble a=MODE b=grounded c=speed; mover a=solid 0..1 b=shake; actor a=mode b=param c=scale. The view and replays use only frames.
Events from `sim.drain()`: {type,t,...}: start impact{i,pos,speed,mat,kind,normal} land{drop} bounce boost{dir} launch{to,dur} crystal{k} checkpoint{k}
death{cause:fall|shatter|ink|void|gulp|laser, vel, again} respawn{pos, again, shown} dizzy goal{time,left,first} done failed tick{left} timeup time{s,why} squash steelie clash
steelieFall hop gust blink{on} crack crumble award{points,group}.
`again` counts how often in a row a marble has come back at this very place before; `respawn.shown` marks one that was put there without a fall.

## Help, the clock and what is paid for
- `sim.show(m)` lends a marble to the toymaker, `sim.unshow(m)` gives it back: everything named in `OWN` (sim.mjs) as it was, at its safe place. Meanwhile the
  machinery goes on, the clock stands still (`sim.heldFor` adds up those seconds, a race lasted `finishT - heldFor`), and the marble wins nothing: whatever new
  thing gives points, seconds or marks must check `m.shown`. `Guide` in pilot.mjs drives it; anything a marble has earned that is kept on the marble belongs in `OWN`.
- `opt.carry` says how many of the seconds on the clock were brought along from earlier courses. At the finish `m.left` is what remains, `m.paid` what was saved
  on this course; only `m.paid` gives points.
- Whether a run may stand on a shared board is decided once, at the start of a race: `session.board`. Every new kind of help must clear it, because the World
  ranking (`Ranks.count()` in `src/ui/ranking.mjs`) counts exactly the solo runs that have it, and nobody can check that later.
