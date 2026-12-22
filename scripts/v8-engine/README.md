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

- **Drive** opens at 750 RPM. **Start engine** replays the starter engaging, uneven cranking, all eight cylinders firing, the cold exhaust and the return to idle. **Shut down** cuts ignition, lets the engine coast to rest and keeps the thermal model and fans active as it cools. Press Play for an immediate return to idle. Hold the pedal with a pointer, Space or Enter, or set a sustained throttle. The tachometer reaches 7,000 RPM. At 1× slow motion the visible crank turns at one sixtieth of the indicated speed. Real time restores full-speed motion, which can appear to strobe. Audio follows indicated RPM and starts muted.
- **Build** switches between port injection, a carbureted V8, a Roots blower, twin turbos, chrome and a weathered finish. The twin turbos have separate charge coolers, oil feeds, returns and boost-actuated wastegates. Inspect the dipstick, oil filter, filler cap or timing cover. Opening the timing case removes the front accessories and reveals the chain, guides, index marks and two sprockets. The part refits when leaving the panel. Charge and exhaust, oil, coolant, heat, vibration, cylinder numbers and ignition light have individual switches.
- **Valve & spark timing** switches between the street cam with 24° overlap and a teaching cam with none. Select **At valve change** to compare the two at exhaust top dead center. Ignition advance ranges from 0° to 36° before compression top dead center. The chamber camera, charts and firing cues use the selected advance.
- **Dyno cell** puts the engine on a water brake with a working shaft coupling, extraction ducts and cooling fans. Torque and mechanical horsepower are simulated. Power equals torque in lb-ft multiplied by RPM and divided by 5252. The engine drives the same readings on the panel and the test cell display.
- **Interior reveal** in Cutaway opens the near-bank housings. The slider and drag handle share a bounded plane aligned with the bank. Use the arrow keys, Home or End on the handle. The two-window option opens cylinders 1 and 3 while keeping 5 and 7 assembled. Hide the near headers and leads to see the crank, rods and plugs.
- **Learn** contains the seven-stop tour, a single-cylinder walkthrough, charts, layers, system diagrams and the part inspector. Click or tap a part to identify it. Following tracks the selected part until a manual orbit or camera preset. Drag the 720° timeline to pause and scrub. Space toggles playback when the model has keyboard focus.
- **Spark cam** uses the selected cylinder. Scrub its own cycle or replay the spark in slow motion. **Auto Showcase** runs six five-second shots and ends in exploded view. Interact with the scene or press Escape to leave early. Reduced motion skips the opening, start camera cuts, automatic showroom orbit and vibration.
- **Display** has six environments, three lighting setups, three quality levels and a showroom. Eight macro cameras cover the timing drive, rockers, ignition, intake, flywheel, water brake, radiator and turbo. The water brake selects the test cell and the turbo inlet selects the twin-turbo build. Depth of field has focus and aperture controls. A short virtual exposure blurs fast belts and rotating parts during playback.
- **Progressive ray tracing** pauses the engine and progressively samples reflections and contact shadows. Move the camera or scrub the crank to refine a new still. Play resumes the normal renderer. **Save 4K engine image** produces a PNG with a 3840-pixel longest edge at the current aspect ratio. Ray-traced export uses 16 full-resolution samples per pixel and can be cancelled. Standard stills work independently of the optional tracer and are preferable on memory-limited devices. Showroom uses the browser fullscreen API when available and otherwise fills the viewport.

## Model and rendering

The 90° cross-plane engine has an illustrative 98 mm bore, 92 mm stroke and 162 mm connecting rod. Eight cylinders fire in order 1–8–4–3–6–5–7–2 with 90° separation. One continuous shaft angle drives the piston linkage, camshaft, rockers, 16 valves, belt, 20/40-tooth timing drive and spark events. The dashboard wraps at 720°. The accessory belt uses tangent arcs at pitch radii of 45, 32 and 25 mm. Water pump and alternator speeds are 1.40625× and 1.8× crank speed.

- `lib/mechanics.ts`, `lib/starter.ts` and `lib/dyno.ts` define the linkage, valve and spark timing, 12/60-tooth involute starter drive, throttle response, relative heat, turbine spool and showcase timeline. Throttle, boost, lubrication, cooling, combustion and sound are teaching illustrations. They do not predict power, pressure, temperature, fluid dynamics or emissions.
- `app/engine-scene.ts` owns assembly and rendering. The accessories, induction, service parts, embossed lettering, machining and castings are in dedicated modules. `app/batching.ts` combines static hardware while retaining individual meshes for picking. `app/warmup.ts` queues the lighting shaders in parallel on supported browsers.
- `app/cinema.ts`, `app/combustion.ts`, `app/fluids.ts` and `app/studio.ts` handle the camera, volumetric charge and flame, oil and coolant, depth shading, reflection and heat shimmer. Performance mode reduces render cost. Balanced adapts resolution. Ultra raises shadow resolution and reflection detail.
- `app/optics.ts` uses the scene depth for nearby reflections during motion. The optional still path in `app/ray-photo.ts` uses the rasterized studio image for the first intersection, then traces glossy and diffuse rays against the visible assembly. A dedicated worker packs a triangle hierarchy with `three-mesh-bvh`. It approximates hidden cutaway faces using triangle centers. The interactive preview stops after 32 samples per pixel and caps its sampling buffer at 1.65 megapixels. The full-resolution PNG uses its own buffers. Geometry and textures for this pass are released on playback.
- `app/engine-audio.ts` loads the same-origin `app/v8-sound.js` processor on demand. It synthesizes firing pulses for both banks, starter, intake, valve noise, boost whine and overrun. The listener follows the camera. Hidden tabs suspend sound.

## Validation

`npm test` checks TypeScript, belt wrap and clearance, drive ratios, section windows and clipping, opening cancellation, reduced motion, valve linkage, chain pitch, throttle response, heat decay, turbine travel, all six shots, part picking and stereo output. For visual changes also exercise the production build with WebGL 2. Check narrow and wide layouts, all configurations, the showroom, spark replay on both banks, selection and isolation, both flow diagrams and the downloaded PNG dimensions. Verify cancellation and resuming the normal renderer. Check the startup cues, first-fire order, wastegate, heat soak and cooling after shutdown. The mechanics tests exercise 12, 24, 60 and 120 fps, both cams, gear clearance, roller contact, the simulated brake and independent spark advance.
