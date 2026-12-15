# The God Machine: Eternity · 6.0

Touch the golden heart and let the clock run. The uninterrupted film runs **10:10** to the final frame. After a short hold in darkness, tap or press R to go again.

Run `python3 -m http.server 8390 --bind 127.0.0.1` here and open http://127.0.0.1:8390/ in a current WebGL 2 browser. No install, account, API keys, external fonts or generation services are needed. On a phone, landscape is recommended. Sound starts on a user gesture.

## Controls

- **Space / heart** starts the tour. **P** holds or continues the film and its audio clock without locking the camera. **[** and **]** change chapters. **End** enters the final sequence.
- **V / flight arrow** takes the camera. Drag to steer; use **WASD** to travel, **Q/E** to descend or rise and **Shift** to accelerate. On touch, use the left pad to fly and drag elsewhere to aim. **V** or **Escape** blends back onto the film path. Hold the film first if you want to stay in that world.
- **Drag** to orbit, **scroll or pinch** to approach. Select moving parts, repair beetles or hidden bearings before the tour. **X** detaches from the selected part or resets the orbital offset.
- **R** replays and retains discoveries. **H** returns home and clears them. Nothing is stored between page loads. Instruments can be discovered by clicking or flying close; start the film after exploring.
- **F** fullscreen where supported. **M** mute/restore. Move the pointer, tap the screen, touch the bottom-right dots or press **C** to reveal the controls.
- **U / diamond** toggles Extreme. **D** shows frame rate, drawing buffer size, render statistics, sampled audio peak and the active backend. D is strafe-right in flight, so toggle diagnostics before taking the controls.

## Chapter clock

0:00 The Instrument · 0:46 Periapsis · 1:38 Scar · 2:22 Thalassa · 3:06 The Drowned Cathedral · 3:52 Larvae · 4:21 Aeons · 5:05 The Builders · 6:06 Umbra · 7:10 Fold · 8:14 Arbor · 9:18 Eternity

## Production notes

- The instrument in forge.js and machine.js is batched from moving hierarchies. escapement.js uses the audio phase: releases are 500 ms apart and the catch follows by 66 ms. keepers.js animates the beetles and a sealed chamber. witnesses.js tracks three small instruments and their state for this play session. flight.js blends between free flight and the running film path.
- temper.js and optics.js combine material wear, shadow mapping, depth-based contact and occlusion, projected shafts and screen-space reflections. These are real-time approximations, not hardware path tracing. WebGL 2 draws the scenes in both modes. Extreme raises the pixel and shadow budgets, adds raised inlays, deeper focus effects and traced reflections. With a supported hardware adapter, ultra.js additionally runs a WebGPU compute light-scatter pass and WGSL reconstruction. Unsupported adapters keep the enhanced WebGL 2 path. Resolution adjusts to sustained frame times.
- cinema.js prepares adjacent worlds, staggering shader compilation. lens.js and passages.js reproject both live views during each crossing. Acoustics and shading follow the film and camera; scene motion is procedural, not recorded footage.
- regolith.js builds fractured near-field bodies and instanced bands. Bennu, Ryugu and Itokawa were geological references only. survey.js computes these bodies, the ridge visibility and the surface, normals, light atlas and camera path in geology.js during the prologue. A synchronous fallback works without module workers. lowpass.js and span.js fly a filtered path through that same terrain. The globe and ring plane are evaluated per ray.
- The seas use trochoidal waves informed by GPU Gems ch. 1, an offscreen planar reflection, spray and a temporary wet lens (worlds.js and tides.js). pelagic.js couples the ray fins, spines and feelers to a travelling wave. eons.js drives planetary change. builders.js, city.js, carriers.js and witness.js stage the procession, assembly and decay. beyond.js uses an artistic lensing model, not a GR solver. The final levels of detail use both physical meshes and recursively evaluated dials, not millions of independent scene nodes.
- music.js retains the rolling Web Audio decks, synthesized stereo impulse response, ten ElevenLabs music_v2_5 cues and local eleven_text_to_sound_v3 effects, including five from Infinity. Four synthesizer layers and four one-shots can be regenerated with compose.py (Python, NumPy, ffmpeg). Five PCM sources use lossless FLAC. acoustics.js adds camera-relative HRTF emitters, bounded Doppler shift, room reflections, a mono bass foundation and an original two-ring closing canon played live. No new remote audio service is required.

Three.js MIT license: vendor/LICENSE.
