# TALONFALL 2026 — Game Design & Art Direction Bible (v5.2.0)

## 1. Genre Mechanics Research (Early-80s Air-and-Ground Vertical Shooters)

Research into early-1980s dual-plane vertical scrolling shooters identified six core mechanical pillars that make this subgenre timeless, tactical, and deeply replayable:

1. **Dual-Plane Combat Split (Air vs. Ground):**
   - Separating threats into an aerial plane (fast-moving craft destroyed with forward cannon fire) and a surface plane (emplacements, mobile armor, naval units, and structures destroyed with dropped ordnance) forces continuous micro-decisions. Players cannot simply sweep across the bottom edge spamming one fire button—they must align horizontally for air intercepts while timing vertical lead positions for ground strikes.
2. **Fixed-Lead Ground Bomb Sight:**
   - Projecting a ground targeting reticle a fixed vertical distance ahead of the player craft creates an intuitive spatial contract: the bomb's ballistic flight time matches the craft's forward advance so that whatever sits inside the sight at release is struck when the bomb lands.
   - Making the sight visibly react (snap/lock ring + tactile audio click) whenever it sweeps over *any* bombable target—including concealed underground secrets—turns flying over terrain into active reconnaissance.
3. **Adaptive Enemy Pressure (Performance-Responsive Waves):**
   - Early genre pioneers tracked survival streaks, destruction accuracy, and weapon state to modulate wave aggression subtly rather than running purely static scripts. In *Talonfall 2026*, this lives inside a deterministic, seeded **Adaptive Pressure Director** layered gently atop our explicit `RAMP` table so skilled streaks draw brisker formations and higher scoring opportunities while deaths reset pressure cleanly.
4. **Hidden Ground Secrets:**
   - Concealed caches buried along landmarks and terrain edges—completely invisible until the bomb sight flickers over them—reward spatial memory, exploration, and risk-taking off the safe center line. Bombing a cache cracks open the surface to expose Relic Spires, Weapon Cores, Extra Craft, or Score Vaults.
5. **Multi-Part Fortress Bosses:**
   - Rather than a single floating health-bar sponge, iconic bosses are massive architectural war-machines (amphibious dreadnoughts, armored rail fortresses, offshore sea-rigs, airborne carriers, citadel cores) built from independent destructible turrets, shield emitters, hangar bays, and phased weak cores. Stripping parts visibly damages the machine and shifts its attack rhythm.
6. **One Unbroken Continuous Map:**
   - Moving seamlessly from river valley to desert canyon to salt-pan sea wall to monsoon delta without black loading screens or stage-clear cuts gives the campaign a true reconnaissance-sortie sense of geographic scale. Procedural terrain heightfields blended smoothly across region boundaries keep the journey continuous while hand-crafted unique landmarks anchor memory.

---

## 2. Three Candidate Art Directions

### Option A (CHOSEN): **Sun-Baked Cartographic Reconnaissance** *(Tactile PBR Diorama & Ceramic-Brass Aviation)*
- **Colour Language:** Rich atmospheric Earth palettes shifting per region—morning emerald & turquoise river valleys, high-noon vermilion mesas, golden-hour rose salt pans, slate monsoon rains, amber rail-yard dusk, blue-hour alpine snow, tropical coral shoals, obsidian lava fissures, misty art-deco ruins, bleached alkali flats, dappled redwood canyons, copper cloud-sea sunset, stormy iron quarry, polar aurora ice, and bronze-gold eclipse citadel. Zero dark-void neon wireframe cliches.
- **Lighting:** Physical directional sun/moon key light + sky/ground hemisphere bounce, crisp grounded craft shadow projected onto terrain relief (communicating altitude instantly), drifting volumetric cloud shadows, water specular/reflection shimmer, and PBR roughness/metalness contrast between matte earth, concrete, and glazed ceramic/metal airframes.
- **Camera:** High oblique aerial reconnaissance camera (~66°–70° downward pitch) with subtle roll lean when banking, gentle zoom-breathing on bosses, and crisp miniature-diorama depth feel (optional shallow tilt-shift feel in Cinematic Effects).
- **HUD & Typeface:** Precision aviation cartography—condensed geometric sans (`Barlow Condensed` / `Bahnschrift` / `Segoe UI` fallback) + technical monospace (`JetBrains Mono` / `Consolas` fallback) on translucent charcoal-brass instrument strips at top/bottom margins, crisp crosshair altimeter ticks, compass bar, and unobtrusive chain/special gauges.
- **Explosion Style:** Miniature-pyrotechnic realism—brief incandescent core flash, billowing dark soot and sunlit dust plumes, tumbling hot metallic debris chunks, expanding shockwave dust/water rings, and permanent scorched craters & smoldering wrecks left behind on the scrolling terrain.
- **Title Screen:** Real-time 3D flyover of Region 1's sunlit terraced river valley with cloud decks drifting above and below, the ivory-and-vermilion **KF-9 Kestrel** banking lazily over the aqueduct, bold stamped cartographic brass/ivory title **TALONFALL 2026** (`v1.0.0`), launch menu on the left, and live **WORLD / LOCAL** score table immediately visible on the right.
- **Sound Palette:** Mechanical-tactile ordnance + layered dynamic tactical orchestral-percussion score. Crisp bolt-action autocannon clicks, Doppler whistling bomb drop into earthen sub-bass thump and masonry shatter, turbine pitch shift on bank, mechanical relay click on sight lock. Music shifts smoothly per act across Calm Patrol → Skirmish Drive → Boss Brass/Percussion intensity layers.

### Option B (Rejected): **Brutalist Monochrome FLIR Reconnaissance**
- **Colour Language:** Stark grey concrete, rain-slick basalt, overcast steel sky, punctuated only by thermal orange/white heat signatures.
- **Lighting:** Flat overcast diffuse light with hard searchlights.
- **HUD & Typeface:** Green/white military FLIR corner brackets and monospaced telemetry.
- **Explosion Style:** Overexposed white-hot thermal blooms fading to cold ash.
- **Sound Palette:** Cold industrial drone, radio bursts, dry turbine rumble.
- **Why Rejected:** Compressing 15 regions into desaturated monochrome would undermine visual variety; screenshots from different regions would look too similar.

### Option C (Rejected): **Woodblock Cel-Shaded Sky Armada**
- **Colour Language:** Flat mineral pigments (Prussian indigo, vermilion lacquer, gold-leaf clouds) with thick ink outlines on every polygon.
- **Lighting:** Hard two-tone cel ramp with paper-grain screen overlay.
- **HUD & Typeface:** Vertical lacquer seals and brush-calligraphy numerals.
- **Explosion Style:** Flat graphic ink bursts and painted spiral clouds.
- **Sound Palette:** Traditional taiko, plucked strings, woodblocks, bamboo flutes.
- **Why Rejected:** Flat cel shading works against PBR materials, realistic reflective water, terrain relief lighting, and atmospheric weather/time-of-day transitions.

### Why Option A Is Boldest & Best
Option A completely avoids the dark-space-with-glowing-outlines default while giving all 15 regions unmistakable photographic/illustrative geographic identities. Furthermore, reserving **Electric Magenta-Crimson (`#ff1a6c`) with a bright white core (`#fff4f8`) and a thick ink-black halo (`#0c0410`)** exclusively for enemy projectiles guarantees extreme readability against every natural daylight, storm, dusk, snow, and volcanic palette. (Color-blind-safe mode swaps enemy shots to **High-Vis Electric Cyan `#00eeff` + white core + black halo**.)

---

## 3. Premise & Story (Concise, Environmental)

**Premise (4 lines on title screen):**
> The **Aurelia Directorate** has sealed the continental corridor behind fifteen automated bastion zones.  
> Piloting the **KF-9 Kestrel**, you fly an unbroken north-bound sortie from the outer river valleys to the **Solar Spire**.  
> Clear the skies with twin rail-guns; break the ground network with lead-sighted ordnance.  
> Fifteen territories. Five fortress engines. One continuous flight.

**Cutscenes (All live in-engine 3D models, ≤30s each, skippable, subtitled, sparse ElevenLabs narration toggleable):**
- **Opening (~18s):** Kestrel launches off a terraced valley cliff strip, wings unfold, bomb sight calibrates over an aqueduct as Directorate patrols sweep north.
- **Act 1 → 2 (~14s):** Smoking Iron Leviathan sinks behind the seawall as monsoon storm fronts gather over the inland canal delta.
- **Act 2 → 3 (~14s):** Derailment of the Colossus Express echoes through alpine peaks as the Kestrel breaks through cloud cover toward sunlit turquoise atolls.
- **Act 3 → 4 (~14s):** Typhoon Bastion collapses into steaming reef water while the craft climbs past volcanic plumes toward the bleached inland radar basins.
- **Act 4 → 5 (~14s):** Aegis Monolith spirals down through the sunset cloud sea as the bronze eclipse glow of the Solar Spire Citadel looms ahead.
- **Ending + Credits (~26s):** Solaris Sovereign's core shatters, sunlight breaks cleanly across the restored continent in a sweeping flyover, followed by rolling credits and **LOOP 2 UNLOCKED**.

---

## 4. Playfield Geometry & Cross-Device Parity

- **Logical Simulation Playfield:** Fixed world width `W = 36` units (`x ∈ [-18, +18]`), visible vertical span `H = 54` units (`z ∈ [-27, +27]`, where `-z` is forward/north up the screen and `+z` is south/bottom).
- **Player Movement Envelope:** `x ∈ [-16.2, +16.2]`, `z ∈ [-9.0, +23.0]` (full lower two-thirds of the screen, responsive lateral speed with banked roll inertia).
- **Bomb Sight Lead Distance:** Fixed `11.5` world units ahead of craft nose (`sightZ = player.z - 11.5`), bomb flight time `0.42s` (parabolic drop arc from craft altitude `y = 6.5` down to terrain height `h(x,z)`).
- **Portrait & Landscape Parity:** Camera FOV/distance always guarantees the exact `[-18, +18]` playfield width fits inside the viewport on portrait phones, landscape phones, and widescreen desktops. Wider displays reveal extra rich scenic flanks (`x ∈ [-42, -18]` and `[+18, +42]`) without altering gameplay bounds or determinism!

---

## 5. Enemy Roster (11 Air + 11 Ground + 5 Multi-Part Bosses)

### Air Threats (11 Types)
1. **Dart (`dart`)** — Act 1 R1: Fast delta scout in V-flights, single slow aimed bolt.
2. **Weaver (`weaver`)** — Act 1 R1: Twin-boom sinuous weaver sweeping lateral arcs.
3. **Diver (`diver`)** — Act 1 R2: High-altitude spotter that flashes wings (telegraph) then dives down player's lane.
4. **Tri-Split (`splitter`)** — Act 1 R3: Armored carrier pod that splits into 3 nimble shard-drones when cracked.
5. **Shutter (`shutter`)** — Act 2 R4: Ceramic-plated octagon whose armor petals close (deflecting gunfire) and open briefly to fire a 3-way burst.
6. **Interceptor (`interceptor`)** — Act 2 R5: High-speed flanking needle entering on curved swoop trajectories.
7. **Gunship (`gunship`)** — Act 2 R6: Heavy twin-rotor aerial cruiser that holds position and lays radial spread volleys.
8. **Minelayer (`minelayer`)** — Act 3 R7: Drifting heavy craft dropping pulsing proximity air-mines that burst into 4-way bolts.
9. **Reflector (`mirror`)** — Act 3 R8: Angled mirror-baffle wedge that reflects frontal shots back when its baffle glows amber.
10. **Dodger (`harrier`)** — Act 4 R10: Agile twin-fin skirmisher that sidesteps incoming player gunfire and fires tight 2-shot salvos.
11. **Beacon Drone (`escort`)** — Act 2+ (Radar/Boss spawn): Orbiting reinforcement drone firing spiral pairs.

### Ground Threats (11 Types)
1. **Flak Turret (`turret`)** — Act 1 R1: Rotating twin-barrel pillbox firing aimed AA bolts.
2. **Fuel Depot (`fueldepot`)** — Act 1 R1: Pressurized fuel tanks that trigger massive chain-reaction blasts damaging nearby ground units.
3. **Crawler (`crawler`)** — Act 1 R2: Mobile armored treads moving across roads/bridges, requiring bomb-sight lead.
4. **SAM Pad (`sam`)** — Act 1 R3: Surface-to-air missile launcher firing smoke-trailed curving interceptors (shootable or dodgeable).
5. **Radar Dish (`radar`)** — Act 2 R4: Spinning dish that summons air reinforcement squads until bombed.
6. **Gunboat (`gunboat`)** — Act 1 R3 / Act 3 R7: Armored watercraft cruising rivers/lagoons with foam wakes and deck cannons.
7. **Armored Train (`train`)** — Act 2 R5 / R6: Multi-car armored locomotive + turret wagons running on rail corridors.
8. **Shield Pylon (`shieldgen`)** — Act 3 R8: Projects an energy dome protecting nearby ground targets from bombs until the pylon is destroyed.
9. **Launch Silo (`silo`)** — Act 4 R10: Heavy subterranean hatch with warning siren before launching radial barrages.
10. **Command Bunker (`bunker`)** — Act 4 R11: Multi-hit reinforced citadel blockhouse collapsing in pieces.
11. **Hidden Cache (`cache`)** — Every Region R1–R15: Invisible beneath ground until swept by the bomb sight; bombing exposes a Relic Spire (Weapon Core / Shield / Extra Craft / Secret Medal).

### 5 Multi-Part Act Bosses
1. **Act 1 — Iron Leviathan** (Amphibious Sea-Wall Dreadnought: 4 deck turrets, 2 AA towers, bow reactor core).
2. **Act 2 — Colossus Express** (Armored Viaduct Rail Fortress: locomotive prow gun, missile tender, shield flatcar, furnace core).
3. **Act 3 — Typhoon Bastion** (Rotating Offshore Sea-Rig: 6 rotating perimeter shields/guns, central missile silo, drone decks).
4. **Act 4 — Aegis Monolith** (Airborne Cloud-Sea Carrier: twin wing shield emitters, deck catapults, sweeping laser emitter, gyro core).
5. **Act 5 — Solaris Sovereign** (3-Phase Eclipse Citadel Core: outer bastion towers → rotating armored carapace → inner Solar Engine finale).

---

## 6. Fifteen Distinct Regions (Zero Visual Repetition)

| # | Act | Name | Terrain & Palette | Time & Weather | Unique Landmarks (Never Reused) |
|---|---|---|---|---|---|
| 1 | 1 | Veridian Basin | Emerald rice terraces, turquoise river | Crisp morning, high cumulus | Stone Aqueduct, Timber Watermill, Terrace Shrine |
| 2 | 1 | Ochre Gorge | Vermilion/ochre stratified mesas, dry canyon | High noon, heat shimmer | Cable Suspension Bridge, Solar Mirror Array, Ore Hopper |
| 3 | 1 | Brine Reach | White/rose/teal salt evaporation pans, seawall | Golden late afternoon, sea mist | Harbor Gantry Crane, Drydock Basin, Breakwater Lighthouse |
| 4 | 2 | Monsoon Fen | Flooded slate-green paddies, canal locks | Overcast monsoon rain & lightning | Canal Lock Gate, Stilted Pump House, Barge Wharf |
| 5 | 2 | Cinder Yards | Blackened slag, rust-red rail yards | Amber industrial dusk, rising embers | Twin Blast Furnaces, Rail Turntable, Tank Farm Silos |
| 6 | 2 | Frostpass | Snow-draped granite ridges, pine ravines | Blue-hour snowfall | Stone Railway Viaduct, Cable-Car Pylon, Frozen Spillway |
| 7 | 3 | Azure Shoals | Turquoise coral atolls, white sandbars | Bright tropical noon, ocean glint | Seaplane Hangar Pier, Coral Ring Atoll, Naval Fuel Jetty |
| 8 | 3 | Brimstone Shelf | Cracked black obsidian, glowing lava seams | Smoldering volcanic twilight, ash | Geothermal Dome, Obsidian Drill Rig, Magma Arch |
| 9 | 3 | Tidal Spire | Submerged art-deco skyscrapers in mirror bay | Misty silver-teal dawn, low fog | Sunken Clocktower, Broken Freeway Span, Flooded Rotunda |
| 10 | 4 | Mirage Basin | Bleached hexagonal alkali salt flats | Blinding midday mirage | Parabolic Radio Array, Subterranean Hatch Ring, Salt Crawler Yard |
| 11 | 4 | Canopy Gorge | Giant russet redwoods, foaming river gorge | Dappled golden afternoon sunbeams | Concrete Hydro Dam, Timber Flume Trestle, Cliff Bunker Gate |
| 12 | 4 | Stratus Span | High cloud sea, suspended steel sky-bridges | Copper-violet sunset, passing clouds | Mega Wind Turbines, Cloud-Sea Skybridge, Aerial Mooring Tower |
| 13 | 5 | Iron Scar | Concentric terraced strip-mine quarry | Stormy crimson-violet twilight, rain | Bucket-Wheel Excavator, Floodlight Watchtower, Trench Bastion |
| 14 | 5 | Whiteout Bastion | Polar blue ice crevasses, heated bunkers | Emerald-indigo aurora twilight, snow | Icebreaker Drydock, Heated Radar Dome, Glacier Causeway |
| 15 | 5 | Aurelia Core | Monumental bronze-and-limestone citadel | Dramatic bronze-gold solar eclipse | Solar Collector Ring, Grand Approach Causeway, Sovereign Spire |

---

## 7. Difficulty Curve & RAMP Architecture

All difficulty numbers live in one `RAMP` table in `js/config.js` (per region 1–15, checkpoint 0 & 1):
- `scrollSpeed`, `airRate`, `groundRate`, `maxEnemies`, `enemyFireRate`, `shotSpeed`, `warningTime`, `aimPrecision`, `hpScale`, `airGroundBlend`.
- **Region 1 Warm-Up:** First 30s cannot kill the player (grace armor + sparse telegraphed scouts); first 15s teaches anti-air gun only; next 15s introduces bomb sight + stationary fuel depots; 2.0s telegraph warnings; generous early shields/extra craft in Acts 1–2.
- **Progression:** Smooth monotonic steps with zero cliffs; combined air+ground pressure ramps from Act 2; warning time shrinks smoothly from `2.0s` (R1) to `0.7s` (Act 5).
- **EASY & HARD:** Derived strictly via one compact multiplier table (`DIFFICULTY_MULT`) applied to `RAMP`, never separate hand tuning.
- **Target Human-Like Bot Clear Rates (NORMAL, 48+ runs/act):** Act 1 ~95%, Act 2 ~80%, Act 3 ~60%, Act 4 ~40%, Act 5 ~25%, with monotonic difficulty across regions.

---

## 8. Audio & Readability Contracts

- **NO voices during gameplay** (not in campaign, endless, daily, co-op, attract demo, or AI playthrough). Warnings are pure SFX, music tension, and HUD cues.
- **Voice ONLY in cutscenes** (sparse recorded narration, Narration ON/OFF toggle).
- **Music** is nine recorded tracks since v3.1.0 (`assets/audio/mus_*.mp3`); the v3.0.0 browser synthesizer (`js/music.js`) is kept as the fallback. See the v3.1.0 section.
- **Enemy shot contrast:** Reserved Magenta-Crimson (`#ff1a6c`) + white core + thick `#0c0410` dark halo; always rendered *above* smoke, explosions, flashes, and debris (renderOrder + depthTest layering), with screen flashes/bloom automatically attenuated when high projectile density is present.


---

## v2.0.0: the graphics engine was rebuilt

The game logic (`sim.js`, `config.js`, `ai.js`, saves, scores, achievements, co-op) is unchanged apart from one event fix.
Everything that draws was replaced. The new code is in `js/render.js` and `js/gfx/`:

| File | What it does |
|---|---|
| `gfx/terrain.js` | Ground and water built in strips as they scroll in. Each row stores how far it is between two regions, so regions melt into each other across real distance. One shader paints fields and paddies, rock strata, salt polygons, glowing fissures, snow, city blocks, wet ground and cloud shadows from per-region weights. Water has depth colour, shore foam, sun glitter, drifting ice plates, molten rock and a cloud sea. |
| `gfx/scatter.js` | 31 small scenery models (trees, rocks, huts, towers, stacks...) drawn by GPU instancing, with wind sway. Nothing on the ground reaches flying height. |
| `gfx/looks.js` | One hand-tuned look per region: materials, water, clouds, weather, exposure and colour grade, scenery mix. Presentation only. |
| `gfx/sky.js` | Sky dome (also the source of environment reflections), a cloud deck under the craft and one over it, rain, snow, ash, embers, dust, lightning and aurora. |
| `gfx/fx.js` | GPU particles (fire, smoke, sparks, shock rings, splashes, scorch marks), tumbling debris that bounces on the ground, burning wrecks, flash lights and screen shock rings. |
| `gfx/post.js` | HDR target with MSAA, bloom pyramid, and one composite pass: shock distortion, heat shimmer, grade, ACES tone map, vignette, grain. Effects are switched by uniforms, so nothing compiles mid-game, and they ease off when many enemy shots are on screen. |
| `gfx/craft.js`, `gfx/bosses.js` | The player craft and the five bosses, rebuilt as larger, more detailed original models. |

Fix carried with it: `emit()` in `sim.js` let an event's data overwrite the event name, so `air_kill` and `ground_kill`
arrived named after the enemy type and nothing reacted to them (no kill explosion, no kill sound). The name now wins and the
enemy type is kept as `kind`.

Quality tiers: `high` (desktop: 4096 shadow map, 4x MSAA, full particle counts) and `mobile` (1024 shadow map, 2x MSAA,
coarser ground, about half the particles and scenery).

---

## v2.1.0: machine world

The owner's reference for this game was a late-80s Amiga vertical shooter set on a metal installation, not the open
landscapes of v1 and v2.0. v2.1 changes the art direction to match that kind of setting with our own designs. None of
that game's craft, enemies, tiles, levels or name is used.

- **Ground** (`gfx/terrain.js`, `deckH()`): the visible surface no longer uses the sim's hills. It is a deck of raised
  blocks, pads and service slots, with a hard-walled canal that follows the same meander the sim uses for water, and
  taller superstructure beside the corridor. The sim still uses its own height function for logic.
- **Plating shader**: bevelled panels in running bond, sub-panels, vents, hatches, light strips, circuits with
  travelling pulses, ribbed walls with lit windows, worn rims with hazard striping. Per-region weights add frost,
  overgrowth, wet decks and glowing fissures. Metalness is per region, so the sky reflects in the deck.
- **Regions** (`gfx/looks.js`): all 15 are now alloys and light colours of the same machine world. Subtitles in
  `config.js` were renamed to match (names, ids and boards are unchanged).
- **Structures** (`gfx/scatter.js`): added pipe runs, container stacks, reactors, radiators, antennas, beacons, blocks
  and gantries. Built structures stand square to the deck grid.
- **Units** (`gfx/units.js`, `gfx/kit.js`): all 11 air machines, 11 ground targets and the pick-ups remodelled.
  Parts that share a material are merged, and finished models are cached and cloned, so a detailed machine costs a
  few draw calls. Drawn 1.2-1.3x larger than v1; hit areas are unchanged.
- **Landmarks** (`gfx/landmarks.js`): 15 archetypes x 3 size variants x regional alloy = 45 distinct structures, none
  taller than 5.7 (flying height is 6.5). `models.js` is no longer imported.

## v2.2.0: two forms

The craft now changes between a flight form and a crawler form (key L or V, gamepad Y, touch FORM button).

| | Flight | Crawler |
|---|---|---|
| Guns | hit air machines | hit ground units and the ground-level parts of a boss (0.24 of a bomb per shot) |
| Bombs and sight | yes | no |
| Air machines touching you | damage | pass overhead |
| Enemy shots | hurt | hurt |
| Speed | 21.5 | 16.5 |
| Ground units | flown over | block the crawler (it slides round them); driving near a hidden cache reveals it |

- Rules are in `sim.js`: player fields `form`, `morph` (0..1 over 0.3 s), `morphCd` (0.55 s); input field `morph`
  (edge-triggered in the sim); bullets carry `ground`; events `morph` and `ground_hit`. A lost craft respawns in flight.
- Staying in flight form is exactly the v2.1 game, so the RAMP measurement still stands: the human-like test bot never
  changes form. The demo AI does (when the sky is clear and ground targets are ahead), and shows it in its intent panel.
- Co-op sends the new input field. Old saved key bindings are merged with the new default.
- `gfx/craft.js` `poseCraft()` folds the wings and swings out the track pods; crawler fire is drawn at deck height.
- `scripts/talonfall/transform_check.mjs` proves the table above, determinism with form changes, and AI use.

## v2.3.0: the crawler controls the scroll

- As a crawler, pulling back (stick or key down past a quarter) holds the scroll; after 0.6 s of holding it backs up at
  0.6x speed, to at most 30 units behind the furthest point reached. Flight form, boss fights and co-op with anyone
  airborne always roll on.
- A hold meter (`state.brake`, 6 s) limits it: holding costs 1 per second, backing up 1.6, and it refills at 0.5 per
  second while rolling. With the meter empty the scroll rolls on by itself. This stops the scroll being parked to farm
  points on the ranked boards. The HUD shows `HOLD 4.2s`.
- Region progress (`regionTime`) only advances while the scroll is covering new ground, and ground-unit arrivals are
  paced by the scroll, so holding does not shorten a region or pile units up off screen. Air waves keep coming.
- sim.js state: `scrollK`, `brake`, `brakeHoldT`, `maxWorldZ`. Flight-only play is still identical to v2.1.
- The demo AI holds the scroll on purpose to finish a lined-up ground target, and otherwise never pulls back on the deck.
- The renderer already copes with the scroll running backwards (terrain strips are rebuilt behind as needed).
- `transform_check.mjs` covers hold, reverse, the meter, the 30-unit limit and region progress.

---

## v3.0.0: the craft changes shape

v2.2.0 and v2.3.0 (released from another branch on 2026-12-11) added a first crawler form and the scroll hold.
v3 replaces that crawler with the prowler described here, keeps the scroll hold, and rebuilds the soundtrack. Still none of the reference game's name, craft,
enemies, levels or music.

### Two forms (`sim.js`, `gfx/craft.js`)

- **Morph** (E / V / L, pad Y, touch MORPH; remappable). 0.28 s change, 0.85 s cooldown, 0.42 s of phase-shift
  invulnerability. A death puts you back in flyer form.
- **Flyer**: as before. Rail-guns hit air machines, bombs land on the lead sight.
- **Prowler**: the wings fold, hover pods and a twin-barrel turret come out, and the craft drops to the deck.
  - Top speed 15.5 instead of 21.5, and the scroll slows by up to 42% (by the share of living players on the ground).
  - The turret tracks the nearest ground machine by itself and fires while Fire is held (`groundShots`).
    Boss ground parts take 2.6x from it.
  - Shots fired by aircraft, mines and reflected shots (`src: 'air'`) pass overhead. Ground and boss shots still hit.
  - Driving into a ground machine hurts both (`ram`). Air machines cannot be collided with from the ground.
  - Bombs are lobbed a shorter distance (`SIGHT_LEAD_GROUND` 7.0).
  - **Scroll hold and reverse** (carried over from v2.3.0): pulling back holds the scroll, and after 0.6 s backs it up
    (at most 30 units). A 6 s hold meter, refilled while rolling, limits it. Region progress only counts new ground and
    ground-unit arrivals are paced by the scroll. Flyers, boss fights and co-op with anyone airborne always roll on.
  - The cache scanner works by proximity (5.2) instead of the sight.
- **Salvage cores**: wrecked ground machines may leave one (always for bunkers, silos, radars, shield pylons and
  trains, otherwise 22%). Only a prowler can collect them. Worth 600 + 200 per act, 0.07 of the Overdrive meter,
  and every sixth one drops a pick-up. Boss cores leave a 5,000-point one.

### Arsenal

- **Wing drones** (lime pick-up, up to two): fly beside the craft in both forms and fire aimed shots at air machines.
- **Seeker racks** (white pick-up, two levels): homing missiles that choose the air or ground plane by target.
- **Overdrive**: a meter filled by kills, salvage and boss parts. When full it runs 8 s: score x2, gun cooldown
  x0.62, gun damage x1.5. A death halves the meter.
- A death also costs one drone and one missile level. Checkpoints save both.

### Warden Sentinel

One per region (not in the first 40 s of Region 1, not in boss-only runs), arriving between 40% and 80% of the way
through. It parks near the top of the screen, cycles three patterns (five-shot fan, ring, twin aimed shots with
escorts from Act 2) and leaves after 34 s. Killing it gives 4,000 points, two pick-ups and 0.2 Overdrive.
It can be picked in the AI Playthrough machine list.

### Balance

The new weapons made the old ramp too easy, so `ARSENAL_PRESSURE` in `config.js` multiplies enemy fire rate per act.
Check with the human-like bot (96 runs per act), target clear rates 95 / 80 / 60 / 40 / 25%:
measured 96.9 / 90.6 / 65.6 / 42.7 / 18.8% on 2026-12-11 with `ARSENAL_PRESSURE = [1.0, 1.25, 1.42, 1.1, 1.5]` (`node scripts/talonfall/ramp_check.mjs 96`), Region 1 idle 30 s safe.

### Soundtrack (`js/music.js`)

All twelve music files were removed. Music is now played by a small step sequencer on Web Audio: nine tracks
(title, one per act, boss, victory, game over), each with its own key, tempo, chords and written melody.
Drums are pre-rendered buffers; bass, arpeggio and lead are persistent voices; pads, a convolver reverb, a
tempo-synced delay, kick ducking and a compressor sit on the bus. Layers come in with combat heat, Overdrive
opens the filters and adds a double-time hat, and pausing muffles the mix. The title screen, cutscenes and the
game-over screen now have music as well. Sound effects for the new systems are synthesized too (`audio.js`).

### Interface

Systems deck (form, drone and missile pips, Overdrive meter), Warden health bar, floating score and salvage
call-outs, alert banners, hit-stop on Warden and boss kills, a one-time morph hint, and eight new medals (50 total).

## v3.1.0: instrument HUD, and a lower level under the deck

Built at the same time as v3.0.0 in another session, then ported on top of it. Presentation only: no game rule changed.

### HUD, menus and title (`style.css`, `index.html`, `main.js`)
- The beige map style is gone. Everything is a "plate": dark glass with two cut corners and a lit edge (one shared
  rule at the top of `style.css`; `--c` sets the cut, `--line`, `--line-hi` and `--fill` recolour a plate). Cyan is
  instrument light, amber is the player's own actions, red is danger, violet is the Warden. Magenta is never used in
  the UI: it is reserved for enemy shots.
- HUD: score with chain badge; region plate with a number tag and a segmented progress bar; segmented read-outs
  (`.pips`, driven by the CSS variables `--n` and `--max`) for craft, shield, gun and bomb. The v3 systems deck keeps
  its contents and gains a scroll-hold meter beside the form badge.
- `updateHud()` only touches the page when a value changes (`hudTxt`, `hudPips`).
- Banners have a kicker, a main line and a sub line: `showBanner(text, seconds, kind, kicker, sub)`. Long lines get
  the smaller `.long` style automatically.
- Phones: at 860 px and under the status cluster drops to its own row; in short landscape it goes back to one row
  without labels.
- Scripts are cached for four hours by the site, so every local import carries `?v=10`: bump them all together when
  any script changes (the shared score-upload import stays at `?v=1`).
- Cutscene subtitles were left as they are, because they match the recorded narration.

### The lower level (`gfx/terrain.js`, `gfx/scatter.js`)
- `deckH()` cuts shafts into the deck. `cellKind()` decides per deck block: a column of blocks becomes a trench
  for a stretch of 14 blocks (`shaftP`, default 0.3 per column and stretch, override with `shaft` in a look), with
  about a quarter of its blocks left solid as bridges; a few single pits elsewhere. Depth is 5 to 10 units.
- Inside the corridor (`cellGrated`) a shaft is decked over with open lattice (`grateMat`, alpha to coverage on the
  desktop tier, plain cut-out on phones). `terrain.groundAt()` returns the lattice as the standing height (`h`) and
  the real bottom as `floor`, so ground units, the prowler, shadows and effects sit on the lattice. Out on the
  flanks the shafts are open and `h` is the floor.
- Shafts are dry: the canal fluid mesh is switched off over them (`sg`), and they keep clear of the canal.
- The terrain shader shades anything more than about 2.4 below the fluid level as the lower level: dark floor,
  rails and sleepers, shuttles with head and tail lamps running both ways, light gutters at the wall foot and rings
  of light down the walls.
- Deck panels include sliding blast doors that open over a lit bay and close again.
- Scenery parts can turn: the third component of `aK` is radians per second about the model's upright axis
  (`spin(rate, ...parts)` in a model). New models: `fan` (shaft floor), `span` (pipes crossing part-way down),
  `crane` (shaft rim); the dish now turns. `placeMachines()` puts them cell by cell, not by scatter.

---

## v3.2.0: recorded soundtrack

The v3.0.0 synthesized soundtrack is replaced by nine recorded tracks generated with ElevenLabs Music (v2.5),
all instrumental, in a late-80s home-computer shooter style: title, one per act, boss, victory and game over.

- Files: `assets/audio/mus_<id>.mp3` (128 kbit/s). `scripts/talonfall/make_music_loop.py` makes each one from the
  generated track: trims silence and any ring-out, finds a point near the end whose beat pattern matches the opening,
  crossfades back into the opening there, appends a second of the loop so decoder padding cannot expose the seam,
  and levels it. It prints `loopStart` and `period`, which go in `MUSIC_LOOPS` in `js/audio.js`.
- Playback (`audio.js`): the file is fetched, decoded and played from the start by an `AudioBufferSourceNode` that
  loops over `[loopStart, loopStart + period]`, so the first pass has the real opening and the loop is sample-accurate.
  The next act's track and the boss track are fetched ahead of time; only the playing track is held decoded.
- Game state still shapes it: calm stretches sit about 3 dB lower, Overdrive runs the track 6% fast, pausing muffles it.
- If a file is missing or cannot be decoded, `music.js` plays its synthesized version of that track instead.
- The prompts used are in the commit message of the v3.1.0 release.
- Since v5.2.0 the files are 96 kbit/s (see that section).


---

## v3.3.0: the level asks for both forms

- **Scroll hold has its own button** (Q or Left Ctrl, pad RB, touch HOLD). Pulling back no longer touches the scroll,
  so a prowler can retreat from fire without stopping the level. Pad RB is no longer a second Special button.
- **Form gates** (`state.gates`, from 55 s into Region 1, about every 30 s of scrolling, one to three in a run):
  a *beam* is a barrier at flying height that hits a flyer and lets a prowler pass under; *live deck plating*
  hits a prowler and lets a flyer cross. A banner warns when a run spawns (about 4 s ahead). A clean pass is 250 points.
- **Boss cores open one side at a time** (`boss.corePlane`, changing every 9 s): sky-side, flyer guns and missiles do
  full damage and the cannon 12%; keel vent, the prowler cannon does full damage, bombs 35% and guns 12%.
  A ring marks the open side (cyan up high, orange on the deck) and the boss bar says which it is.
- **Five Wardens**, one per act (Sentinel, Hammer, Tempest, Aegis, Sovereign), each with its own colours and, from
  Act 2, a fourth signature attack: three fast heavy bolts, a two-armed spiral, or a wall of bolts with one gap.
- **Field Refit**: every salvage core also goes in a bank. After each act's cutscene three upgrades are offered
  (`UPGRADES` in `config.js`, 3 to 6 cores): quicker morph, longer hold meter, flyer picks up salvage, stronger
  cannon, longer Overdrive, a fourth shield cell. One purchase per refit, or keep the cores. Demo, test and online
  co-op runs buy the cheapest affordable one automatically so both peers stay in step. Saved with the run.
- **Guided first sortie**: the first campaign start shows nine short steps in Region 1, each waiting for the action
  (steer, shoot, bomb, morph, cannon, salvage, hold, morph back, gates) or timing out. Stored in `localStorage`
  under `talonfall_coach_v1`.
- **Readability**: deck structures within about 2.4 units of a prowler are cut away and those out to 3.8 are
  dithered (`uCraft` in the prop shader), so the hull is not lost behind them. The locator ring stays.
- **Balance**: `ARSENAL_PRESSURE = [1.0, 1.25, 1.36, 1.1, 1.2]`. Human-like bot, 96 runs per act:
  95.8 / 77.1 / 63.5 / 34.4 / 19.8% (targets 95 / 80 / 60 / 40 / 25). The bots read gates and core sides.
- Checks: `scripts/talonfall/transform_check.mjs` covers the hold button, gates, core sides and upgrades.


---

## v3.4.0: landforms

Owner feedback (Dec 11 2026): the ground looks great at first but every region is the same place in new colours.
That was true: all fifteen used one deck of blocks and one canal. `FORM` in `gfx/terrain.js` now gives eleven of
them a different landform, applied inside `deckH()`, so silhouette and the amount of open fluid change:

| Form | Regions | What it is |
|---|---|---|
| deck | 1, 4, 10, 11 | the original plated blocks and canal |
| canyon | 2, 8, 13 | a flat sunken floor between two sheer steps (a shelf, then the rim) |
| sea | 3, 6, 14 | open fluid with irregular platform islands (ice floes where the look has them) |
| atoll | 7 | open fluid with round reactor islands |
| city | 5, 15 | every block is a building: low roofs in the corridor, towers beside it |
| flood | 9 | the city with its streets under water |
| void | 12 | gantry beams only; the rest drops away to the cloud sea |

Presentation only: the sim does not read it, so rules, balance and replays are unchanged. A ground machine that ends
up over fluid or a drop rides a float (`render.js`). No two neighbouring regions share a form except 10 and 11.

### Camera (also v3.4.0)

Owner feedback: one fixed angle and zoom for the whole game. `render.js` now solves the playfield fit for pitches
from 44 to 80 degrees (`rig.fits`) and moves between them (`updateRig`):

- **Landform sets the angle**: canyon 8 degrees lower, void 5 lower, sea 3 lower, city 7 higher, flood 5 higher.
- **Prowler**: 6 degrees lower, 13% closer, and the camera leans toward the craft. This crops the far edges of the
  playfield on purpose; the flyer view always shows all of it.
- **Boss fights**: 7 degrees higher and 4% further out.
- **Each region opens** on a low establishing angle that settles over 4.5 s.
- Overdrive widens the lens slightly, the camera rolls a little with sideways movement, and morphing or a Warden
  arriving gives a short push-in.
- With "Cinematic camera" off in Options all of these are reduced to about a third.

---

## v3.5.0: stages, and recorded sound effects

Owner feedback (Dec 11 2026): "game looks too similar all the way through. needs different levels. like an entrance
to fly underground or up in the sky away from the ground or different angles or in to a cave or building or
something. also needs better sound effects."

### Stages (`gfx/terrain.js`, `gfx/scatter.js`, `gfx/sky.js`, `render.js`)

Every region now passes through three stages, each a different kind of place (`STAGE` in `gfx/terrain.js`, 45 in
all; no region repeats a kind):

| Stage | What it is |
|---|---|
| tunnel | a lined tube: the floor is the lower level's railway with its shuttles, the walls curve up out of sight, light rings and cable runs, a rib overhead every 24 units |
| cave | bare rock: a rough floor with pools of the region's own fluid (lava, coolant, ice water), glowing veins up the walls, spires and crystals, the odd rock arch |
| hall | the inside of a building: the deck (canal and lower level included) carries on between galleries, piers and glazed bays, under roof trusses |
| sky | the ground falls 46 units away over a long climb and the craft flies above three sheets of cloud |

- A stage is a span of the region measured from where the region began (`SPAN`: 7-23%, 31-47%, 60-80% of its nominal
  length, `state.regionStartZ`), so the ground is rebuilt identically when the scroll is held or reversed. A prowler
  slows the scroll, so a run spent on the deck can end the region before its third stage; a stage closes as the next
  region starts to blend in.
- Geometry: `stageH()` replaces the ground inside an enclosed stage. The walls rise 96 units, well past the camera,
  so no top edge is ever seen: that, the missing sky and the overhead parts are what make it read as indoors.
  `cap()` moved inside `deckH()` so the walls are not squashed. Each row of a chunk carries its stage in the vertex
  attribute `aZ` (kind, strength) and the terrain shader shades walls, floors and pools of light from it.
- Overhead parts (`rib`, `truss`, `rockarch`, `portal` in `gfx/scatter.js`, placed by `placeStageParts()`) cross above
  flying height, between the camera and the craft. Each is thin or rare, so nothing is hidden for more than a moment.
  A `portal` frame marks each end of an enclosed stage.
- Sky: everything (ground, fluid, lattice, scenery) is lowered together. `groundAt()` keeps `w` at the old level:
  that is where ground machines, landmarks and the prowler ride, each on a hover platform (`makeFloat()` in
  `render.js`). A bomb that finds nothing bursts in the air. `gfx/sky.js` draws the three cloud sheets.
- Light (`atmosphere()` in `render.js`, from `terrain.stageMix()`, which averages the rows on screen so an entrance
  changes the light as it slides down the screen): indoors there is no weather, cloud or sky; the sun turns into the
  lamps overhead (straight down, the region's own light colour); exposure, fog and reflections are set per kind of
  stage. The craft has a headlamp (one spot light, always in the scene so the light count never changes).
- Camera: tunnel 10 degrees lower and a little closer, cave 7 lower, hall 4 lower, sky 12 higher (nearly straight
  down, with a slow roll and a wider lens), plus a swoop as each stage opens.
- `main.js` shows an ENTERING banner. Presentation only: the sim does not know about stages.
- Stage scenery is in the region's colours (`stageProps()`), so a tunnel in the foundry is not the tunnel in the ice
  station.

### Sound (`audio.js`, `js/sfx_pack.js`, `scripts/talonfall/make_sfx.py`)

- All 48 effects are new recordings made with ElevenLabs sound effects (`eleven_text_to_sound_v2`). They replace the
  22 v1 files and every synthesized v3 effect (morph, cannon, drones, missiles, salvage, Overdrive, Warden, ram,
  gates). Guns, the cannon, bomb hits and kills have two or three takes each, played at random with a little pitch
  variation.
- `make_sfx.py gen` generates the clips (prompts are in the script); `make_sfx.py pack` cuts the silence before each
  attack, fades the tail, sets each to its own level, caps how much of its energy may sit below 190 Hz (so nothing
  vanishes on a phone speaker) and writes them back to back into one mono file, `assets/audio/sfx_pack.mp3`, with
  the offsets in `js/sfx_pack.js`. One file instead of 22 also helps the site's 20,000-file limit.
- Mix: effects go through a compressor; each effect has a shortest repeat gap and there is a 30-voice limit; the big
  explosions get a synthesized sub-bass thump and duck the music for a moment.
- Each kind of stage has its own echo (three generated impulse responses) and a looping ambience
  (`assets/audio/amb_<kind>.mp3`); entering and leaving a stage has its own whoosh.
- `scripts/talonfall/sound_check.mjs` decodes the pack in Chrome and checks that every effect starts where the table
  says (worst 3.3 ms), that the loops wrap, and that stages switch their ambience in play.
- The sounds were checked by measurement only (level, attack, low-end share). Nobody has listened to them.

---

## v3.6.0: stages change the rules, and machines match their footing

Owner feedback (Dec 11 2026, with a screenshot of bunkers and tanks on hover slabs above the clouds): "when your in the
sky it still has land bunkers, tanks and other land things floating in the air. should only have aircraft, spaceships
in the air. also only boats ships in water etc. also give the enemy ships more dettails when you look at them
longer.. and ok make the stages change the gameplay too".

### The sim knows the ground (`js/ground.js`)

The shape of the deck and of the stages (`deckH`, `stageOf`, `STAGE`, `SPAN`, `FORM`) moved out of the renderer into
`js/ground.js`: plain arithmetic, no drawing code, used by both `gfx/terrain.js` and `sim.js`. `surfaceAt()` tells the
sim whether a point is `land`, `water` or `air`, and which stage it is in. `G.lenK` scales the stage spans when a run
uses shorter regions (the balance check runs 48 s regions), so the sim and the renderer always agree.

### Footing

`makeUnit()` in `sim.js` gives every ground-layer machine a `surf`:
- a land machine looks sideways for deck that carries its whole footprint (`findFooting`, five sample points), a
  gunboat for fluid; a gunboat with no fluid in reach becomes a flak emplacement;
- with no deck in reach it is `water` and the renderer builds it as a **boat** (`seaHull` + its weapon, `gfx/units.js`);
- over nothing (a sky stage, or the open drops of the cloud-sea region) it is `air` and is built as an **airship**
  (`skyHull`: lifting body, two lift fans that turn, fins, thrusters). The rules of the machine are unchanged.
- A crawler turns back at the water's edge. Landmarks are placed on deck, and in a sky stage they stay on the ground
  far below. The hover slabs of v3.5 are gone (a pontoon remains only for a train that crosses a canal).

### Stage rules (`state.stage`, announced by the `stage` event and the ENTERING banner, shown as a tag in the HUD)

| Stage | Rules |
|---|---|
| sky | Flight only: a prowler takes off by itself as the deck falls away and cannot go back down (`state.skyLock`). No form gates. 40% more air waves, two more fighters at once; the ground layer is airships to bomb. The flyer collects salvage. |
| tunnel | The scroll runs 1.3x. Form gates come about three times as often. Fewer air waves. |
| cave | Rockfalls (`state.rocks`): a ring on the floor fills for 1.5 s, then the rock lands and hits either form. Salvage is worth double. |
| hall | 55% more ground clusters and two more machines at once, fewer air waves, twice the chance of salvage. |

Rules apply while the status is `playing`; a boss fight met inside a stage uses the normal rules. Both bots know the
sky is flight-only and step out of rockfall rings.

Clear rates, human-like bot, 96 runs per act: 94.8 / 87.5 / 62.5 / 29.2 / 26.0% (targets 95 / 80 / 60 / 40 / 25;
before this change 95.8 / 77.1 / 63.5 / 34.4 / 19.8%).

### Enemy detail (`gfx/kit.js`, `gfx/units.js`)

- Hull materials get panel seams, a slightly different shade per panel, rivets, hatches and grime, worked out in the
  shader from the model's own coordinates (`detailed()` in `gfx/kit.js`). It fades out where a panel would be smaller
  than a pixel or two, so it shows when a machine is near or large and costs nothing in geometry.
- All twelve air machines gain real parts (`DETAIL` in `gfx/units.js`): engine nozzles with rings, missile rails,
  intakes, gun barrels, antennas, navigation lights, flaps, vents, hazard markings.

### Also

- **Bug fixed**: `emit()` overwrote an event's own `kind` with `undefined` whenever the event had no `type`, so a
  form-gate warning always said "LIVE DECK PLATING AHEAD — TAKE OFF", including for the low barrier that needs the
  prowler. Gate and stage events now keep their kind.
- Three more recorded effects (rockfall warning, rockfall impact, refused command): 51 in the pack.
- `scripts/talonfall/stage_check.mjs` checks all of the above in the sim: sky is flight-only and all airships, the
  tunnel scroll is 1.30x, rockfalls hit a craft that stays and miss one that leaves, a hall has more ground machines,
  and across all 15 regions no machine is built for the wrong footing.

---

## v3.7.0 to v5.1.0: summary written afterwards

These releases (all 2026-12-12) were not written up at the time. This summary was put together on 2026-12-18 from the
release commits and the code, so it records what is there, not the reasoning behind it.

### v3.7.0
Interactive Kestrel preview on the title screen (FLYER / PROWLER), a more detailed airframe for both forms, less water
glare, the player stays visible while invulnerable, a shorter phone launch menu, awarded points and the real chain
multiplier shown in the HUD, smoother Act 4 ground waves.

### Flight views (`gfx/flight.js`, `gfx/canopy.js`)
The campaign can be seen four ways. The seeded simulation and its collision coordinates are untouched: only the
camera and the drawing change.

| View | When Auto uses it | What it is |
|---|---|---|
| Overhead | open ground, caves, every boss | the original view |
| Side flight | sky stages | the corridor banks onto its side; up and down change altitude, left and right move along the track |
| Chase | machine halls (solo) | third person from behind the craft; scenery between lens and craft is cleared (`uChase`) |
| Cockpit | tunnels (solo) | pilot's seat with canopy glass, instruments and a radar that shows threats behind |

`F` or the VIEW button cycles the view for the run; Options sets the default. Co-op stays overhead. Three practice
routes start a run in a chosen view.

### Boost and barrel roll (`maneuvers.js`)
Hold B (left stick click) to boost; R, a double tap left or right, or a right stick click rolls. The timers run on
the simulation clock so replays, touch and pad follow the same rules.

### v4.0: The Vesper Run (`arcade.js`, `arcadeUI.js`, `gfx/vesper.js`, `gfx/arcadeScene.js`)
A separate 3D arcade flight along a banked, branching route to the Ark: collect rings, follow the radar, line up on
each orange lock and fire. Three aircraft (Kestrel, Swift at 5 rings, Manta at 14) with finishes, decals and lighting
chosen in a hangar.

### v5.0: Ocean to Orbit (`horizon.js`, `horizonUI.js`, `gfx/horizonWorld.js`, `gfx/horizonSky.js`)
A flight from a carrier deck to orbit and back: Carrier launch, then a fork (Pearl Trench under the sea or Port
Meridian over the city), Stormwall, Orbital belt, Helix station, Reentry and a landing. Five modes: campaign, free
flight, time trial (with a ghost of the best run), endless and survival. Rings unlock ships and five modules
(Standard, Vector, Titan, Aegis, Echo) and raise a rank from Cadet to Admiral, stored locally. A flight recorder on
fixed simulation ticks gives replays of scored flights.

### v5.1: AI World Tour (`tour.js`)
The AI Playthrough became a tour that flies every destination in the game (91 stops in `tour_check.mjs`) in its own
simulation, with previous, next, pause and exit; it writes no score, save or replay.

---

## v5.2.0: readability, menus and upkeep (2026-12-18)

From a review of the running game. No rule of play changed.

- **Overhead parts no longer hide the craft.** In the overhead view the prop shader opens a 3-unit window along the
  line from the lens to the craft through anything above flying height (`uOver` in `gfx/scatter.js`, set in
  `render.js`): roof beams, trusses, rock arches and stage portals. It is off in side, chase and cockpit views, in
  photo mode and in cutscenes. Form gates are not props and are never cut.
- **Boss fights turn the ground down.** `uDim` (terrain, fluid, lattice and scenery) eases to 0.62 while a boss is on
  screen, and lamps and lit windows by its square, so the machine and enemy shots stand out. Bosses, units, shots and
  landmarks are not dimmed.
- **Balance was measured, not changed.** 96 runs per act on 2026-12-18: 92.7 / 88.5 / 62.5 / 38.5 / 27.1% (targets
  95 / 80 / 60 / 40 / 25). Act 5 is on target; a 24-run sample that showed 17% was noise. Act 2 is easier than its
  target, and raising its `ARSENAL_PRESSURE` from 1.25 to 1.33 only moved it to 87.5%, so that table was left alone:
  fire rate is not what decides Act 2.
- **Escape closes the menu on top** (any menu with a close button), before the pause key sees it. Options opened from
  the pause menu now returns to the pause menu; it used to leave a paused game with no menu on screen.
- **Title menu**: Campaign first, then one FLIGHT MODES entry that opens a chooser (Ocean to Orbit, The Vesper Run,
  and the three practice views). The buttons keep their ids, so the check scripts open the chooser first.
- **How to Play** is three tabs (Campaign, Flight modes, Controls); no tab scrolls at 1280 by 720. The controls are
  tables.
- **Phones**: the first coaching step waits until the region banner has cleared.
- **Music is 96 kbit/s** instead of 128 (12.8 MB down to 9.6 MB). The files were re-encoded from the 128 kbit/s
  files; length and alignment are unchanged to the sample, so `MUSIC_LOOPS` did not change. `make_music_loop.py`
  writes 96 kbit/s too. This was checked by measurement only: nobody has listened to the result.
- **Sound test** in Options: steps through all 51 recorded effects, each played exactly as packed (no pitch
  variation). It exists so that the listening pass noted under v3.5.0 can be done; that pass is still owed.
- **Cache tags**: every local import is `?v=18`.
- **Check scripts** (`scripts/talonfall/_server.mjs`): the browser is `TF_CHROME` if set, else Chrome on Windows,
  else Playwright's own Chromium, which uses software rendering (`TF_SOFTWARE=0` turns that off). The checks that
  step the simulation themselves pass that way; `flight_check`, `arcade_browser`, `tour_browser` and
  `verify_browser` wait on real time and still need a GPU. `sound_check` polls for the stage ambience.
  Note that `verify_browser.mjs` rewrites `games/previews/talonfall.webp`.

---

## v5.3.0: controls, loading and menus (2026-12-18)

From a second review of the live game (played on desktop and at phone size, and read through). No rule of play,
score or balance value changed, and the simulation is untouched.

- **A quick key tap is never lost.** Keys were read as "held right now", so a press and release inside one frame did
  nothing (morph and pulse most of all). `input.js` now also remembers a press for the next poll (`tapped`, ignored
  after 200 ms so a key pressed in a menu does not fire when the run starts).
- **A touchscreen laptop is treated as a keyboard machine** until its screen is touched (`prefersTouch()`: a coarse
  primary pointer). It used to get auto-fire and the phone wording because it merely had a touchscreen. The first
  real touch on the playfield switches to the touch layout (`onTouchUi`); `input.isTouchDevice` is now live.
- **Gamepad in every menu** (`js/menus.js`, new): stick or D-pad moves the focus, A presses, B goes back, Start
  resumes a paused flight; left and right change a list or a slider. Buttons act on release, and a button already
  held when a menu opens is ignored until it is let go, so the Start that pauses does not also resume.
- **Menus are dialogs**: `role="dialog"`, a label from their heading, focus moves in on open and back on close, and
  Tab stays inside the menu on top. Close buttons are named.
- **First sortie**: the two morph lessons wait for the morph (they used to move on after 20 s whether or not the
  pilot had done it; the other steps have longer limits), and the coach keeps the overhead view until it ends, so the
  first tunnel no longer switches to the cockpit mid-lesson. The pilot's chosen view returns afterwards.
- **Attract demo after 45 s**, not 18: it started while a new visitor was still reading the menu.
- **Music is fetched when it is about to be needed.** With the page: the title theme only. Act 1 on the visitor's
  first click or key (and when a run starts). The boss theme from the act's second region, the next act's theme in
  its third. Until 5.2 a run fetched the boss and next-act themes in its first second.
- **Graphics option** (Auto / High / Medium / Low) sets a resolution scale in `render.js`. Auto starts at full
  resolution and steps down 15% when frames run longer than 27 ms for three seconds; a step is kept only if frames
  got at least a tenth shorter, otherwise it is undone and Auto stops for the visit (a 30 Hz screen, or the
  processor is the limit). It never steps up again by itself. Only the campaign renderer is scaled, not the two
  flight modes.
- **Mute All Sound** in Options (the audio engine already had the switch; nothing set it).
- **Key names** read `W`, `SPACE`, `ESC`, `←` instead of `KeyW`, `Space`, `Escape`, `ArrowLeft` (`keyLabel()`).
- **Phones**: Pause, View, Photo and Fullscreen are 44 by 40 px on touch screens (they were about 25 by 18), the
  title's Fullscreen and Stop-timer links have a 39 px target, close buttons are 40 px, and a "Records ▾" link on
  the one-column title scrolls to the records panel, which sits below the fold.
- **Trouble notices**: if the browser takes the graphics context away the game pauses and says so; if drawing
  fails for 45 frames in a row a notice offers a reload. Before, both left a frozen picture with no explanation.
- **Share tags**: description, canonical link, Open Graph and Twitter card, using `games/previews/talonfall.webp`.
- **Cache tags**: every local import is `?v=19`.

Not done here: the hard-wired second keys (Z, X, C, V, L, Shift, Ctrl) still cannot be re-bound, and the world
leaderboard still trusts the score the browser sends. Checking a recorded replay on the score Worker would close
that, but it is a change to the Worker, not to this game.

---

## v5.4.0: realism and eye candy (2026-12-20)

Owner request: "more realism and eye candy suggestions", then, of the four passes suggested, "do all and publish".
The simulation's rules, scores and balance are untouched; two kill events gained fields for the renderer
(`ground_kill`: `id`, `surf`; `air_kill`: `id`).

### Lighting
- **Things that glow light the scene** (`gfx/glow.js`). A fixed list of point lights in view space (14 on the desktop
  tier, 6 on phones) is added to every material that takes part (ground, fluid, lattice, scenery, machines, the
  craft) by the same few lines, with a diffuse term and a glint on anything wet or polished. `collectGlow()` in
  `render.js` fills it each frame: kill flashes, the craft's engine wash and newest gun burst, enemy shots (spread
  over the list when there are more shots than lights), missiles, pick-ups, salvage, enemy engines.
  Three limits keep shots readable: a pale surface takes little added light (`gPale`), the sum is capped, and the
  whole list is scaled by the region's own exposure (`glowGain`), so chrome and snow regions take about a third of
  what a dark deck takes. Without them several kills at once whited out the chrome hall and its readability check failed.
- **Ambient occlusion from depth** (`gfx/post.js`, desktop tier). The scene target now keeps its depth as a texture.
  A half-resolution pass compares each pixel with pairs of opposite neighbours at two radii: a crease darkens, a
  slope cancels out, and a neighbour far nearer or farther is ignored, so a craft over the deck casts no halo.
  Nothing bright is darkened. The other modes (Vesper Run, Ocean to Orbit) get this too, through `post.plain()`.
- **Light in the air** (`render.js`): shafts through a hall roof and into a cavern (kept off the middle of the
  playfield), and the beam of the headlamp wherever there is no sky.
- **Lens** (`gfx/post.js`): depth of field in photo mode and cutscenes, a sun flare when the sun is in the frame (side,
  chase and cockpit views), streaks off lamps, heat shimmer on whatever is glowing hot (it masks itself: lava, fires,
  engine plumes), and rain on the lens in the storm regions. All are uniforms at zero by default.

### Destruction (`render.js`)
- A machine that is shot down does not vanish. Its own hull is burnt black (`charHull`) and becomes a wreck: on the
  deck it slumps and smoulders until it scrolls away; on fluid it rolls over and sinks, leaving foam and rings; in
  the air it tumbles down trailing smoke and hits the ground (or falls away through the cloud). At most 16 (7 on
  phones).
- Armoured machines, the larger aircraft and boss parts smoke and then burn as they are worn down.
- A destroyed boss part stays in place, burnt out and slumped. A beaten boss lists and settles while it blows apart.

### Water and weather
- `gfx/terrain.js` fluid shader: a wake behind every boat under way and wash round every hull (`uWake`), rings where
  bombs, wrecks and falling machines go in (`uRip`), rain rings (`uRain`); the bed of a canal or pool carries
  caustics.
- `gfx/sky.js`: lightning is now a visible forked bolt, and the strike lights the ground.

### Life
- Aircraft roll into their turns and nose down in a dive, eased. Turrets and deck guns kick back and flash when they
  fire. Service carts with head and tail lamps run along the seams between deck blocks; steam rises from the deck.

### Not done from the suggestion list
Per-object motion blur; distant megastructures on the horizon; missile hatches that open; mirror reflections of
ships in the fluid (only lights are reflected); the phone tier has no depth, so no occlusion, depth of field or
flare there. Vesper Run and Ocean to Orbit received the occlusion pass only.

### Checks
Every check script passes, including readability in all 15 regions and 45 stages and the browser checks of every
mode. Frame time on the development PC stayed at 16.7 ms median (desktop and phone emulation). Hulls for boats and
airships are now built during loading, and the new materials are compiled in the warm-up frames. Cache tags are
`?v=20`. Not checked on a real phone or a mid-range GPU.

---

## v5.5.0: solid obstacles, World Tour graphics and the rest of the list (2026-12-20)

Owner request: "do the not done list too and publish, also the world tour needs a lot of work with better graphics
and not being able to fly through things".

### Solid obstacles in the flight modes (`solids.js`)
In Ocean to Orbit and the Vesper Run the craft used to pass straight through a pillar, a gate bar, an asteroid or a
relay tower and only lose shield (a barrel roll went through for free). Now each has a footprint across the route
(`col`, `bar`, `ball`) and a depth along it. The craft is held at the front face and pushed to the nearer open side
inside the flight bounds; it takes the hit (a roll no longer protects against a solid), loses speed for half a second
(`knock`), throws sparks and shakes the view (`jolt`, `scrape` effect). Its own footprint is the measured hull
(2.68 half-span, scaled by the wing) turned by bank and roll, so knife-edge is narrow. After 0.7 s against a face it
is let through, so it can never be trapped. Lightning and flame columns are energy and still pass through. The pillar
model was slimmed to its solid radius (1.55). The tour pilot (`tour.js`) now plans round solids (with the wings
banked, since dodging banks the craft) and rolls only past pillars; `arcade_check.mjs` steers the same way.

### World Tour graphics (the Ocean to Orbit and Vesper Run stops)
- `gfx/surface.js`: `natural()` gives instanced scenery rock strata, grit, moss or frost on top faces and a bumped
  normal from world position (no textures); `rockGeometry()` is a noise-displaced icosphere that replaces the twelve-
  sided blocks (islands, crags, asteroids, the rock hazard); `windows()` draws lit window grids on city towers.
- Port Meridian, Vesper City and Midnight Reach towers have lit windows instead of stripes; islands and canyon walls
  have strata and moss; trees have needle shading; the river has sky reflection, a sun glint path and foam along the
  banks; cloud puffs lost their dark rims.
- `gfx/arcadeScene.js`: shots, engines and explosions light the course (the v5.4 glow lights); a soft shadow under
  the craft on the sea, the carrier deck and the course floor; the sun's flare; heat shimmer on reentry and in Ember
  Rift; lamp streaks in the cities and tunnels. Depth shading fades out under cloud layers, where it drew the hidden
  islands' edges on top of the cloud.

### The v5.4 "not done" list
- **Megastructures** (`gfx/mega.js`): hazy silhouettes 360-400 units out, two of five kinds per region (orbital
  tether, arcology, colossus, broken arch gate, stacks with plumes), with lit windows and beacons. They are placed in
  the lens's own horizon frame, because in side flight the course lies on its side and the lens looks down at it.
- **Missile hatches** (`gfx/units.js`, `render.js`): the SAM launcher is a vertical launch pod with four cells under
  two armoured doors. They open in the last 0.9 s before a launch and close 0.7 s after it. Boat and airship SAMs too.
- **Reflections** (`render.js` mirror pass, `gfx/terrain.js`): on the desktop tier the machines and the craft (camera
  layer 5: no shots, sights, rings or shafts) are drawn from a camera mirrored about the water height near the middle
  of the screen, clipped at the surface, into a quarter-size target that the fluid shader mixes in with ripple
  distortion and fresnel. A quarter as strong in boss fights: the boss's mirrored hull under the shots failed the
  boss-kill readability check at full strength.
- **Motion blur** (`render.js` motion pass, `gfx/post.js`): the same layer-5 meshes are drawn once more with an
  override material that writes their screen motion since the last frame; the composite smears along it. Motion
  under about five pixels (the deck's own scroll) and jumps of more than a few dozen (a pooled mesh reused elsewhere)
  are ignored. Off in photo mode, cutscenes and side flight.
- **Phones get depth**: the phone tier now keeps the depth texture, with occlusion at quarter size (0.6 strength),
  so it also gets the sun flare and depth of field in photo mode. Mirror and motion passes stay desktop only.

### Checks
Every check script passes (simulation, playthrough, stage, arcade, horizon, tour, load, variety, readable in all 45
stages and the boss kill, sound, flight, arcade and horizon browsers, tour browser, verify). Frame time on the
development PC 16.7 ms median on desktop and in phone emulation; the one 100 ms hitch in those runs is the same in
v5.4.0. Cache tags are `?v=21`. Not checked on a real phone or a mid-range GPU, and nobody has played it by hand.
