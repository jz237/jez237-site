# Volcano: a living island (v3)

A 16 km volcanic island simulated and rendered live in WebGPU. No engine, no libraries, no build step. `index.html` loads `src/main.js`.

Browsers without WebGPU are offered `classic.html`, the September 2026 photographic version, which still uses the files in `assets/` and `eruption-shaders.js`.

## What is simulated

- **Terrain:** a 1024² height field with slope-aligned erosion gullies, generated in one compute pass.
- **Lava:** viscous flow over that height field with yield strength and temperature. It cools, solidifies and raises the ground, so later flows take new routes. Entering the sea it quenches and makes steam.
- **Air:** a 3D fluid grid (up to 188×136×188) with MacCormack transport, buoyancy, stratification, wind and a pressure solve. Big columns run out of lift near 8 km, and an added outward push there spreads them into umbrella clouds.
- **Pyroclastic surges:** a depth-averaged density current that runs downhill, crosses water and feeds ash into the 3D grid above it.
- **Also:** ballistic particles that land as lava, branching lightning that lights the cloud, a blast shell, caldera collapse with slumping walls and a tsunami ring, ash fall, 236 homes that burn.

## Extinction

The seventh eruption outgrows the island. After seven seconds the view cuts to orbit, where a second simulation runs on the whole planet (`src/planet.wgsl.js`): a ragged blast front, crust heat that takes minutes to cool, ash carried by jet streams, wildfires lit by falling debris, a tsunami ring and city lights going out. The state lives in an equirectangular texture; continents, climate, cities and weather are baked once on the GPU. The ash and the column are ray-marched. The readings ("surface lost" and so on) are area-weighted sums of that state, not scripted numbers. Erupt replays it; any other style, or Restore, returns to the island. The self-running story never triggers it.

Rates and scales are tuned for spectacle. This is not a hazard model.

## Rendering

Physically based sky table, ray-marched ash with a lighting volume, water reflections marched through terrain and plume, temporal anti-aliasing, bloom, ACES tone mapping. Four quality tiers are picked from a short GPU timing at load; resolution then adapts. Force one with `?q=low|med|high|ultra`.

## Files

`src/engine.js` GPU resources and frame graph, `src/sim.wgsl.js` simulation, `src/render.wgsl.js` rendering, `src/planet.wgsl.js` the planet view, `src/main.js` eruption director, camera, tools, defend mode and interface, `src/audio.js` sound. `?qa` exposes `window.__v`; `?qa&manual` stops the clock so tests can step it.
