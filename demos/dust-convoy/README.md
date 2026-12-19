# Dust Convoy · 043

[Launch the chase](https://jez237.com/demos/dust-convoy/) · Three.js / WebGL 2 · 90 seconds

A salt-hauling convoy races across the desert with twelve pursuers, a four-piece percussion crew and a sandstorm on the horizon. The vehicles, choreography, characters, score and effects are original. This is a live scene, not a video or a film soundtrack.

## Play

Start with a click or tap to enable sound. The director cuts from an aerial approach (0–15 s) to an attack (15–45 s), the storm (45–75 s) and the breakout (75–90 s). With the default settings the four speed ramps are balanced by faster sections to complete one loop in about 90 seconds.

- Drag to orbit the active subject, then release to hand the camera back. Pinch or scroll to zoom.
- Click or tap a pursuer to launch a lance. Space or **Nitro** boosts the rig.
- **Auto / Ultra** (U) switches graphics modes. Auto chooses from five levels as frame time changes. Ultra locks the highest setting with finer volumetric sampling, up to 4096-pixel shadows and a 16-tap lens pass. It can run slower.
- W toggles the storm. T cycles golden hour, noon and blue night. S toggles slow motion. M toggles sound. H hides the controls and F switches full screen.
- Contains lightning, explosions and fast cuts. The operating system's reduced-motion preference or `?calm=1` reduces flash and shake. It does not stop the action.

## Rendering and sound

The scene uses local packed meshes and material maps. The coachwork is shaded with worn enamel, metal, grime and baked ambient occlusion. Tires have 128-segment curved profiles, load-dependent contact patches and separate wire rims on the bikes. Spring travel, body pitch and rotating shafts follow each moving vehicle. The choreography is directed, not a full collision simulator.

The cast uses weighted skinning, jointed hands and fitted clothing. The four performers strike separate flexible drumheads; the mallet, surface response and percussion use the same beat phase. Rolling dust, fire and the approaching storm use depth-bounded volume rendering, with simpler storm geometry on low settings. The lens pass uses signed scene depth and previous-frame movement of the tracked vehicle.

Eleven local audio files supply an original score and effects. Web Audio positions the engines, adjusts pitch for relative motion and delays thunder according to distance. Motorcycle gain follows a nearby, visible rider actually overtaking the camera. There are no scheduled flybys and the boost sound does not play a passing engine.

## Running locally

Serve this folder over HTTP with its relative paths intact. No build step is required. Three.js r181 is vendored under [vendor/](vendor/LICENSE); see [asset credits](art/CREDITS.txt) for the CC0 source material and adaptations. The .dcm files here are compact, custom binary mesh and lookup data, read as ArrayBuffers. The demo requires WebGL 2 with half-float render targets.

Useful options: `?quality=ultra`, `?tod=night`, `?tod=noon`, `?storm=0`, `?t=28`, `?ui=0` (silent, clean view), or `?q=0` through `?q=5` (fixed quality for tests). The small `window.__dust` inspection API exposes readiness, frame state, test seeks and an audio-level probe.
