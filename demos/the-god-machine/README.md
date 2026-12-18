# The God Machine: The Missing Second · 7.0

[Play in your browser](https://jez237.com/demos/the-god-machine/). Touch the golden heart or press **Space**. One tooth slips. Follow that missing beat through the worlds inside the clock.

The uninterrupted film runs **13:30**. A hidden route runs **14:24**. If somebody looks back, try clicking or tapping them while they are looking at you. After a brief hold in darkness, press **R** to replay or **H** to start a new exploration.

Run `python3 -m http.server 8390 --bind 127.0.0.1` here and open http://127.0.0.1:8390/ in a current WebGL 2 browser. No install, account, API keys, external fonts or generation services are needed. On a phone, landscape is recommended. Sound starts on a user gesture.

## Controls

- **Chapters / K** opens 15 previews from the grid button at the right end of the existing bar. Choosing a tile plays that chapter. Tap outside, press **Escape** or use **×** to return without changing your place or pause state. Use the arrow keys to move between previews and **Enter** to choose. On touch screens tap **···** to reveal the bar.

- **Space / heart** starts the tour. **P** holds or continues the film and its audio clock without locking the camera. **[** and **]** change chapters. **End** enters the final sequence.
- **V / flight arrow** takes the camera. Drag to steer; use **WASD** to travel, **Q/E** to descend or rise and **Shift** to accelerate. On touch, use the left pad to fly and drag elsewhere to aim. **V** or **Escape** blends back onto the film path. Hold the film first if you want to stay in that world.
- **Drag** to orbit, **scroll or pinch** to approach. Select moving parts, repair beetles or hidden bearings before the tour. **X** detaches from the selected part or resets the orbital offset.
- **R** replays and retains discoveries. **H** returns home and clears them. Nothing is stored between page loads. Instruments can be discovered by clicking or flying close; start the film after exploring.
- **F** fullscreen where supported. **M** mute/restore. Move the pointer, tap the screen, touch the bottom-right dots or press **C** to reveal the controls.
- **U / diamond** toggles Extreme. **D** shows frame rate, drawing buffer size, render statistics, sampled audio peak and the active backend. D is strafe-right in flight, so toggle diagnostics before taking the controls.
- **J / headset** enters stereo exploration of the current scene where immersive WebXR is available. Enter from a secure browser context (HTTPS or localhost). Turn your head to look. On dual-stick controllers, move with the left stick; snap-turn or change height with the right. Left and right select step backward and forward respectively. Leave through the headset’s system control or **Escape** to return to the film. Normal playback does not require a headset.

## Chapter clock

Approximate entry times. The keyboard stops land just inside the transitions; **End** starts the final approach at 12:30.

- **0:00** The Instrument · **0:02** The Governor · **1:26** Periapsis · **2:18** Scar
- **3:02** Thalassa · **3:13** The Still Tide · **5:04** The Drowned Cathedral · **5:50** Larvae
- **6:19** Aeons · **6:33** Verdigris · **8:25** The Builders · **9:26** Umbra
- **10:30** Fold · **11:34** Arbor · **12:38** Eternity

## The missing beat

- `director.js` keeps a continuous projection clock while the mechanism’s clock slows to a stop in three new passages. `escapology.js` advances the governor at 240 Hz. The missed tooth recurs as a delayed disturbance rather than a new random jolt in each world.
- `stillsea.js` and `memories.js` stage 5,810 suspended drops. They sample six real-time views of the same city at different ages. The individual droplets vary the view, refraction and lighting without rendering a separate city for every drop.
- `verdigris.js` and `oxidation.js` carry the flight from a distant landform to the scale of worked metal. `observatory.js` supplies a separate stereo exploration camera.
- The chamber suite in `ensemble.js` plays note by note, following the movement of the mechanism alongside the existing electronic score. The [instrument credits](audio/orchestra/CREDITS.txt) list the CC0 single-note recordings from Versilian Studios and how they were prepared.

## Production notes

- The instrument in forge.js and machine.js is batched from moving hierarchies. escapement.js uses the audio phase: releases are 500 ms apart and the catch follows by 66 ms. keepers.js animates the beetles and a sealed chamber. witnesses.js tracks three small instruments and their state for this play session. flight.js blends between free flight and the running film path.
- temper.js and optics.js combine material wear, shadow mapping, depth-based contact and occlusion, projected shafts and screen-space reflections. These are real-time approximations, not hardware path tracing. WebGL 2 draws the scenes in both modes. Extreme raises the pixel and shadow budgets, adds raised inlays, deeper focus effects and traced reflections. With a supported hardware adapter, ultra.js additionally runs a WebGPU compute light-scatter pass and WGSL reconstruction. Unsupported adapters keep the enhanced WebGL 2 path. Resolution adjusts to sustained frame times.
- cinema.js prepares adjacent worlds, staggering shader compilation. lens.js and passages.js reproject both live views during each crossing. Acoustics and shading follow the film and camera; scene motion is procedural, not recorded footage.
- regolith.js builds fractured near-field bodies and instanced bands. Bennu, Ryugu and Itokawa were geological references only. survey.js computes these bodies, the ridge visibility and the surface, normals, light atlas and camera path in geology.js during the prologue. A synchronous fallback works without module workers. lowpass.js and span.js fly a filtered path through that same terrain. The globe and ring plane are evaluated per ray.
- The seas use trochoidal waves informed by GPU Gems ch. 1, an offscreen planar reflection, spray and a temporary wet lens (worlds.js and tides.js). pelagic.js couples the ray fins, spines and feelers to a travelling wave. eons.js drives planetary change. builders.js, city.js, carriers.js and witness.js stage the procession, assembly and decay. beyond.js uses an artistic lensing model, not a GR solver. The final levels of detail use both physical meshes and recursively evaluated dials, not millions of independent scene nodes.
- music.js retains the rolling Web Audio decks, synthesized stereo impulse response, ten ElevenLabs music_v2_5 cues and local eleven_text_to_sound_v3 effects, including five from Infinity. Four synthesizer layers and four one-shots can be regenerated with compose.py (Python, NumPy, ffmpeg). Five PCM sources use lossless FLAC. acoustics.js adds camera-relative HRTF emitters, bounded Doppler shift, room reflections, a mono bass foundation and an original two-ring closing canon played live. No new remote audio service is required.

Three.js MIT license: vendor/LICENSE.
