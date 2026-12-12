# The God Machine: Infinity · 5.1

An interactive clock in eleven movements. At 9:18 the closing mechanism takes over, driving the instrument indefinitely.

Run `python3 -m http.server 8390 --bind 127.0.0.1` in this folder and open http://127.0.0.1:8390/ in a WebGL 2 browser. No package manager, API keys, account, remote fonts or generation service needed.

## Controls

- Touch the heart or press Space to start. H returns to the instrument; R replays. F fullscreen; M sound.
- Drag to orbit, pinch or scroll to approach. Click a moving part, repair beetle or sealed bearing on the idle instrument to follow it. X detaches or resets the camera. The pointer subtly affects the arms, the beetles and the cathedral.
- P holds the clock and score while leaving the camera free. [ and ] change chapters. End skips to the final reveal. D displays timing, render statistics and audio peak.
- U or the diamond toggles Ultra optics. WebGL 2 renders the geometry and depth effects in both modes. Ultra raises the resolution budget and adds depth-traced reflections and contact shadows. With a compatible hardware adapter it also runs a WebGPU compute pass for scattered light and a WGSL reconstruction pass. D identifies the active path. No WebGPU is required.
- The controls appear on touch or pointer movement and sleep when idle.

## Chapter clock

0:00 The Instrument · 0:46 Periapsis · 1:38 Scar · 2:22 Thalassa · 3:06 The Drowned Cathedral · 3:52 Larvae · 4:21 Aeons · 5:05 The Builders · 6:06 Umbra · 7:10 Fold · 8:14 Arbor · 9:18 The Perpetual Drive

## Production

The original machine in forge.js and machine.js is batched from moving hierarchies. escapement.js shares the audio phase: successive releases are 500 ms apart, the catch follows by 66 ms. keepers.js animates the folding wing covers, articulated legs and a hidden chamber. cinema.js prepares adjacent chapters, lens.js refracts between two live views and ultra.js is the optional WebGPU presentation pass.

regolith.js builds fractured near-field bodies and instanced bands. Bennu, Ryugu and Itokawa were visual references only. survey.js computes their geometry, the nearest ridge's light-space masks and the surface atlas of geology.js during the prologue. A synchronous fallback is used if a module worker is unavailable. lowpass.js flies a filtered path above the same sampled terrain. The distant globe and ring plane are evaluated per ray. eons.js animates the mantle, weather, cities and orbital infrastructure on the planet. builders.js reuses the actual instrument matrices. The seas in worlds.js use a sum of trochoidal waves and an approximate reflection, informed by NVIDIA GPU Gems ch. 1. The void in beyond.js uses an artistic ray integrator, not a GR solver.

music.js uses rolling Web Audio buffers and a generated stereo impulse response. The four synthesizer layers and four synthesized one-shots can be regenerated locally with compose.py (Python, NumPy, ffmpeg). Five PCM sources are stored as lossless FLAC to reduce download size. The score includes ten original ElevenLabs music_v2_5 cues and mechanical/environmental effects created with eleven_text_to_sound_v3. Infinity adds five new rendered effects. All playback assets are local.

Three.js MIT license: vendor/LICENSE.
