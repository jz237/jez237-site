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
| Closest view of the current subject | Shift+Z | Open the magnifier and hold + |
| Macro details in Modern | X, then Tab and Enter | Magnifier, then Macro |
| Look closer or return to the whole subject | V after selecting a Macro subject | Tap the named second magnifier |
| Hide the inspection controls | H to hide or show them again | Crossed eye, then tap the picture to restore |
| Focus in Modern | Click a detail in Inspect | Tap a detail in Inspect |
| Compare two eras | C, then drag | Split circle, then drag |
| Star journal | J | Star counter |
| Pause / sound / fullscreen | Esc / M / F | Upper controls |

On a standard gamepad the stick or D-pad moves, A jumps, X borrows, the shoulders change eras, Y restores Auto and Start pauses or resumes. Click or tap Begin to enable audio in browsers that require a gesture.

**Movement stays with the takeoff until you land.** Mono has the longest running jump. In 8-bit, jump again near the top of the arc. Hold jump in 16-bit to catch a gust. In Early 3D, jump a second time above a disc for a ground pound. Modern starts with a normal running stride. Borrow keeps the picture and lends you the marked move. On the return flight, hold jump for altitude, left for speed or right to slow down.

Inspection pauses the simulation. At 16:9 the standard view goes up to 15.9× during the crossing. Macro switches to a lens aimed at a particular part of the model. Each final subject has a separate close limit. The limits follow the screen shape after a phone rotation. Drag to orbit in 3D, choose Pan to move the camera sideways or use the split circle to compare any pair of eras. The diamond opens the timeline. The final view has four close-up subjects. The journal gives a clue for each of five stars.

**Try Macro.** Press 5, then X. Choose Visor, Gauge, Headlamp, Scarf, Compass or Boots. Press V or tap the new button above the inspection controls. The same camera travels all the way to a drop of sea spray, the clockwork, the lamp filament, the darn, the silk knot or the rolled eyelet. V again takes you back to the full subject. Scroll or pinch to stop anywhere in between. The instrument measures the keeper’s height above sea level, so try it halfway through a jump. Choose Macro again for a different detail or Wide view. To see the full frame, press H or choose the crossed eye. Click or tap anywhere to bring the controls back. The final scene unlocks four more subjects. Try V on the bee, the plate, the great eye and the barnacles along the snout. At the second stop you can orbit the shell plates and look between the valves. With all five stars, try the sun and moon button without leaving the magnifier. The light changes while the pose stays fixed.

**Try a free close-up.** Press 5 to see the modern coast. Press Shift+Z, or open the magnifier and hold +. Tap the brass rim of the visor. Then tap a tree behind it to shift the focus. For the boots, select Pan and drag upwards twice. On a keyboard you can also hold Shift while dragging. Hold the view still for a moment and the fine edges will resolve. In Settings you can switch off *Lens blur in Inspect*. Automatic and High detail support the lens. Light skips the depth effects.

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

The modern scene uses articulated models, animated cloth, procedural coastal terrain and vegetation, planar water reflections and two light conditions. Gulls in Modern share an indexed mesh. Their bodies bank along the original flight paths and the two sections of each wing follow separate rotations. Offscreen birds that can reach the water stay in the reflection. The inspection camera integrates a short sequence of subpixel samples once its position is stable. At rest, Automatic and High use the full inspection buffer. Desktop close-ups can reach 3840 × 2160, with a smaller in-motion budget on Automatic. On a phone, High can reach 3.1 megapixels. Inspection combines 16 samples on desktop and eight on touch displays. A centre depth estimate follows the nearest detail when panning, and a tap or click overrides it. The sample history clears when the player changes focus, moves or resumes. Surface relief, roughness and paint wear use local coordinates so that scratches stay on moving parts. The camera uses a minimum physical distance and a variable field of view. The closest view of the bee spans 4.76 mm vertically at 16:9. The fine wires, pollen, stitches and beads are part of the models. Orbital changes give them their own parallax. On entering Inspect, six views of the local scene supply reflections in curved and flat glass. They are collected one at a time and shared by subsequent exposures at the same position and light. On desktops that support the packed HDR format, each reflection face has 800 × 800 pixels. A 4K still uses a 2035 × 1145 contact shadow map. The renderer uses two levels of surface relief, thread geometry, and a separate layer of fine hairs on the smallest visitor. Two DGX Sparks generated the source landscapes and surface materials. Original scores, spoken lines, ambience and effects were made with ElevenLabs. The opening beep and some arcade effects are synthesized in the browser.

The warm-up draws each alternate mesh and the blended inspection pass before play. During a run the worker holds only the latest waiting pose. Automatic quality estimates the display cadence and sheds small parts at a distance. It measures the cost of passing large frames back to the page separately from scene rendering. On an ambiguous 4K start it confirms the transfer speed with a few simple frames. If that transfer is consistently slow at 4K, the moving canvas can use a 1920 × 1080 output. The still resolves at 3840 × 2160 on the same screen. A short-lived preview behind the completed picture keeps the next change of angle responsive. The preview uses the same exposure and goes idle automatically. Dragging the era divider reuses both frozen scenes until the camera, lighting or chosen eras change. On a desktop, High keeps the full pixel budget in motion as well. While the camera tracks the keeper, the shadow map and the reflection use simpler silhouettes for the small hardware. Enter Inspect to restore full detail in all three views. A separate clock limits how far an unseen pose can advance during a delayed frame. The simulation still uses 120 steps per second. The instrumentation records elapsed wall time without this cap.

On a missed page update, the worker can continue the camera move or draw a short stretch of the crossing. It follows the held keys on its copy of the level and slows as a jump or puzzle approaches. On return the page confirms only the movement already drawn before applying new input. The original simulation still owns events, audio and saves. A stationary inspection freezes the keeper, lighting and cloth while the lens moves. The new camera target remains active after the page catches up.

The two Macro stops use a common path in both directions. The camera limits the change in apparent size and slows near the chosen detail. The angle and focus point travel with the magnification. If a transfer runs late, the next few inputs share one limit until that image reaches the renderer. This also applies when pressing V a second time to return to the whole subject.

For 4K displays, the game checks for delays in presenting a completed surface. A slow 30 Hz transfer can use a second pose between page callbacks. Short fluctuations in drawing cost can change the internal scene size without changing the surface that Chrome has to present. When GPU work stays backed up, Automatic can temporarily shrink the moving preview further. On fast 4K displays a moving view can use three frames in flight. A fourth can take a fresh input only during a short delay, before the oldest frame reaches 77 ms. A stationary inspection or a slow display uses two slots. The renderer polls the oldest WebGL fence with a zero timeout. On a measured 30 Hz 4K display, a fresh moving frame can yield 4 ms to the preceding swap. The lens skips that delay once it has settled.

On a large desktop, the three pixel-art eras use their own grid while the era dial is at rest. The browser enlarges the grid with nearest-neighbour sampling. This keeps the first jump playable while previously submitted 3D work finishes. Dissolves, comparisons, Inspect and both 3D eras use the regular renderer. If the extra canvas is unavailable the game uses its original path throughout.

If 4K graphics work stays backed up, the crossing can switch to the simpler running models for small fittings and reuse the reflected surface for up to 71 ms. It drops the six views held for glass reflections until they are needed again. Inspect restores the detailed models and rebuilds the reflection before accumulating the close-up.

On Automatic a sustained graphics backlog can lower the moving scene to 1920 × 1080 inside a 3840 × 2160 output. High keeps the full resolution on a supported desktop. Both modes can temporarily release the extra multisample buffers and unused full-size inspection buffers if graphics work keeps piling up. Moving edges can look slightly more jagged until two-sample antialiasing returns after about seven clear seconds. Inspect still uses all 16 exposures in both modes. Under heavy load the game can limit the amount of unseen motion and keep the next jump available. Other processes can still occupy the graphics card, exhaust its memory or delay the browser itself.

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
node tools/play.mjs check desktop-modern-macro --meter --pacing
node tools/metrics.mjs check desktop-modern-macro
node tools/measure-scene.mjs check desktop
node tools/trace.mjs check cold
node tools/optics.mjs check
node tools/optics.mjs check build phone
node tools/optics.mjs check build 4k
node tools/optics.mjs check build 4k --dpi=1.5
node tools/details.mjs check build uhd route
node tools/details.mjs check build portrait ending
node tools/details.mjs check build direct route
node tools/clear-view.mjs check build
node tools/xkey.mjs check build
node tools/rescue.mjs check build
node tools/delay.mjs check 275
node tools/control.mjs check
npm run build
node tools/details.mjs check build uhd route --closer=all
node tools/first-look.mjs check build auto visor
node tools/first-look.mjs check build high scarf
node tools/details.mjs check build portrait ending --closer=all
node tools/verify.mjs check desktop-modern build --macro --pacing --meter --viz --uhd --high
```

The following commands are optional load tests. They open a fresh browser profile and briefly add CPU work. The background process runs below normal priority, measures the whole computer and backs off when busy. Use them on a test machine with spare capacity. The storm and zoom probes also run timed tasks on the page. The tests count actual Chrome compositor swaps, including any delays due to the operating system.

```sh
node tools/struggle.mjs check build storm-load high chrome
node tools/struggle.mjs check build block-load high chrome
node tools/macro-trace.mjs check build high chrome --busy --pressure
node tools/verify.mjs check desktop-modern build --macro --pacing --meter --viz --uhd --high --pressure
node tools/control.mjs check 26800 --pressure --uhd --viz
```

The timing run suppresses screenshots. The first-look check measures a fresh browser moving into its first Macro shot, including the first 120 ms. It omits the stationary intervals when the camera deliberately stops drawing. The meter observes frame dispatch, worker completion, renderer passes, CPU load and allocation counters in a disposable QA bundle. The Macro checks use browser input, a five-star save, a phone rotation, a change of lighting and a renderer running without a worker. The delivery test simulates delayed transfers on hardware that normally accepts full 4K frames. The delay check holds one worker response during the first jump. The control run measures Chrome clearing an empty canvas. The tests write into `qa/rounds/check`. Phone layouts and the controller are emulated. Sound recording inspection uses ffprobe. Firefox and WebKit probes need the corresponding Playwright browsers installed. Run `npm run build` again before copying the release into the Demos directory. The gallery card lives in `demos/catalog.json` and is generated by the site's `scripts/build-demos.mjs`.
