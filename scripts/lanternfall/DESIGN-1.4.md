# LANTERNFALL 1.4: THE SIDE DOORS

Two new hollows, four weapons, five machines, four troubles, and a second verse for the ten hollows that are there. All original designs and names. Seconds and speeds are in the hollow's own clock (Pace scales them);
cruise at Steady is about 25 m/s. Numbers for harm and hull are first values for the balance pass. "Checked" means run or read in the code of 1.3.0. Everything else is design.

**The test for every item:** can a player who reads nothing see the rule? And does it ask the hands, or the eyes, for something the first ten hollows never did?

| New habit | Comes from | Replaces |
|---|---|---|
| Fly round it | Drawstring, the Unwound chime | flying at it |
| Turn to face it | Parasol | dodging it |
| Choose two of them | Couplet | shooting the nearest |
| Leave one whole and take it along | Kinsong | shooting everything |
| Be quiet | the Dozing chime, the Harker | nothing: it was never asked |
| Stop and look | the Scattered chime, the seasons | nothing: it was never paid |

None of the four new troubles ends in "outlast a wave". The two new hollows end in two new ways: one flight home is a chase by a thing with a face, the other has no clock at all.

## Where the new hollows sit
They are **asides**: doors in the side of the moon, without a numeral. The sub line reads "A side door". They stand after `firstbell` in `HOLLOWS`, marked `aside: true`, with `after` (opens when that hollow is won) and `rank` (used for threat instead of the index).

| id | name | opens after | rank | twist | warden | gifts |
|---|---|---|---|---|---|---|
| `almanac` | The Almanac | III | 3.5 | `year` | `oldyear` | cache2: Parasol. Third chime: Drawstring |
| `nightline` | The Night Line | V | 5.5 | `rails` | `engine` | cache: Couplet. Third chime: Kinsong |

A pilot stuck on V has somewhere else to go. New weapons arrive between III and X, where today nothing new to fire is found after V, and the Parasol comes before VIII, where slow pilots die. Whoever has finished the game finds both doors open. The story still ends at X.

---
## The Almanac (`almanac`)
*Every season that was ever missed came down here to wait.* The first hollow by daylight: pale blue air, chalk, straw, leaf green.

Checked with `compileLevel`: everything inside the box, no way through a strange room, no two rooms within 12 m, 1.86 km of ways. Tunnel `leaf`, dry-stone. Size 400 x 220 x 400, seed 11411.
```
nodes: start -164,62,-120 r19 | house -104,44,-84 [32,28,32] hub | tree -6,2,-8 [72,46,68] hub | suns 84,50,-104 [36,26,34] hub
 a -134,-8,32 [36,28,34] | b 122,-30,-34 [36,30,36] | c -34,-66,-124 [40,24,36] | w1 -70,-60,86 r21 well | cache 154,64,-22 r13 | cache2 -154,46,104 r14
 warden 72,-10,116 [56,48,54] | exit -22,70,160 r19
edges (radius, bow): start-house 10,6 | house-tree 13,0 | house-a 10,14 | tree-a 11,-10 | tree-suns 12,8 | suns-b 10,12 | tree-b 11,-8 | tree-c 11,10 | house-c 9,-18 | a-w1 9,10 | w1-tree 9,-8 | tree-warden 13,0 gate | warden-exit 11,12 exit
```
| Room (season it wakes in) | One picture |
|---|---|
| start (winter) | **The Calendar Door.** A wall of 31 small numbered doors, each as big as the ship. One stands open with light in it: the way in. Shoot another and a lit scene the size of a cupboard looks out. |
| house (winter) | **The Snowed-in House.** You fly under the snow, blue light coming through it. A farmhouse is buried to the chimney, windows lit. In summer the snow roof is gone and washing is out. |
| tree (all four) | **The Tree of Quarters.** One tree 60 m across, split long ago and grown on round the gap, which is 18 m wide and is the way. One quarter bare, one in blossom, one in leaf, one red. Its vane moves all four round by one. |
| suns (summer) | **The Sunflowers.** Heads 8 m wide. They do not turn to the sun, they turn to you. One held in your lamp for a second drops a seed of light (6, once a minute each). |
| a (summer) `align` | **The Washing Day.** Sheets on six lines, a low sun behind them. Machines show as shadows on the linen before you see them. Your wake lifts the cloth. |
| b (autumn) `maypole` | **The Waiting Leaves.** Ten thousand leaves stopped in mid-fall. They fall only while you move. Hover, and the room holds its breath. |
| c (winter) `constellation` | **Under the Skaters.** You are below the ice of a pond. Nobody is up there, only blades and shadows, drawing bright curves over your head; the chime's figure is one of theirs. |
| w1 (spring) | **The Rain Barrel.** Inside a barrel as tall as a tower; rings of light run down the staves with every drop. |
| cache (spring) | **The Swallow Wires.** Birds on five wires, sitting like notes. Fly by: they rise, settle as another tune, and it plays. |
| cache2 (autumn) | **The Scarecrow's Coat.** You are inside a hanging coat: patched lining, buttons like portholes. The Parasol is in the pocket. |
| warden | **The Threshing Ring.** A round floor, fruit trees trained flat on the wall, a vane at each quarter. |
| exit (winter, night) | **The Footprints.** Untouched snow. One line of footprints appears ahead of you, step by step, to the door. |

**Twist, the year.** In every room but the start, the well and the caches a vane hangs on a post: a ring of four pictures (flake, blossom, sun, leaf) and a pointer. One hit turns it a quarter, and a ring of change runs out from it at 25 m/s: snow to blossom in three seconds. Once in 5 s per room.

| Season | Rock (from the stone there is) | For you | Against you |
|---|---|---|---|
| Winter, blue-white and slate | snow, ice, pale | machines and their shots 20% slower | your boost fills 30% slower |
| Spring, apple green and blossom pink | moss, pale, strata | light returns three times as fast; a light bud every 12 s, at most 3 | chorister wards grow back |
| Summer, gold and deep blue | pale, gold, strata | lamp weapons +25% | wind-ups 10% shorter |
| Autumn, rust and smoke violet | ash, moss, strata | machines notice you at half the distance | a ring wind of 8 m/s bends everything that flies, yours too |

- **How it is drawn.** The look of a room is one row of 32 numbers in the texture `tRooms`, its air is `z.airV`; the Climb already rewrites one such row while you fly (checked, `climb.js` `dress`). A turn lerps row and air to the season's; the kind of stone changes over at the half. No shader is rebuilt. Growth belongs to the twist itself: four instanced sets (snow caps, blossom, wheat, leaves) stood on `world.points`, grown and shrunk by one number per room.
- Light already baked into the bounce volume keeps the old colour for some seconds: a little new glow at the vane covers it.
- **It works in every hollow that has rooms, and all twelve do.** That is what the second verses live on: winter in the Kiln, blossom in the Geode. The autopilot ignores vanes, and nothing ever depends on a season but the warden.

**Warden, THE OLD YEAR.** A giant 24 m tall of sheaves, bark, icicles and a cloak of leaves, with a lamp on a crook. He walks round the ring, whole and in plain sight, never through the middle. The season of the room decides where he is bare, and he keeps turning it back. In a Fathom he brings his own four vanes.
1. *He walks.* Bare in summer: the straw arms (220 each). Autumn: the ribs, once the leaves have blown off (300). Spring: the knot of blossom that feeds him (120, and his mending stops). Winter: only the lamp (180). Every 14 s he raises the crook for 1.6 s and strikes a vane. Hit the crook in that time: he misses, and leans open for 4 s.
2. *He sows.* He throws the year across the room as a front that sweeps like a clock hand, every 11 s, with 2 s of straw dust first. Winter's half drops icicles on marked circles, autumn's throws a gale. Fly with the front and you stay in the gentle strip behind it.
3. *The new year.* A small bright light slips in under the door. All it touches turns to spring, and spring now cracks him. Clear its way across the floor (60 m). Struck, it sits down for 4 s; it never dies. At his foot his heart shows for 9 s (450); if it holds, the light sets out again.

He falls as leaves. The last thing standing is the crook, and the small light picks it up.

**The way home is a ride.** `home: 'ride'`: no clock, no slabs, no tide. The wind is at your back (cruise x1.5) and the seasons turn in every room as you pass. Twenty-four rings of leaves, 200 points each. After ten hollows it is the first flight home you may look at.

---
## The Night Line (`nightline`)
*Nobody has bought a ticket in nine thousand years. It is still running on time.* Soot black, wet iron, cream tile, steam in white light, and one colour only: signal red, with green as its rare answer.

Two of the three designers arrived at this place separately. Checked: inside the box, nothing crosses, 1.65 km of ways. The train's loop hall, b, c, via, a is 705 m long with no slope over 14 degrees, and a roof 9.5 m under it never comes within 7 m of any flight line. Tunnel `keyhole`, which no hollow uses yet: at radius 11 the ship flies in the round part (radius 9.5) and the slot under it is 11 m wide and reaches 15.7 m down. Size 400 x 210 x 400, seed 12143.
```
nodes: start -168,40,-132 r20 | hall -88,10,-84 [50,36,40] hub | a -134,-16,34 [36,32,36] | b 42,30,-134 [36,30,34] | c 142,0,-46 [34,30,36] | via 10,-6,4 [58,46,42] hub
 w1 -52,-52,108 r21 well | cache 66,72,-32 r14 | cache2 -166,62,34 r14 | warden 92,-20,106 [56,42,54] | exit -10,56,164 r19
edges (radius, bow): start-hall 11,6 | hall-b 11,-10 | b-c 11,12 | c-via 11,10 | via-a 11,10 | a-hall 11,8 | hall-via 11,0 | a-w1 9,-10 | w1-via 9,10 | via-warden 13,0 gate | warden-exit 11,14 exit
```
| Room | One picture |
|---|---|
| start | **The Departures Board.** A wall of black flip-leaves, clattering. It lists this hollow's rooms; when a chime sings, its line turns over to "Arrived". |
| hall | **The Great Hall.** Iron and glass vault, four platforms, slabs of light through steam, and the train coming through below. |
| a `shunt` | **The Roundhouse.** Sleeping engines in a ring, noses to a turntable. |
| b `sleeper` | **Lost Property.** Hills of suitcases with labels, one open umbrella on top, and something breathing under the blankets. |
| c `ember` | **The Halt in the Snow.** A dining car buried in white, pink silk lamps lit, tables laid. The flame you carry thaws it out. |
| via | **The Viaduct.** Nine brick arches over a black gulf, small windows alight far below. |
| w1 | **The Water Tower.** A riveted tank on legs, its spout pouring light. |
| cache | **The Kiosk.** One shop, one lamp, shutters half down. The Couplet hangs among the papers. |
| cache2 | **The Mail Van.** Pigeonholes to the roof, a glowing letter in each. |
| warden | **The Engine Shed.** Rails wound round the walls like a spring. |
| exit | **The End of the Line.** Buffers, grass between the sleepers, a bench, one lamp. |

**Twist, the 11:40.** An engine and six carriages with **glass roofs** go round the loop at 22 m/s, about every 35 s. From above you look down on lit tables and pink lamps going by.
- It lives in the slot and on trestles in the rooms, always 15 m under the flight line, and bends 16 m wide round a chime. Rails gleam and sing 4 s before it comes.
- Go down behind it: its slipstream carries you at 50 m/s without boost. Machines do not look into the slot, so it is also the quiet way through.
- It strikes machines for 90 (they count as yours) and you for 14, once a pass.
- **Signals** stand at the platforms. Shoot one red and the train waits there 10 s: cover, a bridge, and a view.
- In a Fathom it takes any ring of ways the graph has; with none it goes to and fro. When the third chime sings it does not come again. Its whistle is heard behind the gate.

**Warden, THE LAST ENGINE.** 22 m of black iron with one white eye, four wagons behind it.
1. *On the rails.* It winds round the coil at 24 m/s, its lamp sweeping ahead. In the lamp for .8 s: the whistle goes, then five coals in a fan (12 each). In the bends the couplings glow red (190 each): break one, and the wagon rolls loose and bursts on whoever is there. Three signals hang in the shed. Shoot one and it brakes for 4 s, firebox open, x2.
2. *Off the rails.* It lays track in the air. Two lines of light draw a curve through the shed 1.6 s before it comes down it (24). Be anywhere but between the lines. Shoot the wheels as it passes: three on one side, and it goes over.
3. *The run.* The shed breaks and the fall begins, and **what is behind you is the Engine.** It rides on the numbers of today's tide of light (`D.tide`, `fallPath`), so length and fairness stay as they are. Every 130 harm to its eye throws it back 12 m; turning to shoot is a choice, never needed. At the last doorway it is too wide, and its eye goes out.

---
## Weapons (4)
Each list grows from 8 to 10. **Three to a key:** 1 and 2, 5 and 6 get a third (`i + 8`); a key goes first to the one last used there. Room is left for 1.5 on keys 3, 4, 7 and 8.
**The rack:** hold `next` (X, pad Y) or `nextAlt`, or press and hold the weapon's name on glass. The world runs at .28, a board of glyphs opens, slide to one and let go. A short press still steps on. Phones and pads can only step through eight today, so this mends something old as well.

| Weapon | Verb | Numbers | You take it when |
|---|---|---|---|
| **Drawstring** `drawstring` (lamp, 5 light/s) | **Hold, and fly round something.** The ship pays out a thread of light. When it comes back within 8 m of its own thread, the loop closes, draws tight in .5 s and pulls all inside to the middle | Thread up to 130 m, gone after 7 s, smallest loop 22 m. 70 each, +15 for every other one caught, at most 175; armour counts 40%; stunned 1.2 s; warden parts 90. Shots that cross the thread break, 2 light each. Let go with the ends within 16 m and it closes anyway | There are three or more, awake, round you. Circling is how you dodge already |
| **Parasol** `parasol` (lamp, 6 light/s) | **Hold to open, let go to throw.** What hits it is caught as petals (bolt 1, moon or mine 2, lance 3), eight at most. Let go and the whole flower flies where you look | 75 degrees either side of the nose, flying at .8. 26 a petal at 160 m/s; five or more burst for 7 m. Opened in the last .25 s before a hit: a gold petal, x1.5 and 6 light back. Empty, it is a puff that pushes small machines off. A sail in a wind | Many shoot and light is short. The slip answers one moment, the Parasol holds a place. Nothing against claws, or from behind |
| **Couplet** `couplet` (heavy, 4/8) | **Press on one, press on another.** A cord joins them for 14 s. What you do to one happens to both, and the second one's armour does not count | Beads 90 m/s, second within 8 s, cord up to 60 m. Machines share all of it, warden parts 60%; shared harm is never shared again. Second bead on rock: a leash of 8 m. On something that moves: dragged along | A hard one stands by a soft one. Tie the Gong to a Cantor and shoot the Cantor |
| **Kinsong** `kinsong` (heavy, 1/3) | **Hold one in your light for 1.8 s and it sings with you.** Its colour turns to yours and it fights for you with its own trade, for 30 s | Range 45 m, cone 12 degrees, needs more than 60% of its health. One friend at a time, harm x2.5, others do not aim at it. Afterwards it goes to sleep for good and counts as quieted, with score and two shards. Wardens and captains only falter for 1 s | The room holds something you would like to have. Best used first, not last |

- **Drawstring** measures from the ship, not from its nose, so a circle flown sideways closes too: easy with one thumb. Best-fit plane of the thread points, polygon test on it, depth .6 of the loop's radius, no raycasts. A thin arc on the reticle fills as the loop nears closing. It needs a room, not a passage.
- **Kinsong:** the machines reach the ship through one getter, `C.P` in `enemies.js`; no mind file reads `G.player` (checked). While a friend is updated the getter hands it a stand-in at the place of its nearest foe, whose `hurt()` strikes that foe, and its shots are marked friendly. First allowed: shrike, cantor, mirror, lithic, burr, gong, swell, harker, skein. Shared systems (marks, trains of bells, webs) still aim at the ship, so the others shake their heads: a soft wrong note, charge given back. A friend is `dead` to the count of a chime's wave.
- No second natures in 1.4. The songbook says "One nature is enough."

## Machines (5)
| Name (cost / hull) | Outline | What it does, and the tell | Answer |
|---|---|---|---|
| **Harker** `harker` 2.8 / 115 | A great ear-horn on three thin stilts, no eyes | Hears, does not see. Fire, boost, blasts and Comet draw it. The horn swings to the noise with a tick, folds flat for .9 s, and it charges the **place** (20, machines too) | Drift, and it loses you after 2 s. Or shoot the wall behind another machine. It sticks in the rock for 3 s, soft behind |
| **Skein** `skein` 3.6 / 7 x 18 | A flying V of folded paper birds | They call down the line, dip together 1.2 s later, and sweep through on a long curve (12 if they cross you) | Break the bright leader: the rest tumble harmless for 4 s, x2. Then the next one lights |
| **Gleaner** `gleaner` 1.4 / 55 | Two long rake legs, a basket with a lid | Never attacks. Claps its lid at a loose pickup, gathers up to four, then makes for the far door at 24 m/s | Strike it: all of it back, and one thing more. Or be quicker to your own drops |
| **Swell** `swell` 1.8 / none | A pleated bellows of paper and brass | Shots do not hurt it, they fill it. It glows from inside and climbs in fifths; at 110 it bursts: 60 to machines, 18 to you, 11 m | Leave it and it shrinks. Fill it when it hangs among others. A Couplet passes the burst on |
| **Bellwether** `bellwether` captain / 460 | A tall ram of black brass, a bell at its neck, a crook of light | Two slow strokes of its bell, its name in small type, and it walks out of the furthest room, once in a hollow, never while a chime wakes. Machines within 45 m strike **only on its beat**, all together: crook up, one, two, volley. Its own butt: 18 | The volley is the moment for the Parasol. Quieted, the others flee for 5 s. Five shards and a heavy charge |

- All but the Gleaner ask for an attack token. A Gleaner never comes with a chime's wave. HARSH: harker.
- **Casts.** Almanac: skein, gleaner, swell, thurible, sower, burr, cantor, toller, mote. Night Line: harker, swell, gleaner, stalk, tick, gong, reliquary, burr, mote. A Bellwether in both.
- **Old hollows** get one each, at 1 to 1.2, taken from mote and shrike: gleaner in II and VI, swell in III and VII, skein in VIII and X, harker in IX (from the Hush).

## Troubles (4, each one file, all dealt in Fathoms)
- **Scattered chime** `align`. *From one place in the room, the pieces are a bell.* About forty shards of light hang about, meaning nothing. Fly until they line up: they warm in colour and hum higher as you near the place. Hold for .8 s and they fly together. Three figures: bell, bird, lantern. Each piece sits at `eye + dir * depth`, scaled by `depth`; accepted within 3.5 m and 6 degrees, 5 m and 9 on touch. After 40 s a thread of dust leads there. It never asks for a shot.
- **Dozing chime** `sleeper`. *Be quiet.* A long-eared brass beast 14 m long lies curled round the bell. Three small bells hang on its blanket: stay within 4 m of each for 3 s. Every noise you make is a ring of light that runs to its ear and lifts its eyelid (shot .05, heavy .2, boost .35 a second, bump .15, blast .5; it sinks by .12 a second). Lid fully up: it lashes about for 25 s (18, tell .9 s) and sleeps again. Bells taken stay taken. Whoever would rather fight may: 600 harm while it is awake, and it moves off for good.
- **Unwound chime** `maypole`. *Take a ribbon and fly round.* The bell stands on a pole with three loose ribbons. Touch one and it follows the ship. Three turns each at 12 to 20 m, about 4 s a turn. The free end leans the way it wants to go, and the second goes the other way. A hit makes you drop it, one turn lost.
- **Shunted chime** `shunt`. *Stop the lit carriage under the lit arch.* A toy train of five circles the bell. One carriage has a gold window, one of three arches is gold. Shoot the signal lamp and it brakes for 1.1 s. Gold under gold (within 4 m) and the voice jumps to the bell. Three rounds at 11, 13 and 15 m/s, the last the other way round. A miss: it hoots, lets three motes out, rolls on. From the second miss it is 15% slower.

All four sing by themselves through `D.sing(i)`. Also in old hollows, to break habit: I's second chime becomes a Scattered chime with **one** figure, the calmest lesson in the game; VI's siege becomes a Dozing chime.

## The reason to come back: a second verse
After the ending (`best.firstbell` or `morning`) every card of the ten has a second button, **Second verse**: the same rooms, another weather, other troubles, new guests, and a Bellwether. Threat stands at 6 for all of them. The first one kept pays 40 shards and a **glass** for your lamp, ten in all (rose, moss, frost, soot-red, sea and so on), worn anywhere: every cave can be seen in a new light.

| | Twist | Troubles | Guests |
|---|---|---|---|
| I Geode | year | align, maypole, sleeper | skein, swell |
| II Nave | dark | sleeper, shunt, echo | gleaner, harker |
| III Kiln | year | maypole, twin, shunt | swell, skein |
| IV Rime | storm | thief, shunt, maypole | harker, fulgur |
| V Heart | stars | sleeper, snarl, align | pendle, harker |
| VI Orrery | year | constellation, maypole, shunt | skein, gleaner |
| VII Garden | storm | constellation, shunt, siege | fulgur, swell |
| VIII Glass Sea | stars | maypole, ember, sleeper | pendle, skein |
| IX Stair | year | align, thief, pilgrim | watcher, swell |
| X First Bell | dark | sleeper, shunt, siege | harker, watcher |

- `year`, `storm`, `dark` and `stars` name no hollow's rooms (checked), but they have never been flown on these maps: every row needs its run. `gears`, `tide` and `rails` stay at home; they need their own space, water or slot.
- The ending is not repeated in X: its second verse closes with a ride home.
- It is one table and one function, `verse(spec) -> spec`. 1.5 builds its nights on the same function.

---
## Mends
| Weak point | Mend |
|---|---|
| Far rooms empty (38 sleepers) | Rooms are **owed** their machines. At the start only what lies within 150 m by the ways is set out; each other room is filled once, when the ship is within 120 m and cannot see it (`world.sees`), one group a frame. 38 stays the cap on what is alive at once. Late groups start at .7 of their budget, since kills, shards and chains will rise everywhere |
| V punishing | Tokens on the hardest setting 4 to 3.2 in V, wave budget x.85, never two of hush, twin and canticle in one group |
| Slow pilots die in the first 80 s of VIII, IX | **A still minute:** below the hardest setting, from rank 7 on, until 80 s or the first chime is begun: tokens x.6, noticing x.7, alarms do not spread |
| X's warden | From the second relight in one fight 10% softer each time, to 30%; one hull and one light at each phase on the near side. Not on the hardest setting |
| First room of VIII only motes | An optional `opening` list in a spec. Here burr, chorister, two packs of motes, one skein |
| Leaving in the last song loses vows and bonus | `sang()` settles vows and bonus, saves, and keeps the result; `finish()` only shows it. (Runs, best time and rank are saved there already: checked) |
| A relight pays Daybreak again | `powers.js` remembers the highest phase paid in this level and pays only above it |
| Thief chases sometimes long | It tires between 35 and 80 s already (checked). Add: each broken shell costs it 10% for good, no mines after 60 s, and at 90 s it sits down |
| Low quality keeps all triangles | `world/coarse.js`: at load on low, landmark shapes over 3k triangles are thinned by joining vertices on a grid, unless `keep: true`. `K.many` always wears its coarse shape on low, and makes one if none was given. Goal: under 400k on low |
| High vertex counts | Weld equal vertices once per shape; a script flies every room in eight directions and lists views over 600k; the worst six are thinned |
| Light out of reach | A drop that rests with under 2.2 m of air is moved to the nearest open place; after 6 s light drifts at 5 m/s to the nearest flight line |
| The Climb heavy to load | Three slices before the start, the others two ahead in flight, 4 ms a frame through the existing `rest`; the rock coarser on low |
| `warm()` does not stop at once | Both 6 s waits also race the change of `loadToken`, and `rehearse` is skipped after a miss |

---
## Order of work
**Step 0, before anybody else.** Two agents with separate files. *The keeper* builds the hooks and owns every shared file until the release. *The mender* does the drawing mends. When step 0 passes its runs it can go out by itself as 1.3.1.

**Proof of daylight,** by the keeper: one plain room of the Almanac with HUD, pulse, bloom and a skein, looked at on low and medium. The game was made for the dark, and white bolts and thin lines may wash out. If they do: a dark edge on the ship's shots and a deeper sky, before twelve rooms are built on it.

**Step 1, eight agents in parallel:** 1 weapons · 2 machines · 3 troubles and second verses · 4 rooms of the Night Line · 5 the train and its engine · 6 Almanac, near rooms · 7 Almanac, far rooms · 8 the year and its warden. Meanwhile the lead records the sounds, whose names are fixed in this file, and writes two tunes: a night piece in five on the rhythm of rails, and one tune in four colours that changes instruments with the season.

**Step 2, together.** The keeper merges words, casts and rules from the reports. Autopilot over 12 hollows, 10 second verses and 20 Fathoms at three difficulties; a slow-pilot run (Unhurried, no boost) of V, VIII, IX, X and both asides; X's ending on an old save; twelve views a hollow for draws and triangles on low and medium; every new screen at phone size; an adversarial review with everything together.

**Publishing.** Files under `games/` need the games Worker deployed for the same commit within minutes, or every later build of the whole site fails (AGENTS.md). Push only when that deploy can follow.

**Budgets.** 190 draws and 700k triangles in any view at medium; new rooms aim for 150 and 450k. Train 9 draws and 45k. Season growth 4 draws and 40k. The five machines together at most 12 draws, no cast over nine types beside the captain. Nothing solid within 7 m of a flight line; sheets, leaves and wires are never solid.

**Done when** one screenshot per new room lets somebody who has not read this name it from the tables, and every weapon, trouble and twist is understood by a tester with the toasts switched off.

**If time runs short, cut in this order:** the lamp glasses; the Shunted chime (the Roundhouse takes `thief`); second verses VII to X; the Swell; the Old Year's second phase. Never cut the owed rooms, the rack, the seasons, or the Engine in the fall.

---
## 1.5: ANOTHER NIGHT (outline; a file of its own once 1.4 is out)
- **The Hollow on the Table** (`table`, twist `likeness`). A model of the cave stands in the cave, with a gold spark in it that moves when you move. What is done to the small one is done to the great one. The strongest single picture of the three designs, and the hardest warden: it deserves a release without ten other new things.
- **The Covered House** (`house`, twist `hearing`). White cloth over black shapes, no colour until something makes a sound, and then a ring of it. It uses the Harker and the Dozing chime of 1.4. The chimes are awake and must be stilled.
- **Another night.** Four short descents through hollows you know, each changed by a guest from another, on 1.4's `verse()`. After each, two doors of light in the colours of where they lead. You choose by flying through one, and the last guest paints the morning.
- **The sketchbook and small lives.** Look at a room's great thing in peace and a page is drawn from where you were. Harmless creatures settle on a ship that holds still, and mend it.
- **Handful** (throw a piece of the place you are in, different in every hollow), **Burning glass** (hang a lens; in a shaft of daylight it burns by itself), and the **Ragpicker**, a captain built from what you broke.
