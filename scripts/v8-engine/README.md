# V8 Engine Laboratory

[Open the interactive exhibit](https://jez237.com/demos/v8-engine/)

This is the React and Three.js source for the public demo. The engine geometry, surface textures, studio environments, particle motion and stereo sound are generated locally. The static app uses WebGL 2 and runs without an account. Enabling the sound requires Web Audio and an audio worklet on HTTPS or localhost. Existing private Sites hosting is separate from this build.

## Develop and check

Use Node.js 22.13 or newer.

```sh
cd scripts/v8-engine
npm ci
npm run dev
npm test
npm run build
```

The build replaces only `demos/v8-engine/`. Commit both the source and the generated assets. Keep the relative asset URLs for jez237.com and the GitHub Pages mirror. The loading image and homepage use the same dated WebP in `assets/home-cards/`. The gallery cover lives in `demos/assets/`, and the silent hover preview lives in `assets/motion/v8-engine.mp4`. Rebuild gallery pages with `node scripts/build-demos.mjs` from the repository root after editing `demos/catalog.json`. Follow the site's release instructions in [AGENTS.md](../../AGENTS.md).

## Explore

- **Drive** starts at 750 RPM. Hold the pedal with a pointer, Space or Enter, or set a sustained throttle. The tachometer reaches 7,000 RPM. At 1× slow motion the visible crank turns at one sixtieth of the indicated speed. Real time restores full-speed motion, which can appear to strobe. Audio follows indicated RPM and starts muted.
- **Build** switches between port injection, a carbureted V8, a Roots blower, twin turbos, chrome and a weathered finish. Pull the dipstick, remove the oil filter or open the filler cap to pause and inspect them. The part refits when leaving the panel. Charge and exhaust, oil, coolant, heat, vibration, cylinder numbers and ignition light have individual switches.
- **Interior reveal** in Cutaway opens the near-bank housings. The slider and drag handle share a bounded plane aligned with the bank. Use the arrow keys, Home or End on the handle. The two-window option opens cylinders 1 and 3 while keeping 5 and 7 assembled. Hide the near headers and leads to see the crank, rods and plugs.
- **Learn** contains the seven-stop tour, a single-cylinder walkthrough, charts, layers, system diagrams and the part inspector. Click or tap a part to identify it. Following tracks the selected part until a manual orbit or camera preset. Drag the 720° timeline to pause and scrub. Space toggles playback when the model has keyboard focus.
- **Spark cam** uses the selected cylinder. Scrub its own cycle or replay the spark in slow motion. **Auto Showcase** runs six five-second shots and ends in exploded view. Interact with the scene or press Escape to leave early. Reduced motion skips the opening, automatic showroom orbit and vibration.
- **Display** has five environments, three lighting setups, three quality levels and a showroom. Still export renders a PNG with a 3,840-pixel longest edge at the current aspect ratio. Showroom uses the browser fullscreen API when available and otherwise fills the viewport.

## Model and rendering

The 90° cross-plane engine has an illustrative 98 mm bore, 92 mm stroke and 162 mm connecting rod. Eight cylinders fire in order 1–8–4–3–6–5–7–2 with 90° separation. One continuous shaft angle drives the piston linkage, camshaft, rockers, 16 valves, belt, 20/40-tooth timing drive and spark events. The dashboard wraps at 720°. The accessory belt uses tangent arcs at pitch radii of 45, 32 and 25 mm. Water pump and alternator speeds are 1.40625× and 1.8× crank speed.

- `lib/mechanics.ts` and `lib/dyno.ts` define the linkage, timing, throttle response, relative heat, turbine spool and showcase timeline. Throttle, boost, lubrication, cooling, combustion and sound are teaching illustrations. They do not predict power, pressure, temperature, fluid dynamics or emissions.
- `app/engine-scene.ts` owns assembly and rendering. The accessories, induction, service parts, embossed lettering, machining and castings are in dedicated modules. `app/batching.ts` combines static hardware while retaining individual meshes for picking. `app/warmup.ts` queues the lighting shaders in parallel on supported browsers.
- `app/cinema.ts`, `app/combustion.ts`, `app/fluids.ts` and `app/studio.ts` handle the camera, volumetric charge and flame, oil and coolant, depth shading, reflection and heat shimmer. Performance mode reduces render cost. Balanced adapts resolution. Ultra raises shadow resolution and reflection detail.
- `app/engine-audio.ts` loads the same-origin `app/v8-sound.js` processor on demand. It synthesizes firing pulses for both banks, starter, intake, valve noise, boost whine and overrun. The listener follows the camera. Hidden tabs suspend sound.

## Validation

`npm test` checks TypeScript, belt wrap and clearance, drive ratios, section windows and clipping, opening cancellation, reduced motion, valve linkage, chain pitch, throttle response, heat decay, turbine travel, all six shots, part picking and stereo output. For visual changes also exercise the production build with WebGL 2. Check narrow and wide layouts, all configurations, the showroom, spark replay on both banks, selection and isolation, both flow diagrams and the downloaded PNG dimensions.
