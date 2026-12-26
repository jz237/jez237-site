# How to finish a classic

`practice.mjs` is a whole finished example in fifteen lines. `classic(name, meta)` gives you the original board, exact to the
corner of every tile, in a CourseBuilder that already has floor, sides, starts, finish and flags. You add what lives on it, the way
through for the autopilot, checkpoints, crystals and times.

```js
import { classic } from './kit.mjs';
export default () => {
  const k = classic('beginner', { blurb: '...', time: 60, grace: 10, par: { gold: 30, silver: 38, bronze: 48 }, camera: { dist: 26, pitch: 41 } });
  k.ground(); k.pipes(); for (const c of k.creatures('steelie')) k.steelie(c);
  k.checkpoint({ x, z, w, d }, [spawnX, spawnZ]); k.crystals([x, z], [x, z, 1.2], [x, z]); k.way([x, z, speed], ...);
  return k.b.build();
};
```

The numbers in this example are not tuned; only Practice's are. `k.b` is the ordinary builder, everything in CONTRACT.md works on it.

## Units and directions

x is the column, z the row, one tile = 1. Old height h became (h + 1) / 1.1 + 2: the lowest floor of every board stands at 2, blocks stand
on 0, all heights are eighths. +x runs down-right on the screen, +z down-left. `k.floor(x, z)` = height of the floor there (null over a
hole), `k.hang(x, z, up)` = a point above it (throws over a hole). `k.data` is the converted original.

## What is on which board

| board | call | what it is |
|---|---|---|
| practice, beginner, ultimate | `k.ground({ period, shift, travel })` | ground that changes. Practice: the floor under the start tips up. Beginner: a wedge rises at 55..59 / 45..49. Ultimate: the quarters of the last path take turns to vanish |
| practice | `k.rails()` | the ten round rails |
| beginner | `k.pipes()` | `upper-pipe`: hole at 56..58 / 64..68 to the upper switchback. `lower-pipes`: both switchback ends into one mouth at 77.5 / 84 |
| intermediate | `k.pipes()`, `k.waves({ every, speed })` | `orange-pipe`: hole at 70..73 / 72..76 to 71.5 / 67.5. Waves: crests that run down the lane 75..79 / 70..91 |
| silly | `k.pipes()` | `red-transfer`: hangs over 88.5 / 88.5, lifts a marble to 85.5 / 85 or 91.5 / 85 by turns |
| ultimate | `k.pipes()` | `gold-transfer`: hole at 13 / 19, up again at 20 / 19 or 20 / 27 by turns |
| aerial | `k.hammer(m)`, `k.vacuum(m)`, `k.pegs(bed, { pattern })`, `k.paddle()` | over `k.machines('hammer' or 'vacuum')`; peg beds 0, 1, 2 with pattern row, column, zigzag or all |
| all that have them | `k.steelie(c)`, `k.slinky(c)`, `k.bird(c)`, `k.acid(route)`, `k.minis({ bonus })` | over `k.creatures(kind)`; for acid take a route number from `c.choices` |

`k.creatures()` and `k.machines()` without a kind list everything. Each creature has its original places (`pos`, `nodes`, `path`, `from`/`to`),
each call takes options (speed, phase, area, hop...) that override the defaults.

`k.data.gates` is the original's own idea of the route: `['z', 14, 9, 12, 0, 1]` = the line z 14 from x 9 to 12 leads from region 0 to 1, 255 is
the finish. Good for waypoints and checkpoints.

## Traps

- **Silly runs uphill**: it uses `slope: -0.5` (half the weight; -1 is too fierce on this board). Its corner slab under the red pipe (11.5) stands .75 above the room's floor. A marble cannot climb that; send
  it over the ledge that is level with the slab.
- **Steps**: up to .44 can be climbed with a push, from .5 on they stop a marble. Falls of more than 5.2 make it dizzy, more than 9 break it.
- **Pipes** carry a marble by zones (launch, wind, boost), tested from many directions. Do not lay zones of your own across them. Waypoints: one
  before the mouth, one at the exit, none inside. Two exits by turns (silly, ultimate): the autopilot cannot choose, so both ways must lead on.
- **Ultimate's lowest floor** at the end is a pit below the path, not a way.
- **Machines and the clock**: everything that moves runs on the race clock. A route that works from t = 0 can fail 2 s later: use the delays below.
- **What the machines and creatures can do beyond the defaults** (used by Intermediate and Aerial, tested in `tests/classic-air.test.mjs`): `k.vacuum(m, { wake: [boxes], gulp })` sleeps in
  the wall until a marble is in one of the boxes; `k.lines(bed)` raises three pegs at a time as in the original (the result has `.strokes`, the plan
  of 24 s); `k.paddle({ hold })` holds a marble before it throws it; `k.slinky(c, { crawl: true, hunt: {...} })` walks tile by tile and leaps at
  marbles that roll by; `k.acid(route, { back: 0.5 })` is slower up the screen; `k.steelie(c, { patrol, mercy })` keeps a round.
- `curbsOn(k, k.ground())` gives moving ground beads that ride with it; have `curbs` skip those tiles and the edges that meet them, or its beads hang in the air.
- `curbs(k, { skip })` from `curbs.mjs` lays a bead along the drops of narrow ways. `skip(x, z, dx, dz)` leaves an edge bare where a marble has to fly or
  land: a bead under a landing kicks it aside.
- A **wave** is hollow: never spawn or set a checkpoint inside its lane.
- Hammers keep the original round (4.6 s, every other one 1.5 s later). The rounds of vacuums and pegs are chosen by feel, not copied. Tune with
  `period`, `on`, `force`, `phase`.
- Machines get their turn in the assembly from `k.b.build()`. Build with that, not with a CourseBuilder of your own, or they never land.
- `meta.cells = { mat: (cell) => 'floor2' }` gives chosen tiles another glaze: floor2 (accent), floor3, deep, ice, check.
- Do not patch the floor by hand: `tests/classic.test.mjs` compares every tile of a written course with the original.

The original pays for the pipes and for landing on the numbers: `k.b.award(...)` (see beginner.mjs, practice.mjs, CONTRACT.md). A steelie takes `patrol: [nodes]`
(its original round), `sure: true` (does not roll down slopes) and `gone: true` (once knocked off, away for the race). `k.ground({ period })` stretches the round of the moving ground.

## Look

A camera `dist` of about 40 shows as much as the original's screen did (some twenty tiles across); 26 is close.

Theme `classic`, palette by `course.palette` (set for you): `src/themes/classic/palettes.mjs`. Machines and creatures get their models from
`look`, which the kit sets.

## Checking

```
node tools/classic-map.mjs beginner                     original and your course side by side, top and isometric (tmp/kit/beginner-map.png)
node tools/classic-look.mjs beginner "33,25,1;57,70"    what the player sees at x,z after t seconds, with draw calls and triangles
node tools/classic-look.mjs beginner --cam title        the whole board; --dressed shows the kit's board even when the course is written
node tools/classic-check.mjs beginner --delays 0,1.3,2.9   autopilot with all six marbles, setting off at different moments
node tools/people.mjs classic-beginner --who novice,careful,decent,good    clock and medals
node tools/classic-stuck.mjs beginner --every 3         a marble on every third tile, pushed about: where does it never get away?
node --test tests/classic.test.mjs                      exactness, joints, steps, pipes, machines
node tools/classic-convert.mjs --check                  the data still equals the older game's boards
```

Medals in Practice: gold is what "good" hands usually reach, silver "decent" ones, bronze few "novices".
A classic-look of an unwritten course shows the kit's board with everything on it, a good place to start. A course counts as written when it
is made by `classic()`; the placeholders are not.
