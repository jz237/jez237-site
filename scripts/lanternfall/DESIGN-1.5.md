# LANTERNFALL 1.5: ANOTHER NIGHT

Two new hollows, a third way to play, four weapons, five machines, five troubles, a sketchbook. All original designs and names. Seconds and speeds are in the hollow's own clock (Pace scales them); cruise at Steady is about 25 m/s.
Numbers for harm and hull are first values for the balance pass. "Checked" means run in, or read in the code of, 1.4.0. "Seen" means a picture of it was made and looked at. Everything else is design, and whoever builds it proves it first.

**The test for every item:** can a player who reads nothing see the rule, within a minute? Does it ask for something the first twelve hollows never did? Is there a tell before the harm, a counter to it, and a help that ends it for whoever does not understand?

| New habit | Comes from | Replaces |
|---|---|---|
| Look at the small one and act on the great one | the Table, the Fallen chime, the Lay Figure | going there |
| Make a sound to see | the Covered House | seeing |
| Meet a thing where it stops | the Sleepless chime | aiming at it |
| Leave something burning | Burning glass | holding the trigger |
| Be somewhere else | Elsewhere | dodging |
| Look at the wall behind | Silhouette, Handful | circling |
| Tidy up after a fight | the Ragpicker | nothing: it never mattered |
| Choose the way by flying it | Another night | a menu |

Everything goes out as one release, 1.5.0. The two hollows teach the weapons that the night lends out, the night is what brings somebody back to them, and the sounds, the save and the lists change only once.

## One table of colours, for every builder
| Colour | Means, everywhere | Never |
|---|---|---|
| Gold **line** | the way | a string, a tether, a warden's thread |
| Gold **surface or pin** | open: strike here, touch here | danger |
| Rose line (1, .55, .85) | the Poppet's strings | |
| White | rays through a lens, pencil lines | a flash over the whole view |
| Pale green tick (.62, 1, .72) | who believes the voice (Elsewhere) | |
| Ivory ring (.95, .90, .78) | your own sound in the Covered House | |
| The hollow's `threat` colour | will hurt: lines, rings, shadows with a hard edge | |
| A small ship of light with a wake | you, in small | |
Shape says the same as colour each time: danger is a line or a ring on the ground, open is something that stands out.

## Where the new hollows sit
Both are asides, at the end of `HOLLOWS`. The order is fixed, saves and links depend on it.

| index, biome | id | name | opens after | rank | twist | warden | home |
|---|---|---|---|---|---|---|---|
| 12 | `covered` | The Covered House | VI (`orrery`) | 6.5 | `hearing` | `housekeeper` | `tiptoe` |
| 13 | `table` | The Hollow on the Table | VII (`garden`) | 7.5 | `likeness` | `layfigure` | `lid` |

(`house` is taken: it is a room and a set of files of the Almanac.) No first or second verse that exists gets another machine, trouble, colour or number. All that is new stands in new places, in Fathoms and in the night.

---
## The Covered House (`covered`)
*They covered everything and said they would be back soon.*

**The rule: everything is black and white until something makes a sound. The sound runs out as a ring, and where it has passed, the colours are there.** The house was put to bed under dust sheets. Three chimes are still awake, and it cannot sleep. You still them. To see in colour costs noise, and noise wakes what sleeps under the sheets.

### The map
Checked with `compileLevel` and the room shapes below: everything at least 11 m inside the box, rooms at least 21 m apart, no way nearer than 28 m to a strange room, **9.3 m of rock between any two ways** at their full width, steepest 36 degrees, 1933 m of ways, 15 edges with the two crawlways the compiler adds, gate at (40, 1, 61). Size 400 x 220 x 400, seed 15131. Tunnel `{ form: 'flat', wide: 1.35, high: .74 }`.
```
nodes: start -168,-6,-140 r19 | hall -92,8,-92 [48,40,44] hub | table 22,18,-134 [56,26,30] hub | piano 16,-14,-6 [62,38,46] hub
 a 146,-42,-129 [36,34,36] | b -142,-33,24 [36,26,36] | c -84,67,43 [36,28,36] | w1 110,-44,-32 r20 well | cache -32,81,-34 r14 | cache2 -105,-55,97 r14
 warden 64,14,118 [56,46,54] | exit -25,78,170 r19
edges (radius, bow): start-hall 11,6 | hall-table 11,-4 | hall-piano 12,5 | table-a 11,-7 | a-w1 10,-1 | w1-piano 10,-34 | piano-b 11,-15 | hall-b 10,50 | piano-c 11,14 | hall-c 10,20
 | table-piano 10,-16 | piano-warden 13,2 gate | warden-exit 11,1 exit
shapes: start tall, hall dome, table box, piano dome, a bell, b box, c box, w1 dome, warden box with form { name: 'plain', mine: true }, cache2 flat, the others plain
```
**The way home ends in the first room, as in every hollow** (`main.js` moves the exit there; checked). So it runs bedroom, music room, hall, front door: 368 m through the two greatest rooms. `exit` is the optional vault beside the bedroom, 121 m. `compileLevel` needs no change.

### The spec
```
rank 6.5, sites ['parlour','drip','sleepless'], siteOpts [null, null, { body: 'horse', catches: 5 }], captain 'ragpicker', hush: true, noPatrol: true
cast: harker 1.6, tick 1.6, gong 1.2, swell 1, cantor 1.4, burr 1.4, gleaner 1, snuffer 1, mote 2
gifts ['elsewhere', 'well-core'], voices [null, null, 'silhouette'], vows ['nodeath'], ['softly', 6], ['time', 660]
palette: glow [1,.78,.42] glow2 [.36,.62,1] fog [.030,.030,.032] fogDensity .0020 amb [.050,.050,.054] vein 0 mats pale pale pale; threat [1,.16,.10]
```

### How sound paints (`game/twists/hearing-paint.js`)
Seen in the real renderer: rock, furniture and machines are painted alike, a stain stays, colours come back one at a time. The twist swaps the LIGHT pass through `gfx.other` and `gfx.paint`, as `dark.js` does; `reset()` puts both back to null and frees its targets.
1. **Memory.** Two half-float targets shaped like the bounce volume, read with `giUV`. rgb is the hue of the sound, a its life, 20 s. **It fades in steps of .1 s and never each frame:** half floats stand still under steps that small, and the paint would never go on a fast screen.
2. **Six live rings**, drawn sharp in LIGHT (`uHear[6]`, `uHearC[6]`), front torn by noise, 1.5 m wide, 40 m/s, the drip's 14 m/s. More than six: the oldest small one goes straight into the memory.
3. **Ink.** `L = dot(al, (.30,.59,.11)); k = smoothstep(.10, .30, L); ink = mix(cold * (.012 + .22 L), warm * (.20 + .62 L), k)`. Light on unpainted places is greyed, except where it is brighter than 1.2 to 1.6. Ship and cockpit (under 2.2 m) are never touched.
4. **Colours that come back** for good (`uBack`: red, blue, yellow), one with each chime.
5. **What stays:** `uKeep[12]`, spheres held at 1: lit lamps, caches, wells. **What is awake keeps its colour:** `uAwake[12]`, six on low.

| Sound (`G.noise` kind) | Radius | Front |
|---|---|---|
| shot (one ring for all shots in .35 s), and where it lands | 14, 16 m | ivory |
| boost, every .35 s | 12 m | green |
| bump, carve | 18, 20 m | brown, clay |
| heavy, comet, blast | 26, 24, 45 m | blue, white gold, vermilion |
| a machine waking or striking | 12 m | red |
| a stilled chime | 120 m | the colour it gives back |

Everybody calls `G.hear.ring(pos, radius, color, speed = 40)`. Without the twist it falls back to a `gfx.wave` of the same size, so sites and warden work in Fathoms.
**Cost, measured without a graphics card:** 146 ms a picture before, 172 with six rings, the memory step 8. Low: three rings, two noise reads, memory every second step. No draws.

**Limits, measured on pictures.** Median 80 to 115 of 255, p95 under 185, p5 over 40, under 1 % above 215.
- **Rock is built light and patterned:** L .30 to .65 on 60 % of the walls, trim and floor under .08, little between .10 and .30, where it goes grey. A print or bands 3 to 6 m apart on every wall. `exposure 1.35`, `haze .4`, shafts 1.0 at most.
- Cloth L .55 to .70, never above .74. True colours over .6 saturation, because cloth and air take a third of it.
- Paint never changes brightness (median moves by 3 at most), so nothing gets easier or harder to see, only truer.
- Reduced flashes: fronts at 40 %, vermilion becomes rose.

### The play
**Sleepers under sheets** (`hearing-cloth.js`). Every machine asleep lies under a sheet, in bed: the twist holds position, speed and `wp` at its place and `aware` at .05. **Seeing never wakes here, only hearing.** The sheet is its own gauge. `slip` rises with each entry of `G.noise` (shot .05, one entry in .08 s; blast .5; heavy .2; less with distance; x .7, 1, 1.2 by difficulty) and sinks .12 a second.
- .3: the sheet slides and a foot shows. .6: the thing turns over, `sheet-stir`. 1: the sheet drops, and it gets up for 1 s. Counter: be quiet for 5 s, or be first. First hit on something covered x1.5.
- What wakes adds .35 of `slip` within 30 m and nothing more (`G.enemies.rouse = 0`).
- **The first ring over the great thing of a room makes its cloth cling and glow for 1.5 s**, so that its shape stands there once.
- Stilling a chime adds .6 to every sheet in that room. When the third is stilled the staff gets up in the music room (budget 6 x threat). Every room can be had as a fight, by firing.
- One covered standard lamp in each room. A ring that reaches it lights it for good: 14 m of colour that stay, 20 light once.
- Every passage mouth has a thin line of lamplight round it, drawn in the forward scene, always gold. Guide, mark, bolts, tells are forward too and keep their colours (checked).

**Two rules for every room.** Its name must be guessable from the ink picture, so **something sticks out of the cloth**: a claw foot, a key, a hoof. And each room has a wall print no other room has.

| Room | One picture | What sticks out; the print; true colours |
|---|---|---|
| start | **The Unopened Post.** The inside of a giant front door, and under its letter flap a hill of envelopes as high as a house. 3 s after you begin a letter falls through the flap and lands with a ring: the first colour. A second one 12 s later stirs the first sheet, with one mote under it | the envelopes; plain ochre with a dado; ochre, green door |
| hall | **The Bagged Chandelier.** A chandelier 30 m wide tied up in muslin. It glows from within once a ring has touched it. The Ragpicker stands here under a cloth from the first minute, among covered hat-stands | brass arms, crystal drops; wide stripes; cream and red |
| table | **The Forty Chairs.** One long table laid for forty, every chair a ghost. Five of them sleep | chair legs, one candlestick; a trellis; dark green, gold |
| piano | **The Grand Piano.** As large as a church, its lid up under the sheet. Fly low along the keys and they play: 8 m a key, each its own hue, and this noise wakes nobody. Gate room | the keys, a pedal; musical staves; rose, black and white |
| a | **The Parlour.** Three gramophones as tall as towers. `parlour`. The one room that is in colour when you come | horns; damask; yellow, plum |
| b | **The Bath.** On lion's feet, with a brass tap. `drip` | feet, taps; tiles, L .62 at most; blue, white |
| c | **The Nursery.** A rocking horse as high as a house, wide awake. `sleepless` | hoof, one painted eye; clouds; pink, sky |
| w1 | **The Banked Fire.** A hearth as high as a church door, one coal alight. Well: a gas flame | a poker; Dutch tiles with ships; orange, blue |
| cache | **The Telephone.** Lift the gift and it rings: 45 m of paint, and the hall hears it. It shakes while you are within 9 m | the cord; a print of numbers without order; mint |
| cache2 | **The Moth Holes.** The inside of a sheet, light through a hundred holes like stars | none; none; indigo |
| warden | **The State Bedroom.** A four-poster as large as a theatre, curtains drawn | carved posts; crowns; violet, gold |
| exit (vault) | **The Open Window.** A net curtain breathing at an open window. The only colour that never needed a sound | the whole evening outside |

Passages run **under the furniture**: floorboards below, webbing and springs above, a line of light along the skirting, every 40 m a dropped thing as large as the ship: thimble, playing card, button. No doll's house, no birdcages (they mark gifts elsewhere in the game), no keyhole as a room (the Orrery has one).
**Chime family `covered`:** a servants' bell on a coiled spring that will not stop trembling. Stilled, the spring goes straight and the bell hangs. Gate: the bed curtain on its rings. Exit gate: a red cord that unhooks.
**Tune:** a music box in three, root D, which leaves out one note in each bar. Each stilled chime gives one back.

### The warden: The Housekeeper (`housekeeper`)
She has kept the house covered for so long that she covers whatever moves. A figure of white sheet 22 m high, nobody in it, small bells at the waist, a candle snuffer on a long pole. Four servants' bells hang in the corners of the chamber. **White is cloth, colour is her.** She works without the twist: `G.hear.ring` falls back, and her colour is a uniform of her own material. 26 + 24 + 22 s of steady fire.

| Phase | What she does | Tell | Counter |
|---|---|---|---|
| **1 She covers.** Shots at white cloth do half and colour only the patch they hit. **A bell's ring (30 m) colours all of her for 6 s: x2.** She turns to look at the bell for 3 s | Throws a sheet, 14 m, 22 m/s, harm 10. You hang in it for 1.2 s at most, the lower third of the view stays open | arms up, the sheet fills like a sail, 1.4 s | slip, boost, three hits, or the moth hole in it, 7 m, where light shows |
| | Snuffs: a cone of 9 m, harm 16 | a round shadow on the floor, 1.2 s | leave it |
| **2 She hides.** One great sheet lies over the floor, and **a hump runs about under it**, 12 m/s | The hump rises and snaps at whoever is lower than 9 m, harm 12 | it stops and the cloth draws tight, 1.1 s | go up |
| | | rings make it blush red for 2 s | **three hits while it blushes** (any weapon, .6 s apart), each throws her out of the cloth for 5 s, x2. Help: after 15 s the hump breathes and its bells ring softly, after 25 s it blushes by itself |
| **3 She covers the bells**, one every 7 s, and what is covered is mute | Three small sheets, one after the other, harm 10 | each ripples 1 s before | as in 1 |
| | | the sheet floats to the bell for 2 s | shoot it on its way, or shoot the covered bell twice and it slips off. **Three of four bells ringing within 3 s of each other: the whole room bursts into colour, she stands bare for 7 s, x2.** Help: after two rounds one bell rings by itself |

Between two attacks at least 1.2 s; tells x1.25, 1, .85 by difficulty. White cloth obeys the limits above at 8 m. Autopilot: the nearest rested bell while she is white, then her; it falls also to nothing but fire.
**End:** all bells ring once, then none. The sheet sinks down, empty, over a small night light. `She has gone to bed`.

### The way home: `tiptoe`
No clock, no slabs, no tide, no wreaths, and **no music**: `D.calm`, mood `silence`, the ship's hum at a third. The bed curtains part, and as you come within 60 m of a room its sheets slide off without a sound and it stands there in all its colours. Bedroom, music room, hall; the last sheet is the chandelier's bag, and it lights. In the first room the front door swings open, the outside comes in, and the letters lift.
**To do:** keep quiet. A moth sits on the glass as long as you make no noise. 400 points for each of the four rooms passed so, 2000 for all. Noise only makes it fly up and a covered shape turn over. Nothing here can hurt you. For the first time colour needs no sound.

---
## The Hollow on the Table (`table`)
*Somebody has been careful with it. Look how small you are.*

**The rule: what is done to the small one is done to the great one.** A cave as wide as a cathedral holds one table. On it stands a paper model of the whole hollow, 52 m across, every room cut open like a bowl and painted in its own colour, and in it a spark that moves when you move. Over the table the ceiling is one sheet of tracing paper, and on it lies the shadow of something very large with a lamp, looking down. It is you.

### The map
Checked with `compileLevel`: everything at least 11 m inside the box, rooms at least 22 m apart, no way nearer than 17 m to a strange room, **8.4 m of rock between any two ways** (6.2 m if they are made 1.6 wide), steepest 41 degrees, the crawlway to cache2 46, 1926 m of ways, 14 edges with the two crawlways, gate at (59, -16, 48). An earlier map had three pairs of ways running into each other; use this one. Size 400 x 230 x 400, seed 14251. Tunnel `{ form: 'flat', wide: 1.45, high: .62 }`.
```
nodes: start -170,52,-96 r19 | plan -98,54,-65 [36,28,34] hub | table 0,-22,0 [64,52,60] hub
 a -126,-44,42 [36,28,36] | b 79,28,-76 [38,32,36] | c 126,-30,-27 [34,30,34] | w1 -48,-54,110 r21 well | cache -91,61,-161 r14 | cache2 165,47,40 r14
 warden 92,-14,106 [58,50,56] | exit -34,68,158 r20
edges (radius, bow): start-plan 11,-24 | plan-table 13,42 | plan-a 10,54 | plan-b 10,-28 | table-a 11,-15 | table-b 11,33 | table-c 11,-10 | b-c 10,-24 | a-w1 9,32 | w1-table 9,5 | table-warden 13,-13 gate | warden-exit 11,28 exit
shapes: table box, warden box with form { name: 'plain', mine: true }, the others plain
```
The way from the plan comes out at (-49, 0, 8) and looks at the model, 21 degrees off its middle, from 67 m. The way home (warden, table, plan, start) is about 400 m.

### The spec
```
rank 7.5, owe 145, sites ['tilt','siege','model'], siteOpts [null, { ring: 'pages' }, { far: true }], captain 'bellwether'
cast: turncoat 1.4, winder 1, cantor 1.3, gong 1, burr 1.8, gleaner 1, toller .9, mote 2.4; one poppet at the model, outside the budget
gifts ['burningglass','well-core'], voices [null, null, 'handful'], vows ['wisps'], ['whole', 130], ['warden', 180]
palette: rockA [.12,.078,.046] rockB [.50,.37,.235] rockC [.21,.118,.06] cut [1,.82,.5] glow [1,.80,.16] glow2 [.12,.38,1] fog [.060,.050,.040] fogDensity .0018 amb [.070,.060,.050] vein 0 mats pale strata pale; lamp [1,.90,.72] threat [.72,.10,1]
```
`owe`: the great rooms lie 120 to 140 m from the table, and today a far room is filled with its machines only from 95 m on (checked). Without it the comets fall into empty rooms.

### The likeness
**Mesh** (`world/likeness-mesh.js`, `likenessOf(field, level, step, rest) -> geometry`). A surface-net over every third voxel of the hollow's own rock, wound to face the air, made once while loading, in slices of 4 ms. Measured on this map: 27 700 triangles in 125 to 480 ms; every fourth voxel on low, 15 600.
- **Cut open.** Uncut it is a heap of blind balls (seen). Each vertex carries `aCut`, above which nothing is drawn: centre of its room + .30 of the half height, the Table's own room -.35, a passage 1.5 m over its line taken at the nearest point **on the segment**. Over the last 10 m before a room the two heights are blended, and triangles that cross the cut are split on the page: with a jump between neighbours the rims come out as saw teeth (seen twice).
- Inside in the colour of the room with a dark line every 4 great metres, outside bare card, a pale rim 1.6 great metres thick. Nearer than 1.6 m to the camera it dissolves.
- The room the camera is in loses its cut within .3 s.
- **Colours**, the same in the model and as `rockB` in the great room, so the model is the map: start (.46,.33,.20) plan (.045,.15,.42) a (.60,.24,.12) b (.62,.36,.36) c (.12,.36,.34) w1 (.34,.20,.46) cache (.36,.40,.45) cache2 (.62,.60,.54) warden (.045,.25,.16) exit (.62,.34,.18), table (.50,.37,.20). A room you have not been in is bare card, and takes its colour with a wash that runs down its walls when you enter it.

**Place.** s = 1/7, C = (0, -46, 0); `small = C + s * great`. Table top at y -59, 66 x 66 m, solid, legs to the floor at -74. The model itself is not solid.
**What moves on it:** you, **a small ship of light with a wake 3 m long**, always the brightest thing on the table; machines as red pins (awake) and grey pins (asleep), also in rooms you have not entered; bells, gate, the pointer of the goal; the pins of light on the table's rim. All instanced, 5 draws.
**Eleven toys,** one in each small room, one merged mesh of 5k triangles, one draw: a lid on a matchstick, a slip of blue paper, a tray with a bead, a castle that rises when the great one rises, a piece of puzzle, a glass with a brush, a spyglass, a scrap of newspaper, a parcel, a jointed figure asleep in the pose of the great one, and in the middle a table with a crumb of light on it. This replaces a model in the model.

**The room round it** (seen, and it decides the picture): with brown walls the model drowned. Walls painted **dark blue-green, smooth**: rockA (.018,.042,.046) rockB (.050,.105,.110) rockC (.028,.060,.064), `own 1`, on them **pale chalk outlines of tools that have been taken down**, each as large as a house, with its hook: saw, set square, scissors, brush. `amb (.034,.044,.050)`, `fog (.022,.032,.036)`, `exposure 1.5`, `haze .2`. One warm lamp at (0, 6, 0), (1,.88,.70), 1500, radius 62: a cone on the table and nowhere else. 99 draws and 297k triangles on entering, before the dress.
**The paper sky.** A sheet, radius 42, at y 27, crossed laths every 13 m, emissive 1.15 to 1.5 and no brighter. The room's carve is `{ k: 'cap', a: [0,30,0], b: [0,38,0], ra: 44, rb: 44, blend: 3 }`; no way comes nearer than 39 m to it (checked). Set lower, the dome opens only 20 m of it (seen). Your shadow is an outline of six simple shapes in the sheet's own shader, sharp when you are low, soft when high. No great ship in a shaft: tried three times, it drowns.

### What you do with it
**Strike: the comet.** Eleven targets of kind `prop`, one a small room, radius .9 of its mean. The shot marches on through the field to the first rock behind the cut. 43 of 44 trial shots fell into the room aimed at.
- **Three pins of light** on the table's rim (four on the easiest setting). A strike takes one, a heavy weapon two. One comes back every 6 s, at least .5 s between two. None left: a dry tick and a scorch.
- **In the great room:** a ring on the floor at once, .8 s of fall (1.1 when you are in it), harm **60 in the middle, 26 at 12 m**; heavy 105 in 15 m. While it lands `G.enemies.rouse` is .15, so it does not wake a room. It counts as yours. It leans to a machine within 8 m of its line.
- **The answer has to be seen.** The first strike of a flight also throws a small comet through the paper sky, 25 m in front of you, into the floor. After that every strike answers in three places: a flash and a curl of smoke in the small room, a blow heard from the direction of the great one, and a grey pin that goes out.
- In a room nobody has entered comets never kill more than 60 % of what sleeps there: the last ones sit under paper cups on the model, and the cap is reckoned before the blow, not after it.
- On your own room: 8 to the ship at most, never the last hull. No bell, gate or warden can be struck.

**Going in.** Fly slower than 8 m/s inside a small room you have visited: a thin ring closes for .9 s, then **1.8 s in which the walls grow round you**, the hum an octave lower, and you are in the great one, same view, same heading. Any push of the stick before the end undoes it. Free air is made sure of, bells pushed aside, never through a shut gate, not while a trouble or warden holds you, 6 s before it can happen again. Reduced motion: a slow fade. The autopilot never uses it. This is the picture people will tell each other about. It is not cut.

**The Poppet** sits on a thread reel at the table and holds the small ship on rose strings (Machines). It tugs you **only while you are in the Table's room**, at most six times in a flight, the first time slowly and harmlessly.

**The first minute.** You begin under the lid of a box held open by a pencil 40 m long. Beside your way, on a cotton reel, stands a small lid propped on a small pencil. A shot, or simply coming within 7 m, knocks it out: the small lid springs open, and the great one swings up over your head with light behind it. Whoever does nothing sees it after 9 s.

| Room | One picture |
|---|---|
| start | **The Propped Lid.** As above. Lid 38 x 38 m on a hinge, teeth marks in the pencil |
| plan | **The Blueprint.** A blue sheet 62 x 44 m, curling at two corners, the hollow drawn on it in white from `level.edges`. The way you have flown draws itself in gold. Brass dividers 30 m tall walk across it, a step every 4 s |
| table | **The Table.** Above. Glue pot, steel ruler, scissors, thread reel, each as large as a house |
| a | **The Marble Tray.** A round tin tray with a glass marble as large as a house. `tilt` |
| b | **The Pop-up Book.** A book lies open and a paper castle stands up out of it as you come. `siege`: with each of its three stations a page turns, castle, forest, ship. The walls fold by distance and never onto you |
| c | **The Last Piece.** A jigsaw of the evening sky, sixty metres high, one hole in it. `model`, far. When it sings, the last piece swings in and shuts, and the picture lights: the moon, with a small ship |
| w1 | **The Paint Water.** A glass with brushes tall as pines, violet turning into yellow. Well: a pan of colour |
| cache | **The Wrong End of the Telescope.** You are inside a brass spyglass. At its far end, tiny and sharp, the whole hollow. The loose lens is the Burning glass |
| cache2 | **The Unfinished Corner.** Chicken wire and wet newspaper, not yet painted. The print is strokes, no letters |
| warden | **The Cutting Mat.** Green ground, white grid of 8 m, a steel rule along the wall, one hard lamp |
| exit (vault) | **The Parcel.** You are inside brown paper and string. One stamp-shaped window, and outside it is evening. Somebody meant to send it to somebody |

Passages: two sheets of card, steps of 5 m, ply lines, edges burnt by the cutter, curls of shavings. No moss, crystal or drip. **Chime family `table`:** forty discs of card on a brass pin, crooked asleep, in line with light between them when it sings. Gate: four flaps of a box. Tune: a slow waltz for music box and plucked paper, the second line the first seven times slower.

### The warden: The Lay Figure (`layfigure`)
*It has no face. It has been waiting to be told how to stand.* A painter's jointed figure of pale wood, 34 m tall. In the middle of the mat a round table, on it the same figure, 8.5 m, in the same pose. **The small one always moves first**: it tells you what the great one will do, and what you do to the small one happens to the great one. Both in one view (seen).
**Floor:** flat, 47 m under the chamber's middle, 41 in a Fathom. The warden measures it at 12 points round its ring (r 26, Fathom 20) and shrinks the ring until 5 m of air stand everywhere. Table top 30 m under the middle. Collision: 9 capsules, one cylinder; the small figure is not solid. 9 draws, 60k triangles; the great hand 2 draws, 12k. Shots at the great wood count .12, and after 12 s of it: `It is only wood`.

**1. The joints,** 4 x 8 s of fire. Four gold pins in the small figure, elbows and knees, radius 1.3. Break one: the small limb clicks onto the table, .9 s later the great one comes down like a tree, 20 where its shadow lay. A lost arm cannot sweep, a lost leg cannot stamp.
| Blow | The small one shows | The great one | Way out |
|---|---|---|---|
| Sweep | draws its arm back, 1.3 s, a threat arc in the air | an arm through 150 degrees, 18 | over or under |
| Pins | takes a pin from its cushion, .9 s | three pins 12 m long along three lines, 14; they stay 5 s as cover | between the lines |
| Stamp | lifts a foot, 1.0 s | a ring over the mat, 3 m high, 12 | higher than 3 m |
| Guard | bends over itself, 1.0 s | a hand over the small table for 3.5 s | **the elbow of that arm is bare in the great one, x1.6** |

1.7 s between two blows, 2.2 on Unhurried.

**2. The hand,** 2 x 17 s. It pegs its limbs on in the wrong places. Now a small ship of light hangs beside the small table: you. The small hand reaches for it, 1.4 s; five shadows stand round you, five fingers close to 4 m in .5 s, 20 and thrown. **The side of the thumb is open and gold, and always lies within 60 degrees of where you look.** The first reach comes from ahead and does no harm. After each one the small wrist is bare for 2.4 s. 5 s worth of fire into the wrist while it reaches makes it let go.

**3. The greatest,** 50 s. The figure stands still and lifts its head. The ceiling is paper too, dark until now. A light comes on behind it, and on it falls the shadow of a head and a hand, 130 m of figure, in the same pose. There is one more. **Now the great one is the small one:** in its chest a gold peg, radius 3.2, and every hit is seen twice, on the peg and as a crack of light above.
- **Press:** a finger 22 m long comes down through the paper. The small figure points down 1.4 s before, a ring lies round you, still for the last .5 s, 24. It sticks for 3 s, arms open: x1.5 on the peg.
- **Flick:** 1.2 s, the great figure slides along a lane 12 m wide, 18, and lies for 2 s: x1.5.
- **Lamp:** a round of light, r 14, follows you at 9 m/s for 5 s, 8 a second after .6 s in it. The shadow of the figure is safe.

Otherwise its arms cross in front by turns, x.6, never shut. After every third blow 4 s of nothing. **End:** the peg springs out, the great one sits down and puts its head on its arms, then the small one, then the shadow. The lamp goes out. `It may rest now`. The third phase is never cut.
**Bot:** the gold parts are ordinary targets; for Reach the warden gives a `goal` 9 m out at the thumb's side. In a Fathom it brings table, small ship and paper itself and asks nothing of `G.likeness`.

### The way home: `lid`
The hollow is being put away. The pencil of the first room breaks, far off, and the lid comes down. The ordinary fall with its ordinary clock, tide and harm; `D.tideShown = false`. Behind you a straight wall of dark, 60 x 60 m, soft at the edge, and in it one bright yellow slit that grows narrower; card walls fold flat behind it. In front of you the great lid hangs over the first room, 62 degrees open, then 40, then 20, by the clock. You leave under it with a bang behind you.

---
## Weapons (4)
Keys go by position, so the order is fixed: lamps 10 `burningglass` (key 3), 11 `elsewhere` (key 4); heavies 10 `handful` (key 7), 11 `silhouette` (key 8). The rack holds three a key and is now full. Each makes `G.noise` as a weapon of its kind, except the lens, which is silent.

- **Burning glass** `burningglass`, 18 light a lens. *Hang a lens. It burns on the side away from the light, and goes on when you have gone.* Hold: a lens 3 m wide flies out to 30 m; let go: it hangs for 20 s. One at a time, the old one folds and gives 6 light back. The burning point lies up to 14 m behind it, seen from the light; **when you hang it, it is placed so that the point falls on what you aim at**.
  | Light, strongest wins | The point | Heat a second |
  |---|---|---|
  | A shaft of daylight it hangs in | along the shaft, leaning up to 40 degrees to the nearest machine within 22 m | 90 |
  | A glow-lamp within 30 m | straight through | 55 |
  | Your headlight, looking at the lens within 25 degrees and 45 m | straight through: you swing it by flying round | 65 |

  Within 2.5 m full, 4 m half, through any armour. **Pulse bolts that pass the lens gather into one bolt that strikes the point 1.5 times as hard**, and the first one does so with a chime of glass: shooting through it is the lesson. Look: three white rays to the rim, a pale cone to a white point (1.6 bright, 1.2 m, no more). Rock is scorched, never carved. Reticle: the ring at its true size, beyond it a sun, hollow where no light is.
- **Elsewhere** `elsewhere`, 9 light a second. *Hold, and they hunt a voice where you look.* A lantern of light and lines stands 12 to 55 m away and follows your aim at 40 m/s. Every machine within 60 m of it, and not closer than 14 m to you, turns to it and shoots at it. Their strays lean to the nearest machine within 40 degrees and 60 m at 2 rad/s and do 3 times the harm. Tried: without the lean they almost never hit each other, with it six machines lost 80 to 189 of 486 in 12 s and the ship was hit once at most. It speaks into `G.noise` every .5 s: Harkers come, ears turn, the House is painted at the far end of a room. Wardens know your voice, their helpers do not. Who is fooled wears a pale green tick. Useless against one alone.
- **Handful** `handful`, three in hand, one back every 10 s. *Tear a piece out of the place you are in, and throw it.* First press: a piece breaks from the rock you look at (60 m) and flies to two brass hands under the nose; it stops the next shot from in front. Second press: 95 m/s, 40 for a direct hit, and what the table says. The name of the piece stands under the reticle.

  | Hollow | Piece | What it does |
  |---|---|---|
  | geode | Amethyst | 7 splinters of 16 that glance off once |
  | nave | Deep water | a wave throws all within 12 m to the walls, 40 % slower for 4 s |
  | kiln | Melt | a pool 6 m wide for 8 s, 45 a second |
  | rime | Ice | in a block for 3 s, the next blow counts double |
  | heart | The dark | all within 14 m lose you for 5 s |
  | orrery | Wheel | rolls along the ground through up to four, 55 each |
  | garden | Seed pod | vines hold up to three for 4 s |
  | shatter | Glass root | sticks; lightning finds it three times, 60 within 9 m |
  | stair | Black mirror | a pane 5 m wide for 8 s: shots go back to who sent them |
  | firstbell | Stars | five, each falls on a machine of its own, 35 |
  | almanac | The season | winter ice, spring three buds of light for you, summer melt, autumn a gust |
  | nightline | Rail | through all in a line, 70 each, nails the last one for 3 s |
  | table | A piece of the model | a pebble that grows in flight to a boulder of 9 m, 140, then cover for 6 s |
  | covered | Dust sheet | over one machine: it cannot see or strike for 5 s |

  One table file, five or six lines a piece. In Fathoms by the base (`level.id`).
- **Silhouette** `silhouette`, 1 of 6, starts with 3. *Nail its shadow to the wall, and strike the shadow.* A black nail goes through the machine (12) into the rock up to 60 m behind it. For 14 s a pale patch with its black outline is there, 1.9 times its size on average (502 lines tried in the Orrery), 2.5 to 8 m. What strikes the shadow strikes the machine 1.6 times as hard, past armour, wherever it is. **The shadow stays while the machine runs.** Carving the rock under it tears it loose: 90. Four at most. No rock behind: the nail comes back. The outline stands on the wall before you fire. If the outline on uneven rock fails, a disc .5 m before the wall.

**Autopilot:** lens in a shaft within 40 m or 14 m before the target, then the Pulse; voice with three awake within 50 m, 4 s; Handful whenever full, on the nearest of two; nail when a wall is within 40 m behind a quick or armoured one.

**Second natures for the four weapons of 1.4,** which have none: Drawstring **Slipknot** (each further turn draws tighter: 70, 130, 200), Parasol **Standing bloom** (stays open where you let go, 5 s, then throws what it caught), Couplet **Triplet** (a third bead), Kinsong **Passing on** (hands the song to the next one, 15 s, once). From the third chime of the second verses of I, II, III, IV, in that order, where today nothing is given; each learned one brings its weapon. The new four have none in 1.5.

## Machines (5 and a captain)
| Machine | hp, cost, token | Idea | Tell | Counter |
|---|---|---|---|---|
| **Poppet** `poppet`: a cuff with four ringed fingers, under it a doll of your ship on rose strings | 70, 2.6, 1 | It tugs the doll and you go with it, 9 m in .5 s (6 on the easiest and Unhurried), never into rock (the end is tested first). Shoot the doll and you are hurt | the doll is drawn aside for 1.2 s, a rose thread runs across your canopy to that side | hit the hand. Slip against the pull and a string snaps; at four its hand hangs open, x3 |
| **Drape** `drape`: a sheet with four lead weights | 45, 1.8, .5 | It falls on **whatever made the last noise**. On you: cloth over the upper two thirds of the view, 1.2 s. On a machine: that one stands blind for 8 s, x1.5 | it unfolds above its goal for 1 s, its shadow is there first | be quiet, or slip, boost. Weights 12 each, two gone and it flutters down |
| **Snuffer** `snuffer`: narrow, hooded, a pole with a brass cone | 105, 2.8, 1 | It goes to lights: glow-lamp, lens, else yours. Your headlight **sinks to a third and goes blue** for 4 s. The room's own lamps are never touched. In the House it leaves a grey trail through your colours | the cone rises for 1.4 s, then sinks over the canopy | a glow-lamp behind it: it bends to it, back open, x2, 2.5 s. Or strike the cone, 30 |
| **Turncoat** `turncoat`: a coat without a wearer, three hems | 3 x 60 + 25, 3, 1 | The coat you shoot off has taught the next one: shots of that kind slide off. It fades in 8 s, a tenth always goes through. Throws two buttons, 9 | the hem takes the colour of what strikes it, before the coat falls | change weapons, or its open front while the buttons fly |
| **Ragpicker** `ragpicker`, captain: a coat-rack on one great wheel, a lantern on a stick, four hooks | core 170, 6, 1.5 | **It wears what you broke** | below | below |

**The Ragpicker.** Every machine you break leaves a **heap** on the floor, tinted, with a glint; every fifth mote too; twelve at most. When one chime has sung and five lie about, a cracked hand bell is heard, and it comes by the way furthest from you. It rolls from heap to heap at 14 m/s, bends 2.5 s at each and hangs the piece on, the real body at three quarters (seen; hang the large piece to the side), until it wears four. **Fly over a heap and it is yours (5 light), shoot it and it is dust: you decide what it will wear.**
| Trade | From | Does | Tell |
|---|---|---|---|
| Lance | shrike, stalk, twin, fulgur, harker, weaver | one straight lance, 18 | leans and draws its line, 1.1 s |
| Hoop | cantor, chorister, canticle, toller, winder | a ring that opens at 16 m/s, 14 | opens and glows, .9 s |
| Mines | thurible, sower, reliquary, swell, gleaner | three hanging mines ahead of you | swings back |
| Plate | gong, mirror, lithic, watcher, turncoat | turns shots from its side, 50 degrees a second | the large one |
| Swarm | mote, tick, skein, burr and all others | up to 3 motes every 9 s | rattles |

One attack at a time, 2.2 s apart. Each piece is a target (95, plate 130); broken, it falls as a heap and the Ragpicker **stops everything to pick it up**, 2 s, back open, x2. With two or more pieces on, the core takes a quarter. After 90 s it no longer picks up. Beaten: the sack opens, 6 shards, 1 light, 1 heavy, and the bell rolls away. If you broke fewer than five, it comes after the second chime with a mote's and a cantor's piece of its own.

**Where.** Table and House as in their casts. Fathoms: one new machine as a guest from depth 3 on (`plus`, 1.2); the Ragpicker where `depth % 4 === 1`, from the second depth on, there with two pieces at most. The night: any of them, the Ragpicker in the third descent. HARSH: poppet, snuffer, ragpicker.

## Troubles (5, each one file with `goal text hit update retry dispose bot`, all dealt in Fathoms)
Slow help everywhere: noticeable after 15 s, done by itself by 65 s, none over 80. They call `G.peace.claim(site)` while holding still means something to them.

- **Tilting chime** `tilt`. *Tip the small tray and the great one follows.* A tray r 18 (13 where there is no room), 17 m under the bell, a glass marble r 2.6, three cups at .58 of the radius. On a stand 14 m in front, off the line, the same tray, r 2, with four gold pads. Shoot a pad: 13 degrees to that side for 1.6 s, 3.4 m/s2, friction .30, the rim throws back 40 %. In a cup when within 2.6 m and slower than 7.5 m/s. **All pads look alike for the first 12 s without a cup, then the helpful one is a little brighter.** After the first cup three Burrs climb on the tray and the marble rolls over them, 70 each. In the Table one Burr tips the great tray as you come in, and the small one goes with it. Help: from 14 s it leans by itself to the nearest cup, which grows from 2.6 to 4.6 m. Simulated: nobody shoots 63 s, at random 46, with an eye on it 15.
- **Three gramophones** `parlour`. *Cover them.* Three horn gramophones as tall as the room allows (r 2.6 horns), 9 to 14 m round the chime at three heights, each playing one phrase of the same tune, a ring of 12 m every 2.4 s in red, blue, yellow, and they keep it awake. Three dust sheets lie over chairs, a gold tassel at a corner. Fly past one within 4 m and it hangs on behind you; fly within 5 m over a horn and it falls there: the phrase is muffled, winds down, its colour goes. Over 34 m/s for .5 s it slips off; it cracks at 30 as a warning. Shots at a horn make it skip a groove and count as noise. Help: from 12 s a draught carries the nearest sheet to the nearest open horn, then every 10 s.
- **Dripping chime** `drip`. *Go to the middle of the rings.* A drop every 2.6 s, its ring blue, 14 m/s, 22 m. In the middle is a tap. Come within 5 m and stay 1 s: it squeaks shut. Three taps, one after the other, 14 to 24 m from the chime. Help: after 10 s the drops come twice as fast and a blue thread runs from drop to tap, after 19 s it closes by itself.
- **Sleepless chime** `sleepless`. *Meet it at the end of its swing.* It swings 50 degrees to each side every 2.6 s, with a red ring of sound. At each end stands a pale ring 5 m wide (touch 6.5) that fills as it comes. Be in it, and the bell leans on you and gives up a third of its swing; five catches, and it hangs, one low note, quiet. In its way in the middle: thrown aside, 10. Shots make it swing 4 % wider, up to the start. After each catch the machines in the room sit down one by one. Help: each stroke loses 1 % by itself, 6 % from 20 s, 14 % from 40 s. `opts.body: 'horse'`: the bell hangs in the belly of a rocking horse, and it is the horse that rocks. Ends with `D.sing(i, { still: true })`: `The chime sleeps`.
- **Fallen chime** `model`. *The small one is the great one.* The great bell lies on the floor. 16 m from it on a stand the same room at 1:9, open in front and behind, with a small bell, a small hook with a light on it, and you as a small ship of light. Touch the small bell: it hangs under your nose, and **the great one rises behind it**, both in one view, and swings as you carry it, 80 to machines in its way. Within 1.5 m of the hook it snaps home. Strike the small one, the great one rings. Help: from 15 s the small bell rocks and the hook blinks, from 35 s it drifts to the hook, 6 s after it hangs it rings by itself.
  **`far: true`** (the Table): the bell of room c lies there, its hook trembles, **a light in the shape of a bell flies off from it to the Table**, and there you lift the small one. The clock counts from the first time you were in c or at the Table, and the bell hangs itself from 50 s on. `sing()` then pays at the ship and not at the bell.

**In Fathoms:** the two new bases stand at the **end** of the list, so depths 1 to 12 of an old seed keep their looks. New troubles come from dice of their own after the old ones (`rng(seed ^ depth * 7919 ^ 1500)`, from depth 2, chance .55, at most one new a Fathom, in place of one old). The base `table` gives rock, tunnel, tune and Handful, and its twist is left out there: at the size of a Fathom's hall the model would be a toy. The base `covered` keeps `hearing`.

---
## Another night
*Four short descents through hollows you know, a guest in each, and a morning.* A third button beside Hollows and Fathoms. The night of a date is the same night for everybody who knows the same hollows.

| | First | Second | Third | Fourth |
|---|---|---|---|---|
| Troubles | 2 | 2 | 2 | 1 |
| Rank | 2 | 4 | 6 | 7 |
| Behind the gate | two doors | two doors | two doors | the guest's warden, hull x.75, then the calm way home and the morning |
| Autopilot, seconds (18 runs) | 108 to 205 | | | 119 to 218 |

`TROUBLES = [2, 2, 2, 1]` is one line: if a person needs more than seven minutes a descent, make it `[1, 1, 1, 1]`. Opens with **three hollows kept as a short night of two descents** (the first, and the one with the warden), four from five hollows on. Checked over all paths of 800 dates: with three or four hollows two descents always deal, with five four always do.

**A hollow made short:** a chime's role in the copy of the spec becomes `hub`, its room is `still`: no machine there, its light on, moths in it. Which one sleeps on: geode a b, nave a c, kiln b c, rime a c, heart a b, orrery b c, garden b c, shatter c b, stair a b, firstbell a b, almanac c b, nightline a c. 602 to 879 m with two chimes, 458 to 658 with one.

**Troubles** are drawn from the known kinds, the first descent `chime` and one other. One slow one at most in a descent (`sleeper echo constellation align mirror pilgrim model sleepless drip parlour`). The fourth has a quick one (`chime ember siege snarl thief maypole`). A kind is dealt here only when the autopilot has finished it in a strange hollow as its single chime. Chimes left out, troubles, boons and lent weapons each draw from dice of their own, so that a later addition does not turn an old date.

**The hall of two doors.** The warden's chamber without its warden. Two upright rings of light, 6.5 m in radius, 15 m to the left and right of the middle, facing the gate, 9 m from rock. **Each is a window:** on its slow curtain the picture of where it leads, your own sketch of that hollow if you have drawn one, else one of twelve pictures that ship with the game (about 20 KB each), and in front of it the guest's bell, turning. Look at one within 12 degrees and 70 m: `The Rimed Organ` / `with the stroke` / `Gift: Long wick`. Fly through: the other closes like an eye, .9 s in its colour, and the next hollow loads with the guest's line. No menu. Behind you, at the gate, a third, dim, small one: `Go on tomorrow`. Hull mends 3 a second up to 60. Help: after 40 s `Either door is right`, after 90 s the nearer one draws a ship that holds still.
Each door also carries one boon out of the Fathoms' list, two different ones. Behind the two doors there is always one guest that changes the sky and one that brings a rule.

**Guests.** Each brings its bells (`chimeBody`), its light, two of its machines, and one rule.
| Guest | from | Rule | Machines | Morning, and one small thing in it |
|---|---|---|---|---|
| The year | almanac | exists | swell, skein | four seasons in 20 s |
| The storm | shatter | exists | fulgur, harker | low sun under black cloud, one far lightning |
| The long dark | stair | exists | gleaner, watcher | no sun, but every flower a small lamp |
| The small moons | firstbell | exists | pendle, skein | seven small moons set, each with a note |
| Ringing glass | geode | What falls leaves a crystal, 14 s, 12 at most. One hit: 26 to machines within 13 m, and every crystal within 16 m rings .22 s later | mote, cantor | violet, the grass rings in the first wind |
| Embers | kiln | Broken rock stays hot for 9 s: 9 a second to machines within 5 m, 5 to you within 2.2 m. The first room has a gap that already glows. Everybody has an Auger or Nova lent | swell, mote | paper lanterns rise from the grass |
| The stroke | orrery | Every 24 s four ticks, then all machines stand still for 3 s with a gold rim. The first blow on a still one counts double, and wakes that one | pendle, gleaner | the sun swings like a pendulum and stops once |
| Lost property | nightline | A suitcase in every room. Strike the strap: the weapon in it is yours until the next case | watcher, shrike | a lit train far off across the valley |

Garden and Nave cannot be guests (their rule is water), Rime and Heart are hosts only, the two new hollows neither, in 1.5. Never `heart` with the long dark, no long dark in the first descent. The small moons bring the First Singer only to somebody who has seen the ending, else the host's own warden. 87 pairs, all dealt over 1500 dates, the rarest 206 times. **Only pairs in the list `FLOWN` are dealt**: it starts with those that have been run, the autopilot lengthens it before the release, and a pair that fails stays out.
**The light of a guest:** `tint` = guest x host^.35, largest value 1.24 at most; `expo` .70 to 1.02, `thick` 1.25 at most, white surfaces under .8 in the finished picture. The host keeps shape, dress and great things, and its own glow in one room of three.
| | tint | glow, glow2 | motes | expo |
|---|---|---|---|---|
| glass | 1.06 .86 1.16 | .62 .36 1.0, 1.0 .72 .30 | sparks | .86 |
| embers | 1.18 .88 .70 | 1.0 .42 .14, .95 .70 .35 | embers | .80 |
| stroke | 1.10 1.0 .78 | 1.0 .74 .34, .35 .75 .80 | driven | .86 |
| cases | .86 .98 1.10 | 1.0 .80 .42, .30 .55 .75 | driven | .82 |
| dark | .82 .88 1.08 | .55 .70 1.0, .9 .85 .7 | none | .74 |
| year | with the season | | | .90 |

**Carried:** hull + 35 (at least 60), light, score, boons, heaps, three relights for the whole night. **Lent:** a dated night lends everybody the same two lamps and one heavy beside Pulse, Darts and Glow-lamp, also ones not found yet; nothing of it is written to the save. A free night has a switch for your own. When the third relight is gone: `Try this descent again`, always. Hull and lamp work of the bench does not count in a dated night.
**The morning,** 24 s, any key after 3: the valley of the ending in the light of the last guest, the four descents, the card. Eight mornings are a page in the songbook, and the title can wear any of them.
**The card:** date, four lines, the morning, score, link `?night=20261230`. No account, no ranking, no streak. The last seven dates can be flown again.

## The sketchbook and the moths
**Look at a room's great thing in peace for 2.2 s** (within 14 degrees, .8 to 2.4 of its radius, under 9 m/s, no machine awake within 70 m, no blow for 5 s, not firing, never in a warden's fight or a fall with a clock): a pencil line draws a frame round the view, and a page is kept, drawn from exactly where you were. It never stops the game and takes no key. 131 rooms have such a thing, about 153 with the new ones. Seen in two rooms: contours from distance and normals with a soft wobble, the middle 73 % of the picture (no strut is left), hatching only on the great thing, colour x1.35 and only where there is any. 640 wide, webp, 21 to 48 KB, in IndexedDB; the save keeps only the mark. If the browser empties it: `The page got wet. Look again`. One chapter in the songbook, a double page a hollow, empty frames with the name of the room.
**Paper moths,** 5 to 9 on lamps and wells. Hold still (under 3 m/s) for 2 s in peace: they settle on the struts and the dash, and in the night each mends .35 a second, 20 hull a room at most. Elsewhere they only come. They fly up 1.5 s before something wakes. One draw, 6k triangles. White and silent in the House.
Holding still means four things now: moths and pencil, going in, a trouble, and the sleeping house. **`G.peace` says who has it:** a trouble or warden first, then a small room of the likeness, then moths and pencil together.

---
## Words
Titles are shown once each. A plain name and one sentence that says what to do.

| When | Title | Sentence |
|---|---|---|
| House, start / first shot | The house is awake / Sound has colour here | Three chimes will not let it sleep. Still them. / Fire, and you will see. So will they. |
| First sheet slips / wakes | Something turned over / You woke it | Be quiet for a moment and it sleeps on. / |
| Lamp | A lamp remembers you | |
| `parlour` | They will not stop playing | Take a dust sheet by its corner and fly over a horn. |
| `drip` | Something is dripping | Go to the middle of the rings and hold still. |
| `sleepless` | It cannot sleep | Meet it at the end of its swing, where the pale ring fills. |
| 1st, 2nd, 3rd stilled | The red is back / The blue is back / The yellow is back | Its last note stays in the walls. / One chime is still awake. / She has heard you. |
| Telephone | It is for you | Everybody heard that. |
| Housekeeper 1, 2, 3 | The Housekeeper / She is under there / She covers the bells | Ring a bell: colour is what you can hurt. / Make a ring and strike what blushes. / Keep three of them ringing. |
| Home | Quiet now | Everything is uncovered. Try not to wake it. |
| The small lid | What is done to the small one is done to the great one | |
| The Table | A small hollow stands in the hollow | The small light is you. |
| First strike / no pin | It fell in the great one / Wait for a pin of light | Shoot into a small room. / |
| Small room | Hold still to go in / You have not been there yet | |
| `tilt` / a cup | Tip the small tray / One note is home | Roll the marble into the three cups. / |
| b | Shoot into the small castle | Help falls from the sky. |
| `model`, near / far | The small one is the great one / The bell has fallen | Take the small bell and hang it on its hook. / Lift the small one, on the great table. |
| Lay Figure 1, 2, 3 | The Lay Figure / It has put itself together wrong / There is one more | It shows you first, in small. / Mind the small hand. The thumb side is open. / The great one is the small one now. |
| Fire on the great one | It is only wood | Look at the small one. |
| Fall / out | It is being put away / The lid is shut | Out, before the lid comes down. / You are on the outside. |
| Heap / Ragpicker / it bends | Something is left of it / The Ragpicker is here / It is bent over | Fly over it, or leave it for somebody else. / It wears what you broke. Get to the heaps first. / Strike its back. |
| Poppet, Drape | The small one is you / It falls on the loudest | Hit the hand and not the doll. / Be quiet, and it takes one of them. |
| Snuffer, Turncoat | It puts lights out / The next coat has learned that | Throw a lamp behind it. / Change your weapon. |
| Burning glass | Burning glass | Hold to send a lens out, let go to hang it. Then shoot through it. |
| Elsewhere | Elsewhere | Hold it, and they hunt a voice where you look. |
| Handful | Handful | Press to tear a piece from the rock. Press again to throw it. |
| Silhouette | Silhouette | Shoot a machine with a wall behind it. Then hit the shadow. |
| Night, gate / doors | No warden tonight. Two doors. / Fly through one | |
| Night, guests | The year / The storm / The long dark / The small moons | The seasons turn while you fly / Lightning marks its place first / Bring your own light / Shots bend round a moon |
| | Ringing glass / Embers / The stroke / Lost property | What falls leaves a crystal. Strike it / Broken rock stays hot. Lead them through it / When the ticking ends, they stand still / Strike a strap: it is yours till the next |
| Out of light | The night was longer than your light | |
| Page | You looked long enough. It is in the sketchbook | |

Title screen: `Another night`, note `Four short descents, and a morning`; before three hollows are kept `Opens when three hollows are kept`. Its page: `Begin` / `Go on with this night`, `A night of my own`, `Seven nights back`, `Mornings kept: 3 of 8`, `Lent until morning: Prism, Arc, Nova`, `Tonight is dealt from the hollows you know. There are more.` Loading: `First of four` to `Last of four`. End: `Copy this night`, `Another one`, `Back to the title`. Hollows page: four doors in its side. Credits: `There are no model files, and the only pictures are sketches the game drew of itself.`

---
## Hooks, all built in the groundwork
Each is a no-op where nobody uses it. **No old hollow, weapon, machine, seed or save changes by one of them**: the check is a run of the twelve hollows with the same seeds before and after.

**Run and maps**
1. `main.js`: modules `hear` (after `fx`), `peace` (after `slip`), `guests` (after `enemies`), `night` (after `boons`), `moths` (after `props`), `sketch` (after `finale`, updated after the picture is drawn). Mode `night`: `nightSpec(opts.seed, opts.path, opts.known)`. `enemies.update(dt * (G.guests.pace ?? 1))`. **Not `G.calm`: that name is a counter of `main.js`** (checked).
2. New spec keys, all optional, all left out of `fathomSpec`'s spread: `owe`, `lines`, `hush`, `noPatrol`, `doors`, `still: [node]`, `wardenHull`, `home: 'tiptoe' | 'lid'`.
3. `director.js`: `say(k)` reads `level.spec.lines?.[k] || LINES[k]`. `settleIn` uses `spec.owe ?? 95`. Patrols only without `noPatrol`, and never while `D.atDoors`. (Not a flag called `quiet`: two twists have a function of that name.) `D.sing(i, { still, far })`: `still` gives the soft note and `The chime sleeps`; `far` pays, drops the gift and sets the checkpoint at the ship. `hush` leaves out bloom, shock and both waves. `D.calm = ['ride','tiptoe'].includes(home)`; music `silence` for `tiptoe`. COST: poppet 2.6, drape 1.8, snuffer 2.8, turncoat 3, ragpicker 6.
4. **The night has no phase of its own.** `D.phase` stays `gate`, and where the gate branch would start the warden it tests `spec.doors` and sets `D.atDoors = true`, emits `doors-open`. About 25 files compare phases, and none has to learn a new one. `G.night.leave(door)` ends the descent. `settle` writes `P.fathom` for every mode but the campaign today: for `night` it calls `G.night.keep(D.result)` and nothing else. The loop that hands out the pilot's own weapons is skipped in a dated night. `level-done` goes to `G.night.after(D.result)`.
5. `verses.js`: `voices: v.voices || [null, null, null]`, and rows I to IV get `voices: [null, null, 'temper:drawstring' | 'temper:parasol' | 'temper:couplet' | 'temper:kinsong']`. `evenings.js`: `evening(spec, E = EVENINGS[spec.id])`.
6. `levels.js`: BASES + `covered`, `table` at the end; the new kinds from their own dice; `captain` and `plus` as above. `levels-asides.js`: both specs.
7. `sites/kit2.js`: `freeStand(G, level, node, r, { lane = 7, drop = 30 }) -> { pos, yaw } | null`, the free floor for trays, stands, taps, horns and suitcases.
8. `rooms.js`: `G.rooms.shafts = [{ a, dir, len, r0, r1, zone }]`. `props.js`, `props-set.js`: `leanChime(i, angle, axis, pivotY = 8)`, `chimeTargets[i].pos` moves body, light, target and collider already (checked). `player.js`: `place(pos, dir, { keep: true })` keeps the speed.
9. `peace.js`: `G.peace = { owner, claim(who, rank), release(who), still(seconds), calm }`: `still` is true for `owner` alone once the ship has been under 3 m/s for so long; `calm` is true with no machine awake within 60 m, no blow for 5 s, no warden, no fall with a clock.

**Fight**
10. `weapons.js`: definitions at index 10 and 11 as above. `kit.eachBolt(f)` over the living Pulse bolts. `hitFoe`: `isFoe(t) && t !== s.from` (today a stray strikes the one that fired it). `lean: [angle, rate]` on a shot. `regrow: seconds` on a heavy.
11. `enemies.js`: `standIn = e.friend?.P || this.lure?.(e) || null`, `e.lured`; harm x3, `friend` and `lean` for shots of the lured. `this.rouse ?? .5` in `wake`. `e.fixed`: one that does not move, is not counted and is never dealt. `struck` passes `kind` for the Turncoat as it does.
12. `bot.js`: `plan.look`, night doors (`(seed >> step) & 1`), the four weapons.
13. `tempers-c.js`: the four second natures.

**Screens and save**
14. `core/save.js`: `progress.night = { kept: 0, mornings: {}, days: {}, now: null }`, `days[date] = [score, path, guest, relights]`, the last 60; `progress.pages = {}`; both through `mend`. Unknown keys survive already.
15. `hud.js`: `G.hud.sign({ name, guest, line, gift })`, `G.hud.pencil(0..1)`, `G.hud.corner(canvas, seconds)`.
16. `lore.js`, `emblem.js`, `doors.js`, `songbook.js`, `vows.js` (`softly`: rooms left with every sleeper covered), `ending.js`, `rack.js`.

**Sound**
17. `hear.js`: `ring`, `sink` (set by the twist), `wipe(pos, r)`. `bank.js` LIKE and `mixer.js` RULE for all 75 names: a name without a rule is silent (checked). Two tunes.

Stubs that load for every file named below stand on the first day, so that nobody waits: rooms of plain rock with their names, sites that sing after a hit, wardens of a plain kind, machines that are motes.

---
## Mends of 1.4
| Weak point | Mend, and how it is known to be done |
|---|---|
| Rock over the roof of the Kiosk and in the arch of the Mail Van | Kiosk: a carve `cap` from (0,6,0) to (0,13,0), r 13, in the dress, and a second one over its far corner, (11.6,5.5,.8) r 6.2 to (11.2,10,.8) r 5.6, blend 2: with the first alone rock stayed there. Mail Van: its box from (0,.8,0) half 8.3 to (0,2.0,0) half 9.6, zone height 7.8 to 9.4. Measured at 24 points over each roof with `world.sd`: .4 m of air at least; both rooms looked at from their door |
| The autopilot of `shunt` stands on the bell | A place counts only if it is 9 m or more from the bell and 5 m from the track; the last resort is above the far side of the ring at (R + 9, 5), not above the middle. Ten runs |
| `align`: the line of text flickers at the right place | Two thresholds for each state: `This is the place` on at .93, off at .86; `Hold still` on at .02, off after .5 s without; no line stands for less than .8 s |
| `align`: help comes late for the second and third picture | `helpT` starts at 24 for them (today 0), and for whoever needed help with the last one at 52 or later, by how late the help came; the first is unchanged. Somebody who does nothing, measured in the Almanac: 107 s, then 25, then 31 |
| Tally on small screens | 10 px at least between heading, ranks, figures and buttons, buttons 44 px, nothing over anything. 360 x 740, 390 x 844, 740 x 360, 844 x 390 |
| `The Lantern is flying itself` lies on the weapon row | `.demo` above the row (`bottom: max(112px, 21vh)`), away while a title or card is up |
| Leaves in your face on the ride home | Leaves, wreaths and wind of `ride.js` and of the Waiting Leaves shrink to nothing between 6 and 3 m from the eye; nothing of them crosses the middle third of the view within 5 m |
| The cockpit goes white when the lens is exactly at the water line in II | The camera never stands within .28 m of the surface: it is put to the side it came from (`player.camera`, after everything else), and the water's sheet fades within .4 m of the eye. Half of the white was foam drawn on the dash: foam now begins about 2 m from the eye. Fly slowly through it twenty times |

---
## Sounds
75 names; their prompts and lengths are in `sfx-list.json`. Everything else borrows: crystals `glass-crack` and `sunder-bell`, the stroke `esc-tick` and `esc-strike`, thrown stones `sling-throw`, melt `lava-bubble`, vines `gard-lash`, a broken string `string-cut`, the box gate `gate-open`, a page `glass-turn`, an empty pin `empty`.
No new sound may be the only tell of anything.

## Comfort, hands, qualities
- **Difficulty 0 to 2:** tells x1.25, 1, .85; pins of light 4, 3, 3; never two blows of a warden at once on 0. **Paces:** all tells in seconds of the hollow; Unhurried x1.25 on wardens' tells.
- **Touch:** nothing needs more than flying and firing. Pads of `tilt` 1.1 m at 9 m, rings 6.5 m. Cards never under a thumb.
- **Pads:** everything by the sticks and two triggers; the rack as it is.
- **Reduced flashes:** rings and fronts at 40 %, no white on going in, no lightning in the morning, seasons 40 s. **Reduced motion:** the camera is never moved by a rule: going in fades, the Poppet moves you half as far.
- **Low:** the model at every fourth voxel, 24 pins, three rings, moths half. Under 400k in every new room.

## Budgets
190 draws and 700k triangles in any view at medium, new rooms aim for 150 and 450k, low under 400k. Likeness 9 draws, 41k. Lay Figure 11 and 72k. Housekeeper 6 and 40k. Cloth, lamps and door lines of the House 6 and 60k. Each machine 2 draws, the Ragpicker 2 and what it wears (kinds are built anyway). Weapons 2 while in use. Each trouble 5 draws, 14k. Doors 4. Nothing solid within 7 m of a flight line; sheets, paper and strings are never solid. Files: about 75 new ones; the site has a limit of 20,000.

---
## Order of work
**Stage 1, groundwork: five agents, separate files, everything shared.** 1 run, maps, lists, stubs. 2 fight hooks and second natures. 3 screens, words, save, sketchbook. 4 the night, whole. 5 sound, the ink, the mends. Then together: twelve old hollows as before, both new ones flown through as plain rock, one whole night, check scripts green. **After this nobody touches a shared file**; wishes go into the report and the lead merges them.

**First proofs, in this order,** because everything else leans on them: an ink room within the limits; the Table's room with the new cut and a comet that lands; both figures on a flat floor in one view; a night of four descents.

**Stage 2, building: eight agents, separate files.** 1 likeness, fallen chime, lid. 2 rooms of the Table. 3 Lay Figure, cutting mat, tilt. 4 rooms of the House. 5 sheets, lamps, way home, Housekeeper. 6 three troubles of the House with their rooms. 7 weapons. 8 machines.

**Stage 3, together.** Words, casts and rules merged. Autopilot over 14 hollows, 10 second verses, 20 Fathoms, 12 whole nights and every pair of `FLOWN`, three difficulties; a slow pilot (Unhurried, no boost) in both new hollows; a pilot who flies only to the mark and never shoots, through every new trouble; twelve views a room for draws and triangles; every new screen at the four phone sizes; an old save of 1.4; balance; an adversarial review.

**Balance to reach,** ten runs each: Pulse with a lens 1.25 to 1.4 of the Pulse alone, on gong, mirror, watcher. Elsewhere on six machines 25 to 45 % of their strength in 11 s, two hits on the ship at most. One Handful 60 % of a Nova at most. Pulse on a shadow 1.4 to 1.7. 500 tugs of the Poppet, never in rock.

**Publishing.** Files under `games/` need the games Worker deployed for the same commit within minutes, or every later build of the whole site fails (AGENTS.md). Push only when that deploy can follow.

**Done when** one screenshot per new room lets somebody who has not read this name it from the tables, in the House also from the ink picture; every weapon, trouble, machine and twist is understood by a tester with the titles switched off; the autopilot finishes everything; no old hollow, weapon or save behaves differently.

**If time runs short, cut in this order:** the Turncoat's buttons (it rams); the dividers' walk and the piano's keys; the Snuffer's grey trail; the Silhouette's outline (a disc then); the small thing in each morning (its light stays); the moths; the sketch pages (the doors then show the twelve pictures); the Turncoat; the fourth descent. **Never cut:** the cut model with the small ship, comets that are seen to land, going in, the toys, the ink limits, the sheet as a gauge, the way home through the house, the two doors, Handful with eight natures, the Ragpicker's real bodies, the Lay Figure's third phase, the slow helps.

## Left for 1.6
**The centre of 1.6 is a surface level** (decided by the owner on 2026-12-29): real flight outside on the moon, under an open sky, with enemies, chimes and a warden of its own, slow enough to enjoy the view. The only open country today is the valley of the ending (`game/finale-land.js`, `finale-look.js`): flown for about a minute and a half, without enemies or goals. To solve first: the horizon and far ground within the budget, machines that see from far away, cover, the edge of the map without a wall, a sky that is not a painted lining, and an engine whose world is rock with holes in it.

Beside it, if there is room:
The Mason and its walls, the Shy chime, the Lonely chime. Second natures for the four new weapons. Frost coat, gold thread and the unseen train as guests, the watching walls. The two new hollows as hosts and guests, and their second verses. Lantern fry, wall buds, the snail, a companion on the canopy. A likeness in Fathoms. The rack has no room for a fourth weapon on a key: the next one has to replace or fuse.
