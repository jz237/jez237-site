# LANTERNFALL: module contract

An ORIGINAL six-degrees-of-freedom cave shooter. You fly the **Lantern**, a small light-bearing survey ship, down through five
hollows inside the moon **Ysmer**. A sleeping machine-choir of glass, brass and filament (**the Choir**) lives there. Everything
is about light and sound: rock seams pulse with the music, weapons are light, the dark is the enemy. Every wall can be blasted away.
Own names, designs, music and words only. Nothing from Descent, Overload, Forsaken or any other game: no mines, reactors, hostages,
coloured key cards, "Pyro", "Guide-bot", robot names or their silhouettes. Sentence-case English, plain and a little poetic, never jokey.

Folder: `games/2026-12-27/lanternfall/`. ES modules, no build step, three r188 at `vendor/three.module.min.js` (import from
`'../../vendor/three.module.min.js'`). No CDN, no new dependencies: geometry, textures and music are made in code; sound effects are ElevenLabs recordings in `sfx/`
(CSP blocks other hosts, `eval`, and fetching `data:` URLs). Do not edit files you do not own; if the core needs a change, describe it in your report.
Do NOT touch git, and do not touch `games/2026-11-03/`.

## The switchboard
`main.js` builds one `G` (also `window.G`). Each module exports `createX(G)` returning an object; main calls, when present:
`load(level)` once the rock is built, `update(dt)` each live frame (dt already includes slow motion; can be 0), `reset()` before the next level loads
(dispose/hide everything you added; levels are replayed many times, so nothing may leak or double up).
Order each frame: player, weapons, enemies, wardens, pickups, director, props, ship, fx, then audio, map, hud, menu (these get real dt), then render.
`G.time` level seconds, `G.gfx.time` shader clock, `G.state`: menu loading play paused photo dead complete. `G.demo` true when the autopilot flies.
`G.save.settings`, `G.save.progress`, `G.save.write()` (see core/save.js). `G.slowmo = seconds` gives slow motion. `G.start('campaign',{index})`, `G.start('fathoms',{seed,depth})`, `G.pause()`, `G.resume()`, `G.quit()`.
`G.colliders`: push `f(pos: Vector3, radius, vel: Vector3)` that shoves a sphere out of solid props (cleared on every load, so push in `load`). Player, enemies and shots call them through `G.solid(pos,r,vel)`.

### World (`G.world`, world/world.js) — metres, y up
`sd(x,y,z)` distance to rock (>0 air, <0 rock) · `normal(p,out)` · `raycast(o,dir,max,pad)` distance or -1 · `clear(a,b,pad)` line of sight · `collide(p,r,n)` pushes a sphere out, returns depth ·
`carve(p,r,{heat,rough})` blasts a hole (keep r 1.5–12; costs a few ms above 8; do not carve more than ~4 times a second in total) · `fill(p,r)` grows rock · `freeSpot(c,spread,room)` · `route(from,to)` waypoints along the tunnels · `nearestNode(p)` ·
`points` Float32Array of scattered surface points, 8 numbers each: x y z, normal x y z, openness 0..1, random 0..1 · event `carve` {op:{x,y,z,r,fill}, box}.
`G.level` (world/levels.js compileLevel): `id` geode|nave|kiln|rime|heart, `palette` (glow, glow2, rockA...), `liquid` {y,kind:'water'|'melt',color,glow} or null, `nodes`, `nodeList`, `edges` (pts centre lines), `start`, `chimes[3]` {pos,r}, `wells`, `caches`, `warden` {kind,pos,rad,r}, `gate` {pos,dir,r}, `exitGate`, `exit` {pos,r,path}. Tunnels are 8–13 m radius; rooms 20–60 m. The warden's chamber is protected from carving until its fight starts.

### Player (`G.player`)
`pos vel quat fwd right up radius(1.7) hull/hullMax light/lightMax boost speed alive control under(water) chase(third person)` · `hurt(amount, fromPos|null, kind)` · `heal(n)` `refuel(n)` `spend(n)` · `shake(0..1)` · `kick` (Vector3 view offset, add to it) · `aim(max)` · `slow` set <1 this frame to drag. Cruise is ~31 m/s, boost ~54.

### Renderer (`G.gfx`, render/gfx.js) — deferred HDR, 128 dynamic lights, live bounced light
- Opaque things go in `gfx.gScene` with `gfx.gMaterial({vertex, surface, varyings, uniforms, uniformsGLSL, attributes, head, side, defines})`: you write GLSL that fills `Surface s` (albedo, metal, normal, rough, emissive HDR, sss 0..1 translucency). NEVER put ordinary three materials in either scene. Instancing works (`USE_INSTANCING`, `instanceColor`→`vCol`); vertex colours need `defines:{HAS_COLOR:1}`. See render/materials.js for exactly what is in scope and terrain.js for a full example.
- Glowing or see-through things go in `gfx.fScene` with `gfx.fxMaterial({... fragment})` filling premultiplied `vec4 c` (a=0 is pure additive glow). `soft(m)`, `sceneAt(uv)` for refraction, `suv`, `vDepth`. Declare every custom uniform's GLSL type in `uniformsGLSL` and its value in `uniforms`; `uniforms:{uFoo:{value:x}}` shares the object.
- `gfx.addLight(pos,color,intensity,radius,shadow=false)` EVERY FRAME for each live light (immediate mode; cleared after render). Intensity ~20 small bolt, ~160 room light, ~600 explosion; radius 8–50. `shadow=true` traces the rock (use for a few big ones). All lights also feed the bounced light, so colours spill round corners.
- `gfx.addGlow(pos,color,amount)` puts steady light in the bounce volume (once; negative amount removes it). `gfx.shock(pos,size,strength,time)` refracting shockwave. `gfx.lens(pos,radius,strength)` every frame: gravity lens with a black core. `gfx.post` {hurt, exposure, aberration, fade, fadeColor, bloom}. `gfx.cut()` after a camera jump. `gfx.preRender.push(fn)`. `gfx.lamp` the headlight {on 0..1,color,power,cone,range}. `gfx.q` quality numbers (`particles`, `props` density factor). Shader globals `uTime uBeat uBass uGlow uGlow2`.
- Colours are linear. Emissive 1 = bright, 5+ blooms, 30+ sears. Draw calls matter: instance everything that repeats; share geometry and materials; no per-frame allocation of geometry or materials.
- Allocate nothing per frame in hot loops (reuse vectors).

### Targets — how things get hurt
`G.targets` is an array of `{pos: Vector3, radius, alive, hit(amount, point, dir, kind), kind, boss?, armor?, push?(vec)}`. Enemies, wardens (one entry per part) and shootable props add themselves and remove themselves when dead. Player weapons test against it. `hit` returns 'hurt' | 'armor' | 'dead' | 'absorb'.

### Module APIs (keep these exact; extra methods are fine)
**G.fx** (render/fx.js): `impact(pos,normal,kind,power 0..1)` kinds rock metal glass liquid flesh · `explode(pos,{size metres, color, heat 0..1, smoke, debris, carve:false, light, shock})` volumetric fireball + light + shock + sparks + smoke · `sparks(pos,dir,n,{color,speed,spread,life,size})` · `burst(pos,color,n,speed,opts)` · `smoke(pos,vel,size,life,color)` · `debris(pos,n,speed,color)` tumbling rock chunks that bounce off the cave · `shards(pos,n,color,speed)` glass splinters · `flash(pos,color,intensity,radius,life)` fading light · `beam(a,b,color,width,life)` · `arc(a,b,color,width,life)` lightning · `ring(pos,normal,color,size,life)` · `trail(color,width,length)` → `{push(pos), end()}` ribbon · `ambient(opts)` drifting motes.
**G.audio** (audio/audio.js): `play(name,{pos,gain,rate})` · `loop(name,{pos,gain})`→`{set({pos,gain,rate}), stop(fade)}` · `music(mode,{level,intensity})` modes title explore combat warden fall victory silence · `say(id)` · `unlock()` on first gesture · `beat` 0..1 pulse and `bass` (audio writes gfx.U.uBeat/uBass itself).
  Sound names: boost scrape hurt dead pulse prism auger-loop arc darts nova singularity singularity-pop lamp empty switch hit armor kill explode-s explode-m explode-l shatter carve pickup pickup-big wisp refill chime-hit chime-ring chime-wake gate-open gate-shut warden-roar warden-hurt warden-die fall-rumble exit ui-move ui-pick ui-back alert enemy-shot enemy-charge enemy-lance enemy-mine enemy-alert burrow tide lock photo; loops: engine boost-loop well-hum chime-hum warden-hum water-drip wind lava-bubble auger-loop hush-hum.
**G.weapons** (game/weapons.js): reads G.input itself when not `G.demo` (in demo reads `G.bot.fire`, `G.bot.alt`, `G.bot.pick`) · `primary` index, `secondary` index, `list` [{id,name,short,color,unlocked,cost}], `alts` [{id,name,ammo,max,unlocked}] · `unlock(id)` · `addAmmo(id,n)` · `enemyShot({pos,dir,speed,damage,color,size,homing,life,kind,from,gravity,carve})` pooled enemy projectiles · `clearShots()` · `lamps` placed light list.
**G.pickups** (game/pickups.js): `drop(kind,pos,vel)` kinds light hull dart nova well-core wisp shard weapon:<id> · `list`.
**G.enemies** (game/enemies.js): `spawn(type,pos,{awake,elite,home})` · `list` · `count(pos,r)` · `types` · `clear()` · `alarm(pos,r)`.
**G.wardens** (game/wardens.js): `begin()` called by the director when the player enters the chamber · `active` · `name` `title` · `health` 0..1 · `phase` · `current` · emits `warden-dead`.
**G.props** (world/props.js): crystals, plants, liquid surface, chimes, gate, wells, exit light, wisps' cages. `setChime(i,{charge 0..1, state:'asleep'|'waking'|'singing'})` · `setGate(open 0..1)` · `setExitGate(0..1)` · `setExit(active)` · `chimeTargets` (the director registers hits by listening to event `chime-hit` {i,amount}).
**G.director** (game/director.js): `phase` 'chimes'|'gate'|'warden'|'fall'|'done', `chimes` [{state,charge}], `score`, `combo`, `objective` {text,pos}, `fallTime`, `stats`, `addScore(n,pos,label)`.
**G.ship** (game/ship.js): cockpit in first person, whole ship in chase view and on the title screen. **G.bot**: autopilot. **G.hud / G.menu / G.map**: DOM over the canvas in `#ui`.

### Events (`G.events.on(name,f)`)
state {state,was} · loading {text,p} · level-start {level,mode,opts} · player-hit {amount,from,kind} · player-dead · carve {op,box} · enemy-dead {enemy,pos,type,score,kind} · chime-hit {i,amount} · chime-waking {i} · chime-singing {i,left} · gate-open · warden-start · warden-phase {phase} · warden-dead {pos} · fall-start {time} · level-done {score,stats,rank} · pickup {kind} · weapon {id} (switched) · unlock {id,name} · toast {text,sub,tone}

## Plug-in points added for 1.1 (read the named files first)
**G.mods** (game/mods.js): `get(key)` multiplier (1 = plain) for hull light regen speed boost guard(damage taken) damage cost ammo magnet comet dawn slip score shards; `now['dmg:'+kind]` per weapon; `has(id)` for one-off boons. Already read by player, powers, weapons, director. Whoever adds a system reads its key.
**Weapons** `game/arms-primary.js`, `game/arms-alt.js`: `defs` (same shape as PRIMARY / ALTS entries in weapons.js) and `create(kit)` returning `{ [id]: ext }`. `kit` is defined in weapons.js (search `W.kit`): G gfx P W, `AIM` (muzzle rays: read `findAim`/`muzzle`), pools (glow hot rib core shell disc), `model(geo,cap)`, `sweep(o,d,len,r,skip)`→{t,d}, `props`, `strike(target,amount,point,dir,kind)` (applies mods, adds feedback: use it for ALL damage), `splash`, `spark`, `scorch`, `hitRock`, `mayCarve()`, `calm`, `eachShot(f)`.
 Primary ext: `fire(dt, ticked, first)` every frame the trigger is held (the core has already charged `cost`/s if `cost`; check with the existing weapons how light is spent), `release(dt)` when let go, `cancel()`. Alt ext: `ready()` optional, `fire()` (ammo already taken; return false to refund). Both: `step(dt)` every frame, `clear()` between levels/deaths. Keys 1-4 and 5-8 hold two weapons each: press again for the second (index+4).
 New ids: primaries `tidebow halo kindle chorus`; alts `tether vesper seedstone stillwater`.
**Enemies** `game/enemy-minds-b.js` / `-c.js` export `TYPES`, `MINDS`, `systems` (same shapes as enemy-minds.js), and `game/enemy-models-b.js` / `-c.js` export `make = { type(KIT) { const M = new KIT.Model(); ...; return M; } }`. `systems` = [{load(choir,level), update(choir,dt), clear(choir)}] for shared effects. Optional hooks on a TYPES entry: `spawn(e,choir)`, `struck(e,choir,{amount,point,dir,face,kind})` → undefined | {mul,armour} | {absorb:true}, `kill(e,choir,dir,kind)` → false to refuse death, `burst(e,choir)`, `drops(e,choir)` → false to replace, `patrol(e,choir,dt)` → true if handled, `pose(e,choir,dt)` extra drawing after the body, `glow(e,choir,dt,far)` → true to replace the standard glows, `small:true`, `wardBroke(e,choir)`. `e.ward` > 0 is a light shield that soaks damage first (any code may grant it; draw it yourself).
 New types: b = gong chorister reliquary tick burr; c = toller stalk canticle twin, plus elite affixes.
**Sites** `game/sites/*.js`: the trouble each chime is in. `createX(G, D, c, i, {level, rnd, threat})` returns `{kind, busy, goal():Vector3, text(), hit(amount), update(dt), retry()?, dispose()?, bot()?}`; read chime.js, director.js (search `troubles`, `D.wake`, `D.outlast`, `D.sing`, `D.muster`) first. `c` = {state asleep|waking|singing, charge, pos, r, node, t}. The site decides when to call `D.wake(c,i,{budget,line})` and then `D.outlast(c,i)` each frame, or `D.sing(i)` directly. `update` runs until it sings (then clean your props up over a second or so; `dispose` must remove everything at once). `busy` true once the player has begun it (it becomes the objective). `goal()` is where the guide thread leads; `text()` the objective line (short, says what to DO). `bot()` returns `{goal, target?, first?, peace?, only?}` so the autopilot can finish it: `only` ignore low hull, `first` prefer this target, `peace` hold fire. `retry()` after the player dies: put things back so it can be finished. Never leave a state where it cannot be completed (add a timeout or a fallback). Teach the first time through a `toast` event (tone 'info').
**Slip** game/slip.js `G.slip.active`, **twists** game/twists.js (later).
**Sounds**: `G.audio.play(name,{pos,gain,rate})`, unknown names are silently ignored. New names being recorded for 1.1:
 weapons `tidebow-draw tidebow tidebow-perfect tidebow-pin halo halo-bounce halo-catch kindle-stick kindle-burst chorus-lock chorus tether tether-yank vesper vesper-shot seedstone seedstone-shatter stillwater stillwater-end`, loops `kindle-loop stillwater-loop chorus-loop`;
 enemies `gong-strike gong-block chorister-sing ward ward-break reliquary-open reliquary-spawn tick-latch tick-shake burr-split toller-mark toller-fall stalk-scan stalk-alarm canticle-pass canticle-break twin-voice twin-die elite-die`;
 sites `ember-take ember-drop ember-light snarl-cut snarl-groan mirror-turn mirror-lit beam-lock echo-right echo-wrong siege-pulse siege-done thief-laugh thief-hurt thief-break pilgrim-walk pilgrim-hurt pilgrim-home`, loops `ember-loop beam-loop siege-loop`;
 ship and menus `slip graze upgrade boon vow vow-broken shard combo-up low-light`.
 `echo-right` is a plain bell written in A4 (440 Hz): play it with `rate` = 2^(semitones/12) for melodies.

## Rules for 1.1
- Look at 1.0's level of finish in the files next to yours and match or beat it: animated, lit (addLight), with sound, particles, a wind-up the player can read, and a clear answer to "what do I do about it".
- New things must be learnable by playing: every enemy has a counter, every weapon a reason to exist beside the others.
- Keep files dense in the house style (long lines, short comments that say why). No `//` comment in the middle of a line that has code after it.
- Performance: pooled, instanced, no per-frame garbage, and at most a couple of world raycasts per object per frame.

## Testing (software graphics, 4 cores shared by eight builders: be frugal)
Never test against the live folder. Make a private copy first: `/tmp/claude-0/s/587735649309/scratchpad/mysnap.sh YOURNAME` (waits until everybody's files parse), then
`BASE=http://127.0.0.1:8124/YOURNAME node /home/user/jez237-site/scripts/lanternfall/shot.cjs "q=medium&scale=0.6" /tmp/claude-0/s/587735649309/scratchpad/YOURNAME-x 'JS' 720 405`
The JS runs in the page with `G` ready: `await G.start("campaign",{index:0}); G.gfx.post.fade=0; for(let i=0;i<20;i++) G.step(1/30); await shot("name");` It prints the return value plus every console error. `?test` stops the real-time loop, so only `G.step(dt)` advances. `G.step(dt,false)` skips drawing: simulate thousands of steps cheaply. Keep one browser open at a time; look at your screenshots with the Read tool (they are the only proof the look works). Place the camera with `G.player.place(new G.THREE.Vector3(x,y,z), dirVector); G.gfx.cut()`; `G.player.god = true` stops damage.
A full autopilot run of a hollow: `... shot.cjs "q=low&scale=0.3&level=N&ms=80000" PREFIX "$(cat /home/user/jez237-site/scripts/lanternfall/play.js)" 640 360`.
Before finishing run `node /home/user/jez237-site/scripts/lanternfall/check.mjs` (must print ok).
Edit only the files you own. If you need a change elsewhere, make it only if your brief allows that file; otherwise describe it exactly in your report. Do NOT touch git. Keep scratch files in the scratchpad.

## Plug-in points added for 1.2 (hollows VI to VIII; read the named files)
**Specs** `world/levels-deep.js` `DEEP` (appended to HOLLOWS): besides the 1.0 fields each has `lamp`, `threat` (enemy fire colour), `air` (cockpit wet, frost, soot, dust), `cast`, `gifts`, `voices`, `vows` (see vows.js TABLE shape), `twist`, `solids`.
**Looks** `world/deep/<sculpt>.js` default export (NO three.js import: the rock worker loads it): `sculpt(TOOLS, level)` returns `(x,y,z,a)=>metres` (TOOLS = noise fbm ridged worley hash3 smooth clamp; compare SCULPT in world/worker.js; must be cheap, it runs for every voxel near a wall), `surface` GLSL pasted into render/terrain.js for this biome only (just before the "water runs down" block: same variables in scope as the BIOME==4 block), `eco` (same shape as ECO in world/props-scatter.js), `motes` (same shape as AIR in render/motes.js). `world/deep/<sculpt>-shapes.js` exports `shapes` (same form as `S` in world/props-geo.js) for new scatter pieces used by `eco`.
**Twists** `game/twists/<gears|tide|storm>.js` `createX(G)` returns `{load(level), update(dt), reset()}`: the living machinery of the hollow (moving set pieces, colliders, hazards and gifts). It must also work on the random Fathoms graphs (nodes `hall`, `fork`, chimes, warden) and never block a route, a chime, a site or the warden's room; the autopilot must survive it. `G.twists.current` is the running one.
**Wardens** `game/warden-<escapement|gardener|tempest>.js` (placeholders now extend Carillon).
**Choir** `game/enemy-minds-d.js` / `enemy-models-d.js`: `winder` (orrery), `sower` (garden), `fulgur` (glass sea).
**Tempers** `game/tempers.js` (to be written): permanent second natures for weapons, found as gifts named `temper:<weapon id>`.
**New sound names for 1.2** (recorded by the sound builder; unknown names are silent until then): twists `gear-tick gear-clank gear-warn tide-rise tide-fall geyser rain-drop bolt-warn bolt-strike glass-crack`, loops `gear-loop rain-loop storm-loop`; escapement `esc-tick esc-strike esc-wind esc-break esc-chime`; gardener `gard-snip gard-bloom gard-lash gard-seed gard-wilt`; tempest `temp-charge temp-bolt temp-shard temp-eye temp-shatter`; choir `winder-wind winder-rewind sower-seed sower-bloom fulgur-charge fulgur-arc`; tempers `temper`.

## Rooms with a character (1.2)
A hollow's spec may say what each of its rooms is like. The two fields `tunnel` and `rooms` live in `js/world/dress/<hollow id>.js` (one file per hollow, laid over the spec by `dress()`); the map itself (nodes, edges, palette) stays in `levels.js` and `levels-deep.js`. Every field is optional; a hollow without them is built bit for bit as before. At most 12 rooms.
```js
{ id: 'geode', /* ... */
  tunnel: { form: 'hewn', look: { rockA: [.10,.08,.07], mats: ['strata','ash','strata'] } },      // all passages; look and air here are for everything that is no room
  rooms: { gallery: {                                                                              // the id of a node
    name: 'The Bell Loft', shape: 'dome', form: { name: 'ribs', gap: 15, depth: 8, thick: 4.5 },
    look: { rockA: [.20,.17,.12], rockB: [.46,.40,.29], rockC: [.30,.20,.11], glow: [1,.72,.3], glow2: [1,.62,.2], mats: ['pale','strata','pale'], own: 0, vein: .2 },
    air: { fog: [.085,.066,.036], fogDensity: .0042, amb: [.02,.017,.012], tint: [1.04,1,.9] },
    eco: { mix: 0, list: [{ k: 'fan', v: 3, m: 'sea', n: 30, s: [1, 2.6], y: [.2, 1], gap: 3, stand: 'normal' }] }, motes: { level: 'heart' },
    light: [{ kind: 'shaft', at: [.35,.2,.2], dir: [-.3,-1,.1], color: [1,.8,.45], power: 1.6, wide: 5 }], landmark: { use: 'bell', at: [0,.42,0], size: 1 } } } }
```
- **`name`** is shown once in small type when the ship first enters, on the map once visited, and on the pause screen. Give it only to rooms worth a name.
- **`shape`**, the outline: `plain sphere tall flat dome cross ring wedge twin box bell`. `rad: [x,y,z]` overrides the node's size. It is cut to fit the hollow's box.
- **`form`**, the stone: a name or `{ name, ...parameters }`. Built: `ribs hall arches stairs cogs pipes drums weave labyrinth`. Broken: `columns facets shards cubes blades canyon chasm`. Worn: `terraces honeycomb bubbles slabs spiral stalactites wound curtains waves islands roots scales crater dunes`. Strange: `shelves sponge bellows vortex teeth plain`. The parameters and defaults of each are the `d: {}` on its line in `forms.js`. All take `turn` (degrees), `court` (open middle in metres, 13 at a chime or well), `lane` (radius kept open along the ways, 6.4), `rough` (0..1 of the hollow's own noise on top), `grain` (small unevenness, .55), `seed`. With a form or a shape the hollow's random pillars, spurs and bulges stay out of that room.
- Forms need space: under about 24 m radius the court and the lanes eat most of them, so use smaller parameters (`columns` size 4) or a shape alone. Nothing thinner than 3 m survives. In a warden's chamber use only forms that hug the wall (`ribs scales honeycomb bubbles bellows facets waves weave`). `labyrinth`, `cross` with `cubes`, and `flat` with `stairs` leave the least room to fight.
- **`solids`, `carves`**: hand-made stone and hollows, the same prims as `spec.solids`, in metres from the room's middle.
- **`gift: [on, up, right]`** (cache rooms): where the cage with the gift hangs, in metres from the room's middle, `on` along the way in, `right` to the right of it. Without it the gift hangs in the middle. It stays within six tenths of the room's radius (`giftAt` in `levels.js`), and in a Fathom it follows the way in of the room it was dealt to.
- **`look`**: `rockA rockB rockC cover cut glow glow2 vein mats` as in a palette; what you leave out is the hollow's. `mats` from `strata geodeskin crystalcut moss basalt ash ice obsidian pale snow filigree gold`. And: `own` (0..1, how much of the hollow's special surface stays; 0 for a room that should not look related), `glint`, `wet` (1 = as the hollow), `bands` 0..1 with `band` metres (broad stripes of rockC), `seep` (how strongly walls bleed glow, 1). `vein` is loud: keep it under .3 when the form should be read.
- **`air`**: `fog fogDensity amb lift` as in a palette, `tint` (multiplies lift), `exposure` (1), `haze` (how much the mist shines by itself, .9). It closes round the camera over about a second, and a neighbouring room's haze is right from outside. Over fogDensity .005 or haze 1.5 the form disappears.
- In a hollow with water, `air` may also have `water: [r,g,b]` (the colour the water takes while the ship is in that room) and `murk` (how thick it is under water, .03; .01 is clear).
- **`eco`**: a list, or `{ list, mix }` with `mix` the share of the hollow's growth that stays (0 none). Entries are explained at the top of `props-scatter.js`; here `n` is the number in this room. Colours follow the room's glows, except `hot`, which burns in its own (partly blue). **`motes`**: `{ level: 'kiln' }` or any fields of `AIR` in `render/motes.js`.
- **`light`**: `at` is in room sizes, -1..1. `{ kind: 'fill', at, color, power, r }` soaks a region in colour. `{ kind: 'lamp', at, color, power, r, shadow, beat, flicker }` is a real light. `{ kind: 'shaft', at, dir, color, power, wide, spread, soft, long, from }` starts at the rock behind `at` (or `from: 'here'`) and ends where it meets rock. At most 24 shafts in a hollow; two or three in a room are plenty.
- **`landmark`**: `'bell'` or `{ use, at, yaw, size, far, keep, ...own }`, or a list. `keep` metres round it stay free of growth. `rest` (The First Bell only): what stands in the room is drawn up to this far, while its lining goes on to `far`, for the rock behind a lining is not drawn and its room must never be seen without it. `bare: true`: where a year turns, `season-growth.js` grows nothing in this room; `bare: 'roof'`: nothing above its middle (for a painted sky); `bare: 7`: only above its middle and within 7 m of it, where the lining has a round hole. `dusk: [r, g, b]`: its painted sky and its lights times this.
- **`tunnel.form`**: `round slot flat tri hewn throat rifled twin leaf keyhole lancet hex`, parameters as in `TUNNELS` in `forms.js`; `rough` .22. Gate and exit passages stay round. 9 m stay free along the middle.
- **Fathoms** deal these rooms out to rooms of the same role (hub and chime are one kind), give one or two of them another form, and never carry `rad`. The first and last rooms are turned to their own way on and way in (`turned` in `zones.js`: solids, carves, lights, `yaw`, `sky`), so lay them out for the hollow's own map. A landmark whose solids come within 5.5 m of a flight line there is turned about its room, pushed out or made smaller and built again; solids still within 2.6 m let ships through.

**Making a landmark.** Export a function from `js/world/landmarks/<hollow id>.js`; its name is what `use` asks for. It gets `(K, p)`, the kit and the options, and may return `{ update(dt, S), dispose() }`. `common.js` has `bell`, a complete one. Places are metres from the landmark; what you make through K is culled, hidden far off and removed by itself.
- `K.mesh(geo, mat, opt)`, `K.add(object, opt)`, `K.many(geo, mat, n, (i, o) => { o.position... }, opt)` (instanced; `mesh.put(fn)` moves them). opt: `fx` (made with `gfx.fxMaterial`), `near` (metres it is drawn within), `moves` (it swings or sways), `keep` (stays as fine as it was made at any distance: thin lettering, a dial).
- `K.rail(x,y,z)`: metres to the train's line, 1e9 where there is none; keep solids 5 m off its slot (8 m off the line). `K.season()`: `{ k, from, t }` of this room, see "1.4 hooks".
- Shapes over 1,500 triangles get shorter far lists by themselves (`world/coarse.js`). A shape whose parts are moved apart in its own shader needs `geometry.userData.parts = ['attribute', component]`, or points of two parts that share a place are joined.
- `K.stone(a, b)`, `K.rock()` (this room's colours), `K.metal(base, patina, { age, rough })`, `K.glow(color, power, key)`, `K.mat(key, make)` for your own. Never create a material any other way: these are kept over replays. The uniforms you give in `make` are handed over again on every building (textures are not), so a `{ value }` of your own keeps working on a second visit; GLSL text is compiled once, so put no measurements of the room into it.
- `K.ball(x,y,z,r)`, `K.post(a, b, r, r2)`, `K.ring(x,y,z,R,r)` are solid; change their numbers to move them, `off = true` to open them. Ask `K.lane(x,y,z)`: 7 m or more off a flight line for anything solid.
- `K.target(x,y,z, radius, { hp, hit(amount, point), broken })`, `K.light(x,y,z, color, power, r)`, `K.fill(...)`, `K.floor(x,z)`, `K.roof(x,z)`, `K.wall(dx,dz)`, `K.world(x,y,z)`, `K.sound(name, gain, rate)`, `K.rnd`, `K.size`, `K.look`, `K.zone`.
- `S` in update: `time beat bass dist near`. Update is not called when nobody could see it. Create nothing in it.
- Its targets have kind `'prop'`, so the autopilot, homing and boons leave them alone. Do not change that.

**Code**: `G.rooms.here`, `G.rooms.name`, `G.rooms.nameOf(id)`, event `room { id, name }` on the first visit, `level.zones`, and `locate(level.zones, x, y, z)` from `zones.js`, which gives a shared `{ i, w }`: the zone and how much the point belongs to it.

### Chimes, gates and wells (`js/world/chimes/`)
Every hollow has its own family of chime, gate (the exit door too) and well. Position, size, target, charge, light and the calls `setChime`, `setGate`, `setExitGate` are the same for all; only the body, its matter and its movement differ.
**Choosing.** Three optional fields of a hollow's spec: `chimeBody`, `gateBody`, `wellBody`, each the name of a family. Left out, the hollow's `id` decides; an unknown name or id gives the old brass, and `'brass'` asks for it. They are per hollow, not per room, and Fathoms borrow them with the hollow.
| family | chime | gate | well |
|---|---|---|---|
| `geode` | tuning fork of split amethyst in brass | crystal iris | agate rim with points |
| `nave` | drowned organ pipes, barnacles, bell buoys | tide door of bronze leaves | giant shell |
| `kiln` | cracked clay bell, light in the seams | basalt portcullis with melt behind | cracked kiln mouth |
| `rime` | harp of ice strings in silver | organ pipes that part | ring of icicles |
| `heart` | double helix of filament round a dark pearl | a pupil that dilates | nest of filament |
| `orrery` | armillary sphere with a bell and striker | meshing gears | graduated dial |
| `garden` | great bell flower that opens | braided vines that unknot | ring of sepals |
| `shatter` | lyre of fulgurite, strings that spark | panes that slide apart | burst of fused glass |

```js
{ id: 'garden', chimeBody: 'garden', gateBody: 'shatter', wellBody: 'brass', /* ... */ }
```
**What a room changes.** `rooms.<id>.look.glow` and `look.glow2` also colour the chime or well that stands in that room (its lit lines, heart and song). Gates always use the hollow's own glow. Nothing else is needed: a room designer sets the look and the chime follows.
**Space.** A chime fills y -7.9 to +7.5 and up to 4 m sideways from `pos`; its hoops open to about 9 m when it sings. Keep landmarks and solids out of the middle 13 m (`court` does this).
**The light in a well** follows its family too: `LIGHT` in `props-set.js` gives each a kind (0 dust, 1 bubbles, 2 gas flame, 3 snow, 4 double helix, 5 clock spokes, 6 fireflies, 7 lightning) and a colour, which also tints the lamp.
**A new family** (an id without one gets brass): write `chimes/<id>.js` and list it in `FAMILIES` in `chimes/index.js`. `chimes/rime.js` is the shortest complete one. It exports `{ matters, deep, bodyMove, body, ring, heart, mote, poses, wake, sing, basin, gate: { move, shape, look } }`, plus an optional `live(G, o, dt, near, tmp)` for sparks.
- `matters`: up to a handful from `chimes/matter.js` (`metal stone crystal clay melt petal leaf bulb pearl wire fulgurite shell enamel plain`). A vertex colour is `[which matter, polish 0..1, inlaid light 0..1]`; the inlaid light is what shows charge and song, so give every body some.
- `bodyMove` and `gate.move` are vertex GLSL. `aM` is the motion written by the shape (`p.m` or `s.aM`), `aM.w` its kind (0 stands still, 9 is the skirt between a gate and the rock). In a gate `open` runs 0 to 1; `ez(open, delay)` eases it and `RIG(rotation, centre, shift)` moves a rigid part.
- Gate shapes are in radii: y runs through the gate, -z is up. Everything must be outside radius .93 when `open` is 1.
- `poses.heart(o, t, k, E)` sets the Euler it is given and must create nothing. The hoops, heart and motes move by the shared code unless a pose is given.

## Plug-in points added for 1.3 (hollows IX and X, the ending; the design is `DESIGN-1.3.md`)
- **Maps**: entries `stair` and `firstbell` in `world/levels-deep.js`.
- **Rooms**: `world/dress/<id>-near.js` and `<id>-far.js` (each `export default { <node id>: room }`), joined by `world/dress/<id>.js`, which also holds `tunnel`. Landmarks in `world/landmarks/<id>-near.js` and `-far.js` (split further by re-exporting). Looks in `world/deep/<id>.js` (biome 8 and 9) and `<id>-shapes.js`. Chime families `world/chimes/<id>.js` to be listed in `chimes/index.js`, the light in the well in `LIGHT` of `props-set.js`.
- **Twists**: `game/twists/dark.js`, `game/twists/stars.js`. **Machines**: `watcher` in `enemy-minds-e.js` / `enemy-models-e.js`, `pendle` in `enemy-minds-f.js` / `enemy-models-f.js`; both are in the casts already and are dealt out as soon as `TYPES` has them.
- **Sites**: `game/sites/twin.js` (kind `twin`), `game/sites/constellation.js` (kind `constellation`). They also turn up in Fathoms.
- **Wardens**: `game/warden-other.js` (`Other`, kind `other`), `game/warden-firstsinger.js` (`FirstSinger`, kind `firstsinger`).
- **Tempers** (second natures): all sixteen weapons have one. `game/tempers.js` holds the list, the switches and the first nine; `tempers-a.js` pulse, auger, tether, vesper; `tempers-b.js` chorus, lamp, stillwater. Their words are in `SECOND` of `ui/lore.js`. Any projectile must carry `speed`, `pos` and `dir`: `W.bend(b, dt)` in `weapons.js` lets a twist bend it, and a missing `speed` turns its path into NaN.
- **The Climb** (`game/climb.js`, `world/climb/`): mode `climb`, started by the First Singer's end or by `G.start('climb')`. One tall map with a slice of every hollow, no enemies, no collapse. Events `climb-voice`, `climb-note`, `climb-out`, `climb-done`. It ends in `G.finale.begin()`.
- **The morning** (`game/finale.js`, `finale-land.js`, `finale-look.js`, words in `ui/ending.js`): state `finale`; replaces some passes of the renderer and must put them back. For tests: `G.finale.begin({replay: true})`, `G.finale.seek(seconds)`.
- "The end has been seen" is `progress.best.firstbell` or `progress.morning`, never `progress.finished`, which a 1.2 save with eight hollows already has.
- A room form with `mine: true` has walls of its own (tiles, paper): Fathoms does not give it another cave's rock.
- A new sound name needs a line in `LIKE` (`audio/bank.js`, the stand-in) and one in `RULE` (`audio/mixer.js`), or it stays silent.
- **New sounds** may be played under new names at once: an unknown name is silent. List every new name with one line on what it should sound like in your report; they are recorded afterwards.
- Small options of 1.2 not told above: `last: 1` on a carve applies it after the neighbouring room's rock; `ray` on a shaft light scales only the visible beam; `sit` on a chime family is how high the exit basin stands.

## 1.4 hooks (The Side Doors; the design is `DESIGN-1.4.md`)
Everything here exists. Paths are under `js/`. All of it is built. Unknown sounds, types and weapons are skipped, so half a package never breaks another.

**Who owns what.** One package, one agent. Everything not listed belongs to the keeper: report the change you need, with file and line.
| package | files |
|---|---|
| 1 weapons, rack | `game/arms-far.js`, `game/friend.js`, `ui/rack.js` |
| 2 machines | `game/enemy-minds-g.js`, `enemy-models-g.js` (harker, skein, swell), `game/enemy-minds-h.js`, `enemy-models-h.js` (gleaner, bellwether) |
| 3 troubles, second verses | `game/sites/align.js`, `sleeper.js`, `maypole.js`, `game/verses.js`, `ui/glasses.js` |
| 4 Night Line, rooms | `world/dress/nightline.js` (`warden` comes from package 5's file), `world/landmarks/nightline.js`, `nightline-*.js` (not `-shed`), `world/deep/nightline.js`, `nightline-shapes.js`, `world/chimes/nightline.js` |
| 5 train, Last Engine | `game/train.js`, `game/twists/rails.js`, `game/warden-engine.js`, `game/sites/shunt.js`, `world/landmarks/nightline-shed.js`, `world/dress/nightline-shed.js` |
| 6 Almanac, near rooms | `world/dress/almanac-near.js` (start house tree suns a b), `almanac.js`, `world/landmarks/almanac-near*.js`, `world/deep/almanac.js`, `almanac-shapes.js` |
| 7 Almanac, far rooms | `world/dress/almanac-far.js` (c w1 cache cache2 warden exit), `world/landmarks/almanac-far*.js`, `world/chimes/almanac.js`, the figure `skater` in `ASKED` of `game/sites/constellation.js` |
| 8 the year, the Old Year | `game/twists/year.js`, `game/season-growth.js`, `game/warden-oldyear.js`, `game/ride.js` |

**Specs** (`world/levels-asides.js`): `aside`, `after`, `rank`, `home: 'ride'`, `captain: 'bellwether'`, `rail: [node ids]`, `opening: ['burr', ['mote', 5]]`, `plus: [[type, weight]]` (guests), `siteOpts[i]` -> `level.chimes[i].opts`, `palette.day`. Indices: almanac 10, nightline 11. `isLast(spec)`, `rankOf(spec)`, `G.main` (the ten), `G.hollows` (twelve).

**Daylight** (the Almanac; measured in the rooms `suns` and `house` on low and medium). `palette.day: 1`, or `air.day` 0..1 for one room, gives every thin light a dark rim (`uDay`); at 0 nothing is drawn differently. A new `gfx.fxMaterial` for a shot, beam, thread or warning line takes `ink: .6` (its fragment may change `rimInk`); shafts of light, halos and smoke must not. The picture sets its own exposure, so a pale room does not become brighter by paler rock; use `air.exposure`. Keep to:
- on the screen, where the pilot looks: median under 175 of 255, 95 % under 205. `day.js` takes the pictures, `bright.py` measures them (`suns` 154/195, snow at exposure 3.2 158/179, snow at 4.5 175/194; at 9 it was 206/221 and pale machines and the two arcs were nearly lost).
- `air.exposure` 2.0 to 3.2 (never over 4), `amb` .16 to .33 a channel, `fog` at most .13/.19/.27 and always bluer than the walls, `fogDensity` at most .0024, `haze` at most .6.
- rock: `rockB` at most .65 (snow .86), `cover` at most .94, and `rockA` under half of `rockB`: the folds carry the depth. No room in one flat white; behind the usual way in, one large thing darker than .35.
- sky: a painted sky (landmark, `gMaterial` with emissive) stays under .45 linear in its brightest part away from the sun and is deeper blue above (about .10/.20/.42 overhead). Tried as a dome in `suns` (from .45/.45/.42 at the horizon): 152/173, bolts, choir fire and HUD all plain; two and a half times as bright gave 158/176, for the picture evens it out. Tint the horizon, or it looks like fog.
- light: at most two `fill` of power 3 and one or two shafts of power 2.2. Red and pink belong to the choir's fire: no large pink or red surface behind a chime or in the middle of a room.
- pale machines (cantor, burr, gong) on snow read by outline and rim; look at one at 25 m in your room.

**Season** `G.season` (`game/season.js`): `of(zone | number | id)` -> `{ k, from, t }`, always the same object for a room (k 0 winter 1 spring 2 summer 3 autumn; t 1 = settled), `turn(zone, to?)` (true if taken), `on(f(id, q))` -> function that stops it, `tell(id, q)`, `home(zone)` (from `rooms.<id>.season`, else null), `live`. The twist replaces `of` and `turn` in its load; `reset` puts them back. Landmarks read `K.season()` every frame. The Almanac's tune follows `of(room).k` by itself; the twist plays `year-vane`, `season-*` and the loops `leaf-wind`, `noon-hum`. The glowing line along which a season comes over the rock is drawn in `render/terrain.js` (`uTurnA/B/C`, set by `year-engine.js`; the room texture has one more row for it). Without a year `uTurnB.x` is -1 and nothing changes.

**Rail** `level.rail` (`world/rail.js`), null unless `twist` is `rails`: `length`, `size` (scale of the train, 1 or .81 and more), `wrap(s)`, `at(s, out)` (TOP OF THE RAILS; the train's middle is 5.5 * size above), `dir(s, out)`, `near(x,y,z)` -> `{ d, s }`, `stops: [{ node, role, s }]`, `room(s)`. Night Line: 716 m, hall 696, b 134, c 304, via 468, a 0. The rock is open already. Trains: `createTrain(G, { scale, line })` -> `{ scale, line, s, speed, show(on), update(dt), dispose() }`; the twist, the trouble or the warden that wants one makes it and updates it. The toy's `line` is any object with `at dir wrap length`.

**Troubles**: `createX(G, D, c, i, env)` as in 1.1; `env.level.chimes[i].opts?.figures`. `bot()` is a must: the autopilot shoots by itself only at `chime` and `siege` and circles any other for ever. It returns `{ goal, target, first, only, peace, gentle }`; `gentle: true` = no boost, under 12 m/s. End with `D.sing(i)`. Every trouble must also stand in Fathoms rooms.

**Noise** `G.noise` (`game/noise.js`): `make('blast', pos, k?, r?)`; `cur = G.noise.read(cur, e => ...)` (begin with `cur = G.noise.n`); `loudest(pos, seconds, kinds?)` -> entry or null. Entry `{ pos, r, k, t, kind, n }`, kinds `shot hit heavy boost bump carve comet blast`; `k` is how much it stirs a sleeper (pulse or beam .45 a second, a boost .35 a second, a nova .7).

**Weapons**: the definitions stand in `lamps` / `heavies`. A lamp: `{ fire(dt, ticked, first), release(dt), cancel(), step(dt), clear(), reticle(pen) }`; a heavy: `{ ready(), fire(), step(dt), clear(), reticle(pen) }`. `reticle` returning true replaces the plain one; pen = `{ c, seg, arc, stroke(color, w, a), word, sign, toScreen, x, y, gap, K, R, t, color }`. A lamp that throws nothing while held calls `still(ticked)` in `fire`, and `count(n)` when it does (both at the top of `create` in `arms-far.js`), or it is as loud as a beam. A definition may have `bot(t, d, near, P)` -> lots in the autopilot's hat (0 = not now; `t` target, `d` metres, `near` machines close by). `relics = { id: () => geometry }`. Refill values, words and glyphs are in place. All damage through `kit.strike(t, amount, point, dir, kind)`; `kit.noise`, `kit.ext`. `G.weapons.slot(id)`, `.mate(list, i)`. Rack: event `rack { open, alt, id }`; it slows the world for five seconds at most.

**Holding a warden**: every part of a warden has `falter(seconds)`. The fight then runs at an eighth of its speed for that long (1.5 s at most, 5 s until it can be done again, only in the phase `fight`). Kinsong uses it. **Troubles**: `site.lines` is kept for line segments `[[p, q], ...]` that whatever dresses a room must keep clear of (`twists/tide.js` reads it); do not use the name for anything else.

**A friend** (Kinsong): set `e.friend = { P: standIn }`, take `e` out of `G.targets` (then no shot of the ship finds it), `e.dmg *= 2.5`; at the end `e.friend = null` and put it back or quiet it. While it is updated every mind reads the stand-in for the ship: `pos vel fwd right up quat radius alive invuln boosting hull hullMax light speed slow kick sinceHit`, `hurt() shake() push() refuel()`. Its shots carry `friend: true`: they pass the ship and strike the choir and the warden (kind `kin`); they do not home.

**Machines**: `TYPES`, `MINDS`, `systems` in `enemy-minds-g/h.js`, bodies in `make` of `enemy-models-g/h.js` (already looked up). A shape whose parts share a place is safe by `aP1`. Casts, guests, openings and `COST` (harker 2.8 skein 3.6 gleaner 1.4 swell 1.8 bellwether 6) are in; a type appears as soon as `TYPES` has it. **The captain** comes in by a `systems` entry of `enemy-minds-h.js` (`load(C, level)`, `update(C, dt)`, `clear(C)`): when `level.spec.captain === 'bellwether'` it is spawned once, out of sight (`G.world.look(G.gfx.camera.position)` then `G.world.sees`), never while a chime is `waking`. Beat: `C.beat = { by: e, r: 45, open: false, extra: 3 }`; machines in reach hold, `open = true` for the stroke lets them go; the third stroke of the sound `wether-call` falls .82 s after its start.

**Director**: `D.fallAt(s, out)` (metres from the warden's chamber, 0..`D.fallLen`, safe at any time), `D.fallAlong(pos)`, `D.tide` (writable during the fall: `-= 12` throws it back for good, floor -60), `D.tideShown = false` hides the light but not the harm, `D.calm` (ride home: `phase` stays `fall`, no clock, event `fall-start { time: 0, calm: true }`), `D.still`, `D.muster(at, spread, budget, awake, soft, hid)`; `hid` sets machines only where the ship cannot see them. `G.ride.on` is true during the ride home.

**Twists and wardens**: `createYear(G)`, `createRails(G)`, `createGrowth(G)` -> `{ load(level), update(dt), reset() }`; `createRide(G)` is a module of its own. `OldYear` (kind `oldyear`), `Engine` (kind `engine`): replace `extends Carillon` by `extends Boss` (`warden-kit.js`), keep the getters `kind name title`. Both must fit the Fathoms chamber of 48 x 44 x 48 and work without their twist.

**Second verses**: `VERSES[id] = { twist, sites, siteOpts, cast, opening }`; `cast` is added to the first verse's, `siteOpts` are dropped when `sites` change. `G.start('campaign', { index: 2, verse: true })`; kept in `progress.verses[id]`, event `verse-kept { id }`. **The evening of a second verse** is `EVENINGS[id]` in `game/evenings.js`: a pure change of palette, passages and rooms (stone, seams, air, exposure, lights, motes, headlight, landmark numbers), laid on by `verse()`; `level.spec.evening` is set then, and the twists `dark`, `storm` and `stars` begin differently for it (in the dark, with far lightning, with small moons in the first room). `sea` there is the colour of deep water, and a room set to `null` in `rooms` keeps its first evening (the morning at the end of X). `gfx.flare` (0..1, set each frame by the storm, read by `rooms.js`) lifts air and picture for far lightning. First verses are never touched. Hollows with the twist `year` have none, their rooms turn. Ammunition is not carried into a verse or a side door. **Glasses**: `GLASSES[id] = { name, color: [r, g, b] }`; `wear(G)` puts the chosen one into the headlight at the same brightness (it runs at every load and on the event `glass`).

**Chime families** almanac and nightline: a default export as in `chimes/rime.js` instead of `null`; the light in the well is set in `LIGHT` of `world/props-set.js`.

**Testing 1.4.** Your own snapshot always (`mysnap.sh NAME`), at most two browsers, `</dev/null` for node. From the repository root:
- `node scripts/lanternfall/check.mjs` parses everything and runs `check-rail.mjs`; it must print ok.
- Autopilot: `BASE=http://127.0.0.1:8124/NAME node scripts/lanternfall/shot.cjs "q=low&scale=0.3&level=10&max=900&ms=90000" OUT "$(cat scripts/lanternfall/play.js)" 640 360`. Also `level=2&verse=1`, `depth=5&seed=11`, `climb=1`, `diff=0..2`, `pace=2`, `every=10` (a line every ten seconds: place, room, objective). `level-done` in the log is the proof.
- Daylight: the same with `"q=low&lv=10&room=suns&w=pulse&kinds=gleaner,cantor,gong"` and `day.js` at 960 540, then `python3 scripts/lanternfall/bright.py OUT-f0`. `set={"air":{"exposure":3}}` tries values without touching a file.
- Weight: `"q=low&scale=0.2&top=14&levels=10"` with `views.js` at 640 360. Budget a view at medium: 190 draws and 700k triangles, aim 150 and 450k; at low nothing over 400k.
- The Climb brings its slices in during flight only where `KHR_parallel_shader_compile` exists; headless set `G.climb.ahead = true` before `G.start('climb')`. `G.climb.late` counts slices that came too late.

## 1.5 hooks (Another Night; the design is `DESIGN-1.5.md`)
Everything here exists in the code, and nothing in it is a stand-in any more. Paths are under `js/`. Unknown sounds, types and landmarks are skipped.

**Who owns what.** One package, one agent, and nobody else writes there. Everything not listed is shared and finished: report the change you need with file and line, do not make it. New files of your own: begin their name with that of a file you own.
| package | files |
|---|---|
| B1 likeness, fallen chime, lid | `world/likeness-mesh.js`, `game/twists/likeness.js`, `likeness-look.js`, `likeness-play.js`, `likeness-lid.js`, `game/sites/model.js` |
| B2 rooms of the Table | `world/deep/table.js`, `world/dress/table.js` (the tunnel), `table-rooms.js`, `world/landmarks/table.js` (the list), `table-near*.js`, `table-far*.js`, `world/table-toys.js`, `world/chimes/table.js` |
| B3 Lay Figure, mat, tray | `game/warden-layfigure.js`, `warden-layfigure-body.js`, `world/landmarks/table-mat.js`, `table-tray.js`, `world/dress/table-mat.js` (rooms `a`, `warden`), `game/sites/tilt.js` |
| B4 rooms of the House | `world/deep/covered.js`, `world/dress/covered.js` (the tunnel), `covered-rooms.js`, `world/landmarks/covered.js` (the list), `covered-near*.js`, `covered-far*.js`, `world/chimes/covered.js` |
| B5 sheets, lamps, way home, Housekeeper | `game/twists/hearing.js`, new: `hearing-cloth.js`, `hearing-lamps.js`, `hearing-home.js` (import them in `hearing.js`), `game/warden-housekeeper.js`, `warden-housekeeper-body.js`, `world/landmarks/covered-bed.js`, `world/dress/covered-bed.js` (room `warden`) |
| B6 three troubles of the House | `game/sites/parlour.js`, `drip.js`, `sleepless.js`, `world/landmarks/covered-sites-parlour.js`, `covered-sites-bath.js`, `covered-sites-nursery.js`, `world/dress/covered-sites.js` (rooms `a b c`) |
| B7 four weapons | `game/arms-night-hand.js`, `handful-table.js`, `arms-night-glass.js`, `arms-night-voice.js`, `arms-night-shade.js` |
| B8 machines | `game/enemy-minds-i.js`, `enemy-models-i.js` (poppet, turncoat), `-j` (drape, snuffer), `-k` (ragpicker) |

Shared and closed: `twists/hearing-paint.js`, `hear.js`, `peace.js`, `sites/kit*.js`, `night*.js`, `guests*.js`, `moths.js`, `tempers-c.js`, `levels*.js`, `director.js`, `weapons.js`, `enemies.js`, `bot.js`, all of `ui/`, `audio/`, `render/`.

**Spec** (`world/levels-asides.js`; indices covered 12, table 13): `owe` metres from which a room gets its machines (95; table 145) · `lines` `{ start waking sing gate fall ride vault still }` each `[sentence, title]`, null, or a list, one for each chime that has sung · `hush` a chime that sings makes no crystals and no wave · `noPatrol` · `home: 'ride' | 'tiptoe' | 'lid'` · `captain` · `siteOpts[i]` -> `level.chimes[i].opts`. None of them reaches a Fathom. `level.spec.fathom` is its number there.

**Hearing** `G.hear` (`game/hear.js`), in every hollow; without the twist a ring is a rolling shell of light and `wipe show keep` do nothing.
- `ring(pos, metres, color = 'ivory', speed = 40, tag = '')`; colours by name `ivory green brown clay blue gold vermilion red yellow`, or `[r, g, b]`, or a Color. The ring belongs to a pool: do not keep it. `G.hear.ring(tap.pos, 22, 'blue', 14, 'drip')`
- `reach(pos, rad = 0, tag)` -> the ring whose front passes there in this very frame, or null. Ask once a frame, in `update`.
- `wipe(pos, r)` takes paint away (the Snuffer) · `show(pos, r)` every frame, like a light · `keep(pos, r)` -> `{ off() }`, for good, 12 at most: three wells and caches have theirs, `hearing.js` keeps them.
- `G.noise` makes rings by itself through the painter: shots, hits, boosts, bumps. Two new kinds: `voice` (Elsewhere) and `bell`.
- `G.twists.current.paint` (House only): `back(0 red | 1 blue | 2 yellow, now)`; `hearing.js` does it on `chime-singing`. Bolts, marks and warning lines in the forward scene keep their colours.

**Ink: limits for every room of the House**, measured with `ink.js` and `bright.py ink` (below): median 80 to 115 of 255, p95 under 185, p5 over 40, under 1 % above 215, in ink and in colour, and paint may move the median by 3 at most.
- The proof (a light patterned test room with covered furniture, medium, words hidden): ink 50 / 99 / 172 (p5, median, p95), 0.4 % over; with rings running 51 / 101 / 171, stained 52 / 99 / 171. The stand-in Forty Chairs: 55 / 82 / 129 in ink, 57 / 82 / 127 in colour. The stand-in Bagged Chandelier loses ten from ink to colour (91 to 81), because its red has an L of .24: that is the grey zone the next line forbids. The Grand Piano's stand-in is too dark (77).
- Rock L (.30 .59 .11) between .30 and .65 on six tenths of the walls, trim and floor under .08, little between .10 and .30, where it goes grey. A print or bands 3 to 6 m apart on every wall, no two rooms alike. `exposure` 1.35, `haze` .4, shafts of power 1 at most, `fill` 2.2. Cloth L .55 to .70, never over .74. True colours over .6 saturation. Rock `mats: 'pale'`, as the stand-ins have it, draws strong grey marbling over a print: use `'snow'` (smooth) as the test room did.

**Peace** `G.peace`, one owner of holding still. `claim(who, rank = 3)` -> true if it is theirs (3 a trouble or warden, 2 a small room of the likeness), `release(who)`, `still(seconds, who)` (under 3 m/s for so long, and meant for `who`; without `who`: and nobody has claimed it), `owner`, `calm`, `slow`. A trouble claims as itself, `G.peace.claim(site)`, and is released when its chime sings; everything is dropped with the hollow.

**Arrival** `G.arrive` (`game/arrive.js`): from the opening of a hollow, and after a relight at its start, nothing notices the ship and nothing hurts it until the pilot has flown 12 m or used a weapon, then 2.5 s of grace. `waiting`: nothing done yet, `on`: that or the grace, `stir()` ends it, `begin()` starts one. What moves by itself and could finish a trouble or send something out asks `G.arrive.waiting` first. A test that hurts the ship at once calls `G.arrive.reset()` before. `siteOpts[i].crowd` (Table .7): how large the crowds of a siege are.

**Director**: `D.sing(i, { still, far })`: `still` a soft note and `The chime sleeps` (do not play `bell-sleep` yourself), `far` pays at the ship. `D.say(key, tone)` reads `spec.lines`. `D.calm` is true for `ride` and `tiptoe` (no clock, `phase` stays `fall`, event `fall-start { calm: true }`, music `silence` for `tiptoe`). For `tiptoe` nothing else happens yet: `game/ride.js` wakes only for `ride`, the walk home is B5's. `lid` is the ordinary fall: `D.tideShown = false`, `D.fallAt(s, out)`, `D.fallTime`, `D.tide`. Events new in 1.5: `chime-singing { i, left, still, far }`, `doors-open`.
Night: the director leaves a descent by `D.leave({ color, time })`; `G.night.doors.take` and `pick(side)` are for doors and tests only.

**Props**: `G.props.leanChime(i, angle, axis, pivotY = 8)`, `moveChime(i, v | null)` (null: back home), `chimeTargets[i].pos`. Body, light, target and collider go along. **Rooms**: `G.rooms.shafts` `[{ a, dir, len, r0, r1, zone }]`. **Player**: `place(pos, dir, { keep: true })` keeps the speed; `dry(p)`. **Siege** (Pop-up Book): `G.director.chimes[1].site.thirds` 0..2, `progress` 0..1, `goal()`.

**Free floor** `freeStand(G, level, node | id, r, { lane = 7, drop, tall = 2r, near: [a, b], from, not: [{ pos, r }], toward, flat = .35r, solid = true })` from `sites/kit2.js` -> `{ pos, yaw, rough } | null`, always the same for the same rock, about 2 ms, in the site's create. Tried in the chime rooms and hubs of six hollows and in four Fathoms: r 4 was found in 46 of 46, r 6 in 40, r 9 in 28, r 13 in 10. So the great tray of `tilt` lies under its bell and does not ask, or shrinks. Every trouble needs an answer for null.

**Troubles**: `createX(G, D, c, i, env)` as in 1.1 and 1.4, exports `createTilt Parlour Drip Sleepless Model`. `level.chimes[i].opts`: `{ body: 'horse', catches: 5 }`, `{ far: true }`. `bot()` -> `{ goal, target, look, first, only, hold, gentle, peace, free }`: `look` a place to look at while flying, `hold` stand still there, `free` fight as usual. Fathoms deal all five from their second depth on. Nights deal all five too: they are in `KINDS` in `night-deal.js`, `model drip sleepless` in `SLOW` (one of these at most in a descent), `tilt parlour` in neither list (half a minute for whoever understands them, under a minute without help). After a release `KINDS`, `QUICK` and `SLOW` never change, for that turns old dates.

**Likeness** `G.likeness` (Table only, else undefined): `{ on, pos, scale, spark, holder, toSmall(p, out), toGreat(p, out), strike(point, dir, power), hold(by | null), room(id) }`; small = `pos` (0,-46,0) + 1/7 of great. Today `strike` gives false, `spark` and `room()` null: ask for them each time. Parts are `(G, L) => ({ load(level), update(dt), reset() })`. `likenessOf(field, level, step = 3, rest)` -> geometry (async, `rest` between slices), `toysOf(level, toSmall)` -> geometry | null: B1 draws the toys when B2's file gives them.
**The Table's room** (seen, keep them): `rockA` .018 .042 .046, `rockB` .050 .105 .110, `rockC` .028 .060 .064, `own` 1, `amb` .034 .044 .050, `fog` .022 .032 .036, `exposure` 1.5, `haze` .2, `shape` box, carve `{ k: 'cap', a: [0,30,0], b: [0,38,0], ra: 44, rb: 44, blend: 3 }`, one lamp (1 .88 .70) at (0,6,0) r 62. Paper sky r 42 at y 27 (B1). Table top at y -59, 66 x 66 m, legs to -74 (B1). The way from the plan comes out at (-49, 0, 8), 67 m from the model. The other rooms: `rockB` is the colour of the small room, `card` in `table-rooms.js`. Great things stand round the wall, off the middle 36 m.

**Wardens**: `LayFigure`, `Housekeeper`: replace `extends Carillon` by `extends Boss` (`warden-kit.js`), keep the getters `kind name title`; `bot()` -> as a site's. Both must fit the Fathoms chamber of 48 x 44 x 48 without their twist. The night flies them at `spec.wardenHull` .75. `EPITAPH` and words are in.

**Weapons**: indices are fixed: lamps 10 `burningglass` (key 3), 11 `elsewhere` (key 4), heavies 10 `handful` (key 7), 11 `silhouette` (key 8). Module form as in 1.4 (`lamps` / `heavies`, `relics`, `create(kit)`). New in the kit: `eachBolt(f)` over living Pulse bolts · `bolt(id, dmg, speed = 120, size)` · `hint(id, text, sub)` · `room(w)`. `G.weapons.enemyShot({ ..., as: id, friend: true, from: e, lean: [radians, radians a second] })`: a shot never strikes `from`. A heavy with `regrow: s` gets one back every s seconds. `def.bot(t, d, near, P)` -> lots. `HANDFUL[level.id] = { name, shape?, color?, dmg?, land?(kit, p, n, t) }`.
**Machines**: `G.enemies.lure = e => standIn | null` (`standIn(o)` in `friend.js`): who gets one hunts it, `e.lured` is set, its shots lean and do three times the harm to its own. `G.enemies.rouse` 0..1, how much alarm a waker passes on (null: .5). **Both belong to whoever sets them and are cleared with the hollow: set them each frame, give them back.** `spawn(type, pos, { fixed: true })`: stays at `e.anchor`, is in no count, is never dealt. Ragpicker: `C.rags = { due, e, heaps }`, nothing calls it yet, B8 does; the bellwether has `C.captain`. `G.run.heaps` is carried from descent to descent as it stands. Bodies wake with `C.art.ready([types])`.

**Sound**: all 75 names of 1.5 are recorded and ruled (`sfx-list.json` has them with their lengths). Loops through `G.audio.loop(name, { pos, gain })`. `paint-ring` is played by `hearing.js`.
**Sketchbook**: a room gets a page when it has a `name` and a `landmark` whose build gives a place: an entry of `G.landmarks.live` with `at` and `rad`. Every room of both hollows needs one. A look counts when nine of fifteen rays spread over the page end inside the room and beyond its near side. A warden's room is drawn from inside its open gate, before she wakes, and the last room is drawn on the way home, also where a clock runs.
**Words** are in `ui/lore.js` as the design has them. Say nothing else on the screen.

**Moths** (`game/moths.js`): at most three sit on the ship, one under fingers, at the edge of the glass. They are gone within a quarter of a second when it moves or fires or something wakes, and none nearer than nine metres is drawn over the ring, its numbers or the words. In the night two hull a second while any sits, twenty a room.

**Words** (`toast`): a note with tone `info` waits until the one before it has gone (up to eight in line, forty seconds at most; one pushed away before it could be read goes back to the front). `good warn danger` and anything with `time` under 3 come at once.

**Starting**: `load(level, rest)` of every module is awaited. Whatever takes longer than a few milliseconds goes piece by piece, with `if (await rest()) return;` between them. The director makes the bodies of the choir and the three troubles that way.

**Gates**: an open gate is a ring in a wall that the rock field knows nothing of. Whoever flies by itself asks `through` in `bot.js`: a way that would cross the wall beside the opening goes through its middle.

**Budgets**: 150 draws and 450k triangles a view at medium, 400k on low. Likeness 9 draws 41k, Lay Figure 11 and 72k, Housekeeper 6 and 40k, cloth lamps and door lines 6 and 60k, a machine 2 draws, a weapon 2 while in use, a trouble 5 and 14k. Nothing solid within 7 m of a flight line.

**Testing 1.5.** Own snapshot, `mysnap.sh NAME`, one browser each, `</dev/null` for node, commands under 100 s or in the background. `S="BASE=http://127.0.0.1:8124/NAME node scripts/lanternfall/shot.cjs"` from the repository root. A hollow by autopilot takes about a minute at `q=low&scale=0.3`, for the time in a run is not the time on the clock.
- All: `node scripts/lanternfall/check.mjs` and `node scripts/lanternfall/night-deal.mjs` must print ok.
- Whole flights: `$S "q=low&scale=0.3&level=12&max=900&ms=330000" OUT "$(cat scripts/lanternfall/play.js)" 640 360`. `level=12` House, `13` Table; `depth=12&seed=1` a Fathom on the Table's rock with `model`, `depth=12&seed=7` on the House's; `night=20270317` a whole night; `diff=0..2`, `every=10`. `level-done` or `night-done` in the log and `errors: 0` are the proof.
- B1, B3, B6, a trouble alone in a strange hollow: `pair=heart,kiln&step=3&kind=sleepless` (or `tilt parlour drip model`); `step=0..2` has a second one beside it. Fathoms with a new trouble: `depth=5&seed=1` (drip), `depth=23&seed=1` (sleepless).
- B4, B5, B6, ink: `$S "q=medium&scale=0.6&room=hall,piano" OUT "$(cat scripts/lanternfall/ink.js)" 720 405`, then `python3 scripts/lanternfall/bright.py ink OUT`: `!` is outside the limits, and look at `OUT-sheet.jpg`.
- B2, B4, weight: `views.js` as in 1.4 with `levels=12` or `13`, medium and low.
- B7: `$S "q=low&scale=0.2&ids=burningglass,handful" OUT "$(cat scripts/lanternfall/harm.js)" 320 180` counts what ten shots do to two dummies in a bare room; without `ids` the 20 weapons of 1.4, whose numbers must not move (pulse 1260, prism 1260, auger 1445, arc 1932.84, tidebow 1800, halo 936, chorus 1280, drawstring 1540, parasol 1998.758, nova 5206.625, singularity 3044.448, tether 152, seedstone 1985.067, stillwater 1404, couplet 660 + 250). `play.js` with `level=0` for the balance.
- B8: `day.js` with `lv=0&room=gallery&kinds=ragpicker,poppet`. Every tell and every answer of the five machines, by script and without a picture: `$S "q=low&scale=0.2&only=poppet,drape" OUT "$(cat scripts/lanternfall/machines.js)" 320 180`, query `diff= pace= only=poppet,drape,snuffer,turncoat,ragpicker lv=`. It prints ok or FAIL for each.
- A picture gives up after 30 s: between two of them draw only every fifth step (`G.step(1/30, i % 5 === 0)`), and `await` something now and then, for loading and the morning go on only then.
- A page can do anything by hand: `await G.start('campaign', { index: 12 })`, `G.player.god = true`, `G.step(1/30, false)` without a picture, `await shot('name')`.

## 1.6 hooks (The Open String; the design is `DESIGN-1.6.md`)
Each is a no-op in a hollow without `land`. `G.level.land` says whether there is a sky. The hollow is number 14: `await G.start('campaign', { index: 14, demo: true })`.

**The day** (`game/twists/daylight.js`, is `G.twists.current` there): `lit` the ship is in the sun, .15 s late · `k` the same eased 0..1 · `sun(p)` 0..1 at any place, dust balls counted (rules ask this and never `G.open.sunAt`) · `shown` seconds for which a shot from the shade still gives the ship away · `sweep` seconds left of the running shadows · `peace` seconds in which nobody begins · `quiet` seconds in which nothing notices the ship: set it higher for a first look (`first-place` sets 12) · `step` chimes that sing · `fired` seconds since the last shot · `near(p, r)` nearest shade one can fly to straight, or null · `refuge()` for the autopilot. Event `daylight` `{ lit }`.
In the sun the lantern fills by 5 a second to the brim (`G.player.refuelSun`). In any shade, after 1.5 s of stillness, 2 hull a second up to 60.
Whoever has not fired for 8 s is only looking: a blow costs a quarter then, until the warden wakes (`G.player.mild`).
Words: the director says the name, the three steps and nothing else (`OWN` in `director.js`, or `spec.lines`); all other sentences go through `G.words.say(key)` (`ui/words.js`).

**Machines** (`game/enemies.js`): three hooks, null elsewhere, set by `daylight.js` in every frame.
- `C.hidden(e)` true: this one cannot see the ship though nothing stands between them. `C.truce(e)` true: it may look and not strike. `C.began(e)`: it has just been let strike.
- `C.mayStrike(e, true)` asks the truce by itself. Whoever begins without it (a slow tell, a burning patch) asks `C.truce?.(e)` before the tell, and gives its token back with `C.rest(e)`: the peace of 20 s begins with that.
- A kind with `T.open` (metres) sees, stays awake and is drawn that far. `e.lit` 0..1 is the sun on it, asked for five machines a frame. A sleeper on whom the sun begins to shine wakes, within 260 m and as long as fewer than five of the open are awake. Without a foe for 4 s a machine goes home, folds and sleeps. A hit on a sleeper counts x1.5 only within 60 m.
- New kinds: `enemy-minds-l.js` with `enemy-models-l.js` (heliotrope, fermata), `-m` (cutpurse). `TYPES`, `MINDS`, `systems` in the first, bodies in the second.

**Cast** (`spec.posts = [[kind, x, y, z, from step, from difficulty], ...]`, `game/director.js`): nothing else is dealt, no owed rooms. The first 18, 24 or 28 of the old kinds are taken, in the order of the list. Of each new kind one fewer on Easy, at least one. Step 0 stands there at the start, the rest comes while the shadows sweep, more than 90 m away and out of sight (behind the pilot or behind something). Never more than 38, nor more than 9 new ones. `e.post` is the row. What a waking chime calls (`D.wake`, `budget`) is dealt from the old kinds in the list.

**The hour** belongs to the director: `G.open.setStep(n, 12)` when the n-th chime sings, step 4 in 30 s when the warden wakes, step 5 in 10 s when it is over, 0 s on load and after a relight. A warden with `hour = true` moves the sun itself from its waking to its end.

**The spec**: `first` a node that is the goal until it has been seen or a trouble has begun (event `first-place`) · `bloom: 'none'` a wave of dust instead of crystals · `par` seconds · `leash` metres the ship may go from the warden's place (and `this.leash` in `warden-kit.js`) · `homeAt: 'exit'` the way home ends at the exit node · `home: 'wing'`.

**Way home** (`game/wing.js`, `G.wing`): `on` `done` `mode` · `goal(out)` `text()` for the mark · `bot()`. `D.calm` is true and no clock runs. The director ends the flight when `done` is true and at no other time. `D.fallAt(s, out)`, `D.fallLen`, `D.fallAlong(p)` as before.

**Rest, wind, dust** (`game/open-rest.js`, `G.rest`): `on` the ship sits in a resting place (`at` its well): nothing notices or hurts it, and any stick lifts off. `leave()`, event `rest` `{ on }` · `still` seconds of stillness · `pushed` seconds the round wind had hold of the ship in this flight, `wind` 0..1 how near it is · `dust(p, r, seconds)` a ball of dust that is shade in the rule and in the light, with its smoke · `dusty(p)` · `tell(key, text)` one sentence through `G.words.say`, never twice.
`G.player.outside = { fade: [from, to], wind(pos, out, vel, dt) -> bool } | null`: thin air and wind. It moves the ship and never its nose. Only a pilot who leans against it for three seconds is turned, slowly (not with reduced motion).

**Shadows for rules and stories** (`game/open-shadows.js`, `G.shadows`): forty flat dark shapes on whatever lies below, one draw, asked for again in every frame. `of(p, out)` metres along the light to where the shadow of p lies, or -1 · `lay(kind, pos, size, yaw, k, a, soft)` lies on the ground · `cast(kind, p, size, roll, k, a, soft)` the shadow of something flat that hangs at p, size metres across half. Kinds `disc ring hand moth bird strip arc`, `a` 0..1: how wide the hole, how far the hand is shut, how far the moth is folded into a dart, how the bird's wings beat. Nothing is drawn where the sun is not. The round shadows of the ship and of the machines are not here, the light throws those.
Example: `G.shadows.lay('hand', e.pos, 4.5, yaw, .95, grip)`.

**Autopilot** (`game/bot.js`): follows `bot()` of the site, the warden, `G.wing` and the twist, all as `{ goal, target?, look?, first?, only?, hold?, gentle?, peace? }`. It shoots at machines with `T.open` from 130 m, at others from 85. Under 50 hull in the sun it goes to the shade first. A site that is not the plain chime has to name its `target`.

**Sky and sun** (`game/open.js`, `G.open`; its head lists everything): `on` · `land.at(x, z)` height of the far ground · `sun` · `hour` degrees · `step` · `night` 0..1 · `out(p)` metres to the end of the country, below 0 inside · `setHour(deg)` `setStep(i, seconds)` · `sunAt(p)` `skyAt(p)` `cloudAt(p)` 0..1 · `shadeNear(p, r)` · `shade[]` functions `(p) => 0..1` for shade the picture draws by itself · `dust(p, r, seconds)` · `wing(i, centre, u, v, k)` a flat dark thing, i 0..3, u and v its half axes in metres, without centre gone · `clouds[i]` = `{ x, z, rx, rz, y, th, vx, vz, hold }`, held and moved by `Object.assign(G.open.clouds[i], { x, y, z, hold: 1 })` in every frame · `casts(mesh, capsules)` `recast()` · `dash = { dim, hand, thread }` said again in every step · `beam = { k, len }` · `flat = { blur, aberration, grain }` (is `G.gfx.outside`, null elsewhere). Hours of the steps: 20, 15, 12, 9.6, 4.5, -6 degrees.
ONE TRUTH: what the picture shades and what the rule says are twins, `sunK()` in `render/outdoors.js` and `sunAt()` in `game/open.js`. Shade that a package brings goes in through `dust`, `wing`, `clouds`, `casts` or `shade[]`, and both know it.

**The country** (`world/land/`): `string-map.js` has the shapes (`body(x, z)` metres inside the outline, `wood(x, z)` height of the upper face, the outlines `bridge(x, y)` `scroll(z, y)`, `string(i, t)` a place on string i, `BR PEGS CUP HILL PLACES MESAS CANYON CRATER`), `string-nodes.js` nodes, ways, `POSTS` (every old one stands in the shade at 20 and at 9.6 degrees and within 60 m or so of its place, so that something is near within a second), `string.js` the volume, `trees()` -> `[x, z, height, y of the root]`, `crowns(list)` their capsules, `bridge2(|x|, y)` and `scroll2(z, y)` true distances to those two outlines, `ARCH DRUMS WINDOWS HEAPS`; the patch is `PATCH` in the nodes. `core(x, y, z)`: metres of what no blast takes. `fine(x, z)`: where far rock keeps its corners. Rock is 2.0 m a cell, 2.4 on low. `NO_LAND` in `levels.js` is spread over every made-up spec. `gateBody: 'none'` and `wellBody: 'none'`: no body there. Rooms: 12 in a hollow, 16 where there is land (`OPEN_ZONES`).

**Things on the cello** (`world/landmarks/string-kit.js`): `wood(K, more)` the one material · `new Cut()` with `tri quad strip turn board build`, points are metres of the WORLD · kinds `DUST SPRUCE BARE FLAME MAPLE EBONY PAPER ROSIN BOW STONE FRESH PEARL` = 0..11, a point's `k` is `[kind, worn, varnish, dust]`, `NONE` no dust · `plate(x, z)` the paint of the ground there · `ringsOf(f, box, step, even)` outlines of `f(u, v) > 0` · `edge(cut, ring, top, o)` `strands` (string-edge.js: the finished piece, the crack, is the measure for the rest) · `put(K, geometry, material)` · `casts(K, mesh, capsules)` shadow in the picture, and in the rule with `capsules` · `local(K, x, y, z)` · `offer(K, use, api)` -> takes it back · `counted(name, [draws, triangles], fn)` counts what a package makes and prints `budget ...` in test mode, `G.budget[name]`.
Example: `const m = put(K, cut.build(), wood(K)); casts(K, m, [[0, 0, 0, 0, 20, 0, 2, 1]]);`
What stands in the volume throws its shadow already. A mesh over it is 2 % larger, or the two fight.
Landmark rows in `dress/string.js`: `use at reach far` as ever, `wide` metres round it of which some part has to be in view, `seen [x, y, z]` half the size of what its page shows, `page: false` no page in the book.
Handles, each may be missing (`?.`): `G.strings.sound(i, k)` `.light(i, k)` `.pos(i, t, out)` `.amp` `.lit` (0 the lowest, t 0 at the bridge) and the event `string` `{ i, k }` · `G.places.page.note(i)` `.fill(i, k)` · `.mended.peg(i)` `.glow(k)` `.fall()` · `.cup.drop(x, z, k)` · `.horizon.answer(i, k)` `.at(i)` · `.hill.show(bool)` · `.curl.ring(k)` · `.birds.rise(k)` `.fly(path, seconds)` `.bird` · `.stone.breath(k)` · `.grove.trees`.

**Words** (`ui/words.js`): `G.words.say(key, own)` `done(key)` `told(key)` `drop(key)`. Keys `inside seen shade wind thin rest page mended cloud climb night read curl last`. Names, steps and the gate are the director's. Nobody writes a sentence of his own.
**Sounds and tunes**: all fifty are recorded and in `scripts/lanternfall/sfx-list.json`; `G.audio.play(name, { pos, gain, rate })`, `G.audio.loop(name, { pos, gain })`. Tunes `string` and `nocturne`. Loops of a package end in its `dispose` or `reset`.
**Screens**: HUD classes `racking sketching carding`; pages of the book `G.save.progress.pages` (key hollow/room), lore keys as in `ui/lore.js`.
**Relight in Fathoms**: a warden's `resume(n)` begins at part n (seven old ones have it now, the Nocturne must).

**Where things are.** Paths under `js/`, budgets at medium.
| | Files | Budget |
|---|---|---|
| The cello | `world/landmarks/string-body.js` with `string-body-*.js` (bridge, scroll, edges, bow, hit, wood), `string-strings.js` | 9 draws, 45k |
| Places and horizon | `string-near.js` with `string-near-*.js` (ink, paper, cup, mended, fine), `string-far.js` | 11 draws, 35k, about 5 and 20k in one view |
| Grove, birds, stone | `string-grove.js` with `-bough -root -air`, `string-lives.js`, `string-stone.js` with `-air` | 8 draws, 31k |
| First minute | `game/twists/string-out.js` | none of its own |
| Way home | `game/wing.js`, `wing-way.js`, `wing-touch.js` | none of its own |
| Machines | `game/enemy-minds-l.js -m.js -m-marks.js`, `game/enemy-models-l.js -m.js`; second natures `game/tempers-d.js` | 7 draws, 18k from afar |
| Troubles | `game/sites/page*.js mended*.js cloud*.js`, `world/chimes/string.js` | 3 draws at once |
| The Nocturne | body `game/warden-nocturne-body.js` with `-moth -paper -figure -air` (poses are listed in its head), mind `warden-nocturne.js`, night `warden-nocturne-sky.js` | 8 draws, 31k near, 8.5k from 150 m |

The hill of paper is guarded twice, by the ball round the warden's room and by `core()`. Only an edit marked `bare: true` takes its rock away, never the wood below it (`field.edit`, `core(x, y, z, bare)`): that is how she rises. `G.wardens.current.wants` names a heavy weapon she cannot resist: the HUD lights it up once. `G.enemies.purse.show(pos, dir, { k, shut, let, heat, size })` draws a Cutpurse's hand for a story. The great bird throws its own shadow.
**All together:** aim 130 to 150 draws and under 450k triangles at medium, 90 and 380k on low; it fails over 150 and 520k. As joined, a whole autopilot flight at difficulty 1, one frame drawn every two seconds: at medium a median of 93 draws and 271k, 95 % under 126 and 357k, the worst 134 and 419k. On low a median of 82 and 183k, 95 % under 109 and 252k, the worst 119 and 302k, which is over the 90 and 260k that were meant for low. The first three drawn frames after loading are outside this (up to 297 draws: every piece of rock is still counted as seen).

**Loading open country.** `world/worker.js` hires two helpers (the same file) before it starts, when the machine has more than three cores: one makes the far grid and the far mesh, the other lays out the near ground from 54 % of the depth on, and then both do half of the light volume. A nested worker only starts once its parent's event loop is free, so hire first and wait for `up`. Without helpers, or if one is lost, the worker does the same work alone: field, light, grid and mesh are the same to the last byte. `seamless` and `sureness` are in `world/land.js` and run there too (`light.soft`, `light.sure`). `quick(P, S)` in `land/string-map.js` gives the same number as `poly(P, x, z)` and knows for fields of S metres which edges can matter: use it for any outline asked a hundred thousand times. On the page, `wardens.load(level, rest)` prints the Nocturne's paper sheet by sheet (`engrave`), but without `rest` it stays synchronous, for a relight needs its warden in the same breath; `open.load(l, rest)` pours the first sunlight in slices. The bar: 0 to .8 the rock, .8 to .995 the rest (land levels only). It never runs back.

**The door above** opens with the first hollow that falls, not with the fourth it stands over (`opener(h)`, `opened(P, h)` in `world/levels.js`), so nobody with a save waits for it. Until it has been kept the title has it as its second line, and its plate says New. With an empty save the line is there too, with a kind word that one hollow first is better, and one press on it flies out and opens it for good (`progress.seen.eager`), the same as `Go up all the same` on its page under Hollows.

**Testing 1.6** (own snapshot, one browser at a time, `</dev/null`):
- `node scripts/lanternfall/check.mjs` and `node scripts/lanternfall/open-check.mjs` (both voxel sizes; `... games/2026-12-27/lanternfall 2.4` one of them): air on every way, wind, seam, blasts, heart on the paper, posts, the way out. Both end with `ok`.
- A whole flight: `node shot.cjs "q=low&scale=0.3&level=14&diff=1&pace=1&max=1300&ms=150000" OUT "$(cat play.js)" 640 360`. `G.rest.pushed` stays 0, `G.bot.lost` undefined.
- A place by itself: `await G.start('campaign', { index: 14 }); G.player.god = true; G.enemies.clear(); G.open.setHour(9.6); G.player.place(pos, dir); G.gfx.cut();` then about 12 steps `G.step(1/30, true)` and `await shot('name')`. Good places to stand: rim (-52, 24, 112) toward (-14, 36, -60) · bridge from the south (-46, 46, 176) · heart and beam at 9.6 degrees (-62, 30, 20) toward (40, 26, -40); from (-62, 18, 150) the bridge's foot hides the hill · canyon (-206, -34, 160) toward (-216, -32, 90) · rosin and arch (-300, 22, 150) toward (-160, 0, 20) · grove (-64, 14, -20) toward (-70, 4, -80).
- `G.step(dt, false)` does not clear `G.gfx.lights`, so lights pile up over undrawn steps. Before counting or photographing after undrawn steps set `G.gfx.lights.length = 0` and draw one frame.
- Scripts for the open: `machines-open.js` (every tell and answer of the three machines, half a minute), and behind `open-lib.js` (`"$(cat open-lib.js open-duel.js)"`) `open-duel.js` (four pilots against them), `open-hover.js` (standing and crossing in the sun), `open-natures.js` (the two second natures). `open-flight.js` flies the whole level and says what every second weighs, which machines struck and which words were said.
- What a picture weighs: `G.gfx.renderer.info.render` after a step, `G.budget` for the packages, console lines `budget ...`.
- Every hour is looked at: 20, 9.6, 4.5, 0, -6.

## 1.7 hooks (smoothness, the World board, achievements)
Nothing new in the world: what is here is how it runs and what is written down of a flight.

**The loop** (`main.js` `frame`, `core/steady.js`; `scripts/lanternfall/steady-sim.mjs` runs it against made-up machines). `G.beat` knows the beat of the screen and makes even steps of it. `G.steady` decides quality, sharpness and on which beats to draw. `G.watched()` says what it may judge: `free near fight title show`, or nothing. In a warden fight nothing is made anew after its first picture. `G.last` and `G.heard` are NaN when nobody knows how long ago it was (the start, back from a hidden tab): then the picture is always due. `G.beat.forget()` where it may be another screen from here on. What a step is short of the clock is owed and paid back, so never throw `beat.debt` away.
- `gfx.pit` is the cockpit's group: `gfx.sway` tells the resolve where it stood a picture ago. Whatever else hangs within 2.2 m of the eye goes with it.
- Nobody sets `gfx.dyn` or calls `gfx.setQuality()` himself: `G.steady.host.set(quality, dyn)`, which lays the player's own Sharpness on it. After a change of `settings.quality limit sharp` call `G.tune()`.
- `settings.steady` is what it had come to, for the next visit: written by `G.settle()` when a flight is left, read by `G.settled()`. `pic` in it is seconds for a picture where beats are left out because all of them were too much, else 0. Never keep the count of beats (`every`): the next screen may be a quicker or a slower one. `G.tune()` sets it to 0. The name of the card in it never leaves the browser.
- Drag and every other loss must be the same at every frame rate: solve it whole with `Math.exp`, never `x *= .98` a frame.

**The picture** (`render/gfx.js`). Two sizes: `w h` what is worked out, `ow oh` the history, the bloom and the canvas. `resize()` after a new `dyn` is cheap and not seen, only a new canvas throws the history away. `setQuality(name, dyn, later)`: with `later` finer stone is painted when the next hollow loads. `sideOf(name)`: how large a quality is on this screen. `clock()` milliseconds the card needs for a picture, 0 for "no answer". `card()` its name.
- `gfx.ahead.push((renderer, there) => ...)`: shaders that are in no scene. Called twice, first to hand them over, then (`there`) to draw with them once.
- The ending makes its own shaders ready in `prepare()` (`game/finale.js`), its five passes too, but not with `?test`: there it shows them as late.
- A pass over the whole picture gets its finished text through `flat()` (`render/glsl.js`), as long as none of its textures has smaller copies. `sdf()` and `giAt()` ask without a slope by themselves. A loop and a plain `texture()` in one `if` is worked out for every pixel under Windows, so in a body shader use `textureLod(..., 0.)` there.
- The order in which solid things are drawn: cockpit, the rest, the rock last.
- `updateVolume` only notes a cut, it goes to the card in the next `render()`. A test that reads the texture draws one picture first.
- `?old=a1,a3,a4` in the address takes three things back for a look side by side: single-level looks, the order, the history at canvas size.

**Sight**: `world.sees(p, r)` and `sight.seen(p, r)` take a thing with x, y, z and make no garbage. `Models.least` (`game/weapons.js`): how many pixels wide a thing must be to be worth a draw.

**A flight that is over**: event `flown { result, mode, id }` at the end of `settle()`, in every mode, never in a demo, up to three times for one flight, each time with at least as much: take the higher, never add. `fell { score, depth, how }` when a fall in the Fathoms has ended. `result.how` is `{ d, p, v }`, the easiest setting of the flight, `result.craft` what that has added. `D.from` is the score this descent began with.
`D.addScore(n, pos, label, src)` returns whether it still paid: `MOST` in `director.js` says how often each source pays in one flight, by `src` or else by label, 24 if it is not named there. A machine that comes after the hollow was set out gets `e.extra = 1`. **Labels are hooks**: achievements listen to the words.

**The board** `G.board` (`game/board.js`): `fair` may this flight stand on the World board, `odd` it counts for nothing (`?vox`, `?pace`, a jump, `god`), `spoil()` `how` `tag` `asked` `on` `waiting` `flush()` `rows(board)` `line(kind)` `sum()`. Event `board`, no payload. Nothing is sent before the player has said so, never in flight, never with `?test` or in a driven browser. The words are in `ui/world.js`, `SAY` in `board.js`. The shared sender's box is placed by the end of `style.css` and is seen on the title only. `html[data-world]` stands while one of our own screens tells about a score.
- The choice is a yes only with letters (`on`), and `asked` is false until then. Set it by `allow()` and `setTag()` alone: they put `settings.worldAt` beside it, by which two tabs agree. Without a time `off` wins.
- `sent[board]` has a fourth entry as long as the row has not arrived: what had arrived before it, or 0. `G.save.wipe()` is followed by `G.board.forget()`: waiting rows are dropped, `sent` goes back to that entry. What has arrived stays in the World.
- `canBe()` leaves out rows no flight can have made. Whoever changes what `level wave phase` mean, or adds achievements over 1,000 points, changes it as well.
**Never let a test reach the service**: first a route that aborts everything that is not the copy, then one that answers for it. `board-check.mjs` has both.

**Achievements** `G.feats` (`game/feats.js`): the table `FEATS` is the truth, sixty six with 1,000 points. `give(id)` `reach(id, n)` (the best so far) `add(id)` (one more), `flight` what this flight earned (all four descents of a night together). A new one needs a row, a listener, and its line in `SENT` of `feats-check.mjs` if only an event proves it. The word in flight is a toast of the tone `feat`: handed over only while `G.peace.calm` and not `G.hud.talking`, taken down by `G.hud.hush()` when somebody wakes. What a warden's own scene clears away gets `e.staged = 1` round its `hit`, and with `self`, `storm`, `train` and a friend's `kin` it counts neither for One Stroke nor against Hardly a Sound. `night.told[seed]` in the save is the list of a night left at a door. The climb keeps the list of the flight before it, and the page after it (`ui/ending.js`) tells of both.

**The save**: `settings.world tag worldAt sent limit sharp steady`, `progress.world feats feated tally born`, explained in `core/save.js`. Two tabs: before every writing `fold()` joins ours, the one on the disk and the one both began from. A new progress field goes into `join()` there, in the group it belongs to (united, larger number, added up, or to and fro). Unknown ones are only taken over where they are missing.

**Watch** (`ui/watch.js`, `G.menu.watch`): the page behind `Watch` on the title. All fifteen hollows, second verses, tonight's night with all twelve hosts known, the Fathoms, the climb, and the whole way down can be watched with an empty save. Everything it starts has `demo: true`. Its Difficulty is the player's own setting, and the row says so.
- `G.demo` keeps whatever is seen out of the save. **Who writes progress asks `!G.demo` first**, also before changing `G.save.progress` in memory: the next save would carry it to the disk. In a test compare `JSON.stringify(G.save.progress)` before and after.
- In a demo `G.input.enabled` is false and menu keys sleep. Esc, Backspace, pad B `stop()` (back to the page, same hollow) · Space, P, pad Start `hold()` · N, right arrow, pad right or RB `next()`. Anything else only brings the line at the foot (`.watchbar`) back for five seconds.
- `held` is the truth about standing still: a demo that is `paused` without it (hidden tab) goes on by itself. No pause menu in a demo. The morning stands still too.
- `level-done` of a demo goes to `watch.done(r)`: a card for six seconds of play (`left`), then the next in order. `how` is `one all night fathoms climb` or empty.
- All the way down starts the last hollow with `climb: true` (then the climb and the morning follow, as for a pilot). The morning of a demo shows every hollow awake and the sums of that one long flight.

**Testing 1.7** (as before: own snapshot, one browser, `</dev/null`)
- `check.mjs`, `open-check.mjs games/2026-12-27/lanternfall`, `night-deal.mjs`: a minute together. `BASE=... board-check.mjs` and `BASE=... feats-check.mjs`: five to ten minutes each, in the background (one part: its name as an argument, `join` is two tabs). All end with `ok`.
- `steady-sim.mjs` after any change in `core/steady.js` (it ends with the proof that the game's time is the clock's; `steady-sim.mjs clock` is that alone, `visits` what one visit leaves to the next, on the same screen and on another; `STEADY=old.mjs SEED=n` to compare over several dice). `same-rock.mjs OLDFOLDER 0,7,14` after any in `world/field.js` or `sight.js`.
- `BASE=... node real.cjs 640 360 40 0`: the real loop with its governor, without `?test`. `BASE=... node real.cjs pace` before every release and after any change in `frame()`: is there always a next picture (About 30, every second beat, a hidden tab, a wrong clock), and does a visit begin with what the last one kept?
- `feats-pilot.js` in front of a script: a pilot whose flights count. `feats-fly.js` flies the four hard ones.
- `pilot-check.mjs`: the autopilot in every hollow, no server of one's own needed. `dice` (75 flights), `rates` (25: 60, 144 and 20 pictures a second), `paces` (10), or single ones: `node scripts/lanternfall/pilot-check.mjs "level=7&diff=2&dice=3"`. The same dice give the same flight. A table, then `ok` or what failed (not home, over 720 s, put back, too many deaths, any error). `out=DIR` a line for every second of a flight, `look=2 from=60 to=120 out=DIR` pictures of it. A new trouble, twist or warden: `dice level=N` and `rates level=N`.
- What a pilot sees is in `bot.js`: `eyes` (lines and waves of `warden-kit.js`), `wary` (marks, gongs, lines of the choir), `needed` (hull and light in reach), `round` (while nothing of a warden can be struck it circles; a warden that wants something else then has a `bot()`). A plan with `fine: true` shoots only when the middle of its target is in the sights.

## Signs: should I shoot this? (1.8)

Whole table of things and reasons: DESIGN-1.8.md. New things that can be aimed at MUST say what they are.

### The language

**Shape says what to do. Colour says whose it is. The word says why.** The shape alone is enough to decide, so it also works colour blind, or for somebody who reads nothing.

| sign | looks like | means |
|---|---|---|
| **FIRE** | four square corners round the thing, filled dot in the sights | shoot, it counts |
| **SHUT** | a flat bar above and below, two upright bars in the sights, like a pause key | not now. With side arrows: go round it. Without: wait |
| **NO USE** | no frame, no crosshair, one level dash | nothing happens if you shoot. The word names what does help |
| **LEAVE IT** | white crossed ring | a shot costs you something |
| *(nothing)* | plain crosshair | scenery. Shoot it for fun |
| **HERE** | one small filled wedge above a piece | this is the piece to shoot |

Colours: ember `#ff8660` it is against you. Gold `#ffd36b` it is your task or a gift. Ice `#bcd9ee` shut. White leave it. Every line has a dark edge, corners also a pale hairline (without it the ember corners sank in the grey copy).
The round arcs belong to your own ship only. The hull bar (ember, a second pale bar for a ward) is drawn only with FIRE, and only on things that can really fall.

**What a shot answers** (mark, sound, and light in the world, always these three together):

| answer | mark | sound | in the world |
|---|---|---|---|
| HURT | white X | `hit` | flash, shards (as now) |
| BROKEN | gold X and ring | `kill` | as now |
| WORKED | gold corners snap in | new `struck-true`, bright, two notes | as now |
| TURNED AWAY | two upright ice bars, .3 s | `armor`, a clank | streak glances off, no flash of the body, no groan |
| NO USE | the level dash | new `dud`, dull, short | a puff of dust, no light, no ring |
| WRONG | white crossed ring, .6 s, and the word | new `wrong`, two falling notes | as now |
| scenery | no mark | only its own sound | as now |

**Words.** At most four. Verbs of the game: SHOOT, TOUCH, FLY, WAIT, CARRY, SET A LAMP. The word "Strike" disappears from every player text and becomes "Shoot" (or "Ring", where a bell is rung by flying into it). Objective lines begin with the verb. "No shots." is added where a shot does harm. A word shows after .35 s of looking, the first three times per kind and state, after that only when a shot was refused.

### `G.signs`

```
game/signs-say.js   say(s, word, {who, turn}) -> frozen record. FIRE TASK SHUT ROUND NONE SPARE PLAIN
game/signs.js       createSigns(G), listed in main.js straight before ['weapons', ...]; rows for the machines in game/signs-choir.js, records for the troubles in game/sites/say.js
  G.signs.of(t, kind, dir)      -> record. Pure, allocates nothing
  G.signs.body(point)           -> record of the solid thing at a point that is no target
  G.signs.answer(t, sign, raw)  -> 'hurt' 'broken' 'worked' 'away' 'nothing' 'wrong' 'scenery'
  G.signs.rank(t, kind, dir)    -> 2 fire, 1 shut, 0 none or plain, -1 leave it
  G.signs.wants(t, kind, dir)   -> true only for fire
  G.signs.old(raw)              -> the 1.7 word for callers
  G.signs.lies                  -> test mode: where sign and answer disagreed
event 'answer' {ans, pos, target, sign}   at most one per .04 s, the best. The record is used again: copy pos and target if you keep them
import { want, fair, spare } from signs.js   for whatever picks a target by itself: want(t, kind) open to a shot now, fair(t, kind) open or shut, spare(t) better left alone
```

Fields a target may carry, all optional:
- `says`: a record, or a **pure** function `(q) => record`. `q = {face, d, dir, kind, P}`. face 1 looks at you, -1 shows its back. Never build a record inside it: make them once at the top of the file.
- `weak: true`: wears the wedge while its sign is FIRE.
- `instead`: a Vector3 or a target. With SHUT, NO USE or LEAVE IT the wedge stands there.
- `byHand: true`: the thumb that fires by itself on glass leaves it alone (moons, rods, signals, vanes, suitcases). A gold sign, but the pilot's own choice.
- `turns: true`: `hit()` gives beams and rings 'hurt' so that they go on through it, yet while its sign is SHUT they were turned away (white cloth, a note out of its turn).
- `cover: true`: it can be shot away, but what counts is behind it (the Tempest's glass). FIRE for the eye, never chosen by darts, arcs or the friend.

`hit()` may also return `'worked'`, `'nothing'`, `'wrong'`. Through `kit.strike` the callers still get the old words (`G.signs.old`). A weapon with a mark of its own on the thing asks `kit.refused(p, n, dir)` first: it draws the glancing streak or the puff of dust and returns true if the shot was turned away, no use or wrong. The sounds `struck-true`, `dud` and `wrong` are played by `G.signs` alone.

**Troubles** give `shot(q) => record` for their chime, `instead()` for the place or target where the work is, sometimes `lead()` (where the sparks run when a muffled chime is shot), and `hit()` answers `worked`, `nothing` or `wrong`. The director sets `muteTo` and `calls` on the chime's body five times a second: muffled, or asking for a shot.
**Colliders** (`G.colliders` functions) may carry `.says`, a record or a pure function of the point. They may be asked at any time, with a speed of zero.
**Wardens** give `says` on every part, `p.wait` (its word while shut), `p.quiet` or `p.extra` (not listed in `G.wardens.asleep`), `hull(point)`, `ask` { text, pos } for the line at the top, and may give `cord`, one more thing to be looked at (the Nocturne's strings). `G.wardens.asleep`: places whose time has not come, for the sights alone.
**Landmarks**: a toy is scenery and has no sign. `K.target({ says })` for the rare thing one is meant to shoot; a toy whose shot changes something returns `'worked'`. Year vanes take `rests(vane)`.
**The sights** (`ui/sights.js`): `G.hud.sees` the record under the sights, `G.hud.target` the thing, `G.hud.free` may a resting thumb fire. `G.hud.sign(x)` is still the sign of a night's door. Setting `signWords` 'new' | 'always' | 'never'; how often a word was read is counted in `progress.seen` as `sg-<kind>-<word>`. `digs(G)` (`world/dig.js`): three teeth, the weapon in hand can dig the rock ahead. `game/enemy-marks.js`: the thin gold ring on a machine's soft place.
**Proof**: `BASE=... node signs-check.mjs machines|edges|wardens|sites|world [names, or numbers of hollows]` shoots at everything and compares the sign, what `hit()` did and the answer. In `?test` mode `G.signs.lies` keeps every disagreement, and a target kind nobody has described is named in the console once.

Defaults when nothing is written: machine FIRE, mine FIRE and nearer than 9 m LEAVE IT, warden part `scale(kind) < .5 ? SHUT : FIRE` (every `scale` must be pure), chime whatever `site.shot` says else NO USE, `prop`, `landmark`, crystal and lamp nothing.

**Do not change `kind` or `prop` on anything.** Darts, pilot, boons and tempers read them.
