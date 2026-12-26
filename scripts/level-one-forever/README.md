# Level One, Forever

A little keeper, a long walk over the sea, and a square in the way.

[Play on Jez237](https://jez237.com/demos/level-one-forever/) · [Playtest log](PLAYTESTS.md)

The keeper has one goal. Find the bell at the end of the causeway, then follow the wind home. The art, sound and rules change along the way. Every platform, puzzle and star has a single location shared by all five eras. Look behind you before you leave.

## Controls

| Action | Keyboard and mouse | Touch |
| --- | --- | --- |
| Move | Left / Right or A / D | Hold an arrow |
| Jump | Space, W or Up | Tap ↑ |
| Era | 1–5, Q / E or drag the timeline | Tap an era or drag |
| Follow the story | 0 | Auto |
| Borrow at a marked challenge | B | Borrow |
| Inspect | Z, drag to orbit and scroll to zoom | Magnifier, drag or pinch |
| Focus in Modern | Click a detail in Inspect | Tap a detail in Inspect |
| Compare two eras | C, then drag | Split circle, then drag |
| Star journal | J | Star counter |
| Pause / sound / fullscreen | Esc / M / F | Upper controls |

On a standard gamepad the stick or D-pad moves, A jumps, X borrows, the shoulders change eras, Y restores Auto and Start pauses or resumes. Click or tap Begin to enable audio in browsers that require a gesture.

**Movement stays with the takeoff until you land.** Mono has the longest running jump. In 8-bit, jump again near the top of the arc. Hold jump in 16-bit to catch a gust. In Early 3D, jump a second time above a disc for a ground pound. Modern starts with a normal running stride. Borrow keeps the picture and lends you the marked move. On the return flight, hold jump for altitude, left for speed or right to slow down.

Inspection pauses the simulation. Drag to orbit in 3D, choose Pan to move the camera sideways or use the split circle to compare any pair of eras. The diamond opens the timeline. The final view has four close-up subjects. The journal gives a clue for each of five stars.

**Try a close-up.** Press 5 to see the modern coast. Open the magnifier, zoom in on the keeper and tap the brass rim of the visor. Then tap a tree behind it to shift the focus. Hold the view still for a moment and the fine edges will resolve. In Settings you can switch off *Lens blur in Inspect*. Automatic and High detail support the lens. Light skips the depth effects.

The game writes preferences and a landing checkpoint to local storage on this device. Use Continue at the title. The game is playable without storage, but progress will then last only until the tab closes.

## Run from the site repository

Use a current Node.js LTS release and a recent browser with WebGL 2. In `scripts/level-one-forever`, run the following commands.

```sh
npm ci
npm test
npm run build
npm run serve
```

Open [localhost on port 4732](http://127.0.0.1:4732/). The build reads the finished WebP pictures and audio directly from `../../demos/level-one-forever/{art,sound}`. In the development workspace it uses `assets/graphics` and `assets/sound`. It emits a self-contained `build/` folder. The browser has no model, API key, CDN or remote generation dependency. Keep the credits and font licenses with the distribution. The Three.js and font licenses are in the public build’s `licenses.txt`.

The main thread handles controls, saves, audio and the 120 Hz movement simulation in `source/world.js`. `source/screen.js` sends the shared state to the rendering worker when available. The first three views use integer-pixel painting. The other two use distinct Three.js scenes. `source/composite.glsl` draws the timeline transition and the adjustable comparison. If hardware 3D cannot start, the game retains pixel art with all five movement rules and shows a notice.

The modern scene uses articulated models, animated cloth, procedural coastal terrain and vegetation, planar water reflections and two light conditions. The inspection camera integrates a short sequence of subpixel samples once its position is stable. The sample history clears when the player changes focus, moves or resumes. Two DGX Sparks generated the source landscapes and surface materials. Original scores, spoken lines, ambience and effects were made with ElevenLabs. The opening beep and some arcade effects are synthesized in the browser.

## Browser checks

The QA build includes a readout of the live simulation and rendering statistics. The production build strips it. Use installed Chrome for the following browser routes. Each check creates its own loopback server and closes it when done.

```sh
npm run build:qa
node tools/play.mjs check desktop-hunt-tour-macro
node tools/play.mjs check portrait-modern-tour-macro
node tools/play.mjs check landscape-hunt-tour-macro
node tools/play.mjs check controller-borrow
node tools/divider.mjs check
node tools/magnify.mjs check
node tools/tries.mjs check small
node tools/resume.mjs check flight
node tools/soundcheck.mjs check chrome
node tools/budget.mjs check phone
```

The tests write into `qa/rounds/check`. Phone layouts and the controller are emulated. Sound recording inspection uses ffprobe. Firefox and WebKit probes need the corresponding Playwright browsers installed. Run `npm run build` again before copying the release into the Demos directory. The gallery card lives in `demos/catalog.json` and is generated by the site's `scripts/build-demos.mjs`.
