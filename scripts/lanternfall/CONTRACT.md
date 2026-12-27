# LANTERNFALL: module contract

An ORIGINAL six-degrees-of-freedom cave shooter. You fly the **Lantern**, a small light-bearing survey ship, down through five
hollows inside the moon **Ysmer**. A sleeping machine-choir of glass, brass and filament (**the Choir**) lives there. Everything
is about light and sound: rock seams pulse with the music, weapons are light, the dark is the enemy. Every wall can be blasted away.
Own names, designs, music and words only. Nothing from Descent, Overload, Forsaken or any other game: no mines, reactors, hostages,
coloured key cards, "Pyro", "Guide-bot", robot names or their silhouettes. Sentence-case English, plain and a little poetic, never jokey.

Folder: `games/2026-12-27/lanternfall/`. ES modules, no build step, three r188 at `vendor/three.module.min.js` (import from
`'../../vendor/three.module.min.js'`). No network assets, no CDN, no new dependencies: all geometry, textures and sound are made in code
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

## Testing (software graphics, 4 shared cores: be frugal)
A server is already running at http://127.0.0.1:8123/ (repo root). From your scratch folder run
`node /home/user/jez237-site/scripts/lanternfall/shot.cjs "q=medium&scale=0.7" OUTPREFIX 'JS' 720 405`
The JS runs in the page with `G` ready: `await G.start("campaign",{index:0}); G.gfx.post.fade=0; for(let i=0;i<20;i++) G.step(1/30); await shot("name");` It prints the return value plus every console error. `?test` stops the real-time loop, so only `G.step(dt)` advances. `G.step(dt,false)` skips drawing: simulate thousands of steps cheaply. One run ~8-20 s; keep at most one browser open at a time, and look at your screenshots with the Read tool (they are the only proof the look works). Place the camera with `G.player.place(new G.THREE.Vector3(x,y,z), dirVector); G.gfx.cut()`.
Temporary files go in your own scratch folder, never in the game folder. Other people's modules may still be stubs or change under you while you work: guard with `?.` and never crash if something is missing.
