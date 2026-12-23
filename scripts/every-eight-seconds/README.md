# Every Eight Seconds
A ten-minute real-time film in Three.js (WebGL 2). One light is one mind; every eight seconds the number of lights doubles; each takes one square meter of ground, spreading from a point 52.29 km from the hill where we stand.

Live: https://jez237.com/demos/every-eight-seconds/

## Build
    npm install
    node build.mjs        # writes dist/: index.html, one script, one stylesheet, one folder of assets
Serve `dist/` over http. `index.html` in this folder also runs unbundled for editing, once `npm install` has run. The finished assets are in the published folder (`demos/every-eight-seconds/a-*/`): copy them to `assets/` here first.

## Where things are
- `src/clock.js` the only clock: count, radius on a sphere, captions' times. `src/film.js` the edit: every shot, exposure, the split line, the selection rectangle.
- `src/engine.js` renderer, luminous air, bloom, tone; `patch()` puts the light front, sky, reflections and curvature into every material. `src/glsl/` shared shader code. `src/sky.js`, `ground.js`, `grass.js`, `trees.js`, `terrain.js`.
- `src/planet.js` the whole Earth. `src/hero.js` the one light on the post and her finger. `src/free.js` the part after the film.
- `src/room.js` + `src/room/` chapter 1. `src/town.js` + `src/town/` the bay. `src/people.js` + `src/people/` everyone in it. `src/sound.js` + `assets/audio/engine.js` the sound.
- `tools/bake-*.mjs` terrain and trees; run them after changing `terrain.js` or `fan.js`. `test/` browser tests.

## Address options
`#t=264` start time, `?q=low|medium|high|ultra`, `?stats` diagnostics (key I), `?light` nothing but the light, `?notext`, `?side=true|off` one bay only.
Keys: Space, arrows (Shift for a whole beat), M, F, C (camera back), Esc leaves the free mode.
