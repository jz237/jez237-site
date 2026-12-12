# The God Machine · Director’s Cut (4.0)

Nine minutes and eighteen seconds. Start at the pin of light in the centre of the instrument. Each landscape can be held and inspected in real time; the final frame stays alive until you decide to return.

- Start: heart / Space. Home: H. Replay: R. Sound: M. Fullscreen: F.
- P pauses the film and sound without locking the camera. Drag to turn around the subject; pinch or scroll to move in. X restores the camera in the extended acts or detaches tracking in the prologue.
- Use [ and ] to step among acts. Move the pointer or tap to show the same controls on the screen. D toggles diagnostics.
- For the modular source, run python3 -m http.server 8390 --bind 127.0.0.1 in this directory and open http://127.0.0.1:8390/ in a WebGL 2 browser. All assets are local.

## Production notes

The opening is an articulated mechanical instrument, not a recording. Geometry is batched in forge.js and driven in machine.js. The four synchronized synthesizer layers and four active impulse sounds plus the retired tick can be regenerated with compose.py (Python/NumPy). The Long Cut contributed ten ElevenLabs music_v2_5 cues and thirteen eleven_text_to_sound_v3 effects. This pass adds a pressure release and two new v3 mechanical recordings, edited into four alternating contact and resonance samples. The animated pallet in escapement.js and the Web Audio scheduler use the same clock: 500 ms between releases, 66 ms from release to catch. The local mixer decodes the upcoming movement, plays complementary gain envelopes across cuts, then releases expired buffers. No browser API keys or generation services.

After the 46-second prologue, cinema.js loads one of eight 64-second environments at a time. The camera and shaders share the presentation clock. Sources: orbit.js (orbital mechanics), worlds.js (waves and the vault), lives.js (membranes, filaments and data architecture), beyond.js (optical illusions and the concluding transformation). Geometry is released between acts. The black hole bends rays via an artistic adaptive integrator rather than an exact geodesic solver. The sea uses a superposition of trochoidal waves with a procedural reflection, informed by NVIDIA GPU Gems, chapter 1, Effective Water Simulation from Physical Models. Light shafts are approximations, not volumetric path tracing. Three.js MIT license in vendor/LICENSE.

Periapsis: regolith.js builds faceted, fractured and aggregate forms with object-space mineral grain. Bennu, Ryugu and Itokawa were visual references; no photographs are mapped onto the rocks. The nearest ridge uses light-space visibility samples at four tumble angles. The worker in survey.js prepares its geometry and the instanced bands during the opening. Without a module worker, the same deterministic geometry is built synchronously. The distant ring is a continuous approximation that gives way to the discrete field through the edge-on turn.

## Time marks

0:00 The Instrument · 0:46 Periapsis · 1:50 Thalassa · 2:54 Cathedral · 3:58 Larvae · 5:02 The Archive · 6:06 Umbra · 7:10 Fold · 8:14 Arbor · 9:18 Hold
