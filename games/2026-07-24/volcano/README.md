# Volcano: a living island (v3)

A 16 km volcanic island simulated and rendered live in WebGPU. No engine, no libraries, no build step. `index.html` loads `src/main.js`.

Browsers without WebGPU are offered `classic.html`, the September 2026 photographic version, which still uses the files in `assets/` and `eruption-shaders.js`.

## What is simulated

- **Terrain:** a 1024² height field with slope-aligned erosion gullies, generated in one compute pass.
- **Lava:** viscous flow over that height field with yield strength and temperature. It cools, solidifies and raises the ground, so later flows take new routes. Entering the sea it quenches and makes steam.
- **Air:** a 3D fluid grid (up to 188×136×188) with MacCormack transport, buoyancy, stratification, wind and a pressure solve. Big columns run out of lift near 8 km, and an added outward push there spreads them into umbrella clouds.
- **Pyroclastic surges:** a depth-averaged density current that runs downhill, crosses water and feeds ash into the 3D grid above it.
- **Also:** ballistic particles that land as lava, branching lightning that lights the cloud, a blast shell, caldera collapse with slumping walls, ash fall, 417 homes that burn.
- **Rain and mud:** a storm washes fresh ash off the slopes. The slurry is a second shallow flow (virtual pipes on a 512² grid) that follows the valleys, buries homes, sets as new ground and stains the sea.
- **Lava at the shore:** the busiest entry point is found on the GPU, then steam blasts go off there. Shattered lava washes along the coast as black sand. Settings can draw the old shoreline over the new one.

## In the town

`T` or the Town button stands you on the pier, in a street or up the church tower. Drag looks round, the arrow keys or WASD walk. Windows and lamps come on at dusk, ash falls near the lens, and the boats put to sea when a big eruption starts. `src/town.js` builds the streets, boats, trees and lamp map in JavaScript.

## Defend the town

Five set scenarios (`LEVELS` in `src/main.js`), scored on homes still standing: one star at 35%, two at 60%, three at 85%. Best scores stay in this browser's local storage. The low setting simulates lava on a grid half as fine, where it runs further, so it cools sooner there to keep the levels comparable.

## The sea

While the sea is disturbed, a shallow-water simulation (`SEA` in `src/sim.wgsl.js`, 26 km across) moves its surface over the real sea floor. Blasts under water, avalanches that run into the sea and the caldera collapse push it. While the new island is being born the sea bed heaves as well, so that great swells keep rolling out between the blasts. Waves slow down and pile up in the shallows, break, run up the shore, flood the harbour and lift the boats, and the camera rides over them. The depth is capped at 340 m, or waves would stretch until you could not see them. The simulation stops about a minute after the last push.

## The pressure wave

Each big blast sends a wave out over the sea at 2.7 km/s, about eight times too fast so that you need not wait. It kicks up a line of mist, bends the trees, shakes the camera and rattles the town's windows when it arrives, and the boom follows it. The strongest blasts break glass. Sound is placed in 3D, so the volcano stays where it is when you turn round.

## Sound

`Sound.explode(size, distance, place)` builds each explosion from a family of 26 samples: crack, boom, the mountain itself, lava bubbles, far rolls, falling rock and blasts under water. No sample plays twice running, and pitch and level vary. Close up you hear the crack and the stones; far off it arrives late, dull and rolling. `CHAT` in `src/main.js` sets how often each eruption fires between its great blasts. Everything that goes on and on (roar, sea, rain) steps back when something blows up, and a soft limiter keeps the loudest moments clean. The samples are made from scratch by `python scripts/volcano/make_sounds.py` (numpy, scipy, ffmpeg) and keep most of their energy above 80 Hz, so that small speakers can play them.

## Worlds

"Worlds" in the dock (or `?world=birth|io|mars`) leaves Port Ember. `src/worlds.js` holds each world's eruptions, camera shots and sky, `src/worlds.wgsl.js` its ground and shaders. The same simulation runs in all of them, specialised by the `WORLD` override constant.

- **Birth of an island:** open sea with a bank 100 m down. A vent opens, ash piles up through the surface, the sea is shut out and lava armours the cone, then fifty years pass. About three minutes, after which the island can be woken and reshaped like the first one.
- **Io:** 0.18 g and no air. Plumes are ballistic umbrellas drawn from the equations of a fountain in a vacuum, frost and red sulphur settle in rings, Jupiter shows its phase and lights the night. Sound arrives through the ground only.
- **Mars:** 0.38 g and thin air on the summit of a shield volcano: wide fountains, a flaring ash column, flood lava, butterscotch days and blue sunsets.

## Extinction

The seventh eruption outgrows the island. After seven seconds the view cuts to orbit, where a second simulation runs on the whole planet (`src/planet.wgsl.js`): a ragged blast front, crust heat that takes minutes to cool, ash carried by jet streams, wildfires lit by falling debris, a tsunami ring and city lights going out. The state lives in an equirectangular texture; continents, climate, cities and weather are baked once on the GPU. The ash and the column are ray-marched. The readings ("surface lost" and so on) are area-weighted sums of that state, not scripted numbers. Erupt replays it; any other style, or Restore, returns to the island. The self-running story never triggers it.

Once the blast has gone round, a time slider runs from nine hours to a million years on a log scale: ash veil, freeze, thaw, seas refilling, green returning. The aged planet is computed from the final blast state and the slider alone (`AFTER` in `src/planet.wgsl.js`), so it can be dragged both ways.

Rates and scales are tuned for spectacle. This is not a hazard model.

## Rendering

Physically based sky table, ray-marched ash with a lighting volume, water reflections marched through terrain and plume, temporal anti-aliasing, bloom, ACES tone mapping. Four quality tiers are picked from a short GPU timing at load; resolution then adapts. Force one with `?q=low|med|high|ultra`.

## Files

`src/engine.js` GPU resources and frame graph, `src/sim.wgsl.js` simulation, `src/render.wgsl.js` rendering, `src/planet.wgsl.js` the planet view, `src/town.js` town geometry, `src/worlds.js` and `src/worlds.wgsl.js` the other worlds, `src/main.js` eruption director, camera, tools, defend mode and interface, `src/audio.js` sound. `?qa` exposes `window.__v`; `?qa&manual` stops the clock so tests can step it.
