# Event Horizon
A real-time fall into a spinning black hole, for Jez. Twelve minutes; the last four are real time.
Live: https://jez237.com/demos/event-horizon-claw/

## Run and build
Node 24+. From this folder:

    npm install --ignore-scripts && node node_modules/esbuild/install.js
    npm run dev      # serves the source; open the printed address
    npm run build    # writes dist/, which can be served from any folder

No keys, services or generated video. The sky, gas and stars are computed on the viewer's graphics card at load.

## Keys
Space hold · 1 in · 2 around · 3 out · R guide · L true light · E explore · C chapters · I readout · G grid · M sound · F fullscreen ·
, and . step 5 s · arrows or drag to look · wheel or pinch to zoom. In Explore: W A S D, R V fly or burn; Enter drops a lantern. Gamepad works too.
Links: `?q=low|medium|high|ultra`, `#t=419` opens at a film second.

## Where things are
- `src/kerr.js` geodesics in double precision · `src/worldlines.js` our path and the seven lanterns · `src/seek.js` finds a lantern by its light
- `src/glsl/trace.js` the light tracer · `src/engine.js` passes: coarse rays, exact rays, extra rays at true edges, shading, history, glare, eye
- `src/glsl/disk.js` gas · `src/glsl/skybake.js`, `src/sky.js`, `src/stars.js`, `src/glsl/galaxy.js` the sky · `src/spectrum.js` colour from wavelength
- `src/film.js` time, camera, lens · `src/explore.js` the ship · `src/star.js` the sacrificed star · `src/lantern*` lantern 8 · `src/sound.js` score player
- `docs/` brief, physics results, review log, sound and lantern notes · `test/` everything that was checked

## Check it
`npm run physics` (needs Python 3 with numpy; compares the live GPU with an independent tracer), `npm run ui`, `node test/motion.mjs`,
`node test/full.mjs 1920 1080 high name`. On Windows run them from a signed-in desktop, not over SSH: Chrome loses Direct3D there.
