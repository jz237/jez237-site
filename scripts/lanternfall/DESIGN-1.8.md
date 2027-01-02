# LANTERNFALL 1.8: "Should I shoot this?" The one plan

The wish, word for word: "it's confusing what you can and cant and should or shouldnt shoot or destroy".

Base: 1.7.0, HEAD ca19e4bc. All paths without a root are under `/home/user/jez237-site/games/2026-12-27/lanternfall/js/`.
Mock-up, seen and corrected once: `(scratch) i18/mock.png`.
Starter code, runs: `(scratch) D18-code/` (`signs-say.js`, `signs.js`, `signs-choir.js`).

How sure things are: **[run]** I or a designer ran it, **[read]** read in the code, **[guess]** supposed. Line numbers are 1.7.0.

Trunk: d18-sights (four signs at the sights). Grafted from d18-rules: fewer exceptions, one asking order for every weapon, "here instead". Grafted from d18-world: chimes that no shot can wake sound and look muffled, the true answer kept apart from the old return words, no sign that gives a hidden thing away. Thrown out: section 7.

---

## 1. The language, half a page

**Shape says what to do. Colour says whose it is. The word says why.** The shape alone is enough to decide, so it also works colour blind, or for somebody who reads nothing.

| sign | looks like | means |
|---|---|---|
| **FIRE** | four square corners round the thing, filled dot in the sights | shoot, it counts |
| **SHUT** | a flat bar above and below, two short bars at the sights | not now. With side arrows: go round it. Without: wait |
| **NO USE** | no frame, crosshair at a third, a dash under the dot | nothing happens if you shoot. The word names what does help |
| **LEAVE IT** | white crossed ring | a shot costs you something |
| *(nothing)* | plain crosshair | scenery. Shoot it for fun |
| **HERE** | one small filled wedge above a piece | this is the piece to shoot |

Colours: ember `#ff8660` it is against you. Gold `#ffd36b` it is your task or a gift. Ice `#bcd9ee` shut. White leave it. Every line has a dark edge, corners also a pale hairline (without it the ember corners sank in the grey copy **[run, mock]**).
The round arcs belong to your own ship only. The hull bar (ember, a second pale bar for a ward) is drawn only with FIRE, and only on things that can really fall.

**What a shot answers** (mark, sound, and light in the world, always these three together):

| answer | mark | sound | in the world |
|---|---|---|---|
| HURT | white X | `hit` | flash, shards (as now) |
| BROKEN | gold X and ring | `kill` | as now |
| WORKED | gold corners snap in | new `struck-true`, bright, two notes | as now |
| TURNED AWAY | two ice bars, .3 s | `armor`, a clank | streak glances off, no flash of the body, no groan |
| NO USE | dash | new `dud`, dull, short | a puff of dust, no light, no ring |
| WRONG | white crossed ring, .6 s, and the word | new `wrong`, two falling notes | as now |
| scenery | no mark | only its own sound | as now |

**Words.** At most four. Verbs of the game: SHOOT, TOUCH, FLY, WAIT, CARRY, SET A LAMP. The word "Strike" disappears from every player text and becomes "Shoot" (or "Ring", where a bell is rung by flying into it). Objective lines begin with the verb. "No shots." is added where a shot does harm. A word shows after .35 s of looking, the first three times per kind and state, after that only when a shot was refused.

---

## 2. Everything by name

`F` fire ember. `G` fire gold. `S` shut, wait. `S>` shut, go round. `N` no use. `X` leave it. `none` no sign. `+H` carries the wedge. In quotes: the word.

### Machines (package C)

| name | sign |
|---|---|
| any machine asleep | as its kind, "Asleep" |
| Mote, Cantor, Shrike, Thurible, Weaver, Hush, Burr, Toller, Twin, Fulgur rods, Watcher, Sower, Snuffer, Gleaner, Winder | F (Gleaner "It is a thief") |
| Tick | F. On your hull "Roll it off" |
| Mine in the air | F. Nearer than 9 m X "Too close", until it is 10 m off |
| orbs, needles, bolts, hoops | none |
| Lithic | front and side S> "From behind". Open or from behind F |
| Mirror | shut face S> "From behind". Open, side, behind F |
| Gong | face S> "From behind", after three refusals, or with a lamp in hand whose shots grow heavy (Drawstring, Parasol, Halo, Chorus), "Heavy blow cracks it". Lamps that always crack it F "It cracks". Rim, back, open, cracked F |
| Chorister | F +H, while she sings for others "Opens their shells". Her thread knots F "Cut it" |
| anything she wards | F "Break the shell first", the wedge over her. Only the Gong's plate stands before its shell |
| Weaver's thread knots | F "Cut it" |
| Reliquary | doors shut S "Wait". Open, from the front F. Open, from the side S> "Shoot through the doors" |
| Stalk | drawn in S "Wait", out F. The root none |
| Canticle | lit bell F +H. Dark bells and head S "Shoot the lit one". Loose bells F |
| Winder's key | F +H. While it winds the Winder itself S "Shoot the key" |
| Sower's bud | G "Bursts among them". Bell flower F |
| Pendle | flame F, moons at home and in flight F, loose moon G "Roll it" |
| Harker | F. Stuck in rock F +H on his back |
| Skein | leader F +H, followers F |
| Swell | F "Fills, then bursts". Nearly full within about 13 m X "Too close", until a metre further out |
| Bellwether | F. While it charges S "Wait" |
| Poppet | the hand F +H "Shoot the hand". Doll none, strings none |
| Turncoat | wearing proof against the weapon in your hands S "Change weapon", else F. Buttons none |
| Drape | sheet F, weights F +H, the machine under it F |
| Snuffer's cone | F. While stunned S "Wait" |
| Ragpicker | dressed S "Shoot his pieces". Worn pieces F +H. Bent over F. His heap G "Shoot or take it" |
| Heliotrope | lamp F. Leaves S "Shoot under the mirror" |
| Fermata | shut S "Wait", open F, its rim then S "Shoot the open bead" |
| Cutpurse | flat S "When it rises", lifted F +H |
| Gilded, Warded, Restless, Burning | as their kind. Warded "Break the shell first", Burning "Shoot from afar" |
| Twice-sung | getting up again S "Wait" |
| in rock | no sign |
| friend, wrecks, your own mines, spires and lenses | none |
| a nailed shadow (Silhouette) | what its owner says, asked from where the blow lands (the side); always F for Mirror, Lithic and Gardener |
| Mirror, Lithic, Gong in a Stillwater | F: the water keeps the shots and lands them from the side |
| with the Burning glass | asked as `lens`, from the side: Mirror, Lithic, Gong F, a used Turncoat "Change weapon" |

### Wardens (package D)

Rule for all: open part F +H. Armed but turning shots away S "Wait". There but asleep S "Not yet". Solid hull N "Not here". Thin drawn bits none.

| warden | sign |
|---|---|
| Carillon | outer bells F +H. Inner bells S until the outer fall, then F. Great bell, ring, spikes N. Clapper S, then F "The bare star" |
| Precentor | lit lanterns F +H. Rear lanterns and throat S until their turn. Bones, veils N |
| Auger | grilles S "When it hangs still", F +H when it hangs. Heart S, then F. Rings, jaws N |
| Organ | lit mouths F +H. Shaft N "Shoot the lit mouth", in the last part "Shoot the red heart". Red heart behind the window S, then F |
| Unlit | bright lanterns F +H, dim ones S. Sphere S, then F. Rings none |
| Escapement | jewels S "When the swing ends", then F +H. Key F +H. Mainspring S, then F. Stones, hands, teeth N |
| Gardener | face F, from behind S> "From the front". Body N "Not here, its face", "Shoot the seed lamps", "Shoot its hearts". Flowers, knots, seed lamps, hearts, core F +H. Shut bud N "Shoot the seed lamps". Shears, vines, petals none |
| Tempest | eye F +H. Panes F "Opens a gap". Throat F +H. Bare heart S "Shoot the rod first", on the ground F. Rod it reaches for G +H, other rods N |
| Other Lantern | its mirror S> "Shoot past its edge", the ship F. Frames N, in the second part F +H. The six false ones X "Only glass", the true one F, both only after you have looked for .6 s |
| First Singer | open palm F +H. Hand, face, hair N "Shoot the open palm", then "Shoot the notes first", "Shoot into her eyes". Lit note F +H, other notes S "Not its turn yet", and one that falls out of its turn answers WRONG. Light behind the eyes F +H. Asleep N "Hold your lamp here" |
| Lay Figure | small pins F +H. Great figure N "Shoot the small one", while none of its pins is bare "Watch the small one", then "Shoot the gold pin", "Shoot the chest peg". Small wrist S, then F. Chest peg F +H |
| Housekeeper | white S "Ring a bell", coloured F. Her four bells G +H, resting S. Hump S "Ring bells near her", blushing F |
| Nocturne | lantern bare F +H, shut S "Lead her into shade", "When she is stuck", "Leave her a lamp". Breast S the same, and "Shoot her lantern" while that is bare. Wings none. Strings of the bridge G |
| Old Year | bare place F +H. Coat N "Shoot the bare places", "Shoot the lifted crook", "Clear the way first", or "Bare in another season". Lifted crook F +H. Vanes G, resting S. Snowdrifts F. The small light none "Your shots pass it" |
| Last Engine | glowing coupling F +H, others S "Wait for the bend", "Start with the last". Signals G +H, resting S. Fire S "Stop it first", then F +H. White eye N "Shoot its fire", before that "Stop it first". Wheels F +H. Wagons, rails N |

### The three chimes and their troubles (package E)

| trouble | sign |
|---|---|
| plain chime | asleep G "Shoot it awake". Waking N "Stay alive". Singing none |
| siege | G, then N "Stay inside" |
| cold (ember) | N "Bring it fire" |
| strangled (snarl) | N "Under the rock". Rock plug G +H "Dig here". Heart-knot G +H. Cables none |
| mirrors | marked mirror G +H, others that stand wrong G, turning S, already right N. Dark chime N "Turn the mirrors" |
| echo | bells S "Listen" while they sing, G "Shoot in that order" in your turn, after two mistakes the lit one G +H and the others X "The lit one first". Chime behind N "The bells first" |
| thief | F, resting F +H, just after a broken shell S. Robbed chime N "Catch the thief" |
| pilgrim | none "Your shots pass it". Empty cradle N "Find its bell" |
| twin | plate G +H. Bells S "Shoot the plate first", then G +H in turn. Plate while the ghost flies X "Starts it over". Chime N "Two bells at once" |
| constellation | N "Draw the figure". Stars none |
| align | N "Make the picture". Pieces none |
| maypole | N "Touch a ribbon". Ribbons none |
| sleeper | beast, chime, small bells on its blanket X "Keep quiet". Beast awake F |
| shunt | lamp S "Wait", G +H when the ring closes. Train, arches N. Chime N "The gold carriage" |
| tilt | glowing pads G +H. Tray, cups none. Chime N "The small tray" |
| parlour | horns N "Cover it". Chime N "Cover the horns" |
| drip | taps N "Hold still". Chime the same. A tap not found yet: no sign at all |
| sleepless | chime and horse N, the ring at the end of the swing is the place: "Fly into the ring" |
| model | small bell G, hung G +H. Great bell N "The small one" |
| mended | three pegs G +H. Chime N "Three pegs" |
| page | N "Lay your shadow" |
| cloud | N "Pull it off" |

### The world (package E)

| thing | sign |
|---|---|
| rock | none. With a lamp that digs and rock in reach: three small teeth under the dot |
| shut gate | N "Opens when they sing" |
| caches, vault, guest's case that opens by flying | N "Fly in" |
| crystals, glass, pots, jars, lanterns, plants, belfry bells, every landmark toy | none |
| toys that do something (garden panes, doors, matches) | none before, WORKED after |
| great jar of the kiln | G until it has poured |
| heart lanterns | G "Light it" |
| blue pins in the gears | G +H lit, S unlit |
| lightning rods, railway signals, season vanes | G, resting S "Wait" |
| storm panes, small moons, bell flowers, lotus | G, used or shut S or none |
| the 11:40 | N "Stop it by signal" |
| small rooms of the likeness | G with a pin, else S |
| wells, pickups, wisps, moths, water | none |

Anything not in a table gets no sign, and in test mode says so in the console once.

---

## 3. Rules that change, and why

None makes the game harder, none takes anything away. Difficulty numbers stay. Where a number moves, it moves in the player's favour.

1. **A chime no shot can wake no longer rings when shot.** Today every chime flashes, rings and answers "hurt" (`world/props-set.js:110`). This is the worst lie in the game. It answers NO USE: dull sound, no ring, and a short trail of sparks from the chime to where the work is. Until then its heart stands at 35 % brightness.
2. **The Poppet's doll is no target.** Shots pass. Today it pulls darts and the sights, and hitting it costs hull.
3. **Armour that lets half through is not called armour.** `mul >= .5` answers HURT. Harker, Winder, Gong rim, Twin, Turncoat.
4. **A thread with knots can be cut by a shot.** Chorister threads get three knots like the Weaver's. Flying through still cuts.
5. **Pendle's moons can be shot off at home** (about 40 hull each). A loose moon answers WORKED.
6. **Mirror forgives the first second.** Each Mirror throws nothing back until it has turned away shots for 1 s. On hard as now.
7. **Dozing beast: the first shot only opens one eye** and says "Keep quiet". The second counts as now.
8. **Echo: the first wrong bell costs nothing** and the song goes on where it was. A stray shot at the chime behind is ignored in your turn. After two mistakes the next bell wears the wedge.
9. **Sleepless: a shot no longer widens the swing.** Horns: a shot makes no noise. Mirrors already right ignore shots.
10. **Swell's bar falls as it fills.** `e.hp = max(1, hpMax * (1 - fill / full))`. Same death, honest bar.
11. **No false bars.** Parts with hull 1 of 1 (Nocturne, Housekeeper, First Singer) get no bar.
12. **Things that worked say so.** Rods, moons, vanes, lotus, signals answered `armor`. Now `worked`, resting ones `absorb`.
13. **Heart lanterns are lit by a shot**, not broken. They still wake when you pass.
14. **Great jar** pours 30 light once. Today it takes shots for ever and gives nothing.
15. **Ragpicker's heap** gives the same five light shot or taken.
16. **Warden hull neither flashes nor groans when a shot is turned away.** The damage below .5 stays.
17. **Other Lantern:** first second of its mirror harmless, first false ship of a save throws no splinters.
18. **Aim helps never choose a wrong thing.** See 4.4.
19. **A wrong lesson is mended.** How to fly says "Rock is no obstacle". It becomes: "Comet, Nova, Auger and Singularity dig through rock. Pulse does not."

---

## 4. Hooks and signatures

### 4.1 `G.signs` (starter code exists and passed a small test [run])

```
game/signs-say.js   say(s, word, {who, turn}) -> frozen record. FIRE TASK SHUT ROUND NONE SPARE PLAIN
game/signs.js       createSigns(G), listed in main.js:17 straight before ['weapons', ...]
  G.signs.of(t, kind, dir)      -> record. Pure, allocates nothing. 77 ms for a million calls [run]
  G.signs.body(point)           -> record of the solid thing at a point that is no target
  G.signs.answer(t, sign, raw)  -> 'hurt' 'broken' 'worked' 'away' 'nothing' 'wrong' 'scenery'
  G.signs.rank(t, kind, dir)    -> 2 fire, 1 shut, 0 none or plain, -1 leave it
  G.signs.wants(t, kind, dir)   -> true only for fire
  G.signs.old(raw)              -> the 1.7 word for callers
  G.signs.lies                  -> test mode: where sign and answer disagreed
event 'answer' {ans, pos, target, sign}   at most one per .04 s, the best
```

Fields a target may carry, all optional:
- `says`: a record, or a **pure** function `(q) => record`. `q = {face, d, dir, kind, P}`. face 1 looks at you, -1 shows its back. Never build a record inside it: make them once at the top of the file.
- `weak: true`: wears the wedge while its sign is FIRE.
- `instead`: a Vector3 or a target. With SHUT, NO USE or LEAVE IT the wedge stands there.

Sites give `shot(q) => record` for their chime and `instead()` for the place. Colliders (`G.colliders` functions) may carry `.says`. `wardens.js:18 solid` gets `solid.says = p => cur?.hull?.(p) || NONE-with-"Not here"`.

Defaults when nothing is written: machine and mine FIRE, warden part `scale(kind) < .5 ? SHUT : FIRE` (all `scale` functions are pure **[read]**), chime whatever `site.shot` says else NO USE, `prop`, `landmark`, crystal and lamp nothing.

**Do not change `kind` or `prop` on anything.** Darts, pilot, boons and tempers read them.

### 4.2 `hit()` may return new words, callers keep the old ones

`hit()` may now also return `'worked'`, `'nothing'`, `'wrong'`. Only `weapons.js:192 strike()` sees them:

```
const sign = G.signs.of(t, kind, dir), raw = t.hit(amount, point, dir, kind) || 'hurt', ans = G.signs.answer(t, sign, raw), res = G.signs.old(raw);
W.lastHit.result = res; W.lastHit.answer = ans; if (!quiet) G.signs.tell(ans, point, t, sign);
```
The sound follows `ans`. `return res`, so the nine places that compare results keep working **[read]**. Direct `t.hit()` calls (storm, song, powers, other machines) bypass strike and therefore make no mark. That is right.

`hitRock` and the bolt's 'metal' and 'glass' impact ask `G.signs.body(point)`: NO USE gives `tell('nothing', ...)`.

### 4.3 The sights (`ui/sights.js`, new, called by `ui/hud.js`)

- `hud.js:60 findTarget`: candidates now skip `plain`, and things behind a solid prop. What the shot will really meet (`G.weapons.aimTarget`) wins, then the best rank in the cone, then nearest. Cover check 8 times a second, .008 to .025 ms per picture **[run, d18-sights]**.
- `api.target` stays. New `api.sign`.
- `drawTarget` (l.66), `drawLock` (l.72) and `drawHits` (l.98) move into `sights.js`. Frame half-width clamp 17 K to .66 R, so it never touches the hull and light arcs.
- Dart lock: corners close to a full square in the dart's colour. The diamond goes, it covered the signs.
- `drawObjective` (l.82): fades to .25 within 60 px of the sights while a sign is up. Inside 13 m the wedge takes over.
- **The last lines of hud.js wrap `G.audio.play` and mark every 'hit', 'armor' and 'kill' sound, also those of machines hitting each other. Delete. Listen to `'answer'` only.**
- Shut to open: bars turn into corners in .12 s with a soft tick.
- At most 4 wedges, 3 on touch, within 90 m.
- Setting `signWords: 'new' | 'always' | 'never'` in `core/save.js:5`, "Words in the sights: While new, Always, Marks only" in `settings.js:31`. If the aiming mark is off, frames and answers stay, the centre marks go.
- How to fly gets "What to shoot": the six signs drawn by the same functions on a small canvas.

In the world: one thin pale gold ring on the soft place of Lithic, Mirror, Gong, stuck Harker, Heliotrope and Reliquary (copy the Ragpicker's bent back). Only the one looked at and two neighbours within 45 m. No lights.

### 4.4 Nothing chooses a wrong target by itself

| where | today | then |
|---|---|---|
| `touch.js:31` auto fire | fires at anything in `hud.target`: doll, dozing chime, horns | only `G.hud.free` (a FIRE sign that a shot would meet, and no `byHand`), and not for .3 s after a LEAVE IT. **The first thing to mend: on a phone the ship does the wrong thing by itself** |
| `weapons.js:205 findAim` nudge | any living target | only `wants` |
| `weapons.js:270 fireArc` | any living target | rank 2, rank 1 only if there is nothing else, never 0 or -1 |
| `weapons.js:286, 291, 300` darts | name pattern | `wants`, else fly straight |
| `weapons.js:198 splash` | everything | skips rank -1 |
| `arms-primary.js:12`, `tempers-a.js` `FOE`, `tempers-b.js:122`, `tempers-d.js:65`, `arms-far-parasol.js:81`, `arms-night-shade.js:122`, `arms-night-glass.js:72`, `tempers.js:204`, `friend.js:92` | own patterns | the same test added, the pattern kept |

What the player aims at himself is never refused.

### 4.5 Chimes

`props-set.js:110 strike(o, amount, point)`: first `const r = G.director.struckChime(o.i, amount)`. Counts: everything as now, event `chime-hit` as now, return `'worked'`. Does not count: jolt a third, no ring, no event (the event only feeds `director.js:159` and the bell in `audio.js:90` **[read]**), return `'nothing'` or `'wrong'`.
`director.struckChime(i, amount)`: takes over line 159, calls `site.hit(amount)`, returns its answer. `site.hit` returns `'worked'`, `'nothing'` or `'wrong'`.
`o.mute` (0 to 1, eased) multiplies the heart's brightness in `pose()`. Set from `site.shot` five times a second.

Five "shots do nothing" lines are never heard today, because the arrival line sets the same bit **[read]**: `align.js:89` (2), `maypole.js:82` (2), `sleeper.js:134` (2), `constellation.js:140` (16), `twin.js:85` (4). Give each its own bit.

### 4.6 Lines

Objective lines: Plain "Shoot the three sleeping chimes", "Shoot the sleeping chime, 2 left", "Shoot the last sleeping chime". Siege "Shoot the chime, then stay inside its song". Mended "Shoot the three pegs out of the wood". Tilt "Shoot or push the glowing pads". Model "Push the small bell onto its hook", "Shoot it once more". Echo "Listen", "Shoot the bells in that order, 1 of 3". Sleeper "Wait beside the small bells. No shots". Parlour "Carry a dust sheet to a horn". Sleepless "Touch it at the end of its swing". Shunt "Shoot the signal lamp when the ring closes". Snarl "Shoot the rock where the cables dive". Mirror "Shoot the marked mirror". Thief "Chase the thief. Shoot it when it stops". Align "Find the place where the pieces fit". Maypole "Touch a ribbon and fly round the pole". Constellation "Fly through the stars". Drip "Hold still in the middle of the rings".

Wardens that have no `goal` get one (`{text, pos}`, read at `director.js:238`), fields named `goal` in Auger, Precentor, Other and Tempest are **flight places, not this**: check before naming, use `ask` and let the director read `w.ask || w.goal` only where `goal.text` exists.
Carillon "Shoot the outer bells", "Shoot the inner bells", "Shoot the bare star". Precentor "Shoot the lit lanterns on its back", "Shoot into its throat". Auger "Wait until it hangs out of breath", "Shoot the burning grilles", "Shoot the fire behind its jaws". Organ "Shoot the lit mouths of the pipes, 9 left", "Shoot the red heart". Unlit "Shoot the bright lanterns on its rings", "Set a lamp beside it, then shoot the dark". Escapement "Wait for the end of the swing, then shoot the jewels", "Shoot the winding key", "Shoot the mainspring". Gardener "Shoot its face", "Shoot the flower that feeds it", "Shoot the three seed lamps, 2 left", "Shoot its hearts, 4 left". Tempest "Shoot the eye through a gap in the glass", "Shoot the rod it reaches for", "Now shoot the heart of the storm". Engine "Shoot three wheels on one side, 1 done". The others keep their lines with "Shoot" for "Strike".

---

## 5. Packages. Five builders, no file twice

**Before they start, the lead** copies `D18-code/*.js` to `game/`, adds `['signs', createSigns]` in `main.js:17` before weapons and `'signs'` to the update list in `main.js:67` straight after `'director'`, and puts sections 1 and 4.1 into `scripts/lanternfall/CONTRACT.md`. Version number, page text and publishing are the lead's too. Builders write `G.signs` code against 4.1 and do not touch `signs.js`. Who needs a change there asks the lead.

| | package | files | work |
|---|---|---|---|
| A | sights and words | `ui/sights.js` (new), `ui/hud.js`, `ui/touch.js`, `ui/settings.js`, `ui/menu.js`, `ui/lore.js`, `ui/songbook.js`, `core/save.js`, `../css/` | 4.3, touch row of 4.4, rule 19, every "Strike" in lore |
| B | answers and weapons | `game/weapons.js`, `game/arms-*.js`, `game/tempers*.js`, `game/boons.js`, `game/powers.js`, `game/friend.js`, `game/bot.js`, `audio/`, `../sfx/`, `scripts/lanternfall/sfx-list.json` | 4.2, rest of 4.4, three new sounds (drawn up in `audio/recipes.js` first), glancing streak, dust puff |
| C | machines | `game/signs-choir.js`, `game/enemies.js`, `game/enemy-*.js`, `scripts/lanternfall/signs-check.js` (new) | machine table, rules 2 to 6, 10, 15, ring on the soft place, the checker |
| D | wardens | `game/warden-*.js`, `game/wardens.js` | warden table, rules 11, 16, 17, `solid.says`, goal lines |
| E | troubles and world | `game/sites/`, `game/twists/`, `game/guests*.js`, `game/director.js`, `world/props-set.js`, `world/props-scatter.js`, `world/landmarks.js`, `world/landmarks/` | both last tables, 4.5, rules 1, 7 to 9, 12 to 14 |

Each keeps `scripts/lanternfall/check.mjs` green and starts new code in new files where it is more than a few lines: several files are already 80 KB.

If time runs short, this order, each step worth shipping alone: touch auto fire (A). One answer event and no false marks (A, B). Chimes that say NO USE (E). Frames (A, C). Warden hull and wedges (D). Objective lines (D, E). Aim helps (B). Rings in the world, teeth, How to fly page last.

---

## 6. What must be tested

1. **Signs against truth.** `signs-check.js`: every machine, warden part and trouble, each state, from front, side and back. Ask `of()`, then hit it with a real Pulse of 10. FIRE must cost hull or work. NO USE must change nothing. No exceptions list longer than five lines.
2. **`G.signs.lies` empty** after the autopilot has flown all 15 hollows. That run is also the new pilot proof, needed because Arc and darts now choose differently.
3. **Purity.** Call `of()` a thousand times on every target. Hull, state and random numbers must be the same after.
4. **Pictures.** Each sign on orange, white, near black and gold ground, 1280 x 720 and 844 x 390, also in grey and through a red-green filter. Look at them.
5. **Phone.** 30 s facing a dozing chime, a horn and a doll with auto fire on: no shot. Facing a Mote: fires.
6. **Speed.** Picture time before and after in hollows I, VI, XV. Budget .1 ms together. Only the cover check is measured, the rest is **[guess]**.
7. **Old saves** of 1.7 load, settings kept.
8. **Blind newcomer.** A fresh agent with no code, no help page and no plan gets 24 pictures with signs (six per group: machines, wardens, chimes, world) in mixed order, and for each says shoot, not now, no use, or leave it. The same 24 from 1.7 go to another fresh agent. Goal at least 21 of 24, and clearly more than 1.7. Then one fresh agent flies hollows I to III from screenshots and says at each new thing what it believes. Every wrong belief is written down and mended or explained. An agent is not a person: this finds gross faults, it does not prove the owner is no longer confused.
9. **Words.** No dash, no semicolon, no "Strike" in player text. Nothing wider than the screen at 844 px.

---

## 7. What is not done

- **A mark painted in the world on every body** (d18-world). 42 places to fit, looked like hostile orbs in the trial picture, unproven in bright rooms.
- **Outlines, labels everywhere, colour alone.** Against a sharp, quiet picture.
- **A third colour shape for tools.** One thing less to learn: gold already says it.
- **A practice room.** The first plain chime and first Mote teach it in flight.
- **Light for every broken crystal.** It would teach people to shoot scenery.
- **Your own spires letting your shots through.** They are real rock in the volume (`arms-alt.js:240`), so this would be a new rule for bolts.
- **A "find out yourself" switch.** The setting "Marks only" is enough.

## 8. Honest list

- **Run by me:** four clean pictures of the real 1.7 game in a private copy with only the old marks taken out, the mock-up over them (drawn, not the game), a small test of the starter code with stand-in objects. Nothing in the repository was changed.
- **Run by the designers:** the cover check's cost, prototype signs on five scenes.
- **Read only:** all hooks above, at 1.7.0.
- **Not run by anybody:** the rules of section 3, the new sounds, the rings in the world, whether the signs help a real person. The mock's SHUT, wait and LEAVE IT stand over a Mirror and a scattered chime as stand-ins, not over the things that will wear them.
- The mock also showed: the NO USE dash is the weakest sign. It leans on the faded crosshair and its word. If the blind test misses it, make the dash longer before anything else.

## 9. Where the game departs from this plan

- The gold sign says `Shoot it up` on the great bell of the model: a shot there has always moved the small one at half strength.
- The false thieves stay without a sign, and so does a tap nobody has found yet: a sign would give them away.
- The sleeping beast says "Keep quiet" through its body (a collider), not as a target.
- The record under the sights is `G.hud.sees`; `G.hud.sign` was the door sign already.
- With a dart lock the corners keep the colour of the sign and thin lines close the gaps between them.
- A muffled chime's heart stands at 30 %, not 35.
- The great jar gives a light canister (28), once.
- The Nocturne's strings are no targets: the string that is looked at is offered to the sights as `cord`.
- The Tempest's glass says FIRE "Opens a gap", not SHUT: a pane breaks under two or three shots, and the plan's own words for the fight tell the pilot to shoot it away.
- The Nocturne's body says SHUT, not NO USE: a seventh of a shot goes through it.
- What a Chorister sings round says FIRE, not SHUT: two or three volleys open the shell, darts and the thumb go for it as in 1.7, and the wedge over the singer shows the shorter way.
- A word is an order or a plain fact about a shot, never a bare name: "The lit mouth" was read as the name of the thing in the sights.
- A machine with a wrong side stays SHUT for the sights four degrees longer than it is, and "Too close" holds a metre further out, or the signs would flicker on their edge. A shot in those few degrees gets through: FIRE never promises too much, SHUT may promise a little too little. The machine keeps the side it was seen from (`remember()` in signs-choir.js, called once a picture by enemy-marks.js), so asking stays pure.
- The Sleepless: the first time the swinging bell or horse hits the ship it only throws it aside and says so; hull is lost from the second time on.
- The Sleeper: until its opening message has been shown, shots count for 12 percent, and faint shots do not use up the one forgiven burst.
- The echo bells: a hit beside the bell in the sights is not held against the pilot, neither when that bell is the due one nor when it has just rung (the end of the same burst).
- signs-check.mjs does not hold a machine in a Stillwater, nail a machine's shadow or ask with the Burning glass. Those three were checked by hand for 1.8.0.
