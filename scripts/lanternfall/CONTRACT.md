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
- **`look`**: `rockA rockB rockC cover cut glow glow2 vein mats` as in a palette; what you leave out is the hollow's. `mats` from `strata geodeskin crystalcut moss basalt ash ice obsidian pale snow filigree gold`. And: `own` (0..1, how much of the hollow's special surface stays; 0 for a room that should not look related), `glint`, `wet` (1 = as the hollow), `bands` 0..1 with `band` metres (broad stripes of rockC), `seep` (how strongly walls bleed glow, 1). `vein` is loud: keep it under .3 when the form should be read.
- **`air`**: `fog fogDensity amb lift` as in a palette, `tint` (multiplies lift), `exposure` (1), `haze` (how much the mist shines by itself, .9). It closes round the camera over about a second, and a neighbouring room's haze is right from outside. Over fogDensity .005 or haze 1.5 the form disappears.
- In a hollow with water, `air` may also have `water: [r,g,b]` (the colour the water takes while the ship is in that room) and `murk` (how thick it is under water, .03; .01 is clear).
- **`eco`**: a list, or `{ list, mix }` with `mix` the share of the hollow's growth that stays (0 none). Entries are explained at the top of `props-scatter.js`; here `n` is the number in this room. Colours follow the room's glows, except `hot`, which burns in its own (partly blue). **`motes`**: `{ level: 'kiln' }` or any fields of `AIR` in `render/motes.js`.
- **`light`**: `at` is in room sizes, -1..1. `{ kind: 'fill', at, color, power, r }` soaks a region in colour. `{ kind: 'lamp', at, color, power, r, shadow, beat, flicker }` is a real light. `{ kind: 'shaft', at, dir, color, power, wide, spread, soft, long, from }` starts at the rock behind `at` (or `from: 'here'`) and ends where it meets rock. At most 24 shafts in a hollow; two or three in a room are plenty.
- **`landmark`**: `'bell'` or `{ use, at, yaw, size, far, keep, ...own }`, or a list. `keep` metres round it stay free of growth. `rest` (The First Bell only): what stands in the room is drawn up to this far, while its lining goes on to `far`, for the rock behind a lining is not drawn and its room must never be seen without it. `bare: true`: where a year turns, `season-growth.js` grows nothing in this room; `bare: 'roof'`: nothing above its middle (for a painted sky).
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

**Second verses**: `VERSES[id] = { twist, sites, siteOpts, cast, opening }`; `cast` is added to the first verse's, `siteOpts` are dropped when `sites` change. `G.start('campaign', { index: 2, verse: true })`; kept in `progress.verses[id]`, event `verse-kept { id }`. Ammunition is not carried into a verse or a side door. **Glasses**: `GLASSES[id] = { name, color: [r, g, b] }`; `wear(G)` puts the chosen one into the headlight at the same brightness (it runs at every load and on the event `glass`).

**Chime families** almanac and nightline: a default export as in `chimes/rime.js` instead of `null`; the light in the well is set in `LIGHT` of `world/props-set.js`.

**Testing 1.4.** Your own snapshot always (`mysnap.sh NAME`), at most two browsers, `</dev/null` for node. From the repository root:
- `node scripts/lanternfall/check.mjs` parses everything and runs `check-rail.mjs`; it must print ok.
- Autopilot: `BASE=http://127.0.0.1:8124/NAME node scripts/lanternfall/shot.cjs "q=low&scale=0.3&level=10&max=900&ms=90000" OUT "$(cat scripts/lanternfall/play.js)" 640 360`. Also `level=2&verse=1`, `depth=5&seed=11`, `climb=1`, `diff=0..2`, `pace=2`, `every=10` (a line every ten seconds: place, room, objective). `level-done` in the log is the proof.
- Daylight: the same with `"q=low&lv=10&room=suns&w=pulse&kinds=gleaner,cantor,gong"` and `day.js` at 960 540, then `python3 scripts/lanternfall/bright.py OUT-f0`. `set={"air":{"exposure":3}}` tries values without touching a file.
- Weight: `"q=low&scale=0.2&top=14&levels=10"` with `views.js` at 640 360. Budget a view at medium: 190 draws and 700k triangles, aim 150 and 450k; at low nothing over 400k.
- The Climb brings its slices in during flight only where `KHR_parallel_shader_compile` exists; headless set `G.climb.ahead = true` before `G.start('climb')`. `G.climb.late` counts slices that came too late.
