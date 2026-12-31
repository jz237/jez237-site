# LANTERNFALL 1.6: THE OPEN STRING

One great new thing: a level outside. For fourteen hollows you have flown about inside something. Now you come up through a crack in its roof, under an open sky, and see what it is: a cello as large as a country, left out in the evening, half sunk in dust, beside a canyon. It has enemies, three chimes, a warden and a way home of its own, and it is slow enough to look at. All designs and names are original. Seconds and speeds are in the level's own clock (Pace scales them); cruise at Steady is about 24 m/s.

**Checked** means run in, or read in the code of, 1.5.0 or the prototype. **Seen** means a picture of it was made and looked at. Everything else is design, and whoever builds it proves it first. All pictures so far come from software rendering: nobody has seen the open ground on a real graphics card or a phone. Numbers for harm and hull are first values.

**The test for every item:** can a player who reads nothing see the rule within a minute? Does it need the open sky? Is there a tell before the harm, a counter to it, and a help that ends it for whoever does not understand? **And one more, only here: does it leave time to look?**

| New habit | Comes from | Replaces |
|---|---|---|
| Know whether you are in the light | the sun, the whole level | nothing: in a cave it never mattered |
| Fly from shade to shade | canyon, clouds, bridge, your own dust | hugging the wall |
| Use your shadow as a hand | the Page | aiming |
| Climb to get away | the Cutpurse, thin air above | turning |
| Give shade, let in light, carry shade away | the three troubles | outlasting a crowd (none of the three does that) |
| Put your light somewhere else | the Nocturne at night | dodging |

Everything goes out as one release, 1.6.0. No hollow, weapon, machine, seed or save that exists changes in feel.

## Colours, only what is new
| Colour | Means, outside | Never |
|---|---|---|
| Gold air, a bar with a heart-shaped section | the clock: how far the evening has got, and where to | the way home |
| A bright ring round your own shadow (the glory) | you are in the sun, you are seen | a target |
| Blue shade, blue dash, dials alight | nobody sees you | |
| Black, flat, with fingers | a shadow that belongs to nobody | a hole |
| Coal red, small | the soft heart of an open-air machine, open | |
| The hollow's `threat` (1, .10, .34) | will hurt | anything else outside |

## Where it sits
| index, biome | id | name | sub | opens after | rank | twist | warden | home |
|---|---|---|---|---|---|---|---|---|
| 14 | `string` | The Open String | A side door, up | IV (`rime`) | 4.5 | `daylight` | `nocturne` | `wing` |

A side door like the other four, at the end of `HOLLOWS` (the order is fixed, saves and links depend on it). In the menu it is the first door that goes **up**: its plate stands above the line of the ground (`door: 'up'`; the line for the door: "Above Hollow IV, in the open"). It is not a base or a guest of Fathoms, not in a night, and has no second verse yet: `fathomSpec` and `nightSpec` set `land: undefined`, and the fixed lists stay as they are.

---
## How open ground works
The engine knows a world of rock with holes. The open ground is the same world with the top taken off: **one volume of distance, all of it breakable, and one far sheet of ground beyond it.** Running in the prototype (checked).

| Part | How | Numbers |
|---|---|---|
| Near ground | one signed distance volume as in every hollow, filled from a height, then from solids and holes | 704 x 176 x 704 m, y from -74 to 102 (`rise: 14`), voxels 2.0 m, on low 2.4 m; 44 MB, on low 26 |
| Far ground | one mesh from the edge of the volume to 2650 m, bent like a small moon of 13 km radius; colour and shade from the same height | 52k triangles today, 30k is the goal |
| Join | the border strip of 24 m is plain height, no solids | median error .05 to .13 m (checked) |
| Sun | moves in **one upright plane**. A light volume (4 m cells) keeps for each place between which heights the sun is seen, and how open the sky is. So any hour costs the same and nothing is computed again when the sun sinks | **`az` must never turn during a level** |
| Near shadow | a ray through the rock itself to 110 m, fading into the light volume by 170 m: sharp, with every blast hole in it at once | `sunSharp` |
| Clouds | up to 6 discs. Shadow on the ground and body in the sky are the same numbers | |
| Chunks | 176, and outdoors nothing hides them: beyond 125 m each is drawn from a short list, and blocks of four are joined to one mesh | 197 draws became 96 at worst (checked) |
| Sight, routes, map, autopilot | unchanged: nodes and ways as in a hollow, only that they bore nothing. The map screen is a contour map with the sun of the hour on it | |

### A country is one file
`world/land/<id>.js`, a row in `world/land/index.js`, `land: '<id>'` in the spec. `half, moon, az, steps, world` (where the planet stands), `albedo, clouds, edge { out(x, z), roof: [a, b] }, height(x, z)` (everywhere to 2700 m, under 2 microseconds), `box, column(x, z), shape(x, y, z, sofar, column)` (+ air, - rock), `rough(x, y, z)`, `core(x, y, z)` (below 0: never breaks). Safe in the worker: no imports of three, no DOM.

Rules learned the hard way: nothing thinner than 5 m in the volume (strings, trees, edges are meshes); far crests rounder than 12 m, or they become saws; no `rough` on wood (it looks like rot); `steps[0]` at most 28 degrees.

### Nodes and ways of the open
A seventh value on a node: `1` in the air above the far ground, `2` in the air at its own height. Neither hollows anything out. A way with a line of its own as sixth value and `-1` as seventh: flown exactly as given, bores nothing. Gate and exit gate are flight lines: both stand open, `level.gate` still exists (the warden kit reads it).

### One truth: `G.open`
There is one name for the sky, **`G.open`**. No `G.day`, no `G.sky`.
```
on  land.at(x, z)  sun (unit vector)  hour (degrees)  step  night  edge (0..1)
setHour(deg)  setStep(i, seconds)  out(p)
sunAt(p) 0..1   skyAt(p) 0..1   cloudAt(p) 0..1        what the rule asks AND what the picture shows
shade[] : functions (p) => 0..1 that sunAt multiplies in (dust, the moth, dusk)
clouds[i] = { x, z, rx, rz, y, vx, vz, hold }   dust(p, r, seconds)   shadeNear(p, r) -> Vector3 | null
```
`sunAt` costs 4 microseconds, about 40 are asked in a frame (checked). In the shader one function `sunK(P, N)` multiplies clouds, long shadows, dust, heart, wings and dusk; `sunAt` multiplies the same list. **Picture and rule may differ by 2 m, never by more.** The hour has one owner, the director: `setStep(number of singing chimes, 12)` when one sings, the same with 0 seconds on load and after a relight. Only the warden sets it otherwise, from its phase.

### Edges of the country
- **Sideways: the round wind.** From 60 m outside the outline a wind with ribbons of dust in it pushes the ship aside and back. **It leaves the nose alone**, so that nobody's look is taken away. Only after 3 s of full thrust against it does the ship turn, at most 20 degrees a second, never with Reduced motion. No wall, no harm, no countdown. Tells: a wreath of 60 ribbons, 40 m long, along the edge; the sound from 34 m before. Behind the line at least 16 m of volume remain.
- **Up: thin air.** The climb fades from y 88 and ends at 102. Down is always free.
- **Down:** the lowest 8 m cannot be blasted, nor anything within 26 m of the border.
- **Above the volume** (y over 102) the solids still count: `min(land.sd(p), (y - top) + sample(x, top, z))`, in the page and in the shader, or a ray from above goes through the bridge.

### The five mends without which nothing else may be built
Each was found by measurement in the prototype. They come first and alone.

| # | What was wrong | Mend | Done when |
|---|---|---|---|
| 1 | The wind blew at the scroll, the third chime and the rosin; the autopilot spent half its flight in it | `edge.out` from the outline **and** neck, rosin and canyon, bow, tunnel (formula in the map below) | `out` at most -12 on every way and -34 at every node except `start` (-80 measured); 0 s of wind in an autopilot run |
| 2 | Ways through trees, wood and the frog of the bow | the ways below | every way has at least 7 m of air at 2.0 **and** 2.4 m voxels. **Checked: the least is 7.4 and 7.2 m** |
| 3 | Page, neck, scroll and dunes could be shot to pieces (1400 m3 in 14 blasts); only the plate was hard | `core` = distance to the union of all named solids, less 1.2 m. The patch is the one exception. Dust and stone break freely | 20 blasts into each named solid: `sd` in its middle stays below 0 |
| 4 | `RangeError` in `gfx.updateVolume` when something bursts outside the volume (Seedstone; it ended a run of the autopilot) | first line: return if any `lo > hi`; the same in `unmake` | every weapon fired for 20 s at (340, 0, 60) and at y 110 |
| 5 | In the fight's second phase the picture knew nothing of the shade under 2 degrees | the shade of the drums is one computed plane, `top(p) = Y0 - s*tan(e)`, `s` = metres along the sun's azimuth: one line in `sunK`, one in the haze, one in `sunAt`; the drums leave the light volume | over the hill the top stands at y 35, 61, 87, 113 at 4.5, 3, 1.5, 0 degrees (checked by arithmetic against the ground's height) |

---
## The Open String
*Something up there is letting in light.*

**The rule: in the sun you have a shadow, and what has a shadow is seen. In the shade nobody knows you are there.** Machines wake in the sun and fall asleep in the shade, and so one can lead a hunter into the shade and leave it there. The sun is low. Each chime puts it one step lower: shadows grow, the wood turns red, and a bar of light that comes through the heart of the bridge climbs a hill of old paper, until it wakes what sleeps under it.

### The map
x east, y up, z south. The sun stands SSW, 22 degrees west of south: light runs toward (+.375, -.927). Everything below was put into the prototype and measured: free air, wind, sight, sun (checked), and most places were seen.
```
                 N    planet half risen (.05, .30, -1), orchestra on the horizon
              scroll 0,26,-290   vault inside, w2 on top
              pegs   0,33,-256   CHIME C, the caught cloud
               ||   neck, the Worm's Way inside
  grove -64,18,-62  /||\   PAPER HILL 66,12,-94   the Nocturne
 arch -219,30,25   ( || )     \ bow 425 m, frog 176,-14,186 (cache)
 crater -152,14    ( )||(      \
 CANYON  x -218    (  [heart] )  BRIDGE 0,2..90,70, heart at y 40
 ROSIN -212,110    / | tail  \   PAGE 94,29,168   CHIME A
   cache2         ( crack     )
 RAIN CUP -86,222  \ -52,166 /   mended side -83,-30,257, CHIME B under it -62,-45,204
                    button 0,-44,270, start 0,-44,294
                 S    sun
```
| Solid | Where, metres |
|---|---|
| The plate (wood) | outline of a cello, 410 m from tail to shoulder, rim at y -14, middle +4, 8 m thick. Hall under it down to -62 |
| Bridge | z 62 to 78, y 2 to 90, arch 22 x 15, **heart: half width 10.6, half height 10.2, middle at y 40** |
| Fingerboard | z -10 to -222, half width 20 to 13, top y 62 to 19, 7 thick |
| Strings | from (±15 and ±5, 88, 70) to (±7.5 and ±2.5, 21.5, -222), radius .35 .45 .6 .8. Meshes |
| Neck | z -128 to -235, half width 14 to 17, top 14 to 56, underside -11 to -27 |
| Pegs, scroll | z -242 -248 -256 -262; scroll round (y 26, z -290), r 30 |
| Tailpiece | z 152 to 262, half width 38 to 20, top 47 to 10 |
| f-holes, crack | west and east f, 104 m long, round (±70, 116) and (±48, 26). **Crack: x -52, z 142 to 190, half width 8** |
| Rain cup | (-86, 222) r 27, top y 10, dish 6 deep, sunk into the wood (y 17 looked like a tyre: seen) |
| Page | (94, 29, 168), 52 x 56, turned 22 degrees to face the sun |
| Paper hill | (66, -94), 24 half wide, 32 long, 30 high, front flat and turned to the sun |
| Bow | (232, -6, -235) to (176, -4, 180), frog (176, -14, 186) with an eye of r 11.5 |
| Rosin | (-212, 110) r 40, y -18 to -6: a disc that lies **across the canyon like a bridge** |
| Stone country | a table of layered rock at y -13 west of x -125, canyon along (-150,238) (-184,206) (-206,160) (-214,110) (-226,58) (-214,4) (-186,-44) (-150,-84), 26 to 36 m wide, floor -56 |
| Rock arch | from (-262,-24,36) over (-232,31,28) to (-184,-24,14), 6 to 12 m thick |
| Crater | (-152, 14) r 24, floor -36. From it a cave r 9.4 by (-141,-46,18) (-112,-47,32) (-70,-44,50) into the belly |
| Worm's Way | r 9.2, out of the belly by (-4,-34,-40) (0,-30,-112) (0,-12,-146) (0,1,-176) (0,1.5,-222) (0,14,-241) to chime C; to be added: three side windows r 4 at z -165, -190, -215 |
| Drums | three kettle drums, 900 m to the SSW, 100 to 120 m high. **Not decoration: the sun sets behind them** |

`edge.out = -max(body, 32 - dist to (0, z -290..-130), 62 - dist to (-212, z -30..190), 12 - dist to (204, z -235..186), 52 - dist to (0, 262)) - 60`.

Neck and board are 40 m shorter than in the first sketch, or the scroll would reach the border. Trees are **not** in the volume.

**Nodes** (all with the flag 2):
```
start 0,-44,294 r14 | belly -20,-34,60 r24 hub | rim -52,22,116 r18 hub | bridge 0,42,22 r22 hub | grove -64,18,-62 r15 hub | canyon -218,-34,84 r16 hub
a 84,12,194 r24 page | b -62,-45,204 r20 mended | c 0,33,-256 r22 cloud | w1 -86,24,222 r12 | w2 0,62,-290 r12 | w3 0,40,70 r10 (wells = resting places)
cache 176,-6,186 r14 | cache2 -212,8,110 r14 | warden 66,44,-94 [66,44,66] | exit 0,26,-291 r12 (vault)
```
**Ways**, points and radii in `string-nodes.js` (checked at both voxel sizes; shade at 20 and at 9.6 degrees along the line, and the longest piece in the sun at 20):

| Way | m | Least air | Shade | Longest sun | What it is |
|---|---|---|---|---|---|
| start, rim | 214 | 7.4 | 76, 83 % | 51 m | **the way out: up through the crack, 28 degrees at the steepest** |
| start, belly | 236 | 9.0 | 96, 100 | 9 | through the button into the hall |
| belly, bridge | 199 | 9.1 | 31, 41 | 132 | out by the west f |
| belly, a | 291 | 7.6 | 65, 70 | 99 | out by the east f, under the feet of the bridge |
| belly, b | 151 | 15.9 | 96, 100 | 6 | under the wood |
| belly, c | 338 | 7.2 | 92, 78 | 27 | **the Worm's Way**, inside the neck |
| belly, canyon | 300 | 7.5 | 66, 69 | 99 | **the cave**, out of the crater, down past the rosin |
| rim, bridge | 130 | 19.6 | 0, 4 | 130 | |
| rim, w1 | 112 | 8.0 | 0, 0 | 111 | |
| bridge, grove | 109 | 15.3 | 0, 2 | 108 | under the fingerboard, its shade is beside you |
| bridge, w3, a | 213 | 7.5 | 7, 8 | 165 | **through the heart**, its sill is a resting place |
| grove, c | 217 | 9.3 | 0, 0 | 216 | along the neck. Clouds, lane 1 |
| c, w2 | 68 | 8.3 | 0, 0 | 69 | round the pegs, up on the scroll |
| a, cache | 96 | 9.1 | 0, 0 | 96 | down to the bow |
| a, w1 | 245 | 9.1 | 0, 0 | 243 | round the tail. Clouds, lane 2 |
| w1, b | 194 | 7.4 | 36, 44 | 120 | back down the crack |
| w1, canyon | 254 | 8.5 | 54, 67 | 117 | **into the canyon and under the rosin** |
| canyon, grove | 289 | 10.8 | 28, 47 | 108 | **out under the arch** |
| w1, cache2, bridge | 410 | 8.8 | 0, 0 | 240 | over the rosin. Clouds, lane 3 |
| bridge, warden | 139 | 8.4 | 69, 97 | 33 | kind `gate`, no door |
| warden, exit | 228 | 9.5 | 9, 36 | 210 | kind `exit` |

Six ways under the wood, six out. The west is the shady road from the cup to the grove, the wood the sunny one: the choice of the level in one look at the map. **Clouds** in three lanes of two, 34 x 27 m half axes, 9 m/s: grove to pegs, tail to cup, rosin to bridge.

From the rim one sees grove, cup, page, pegs, scroll, bow, rosin, arch, crater and bridge; every place is seen from at least three others (checked by rays). One gap: from the bridge itself the fingerboard hides the paper hill, so there the bar of light has to lead the eye round it. The bridge is the hand of the clock and the signpost: a tenth of the picture's height at 500 m.

### The spec
```
id 'string', aside, after 'rime', rank 4.5, land 'string', rise 14, size [704,176,704], vox [2.4,2.0], seed 16007
sites ['page','mended','cloud'], warden 'nocturne', twist 'daylight', home 'wing', homeAt 'exit', door 'up', first 'rim'
posts [...] (its own cast, see The machines), owe 0, noPatrol true, bloom 'none', leash 132, par 1100
chimeBody 'string', gateBody 'none', wellBody 'none', voices [null, null, null]
gifts ['temper:burningglass','temper:silhouette'], sculptAmp 1, scatter 0
fogDensity .0022, fog (.050,.034,.022), amb (.014,.010,.008), lamp (1,.88,.68), threat (1,.10,.34), vein 0
```
`first: 'rim'`: until that node has been visited, it is the objective, and the thread leads out. `bloom: 'none'`: a singing chime grows no crystals here (96 lights in bare wood: seen, wrong); a wave of dust runs out to 85 m instead.

### The first minute
Checked by a flight without hands along `start, rim`, and seen at eight moments: after 110 m the ringed planet stands in the crack, after 140 m the bridge comes in beside it, and at the rim the bridge with its heart, the planet, the ring, the fingerboard and the red cliffs of the west are in one picture.

| Second | You see | You hear |
|---|---|---|
| 0 to 3 | dark wood close by, rings of growth in your lamp. The Open String / *Something up there is letting in light.* | one low D |
| 3 to 7 | the walls leave: a hall with a grained roof, a long slot of evening sky ahead | the D gets a room; `belly-hum` |
| 7 to 10 | up toward the slot. The planet comes into it | `rim-air`, rising |
| **10** | **over the rim.** Bridge, heart, planet, strings that run away to the horizon | the reverb is cut in .15 s. One second of nothing. Then wide wind |
| 11 to 20 | nothing asks anything. The bar of gold air through the heart. A bird of paper as large as your ship crosses near by, so that you know how large all this is | a gust reaches the strings: **the lowest one sounds**, C, 6 s, and sixty birds that sat on it go up |
| 25 | | words, only now: *You have been inside it all this time.* |
| then | **the lesson:** two swells graze in the sun 60 m ahead, 9 m high. A cloud's shade reaches them: they fold like deck chairs and lie down. It goes on: they get up | crickets where the shade is |

The lesson begins only when both swells have been in the middle half of the window for 1 s, and comes again every 25 s until it was watched for 3 s. Until the pilot has moved, and for 12 s after the rim, nothing notices the ship. The camera is never taken away. On a second visit the same without the waiting.

### Twelve places, one picture each
| Place | The picture | Must be built |
|---|---|---|
| The Button (start) | a round tunnel of dark wood, light at its end | ring lines |
| The Belly | the inside of a cello as a hall | bass bar like a keel (roof), sound post at (34, 48), r 3.5; maker's label 60 x 40 m on the floor at (-2, -61.5, -68): "Made by hand, for the wind. Tuned once." |
| The Rim | a crack in the roof of a country, and everything beyond it | cut wood on both sides, splinters as large as the ship |
| The Bridge | a bridge with a heart in it, as high as a cathedral | a mesh 2 % larger than its volume, edges, wear, strings in their notches |
| The Grove | young firs growing out of the wood they were cut from | 62 firs of 15 to 30 m, **instanced meshes**, none within 11 m of a way, each a thin capsule for the ship |
| The Rain Cup | a black bowl with a planet in it | the one still water, mirrors the sky function; chipped rim |
| The Standing Page | a page of music as high as a house | mesh with a filtered texture; notes only on staves 2 to 6 |
| The Mended Side | a patch in the side of a cello, glowing, because the sun is behind it | from inside: plank edges, three pegs, light in the seams. Somebody cared for it; no sentence says so |
| Pegs and Scroll | four black pegs like towers, and a wooden wave | a cloud is caught on the second |
| The Fallen Bow | a bow as long as a street | red wood, hair torn on one side, hanging as a white curtain one can fly through |
| The Rosin | **a lid of amber over a canyon** (seen: the best surprise of the new map) | scratches from the bow, glow from inside; under it four seconds of amber light |
| The Stone Country | a red canyon with a planet at its end, an arch, a crater that breathes | layered rock (seen, the most moonlike view there is); a breath of dust from the crater every 9 s |

Vault, inside the scroll: **The Curl**, a round room with a tuning fork 9 m high. Touch it: A.
Horizon, one draw, dark outlines that stand still: a harp like a mountain pass (N-NE, 1500 m, 190 high), five organ pipes with frost on them (NW, 1300, 160), a house with one lit window (E-SE, 1400, 70), the three drums.
Not to be confused with the Grand Piano of the Covered House: no keys, no lid, nothing covered, never seen from inside a room.

**The strings sound.** Each is one draw with a swing in its vertex shader. Fly within 6 m, or shoot it: C 65 Hz, G 98, D 147, A 220, 4 s. Birds rise, and machines within 40 m look at the string for 2 s instead of at you. All four in the order C G D A within 12 s: 500 points, and the planet's ring brightens.

**Wood does not break, but it answers:** rings run out from the hit as in a struck body, bright splinters, a pale dent of 1 to 2 m; `wood-ring`. The patch answers hollow (`wood-hollow`) and light flashes in its seams: that is how one finds it.

**Small lives:** sixty paper birds on the strings; crickets, heard only where there is shade and silent when the sun comes (the ear's half of the rule); paper moths, here white with print; fireflies in the grove at night.

---
## Sun and shade
| | In the sun | In the shade |
|---|---|---|
| You are seen within | 260 m by the three machines of the open, 130 m by the others | 45 m; within 20 m always |
| Lantern | fills by 5 a second, to the brim | as in every hollow |
| Outside you see | your shadow, and round it a ring of light: **the glory** | neither |
| In the cockpit you see | sharp shadows of the struts over the dials, dust on the lens lights up | the dash turns blue, the dials light up, your lantern shines on the rim |
| You hear | wind and a thin shimmer | your own engine, crickets |
| Firing | nothing new | shows you for 2.5 s, to 130 m |
| Machines | awake if they saw something | after 4 s without a foe they fold and sleep. The sun on them wakes them within 1 s |

**The second sign is a must.** The glory lies opposite the sun, outside the window on two headings of three; only the cockpit is always in view. It is drawn in the light pass for what is nearer than 2.2 m: a fixed pattern of struts, turned by the sun's direction, no ray.
The glory: `1 + 1.1*exp(-g*g*420) + .30*exp(-pow((g - .11)/.016, 2))`, g the angle to the line away from the sun; sunlit pixels only (seen, reads on dust and paper).
Between the two .15 s of delay, so that nothing flickers at an edge.

**Looking is allowed.** The first sketch punished whoever hovered. So:
- **Before the first chime nothing strikes from beyond 120 m unless you have fired.** Being seen makes machines look, not shoot.
- After it one attacker at a time (Hard: two), then 20 s of peace.
- Any shade is a rest after 1.5 s of stillness: hull +2 a second, up to 60.
- Three **resting places**, the wells of the level: rain cup, sill of the heart, top of the scroll. Slower than 2 m/s within 8 m for 1.5 s: the ship settles, engines go quiet, hull and lantern fill, nothing notices you, the look is free. Any stick lifts off.

Measured goals at Normal: 60 s of hovering in the sun at each of eight viewpoints costs at most 20 hull; a leg at half speed at most 12, at cruise 0 to 8.

**Dust is shade.** The Comet flown under 10 m over dust leaves a wall of it, 110 m long, 12 high, for 8 s: 12 balls that `sunK` and `sunAt` both know, alive only then.
**Height.** Under 20 m the ground runs, above 45 m it stands still. Speed is as everywhere, at every pace. Shade at the height of a ship is half of that on the ground.

## Light and sky
Six hours of the day, blended (`world/land/hours.js`, seen at each):

| Step | When | Sun | Colour | The heart's light on the paper (checked with the map above) |
|---|---|---|---|---|
| 0 | arrival | 20 | gold | not yet: a heart on the wood between bridge and hill |
| 1 | first chime | 15 | honey | 54 %, at the foot, y 4 to 14: two round tops and no point |
| 2 | second | 12 | orange | 93 %, y 4 to 21 |
| 3 | third | 9.6 | red gold | **100 %, a whole heart, y 6 to 27** |
| 4 | warden, first phase | 4.5 | crimson, blue shade | slides over the top |
| 5 | warden, second phase | 4.5 to 0 in 45 s | violet | gone |
| night | third phase, way home | - | light of the planet, stars | - |

- **Violet and gold from the start.** The first hour was the flattest picture: a plain blue sky. `HOURS` at 20 degrees takes belt and horizon of 14 (`belt .085 .062 .135`, `rim .23 .135 .20`, `rimS .95 .44 .17`); only the length of the shadows and the red grow later.
- **The heart is cut exactly**, not left to the 2 m volume: for points within 42 m of the hill follow the sun to z 66 and ask the heart's own curve, `x = X/10.6, y = (Y-40)/10.2, k = x*x+y*y-1, e = k*k*k - x*x*y*y*y`, edge .06. **Seen on the flat front of the hill at 15, 12 and 9.6 degrees: it is a heart.** The same curve in `sunAt`. Never inside the belly.
- **The beam is a thing:** a bar of gold air with a heart-shaped section from the bridge to the hill, additive, one draw, 160 m. Seen from everywhere it says what the clock is and where to go. At every chime it swings down in 12 s and hums. It breathes with the title tune, slowly; no flicker.
- Shadows sweep for 12 s when a chime has sung, and nothing strikes meanwhile. From the third on the red heart glows through the hill from behind.

**Measured limits, in every picture of the check list:** at most 2 % of pixels above .95 and at most a third above .85 (seen so far: .27 %); median of brightness 45 to 175; in the hall at least 40 % of pixels above .04; dust albedo at most .80; exposure closes from 1.9 to .95 in 2 s at the rim and stays under .8 of white.
**Sharp:** motion blur 0 outside except in a boost, aberration 0, grain .008, haze between ship and 300 m at most a tenth. Judged at 1280 x 720, scale 1.

Albedo: varnish (.30,.085,.018) to (.66,.27,.06), rough .34 to .55 | bare wood (.30,.17,.085) to (.50,.31,.16), .80 | maple (.62,.42,.20) to (.86,.66,.38) | ebony (.022,.020,.022), .28 | paper (.80,.73,.58) | rosin (.80,.30,.035) | bow (.24,.045,.022) | dust (.80,.77,.75) | stone (.36,.205,.135) to (.62,.50,.44), dark bands (.17,.085,.06). The grain of the wood is still too coarse (seen: corduroy): half the width near by, a second fine one below 40 m, none beyond 200. One shader block for the biome, colours by place, no new texture.

---
## The machines
Measured first: the old machines are worth nothing on open ground (23 kinds passed at cruise, three did any harm; packs on flat ground died from 95 m in 3 to 5 s). They need stones and shade to stand between; the open needs three of its own. **Rule for each of these: a great shape and a small heart** (radius 1.1 to 1.4). You see the shape at 250 m, you hit the heart from 60 m and nearer, so nobody is sniped and coming close is what pays. Outline at least 9 m, one bright or black sign at least 3 m across. The heart is coal red while it is open; a hit on the rest gives a fifth, and rings. They sleep folded, wait 6 s at the edge of a shade and go home.

**Heliotrope** (the mirror that burns). A stalk 12 m high on three legs, a star of brass leaves, a mirror 7 m across: a black star with a white eye. Hull 160, cost 3, fixed.
- Does: sees you in the sun for 1.2 s, burns 2.2 s at **4 hull a second**, shuts for 3 s. The patch of light, 12 m wide, follows at `min(14 m/s, .10 rad/s * distance)`, so whoever flies on outruns it.
- Tell: leaves open one by one with a rising glassy note, then the patch wanders toward you on the ground.
- Counter: any shade. Its own shadow is a road up to it, 60 m long at first and 125 at the third step. Shoot the lamp under the mirror from behind, or bring another machine between: the beam burns it three times as hard.
- Slow help: after 40 s of its fire a cloud stands over it for 12 s. Hard: two may burn at once; harm x .7, 1, 1.2.

**Fermata** (the held note). A black arc 23 m wide with a heavy bead under it, the sign that says "hold". It wants to stand exactly between you and the sun. Hull 90, cost 3, heart in the bead, radius 1.4.
- Does: slides at 18 m/s to a point 70 m up the line to the sun. Then its shadow lies on you, one low note is held for 2 s, and the bead falls at 55 m/s, 16 harm within 5 m. It hangs open for 3.4 s, close by, at x 1.6.
- Tell, twice: a black eyelid closes over the glory, **and the light on your dash goes out from the top**. The first bead of a visit falls 12 m ahead of you and hurts nobody.
- Counter: do not stand still. Against a ship slower than 6 m/s it holds for 3 s, not 2. Shade breaks its line.
- Slow help: from the third miss it hangs open for 5 s. Held for 2.4, 2, 1.6 s.

**Cutpurse** (a shadow with nobody above it). A black hand on the ground, 9 m, long fingers, clear from above at 250 m. It wants your shadow. No harm by itself. Hull 45, cost 2.5, 14, 16, 18 m/s.
- Does: hunts your shadow, which lies far from you (24 m away at a height of 9 with the sun at 20, 53 m at 9.6). When it has it, it closes its fingers: your shadow stays, and you hang on it as on a cord of 30 m, for up to 6 s.
- Tell: the edge of the glory turns red within 20 m, a dark hand passes over the dash, then the snip of scissors. **While it holds you a black thread is drawn tight across the cockpit's frame.** The hand lifts off the ground as thin as paper, so that it can be shot from the side.
- Counter: **climb.** Ten metres up, your shadow leaps 27 m away; the thread sings higher and higher until it snaps. That is the find of the level and nobody says it. Shade and a slip do it too.
- Shown once without a word before the first chime, beside the crack at (-116, dust, 96): a Cutpurse holds the shadow of a paper bird, the bird climbs, and is free.
- Slow help: after 3 s the fingers open one by one.

**Cast.** Its own list `spec.posts = [[kind, x, y, z, from step], ...]`, set on load; no rooms full of owed machines, no patrols (measured: the old director put 37 machines into the first two places and left five empty).
| | Easy, Normal, Hard |
|---|---|
| Old machines, in shade only | 18, 24, 28: belly 8 (motes, cantors, one weaver), canyon 4 (drapes, a hush), grove 5 (shrikes, motes), pegs 3, shade of the bridge 3, cup 3. In all of them something stands within 1 s of the load |
| Heliotropes: rosin rim, scroll, frog | 1 at step 0, 2 at step 1, 3 at step 3 |
| Fermatas | 1, 1, 2, 2 |
| Cutpurses | the shown one, then 1 at step 2, 2 at step 3 |
Alive at once at most 38 in all, 9 of the new, 5 of them awake. What comes later comes only during a sweep of the shadows, out of a hole, behind the bridge or folded in a shade more than 90 m away: nothing appears in view. None of the three is dealt in Fathoms or in a night. Easy: one fewer of each, at least one.

**What must never happen outside:** harm from something that was not at least 40 pixels high; harm without a tell of 1 s; a blow while resting, in the first look or during a sweep; the picture says shade and the rule says sun; a goal one has to search for; an invisible wall; a glory that flickers; more than two things at once that want an answer (Hard: three); a quick way that is always better.

## The troubles
Give shade, let in light, carry shade away. Any order. Not dealt in Fathoms. The bells are wooden bodies with one string, 8 m; they pluck themselves.

**A, the Page** (`sites/page.js`): play it with your shadow. The page faces the sun; your shadow falls on it. Three notes are hollow and glow, each with a pale ring of 7 m.
- Do: bring the shadow onto a hollow note and hold it for 1.2 s. The note fills with ink and sounds, each its own tone of the title tune. After the third the page plays the line.
- In the hand: the shadow is always at the same place in the window, so one does not turn. One slides left, right, up, down, and it goes along, one metre for one. The shadow is drawn 1.5 times as large on the page. Place: 45 m in front, about (78, 45, 208).
- Shown without words: a paper bird flies past, its shadow crosses the first hollow note, which fills a little and sounds.
- Every note is in the sun at all five steps (checked at 20 points). Defended by two cantors behind the page, and one Fermata, but only after the first note.
- Slow help: after 40 s the ring grows from 7 to 11 m; after 80 s the note slides to your shadow. Bot: `goal` = note + sun x 45 m, `hold`, `gentle`.

**B, the Mended Side** (`sites/mended.js`): let the sun in. The bell stands in the dark belly, frosted with rosin. High in the wall is a patch of thin new wood, 12 x 10 m, light in its seams. A dusty ray through a pinhole already points at the bell.
- Do: break it. Three pegs, 90 harm each, any weapon. The sun falls in and lies on the bell for 6 s. **Any hole counts that puts sun on the bell**, whoever made it.
- The bell is in that light at every step: 60, 100, 80, 68, 40 % of it at 20, 15, 12, 9.6, 4.5 (checked). The trouble asks for 30 %.
- Defended by what the light wakes under it (budget 7, dazzled for 3 s, worth half). The hole stays, a short way out to the west.
- Slow help: after 45 s one peg falls out, then one every 15 s. Bot: `target` = the peg.

**C, the Caught Cloud** (`sites/cloud.js`): take it away. The bell hangs between the pegs, blue and frosted, in the shade of one fat cloud that does not drift: it is caught on a peg by a thread. A bell in the shade sleeps, and by now the whole level has said so.
- Do: fly through the loop at the end of the thread (6 m, it glitters, at (-14, 38, -238), south of the bell, **so that cloud, thread, peg and bell are in one picture**). You feel the weight, cruise x .6. Pull it 60 m away. The edge of the light walks over the wood as a bright line, touches the bell, and it sings.
- The body of this cloud hangs at (-30, y, -182), 80 m toward the sun, 24 m thick, y = 33 + 80 tan(sun): 62, 54, 50, 46. So a cloud has a height of its own (`y`).
- Defended by the Heliotrope on the scroll and two drapes. Pull toward the Heliotrope and the cloud covers it; nobody says that.
- Slow help: let go and it stays. After 40 s the wind helps by 2 m/s, after 80 s by 5. Bot: `goal` = loop, then 70 m away.

---
## The warden: The Nocturne (`nocturne`)
The mother of the paper moths: a moth as large as a hill, folded from everything that was ever played here. Four wings, each a fan of pages with print one can read, **120 m** from tip to tip and 60 folded (170 did not fit: on a quarter of all headings a wing went through the bridge or the board, measured). Body 34 m, a collar of torn edges, six legs of quills. Under its breast hangs a lantern like yours: **out.** It wants light to read by, and has never been angry with anybody.

**Before the fight it is the paper hill.** It breathes, 1.5 m, once in 7 s. Shots make it shiver and shed a page. It cannot be woken early.
**Waking.** The third chime has sung, the heart lies whole on the hill. Words: *Look where the heart falls.* It wakes when the ship is on the bridge's side within 120 m **and has had it in view for 1 s**, or after 25 s. The hill unfolds downward, pages slide, it stands up through the light and opens (5 s). Until then nobody is hurt.
**Arena:** round (84, -100), 66 m. It flies between y 48 and 75, only its dive goes lower. `leash 132`. It passes in front of bridge, planet and dunes, so the fight turns you round once in 20 s, and crosses your nose at least every 8 s, never more than 60 degrees off it.
**Hull 58 s of fire**, in three thirds, all on the lantern. Outside the open moments it takes .35, never 0: patience always wins. `falter`. No shot faster than 55 m/s, none from beyond 160 m. `resume(n)` from the first day.
**One sentence for the whole fight: it is open where there is no sun.**

| Phase | Rule | Opening |
|---|---|---|
| 1, In the last sun (9.6 to 4.5 in 30 s) | in the sun it is quick and shut. Over a shade it goes slack, wings hang, the lantern hangs out | it follows whoever is in the light. The shade of the bridge lies across the arena like **a blue river 60 m wide**: fly through it, it follows and sags, 5 s, x2, then not for 9 s. Before its first attack one wing dips into the river and goes limp: the preview |
| 2, The shade climbs (4.5 to 0 in 45 s) | the last light is up there, and it climbs after it. First **6 s of truce**: a red line runs over the wood, up the bridge, and the strings catch fire at the top | when the line passes it, it folds into **a paper dart** and dives. Step aside, and it sticks in the wood 4 s, tail up, lantern bare, x2. Three darts at most, 8 s apart |
| 3, Night | yours is the only light, and it loves light. It begins with the show: a string sounds and glows, the moth goes to it, settles round it, opens and reads | **put a light somewhere else**: a Glow-lamp, a string you make sound, a burning page, a flare: any light counts. It goes there and opens for 5 s, x2. The lamp's button pulses once |

| Attack | Phase | Tell | What | Counter |
|---|---|---|---|---|
| Five lines | 1 | its feelers draw five parallel lines through the air, 1.4 s, 7 m apart, 120 m long | notes run along them, 40 m/s, 12 harm, gaps of 14 m | hang between two lines: they never move |
| Turning the page | 1, 2 | both wings go up and stay for 1.6 s, paper creaks | one beat: wind and dust, 25 m carried, 8 harm against something solid | behind anything solid, or nose to it and boost |
| The dart | 2 | the fold, 1.5 s, one white edge; then a thin line on the ground from it to you; the last .5 s it does not turn | 80 m at 55 m/s, 26 harm | step aside late |
| It closes like a book | 3 | 1.8 s, both wings stand left and right like printed walls, a line of light in the fold | clap: 24 harm | fly out over the top, or any other light |

Slow helps: phase 1, after 35 s without an opening a cloud stands over it for 7 s. Phase 2, from your third miss it sticks for 6 s. Phase 3, after 12 s the nearest string flares by itself. The sun never waits, the phase does: after 45 s it is night in any case, and a third not yet won is won there.
Easy: sticks 5 s, two attacks never overlap. Hard: two darts in a row, the second without sticking. Reduced flashes: no dark second, no flare above .5; the line of light glides.
Its own shade: four flat shapes (`uWing[4]`) in `sunK` and in `G.open.shade`. If they cannot be made exact within 2 m, they are only for the eye, and the bridge's shade alone is the rule.
**The end.** It does not fall. It folds, sinks to the wood and holds its lantern out to you. Yours lights it, within 25 m or after 4 s: gold through 120 m of paper, print on all the dunes. *It only wanted something to read by.* It lowers one wing like a gangway.
Bot: phase 1 `goal` through (40, 30, -56) in the bridge's shade whenever it has been in the light for 6 s; 2 circle at 40 m, side step at tell + 1 s; 3 `lamp` every 6 s, 30 m from itself.
Weight: 60k triangles near, 14k beyond 150 m, 9 draws; the still hill goes when the moth comes, never both. Wings are two instanced fans of 34 pages, folded in the vertex shader (`uOpen`, `uFold`, `uSlack`).

## The way home: on a wing (`home: 'wing'`)
No clock, no fall, nobody follows (`D.calm`).
1. The ship settles on the lowered wing: within 14 m, or by itself after 20 s. Hull and lantern fill.
2. **45 s over the whole instrument at night, by the light it now has:** the neck, the canyon with a thread of planet light in it, the f-holes and the crack with light coming up out of the hall, the cup with a planet in it, the page, in under the strings and up over the bridge. The look is free. Lean left or right and a wing tip dips and touches a string, a tree or the page: it answers. Doing nothing is fine too. Fire shortens it.
3. Over the bridge it lifts you off. **The last 230 m are yours:** down along the four strings, each sounding as you pass, and the orchestra answers from the horizon, one instrument after the other, seven, each with its light.
4. Land on the scroll. "Sit a while." It ends 10 s after the ship has settled, or with any button; not settled, after 100 s. Below lies the vault. The Covered House began with "They covered everything and said they would be back soon"; the last words here answer it: *Somebody will pick it up again.*
Reduced motion: the camera banks 8 degrees at most. `homeAt: 'exit'`: here the way home does not end in the first room, `main.js` leaves the exit where it is. `finish()` only through `G.wing.done`.

---
## Second natures (2) and one row
The rack is full, so no new weapon. Two of the four weapons of 1.5 get their second nature here because both are about sun and shadow; the other two wait.
| Weapon | Name | What it does | Numbers |
|---|---|---|---|
| Burning glass | **From glass to glass** | a second lens near the hot point of the first takes the light and throws it on to where you looked when you hung it: the sun goes round a corner | second within 14 m of the first's point, reaches 30 m from there, same heat, both hang 20 s; a third takes away the oldest |
| Silhouette | **Shadow play** | look at a shadow you have nailed and hold: lead it along the wall, and its owner has to go along | 12 m/s, 4 s in all for each nail, heavy ones at half, `fixed` ones only turn; one into another: 40 each; wardens falter for 1 s |

Texts: "Hang a second glass where the first one burns. It takes the light and sends it on to where you looked." / "Look at the shadow you nailed, and hold. Lead it along the wall, and its owner has to follow." Found at the frog's eye and on the rosin.
The Handful's row `string`: **Rosin**, a lump of amber as big as a head, 40 on a hit, bursts into a ball of dust of 9 m that is shade for 8 s.

## Words
Sentence case, one at a time. **At most ten sentences outside the troubles in one visit, each once in a save, each 5 s after its picture and only if the player has not already done it.**
| When | Title | Sentence |
|---|---|---|
| Start | The Open String | Something up there is letting in light |
| 25 s | | You have been inside it all this time |
| First time seen | | In the sun you have a shadow, and what has a shadow is seen |
| First shade outside | | Nobody knows you are here |
| At the wind, at the ceiling | | The wind goes round this country. It will bring you back / The air is too thin to carry you any higher |
| A, B, C | The page / The mended side / The caught cloud | Lay your shadow on the hollow notes / The sun is just behind that wood. Let it in / Take the cloud by its thread and pull it off the bell |
| Chimes | The sun has gone down a step / The shadows are growing / Look where the heart falls | |
| Resting place, scroll | | Sit a while |
| The Nocturne | It is open where there is no sun | phase 2: The light is climbing, and it climbs after it / phase 3: Give it a light that is not yours |
| End | | It only wanted something to read by |
| Vault | The Curl | One true note, kept for whoever tunes it next |
| Very last | | Somebody will pick it up again |

Place names (small, on entering): The Button, The Belly, The Crack, The Bridge, The Grove, The Rain Cup, The Page, The Mended Side, The Pegs, The Bow, The Rosin, The Stone Country, The Curl.
Songbook. The place: "The moon is not a stone. It is an instrument somebody left out, and the wind has been practising." Heliotrope: "It throws the sun at you. Go where there is none, and come up to it along its own shadow. The lamp under the mirror is soft." Fermata: "It stands in your light and holds its breath. Be somewhere else when it lets go, then turn round: it hangs open." Cutpurse: "It wants your shadow. Climb, and your shadow runs away from it." The Nocturne: "Mother of the paper moths. In the sun it is quick, in the shade it hangs open. At night give it a light that is not yours."
Sketchbook pages: rim, belly, page, canyon under the rosin, night from the scroll.

---
## Hooks, all built in the groundwork
Each is a no-op where nobody uses it. **No old hollow, weapon, seed or save changes by one of them**: rock, nodes and level data of all fourteen are compared bit for bit before and after (done for four of them with the prototype: identical).

**Country** (in the prototype already unless marked new)
1. `world/land.js`, `world/land/{index,hours,string,string-map,string-nodes}.js`; `world/field.js` (`OpenField`, `edit()` stops at `core`; new: above the top the solids count); `world/worker.js` (`openGround`, `roughAt`, `hem`, `fewer`; `ready` carries `open`; new: free the grids after `ready`); `world/world.js` (`thin(eye)`, `join(block)`; `near` 100 m, low 78); `world/levels.js` (flags of nodes and ways, `rise`, `level.land`, `level.open`, open gates; new: `land: undefined` in `fathomSpec` and `nightSpec`, all new keys left out of their spread); `world/props-set.js` and `world/landmarks.js` (guards).
2. New spec keys, all optional: `land, rise, posts, bloom, leash, par, homeAt, door, first`. The test country of the prototype (`outside`) and its files go, and `TWO` in `render/outdoors.js`; `wardenHull` in the row was only for the autopilot.
3. `render/gfx.js`: bounced light in cells of 8 m where `level.land`; guard in `updateVolume`; blur, aberration and grain by `level.land`.
**Light**
4. `render/outdoors.js`: `sunK(P, N)`; uniforms `uSunE uCloud[6] uCloudY[6] uCast[12] uWing[4] uDust[12] uDustN uDusk`; the cockpit's strut shadow; glory. `game/open.js`: `G.open` as above, `sunAt` the same list.
**Rules**
5. `main.js`: modules `open` (before `landmarks`, stepped after `twists`), `wing`; `homeAt`. `game/director.js`: `setStep` when a chime sings, on load and on retry; `posts`; `first`; `bloom` in `sing()`; `D.calm` for `wing`; `par`; costs heliotrope 3, fermata 3, cutpurse 2.5. `game/player.js`: `G.player.outside = { fade: [88, 102], wind(p, out) } | null` after thrust, `refuelSun`. `game/warden-kit.js`: `leash`.
6. `game/enemies.js`: `T.open` (metres) replaces 140 in the sleep test, 130 in `sense` and 230 for the body, for this kind only; `C.hidden(e) -> bool | null` asked after `e.see`; the x1.5 on sleepers outside only within 60 m; `e.lit`. `game/bot.js`: target limit 130 for `T.open`; under 50 hull it goes to `G.open.shadeNear` until 70 or for 12 s; it never hovers in the sun. `game/twists.js`: `daylight`, and `G.twists.bot` set there and not in `hearing.js`.
7. `game/open-rest.js`: wind, thin air, resting places, the Comet's dust. `game/open-shadows.js`: one pool of up to 40 dark shapes on the ground (what flies, the ship, the Cutpurse), one draw.
**Tables:** `sites/index.js`, `wardens.js`, `tempers.js` (`tempers-d.js`), `handful-table.js`, `world/{deep,dress,chimes,landmarks}/index.js`, `enemies.js` (`enemy-minds-l`, `-m`), `ui/lore.js`, `ui/emblem.js`, `ui/doors.js`, `ui/menu.js`, `ui/songbook.js`, `ui/map.js`, `audio/bank.js` (`LIKE`), `audio/mixer.js` (`RULE`; a name without a rule is silent), `audio/tunes.js` (two tunes).
**Save:** nothing new but `best.string` and sketch pages under `string/<room>`; a save of 1.5 loads and goes back unharmed.
**Rooms:** open places have no walls, so `rooms` in the dress give name, `rad`, `landmark` and no form: they feed the place names, the sketchbook (the bridge may be drawn from 60 to 220 m) and the map. The map counts every third cell in turn, within 12 m of rock: today a step of 26 ms every 1.2 s (measured).

Stubs that load stand for every file named here before the building stage starts.

---
## Mends of 1.5
| Weak point | Cause (read in the code) | Mend, and how it is known to be done |
|---|---|---|
| The Precentor's beam on Hard in deep Fathoms | `sing()` in `warden-precentor.js`: 13 a tick, a tick every .4 s for 1.6 to 1.9 s, x1.35 for the depth, x1.5 for Hard: four or five ticks, 90 to 110 hull in one breath, and it turns after you at .44 rad/s | one beam costs at most 45 hull at any depth: on Hard or in Fathoms the tick falls to `13 * 45/total`, tell never under 1.3 s, turn .34 once it fires. Deepest Hard, ten fights: no death from full hull by one beam |
| Seven wardens forget their phase after a relight in Fathoms | the director calls `resume(won)`; Carillon, Organ, Unlit, Gardener, Tempest and Other have none, and the **Escapement has a method of that name for something else** (it starts its clock again) | `resume(n)` for all seven as in the Auger: only with `spec.fathom`, parts of the phases already won are gone, the fight begins there. The Escapement's own one becomes `goOn()`. Test: die in phase 2 and in 3 of each, begin there |
| The title card under the open weapon rack, and beside the goal marker on small screens | `.card` and `.rack` share the middle; nothing asks for the other (`ui/hud.js`, `css/style.css` 195, 300) | the card waits while the rack is open (its time stops) and shows after it; while a card is up the marker is held out of the card's box plus 12 px, to its nearer side. 360 x 740, 390 x 844, 740 x 360, 844 x 390 |
| The pencil's line runs over the weapon names | the frame's lower edge lies at .83 of the height, where `.arms` is (`drawPencil` in `ui/hud.js`) | while the pencil draws, the row of weapons fades to .0 as it does for a card (`.hud.sketching .arms`) and comes back .7 s after |
| The rest of the siege in Hollow 13 on Hard | `siteOpts[1].crowd .7`, HOLD 32 s, the only well far away | on Hard and `ring: 'pages'` only: crowd .52, 27 s, and each turned page gives 15 hull inside the song. Ten autopilot runs on Hard: at most three deaths in this trouble in all. **As built, to be confirmed by the lead:** that alone gave five deaths in ten, so it is crowd .3, 27 s, 15 hull a page, 3 hull a second inside the song and at least 60 hull when it begins: two in ten |

---
## Sounds
50 new recordings, all listed in `sfx-list.json` with prompt, length and loop; each with rows `LIKE` and `RULE` until and after it exists. What exists serves for: the Heliotrope's burning (`lens-burn`), the cord that snaps (`string-cut`), thin air (`climb-wind`), pages torn (`paper-tear`), landing moths (`moth-land`), the ride's wind (`meadow-wind`). Names of the warden begin with `noct-`, the strings are `cello-c g d a`.
**Tunes.** `string`: one cello over wind, no drums before the warden, one layer more with each step of the sun; in the belly the pad only. `nocturne`: the same four notes, slow, plucked, then bowed; at night a waltz.
The reverb is cut in .15 s at every way out and grows in .4 s at every way in.

## Comfort, hands, qualities
- Nothing depends on colour alone: sun is glory + dash + sound; the Cutpurse is a shape; notes have rings.
- Touch and pads: everything with stick, fire and alt; the shadow on the page is wider than 40 pixels at 844 x 390.
- Reduced flashes: glory and beam stay still, far lightning only glows, sweeps glide. Reduced motion: no turning wind, banking 8 degrees at most.
- Autolevel at half strength outside unless it is switched off: the horizon matters here.
- Three paces: the sun's sweeps and the warden's 45 s run in the level's own clock.
- **Low:** voxels 2.4, 3 clouds, 5 long shadows, 6 balls of dust, the ray to the sun only to 70 m, cloud bodies with one octave and none in the haze, 30 trees, bow without hair, glory without its outer ring.

## Budgets
| | Draws | Triangles, medium |
|---|---|---|
| Measured today in the worst of 576 views, with a stand-in warden of 64k and the old choir | 96 | 447k (rock 241k, far ground 52k) |
| Rock, `near` at 100 m, two steps of thinning | 50 | at most 190k |
| Far ground | 8 | 30k |
| Edges, strings, bridge, bow | 9 | 45k |
| Firs (62, two sizes), pages, cup, label, patch, horizon | 9 | 35k |
| Small lives, beam, ribbons, shadows, dust | 9 | 12k |
| Machines, effects, cockpit, HUD | 40 | 70k |
| The Nocturne (the hill's place) | 9 | 60k near, 14k from 150 m |
| **Aim** | **130 to 150** | **under 450k; low under 380k and 90 draws** |
Fail: over 520k or 150 draws at medium in any of the 576 views, after every step of the work. Hard limit of the game 190 and 700k.
Looks into textures per pixel at low, open ground (measured: mean 20, worst 34, noise 6 to 13; the Table 21 and 27): **at most 27 and 5 noise calls** (as built, counted in the light pass at low: mean 35 at the rim, 36 at the face of the bridge, 27 over the dunes, 68 in the canyon under the lantern; the old hollow IV measures 92 in the same way). Loading at most a tenth longer than the Table. **Before release one flight on a real phone or a real card** by whoever can; if that is impossible, say so in the notes and ship with `auto` one step lower outside.

## Order of work
**Stage 1, groundwork: five agents, separate files, everything shared.** The prototype is laid over the repository first, then: 1 country, 2 light and `G.open`, 3 rules and stubs, 4 screens, words, sounds and the mends of 1.5, 5 wood, stone and edges.
**First proofs, in this order,** because everything else leans on them: (1) the five mends above, alone; (2) the first flight without hands, a picture half a second after the rim at 1280 x 720 and 844 x 390: bridge with heart, planet and horizon in both (seen in the prototype at both shapes of window, without strings); (3) the heart whole on the hill at the third step, with its beam, from (-62, 18, 150) (as built the bridge's west foot hides the hill from there: seen whole from (-62, 30, 20) and from (80, 30, 60)); (4) the dash in sun and shade; (5) canyon and rosin; (6) the red line climbing the bridge; (7) autopilot with stand-ins: 0 s of wind, no lost way (the new map: 185 s at Normal, no death, checked); (8) all fourteen old hollows bit for bit as before; (9) 576 views inside the budget. **After this nobody touches a shared file**; wishes go into the report and the lead merges them.
**Stage 2, building: eight agents, separate files.** 1 bridge, strings, bow. 2 places and horizon. 3 grove, lives, stone country. 4 first minute and way home. 5 machines and second natures. 6 troubles and bells. 7 the Nocturne's body and folding. 8 the Nocturne's mind.
**Stage 3, together.** Casts, words and rules merged. Autopilot through the level at three difficulties and three paces, three runs each under 1300 s without a slow help on the third chime; every old hollow once, 10 Fathoms, 4 nights; a pilot who hovers for 60 s at eight viewpoints; one who only flies to the mark and never shoots; every weapon fired out of the volume; twelve pictures shown for two seconds to somebody who has not read this; phones; an old save; an adversarial review.

**Publishing.** Files under `games/` need the games Worker deployed for the same commit within minutes, or every later build of the whole site fails (AGENTS.md). Push only when that deploy can follow.

**Done when** a stranger who sees the rim for two seconds says "a cello" or "a violin"; sun and shade are told apart from the cockpit alone; the three troubles, three machines and three phases are understood with the titles switched off; hovering costs what is written above; the autopilot finishes everything; no old hollow, weapon or save behaves differently.

**If time runs short, cut in this order:** the second natures; the vault's fork; horizon down to the harp and the drums; the Worm's Way's windows, then the Worm's Way (c is reached outside then); the lean on the wing; the hand of the Cutpurse lifting off the ground; Hard's second dart; the crater's cave; four of the six clouds on low. **Never cut:** the five mends, the crack and the first look, the bar of light and the heart on the hill, strings that sound, edges as meshes, the canyon under the rosin, the dash in sun and shade, looking without being punished, the Page, the Cutpurse and climbing, the moth unfolding, night's "a light that is not yours", the slow helps.

## Left for 1.7
The Brace (two hoops and a line that overtake you: it hurt only the best kind of flying). Second natures for Elsewhere (it walks the same way again) and Handful (it takes a machine's armour). The Open String's second verse, by night, and as a host in Another Night. The moon's other countries: the low tide, the roofs. What 1.5 left: the Mason, the Shy and the Lonely chime, Frost coat, gold thread and unseen train as guests, watching walls, second verses of the Covered House and the Table, lantern fry, wall buds, the snail, a likeness in Fathoms.
