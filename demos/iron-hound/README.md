# Iron Hound · Blackwater Pier · IH / 037

Real-time interpretation of Jez’s mechanical creature. The cover is a browser-rendered frame. No source photo, model or film download is needed. Sound is optional. Serve the repository over HTTP; the local import map shares Three.js r180 and its MIT license in ../anatomy-studio/vendor/.

Auto starts a patrol. The opening includes a close lunge. Dragging the camera disables the directed push-in until Full view is selected. Reduced motion starts paused and omits the push-in. Enable the speaker to hear the machinery. Space pauses motion, H hides controls, F requests fullscreen. Drag to orbit, pinch or scroll to zoom, right-drag to pan. Double-click or double-tap a moving part to track it. Full view or Escape releases it.

Idle, Stalk and Run select continuous manual motion. Lunge, Turn, Rear, Grab and Howl request individual actions in either mode. During a committed movement, one request is held until the action finishes. Select Auto to return to the patrol. Repeated grabs alternate loads. The four voices cycle across lunges, rises and calls.

- instinct.js sequences three patrol phrases on simulation time. hound.js rigs the creature, solves each leg through moving contact points and uses the pelvis as the pivot for rising.
- forge.js batches the components and textures metal in part-local coordinates. basin.js builds the wet pier, rain and lighting. tide.js displaces a water grid with crossing waves, surface chop and splash wakes. The physical cargo is animated along the deck, then tied to the jaw and released on a ballistic arc.
- lens.js provides optical zoom and depth-based shading. Detail is finite and small internal parts may intersect at extreme poses. Coarse pointers and small screens omit offscreen mirror and occlusion passes but keep the rig and waves.
- sound.js synthesizes the motor, hydraulic hiss, footsteps, water and calls with Web Audio, with a procedural impulse response and compression. The optional v6 audio bank is served locally; no external service is contacted during playback.

## Night watch / v3

**Modes +** opens the instrument drawer. Select a perspective, shader, time of day, weather or behavior. Tap the current mode name to reopen it. Select Steel for regular materials. Explode is independent: tap again to reassemble, including while paused. 5,899 instanced components share the moving rig. X-ray is a shell/core cutaway; thermal colors use simulated workload, ventilation and cooldown, not measured temperatures. The desktop optical pass also refracts the image over the hot ports. Day and night cycle in 192 simulation seconds. Storm includes occasional lightning.

Auto mixes patrols with inspection, attention, self-maintenance, a boarding attempt and sleep. Camera approach and taps can provoke a reaction; head and engine inspection wake a sleeping animal. Temper and plank damage last only within the current page. Cinema directs six recurring shots around live actions. Choose Orbit to resume free inspection.

Walk pier and The Hunt use the same fixed 44 m playable section. Drag to look, use WASD/arrows or the left stick, Shift or hold Run for limited sprints, L or Lamp for light. Walk has no defeat. The Hunt lasts 120 simulation seconds. The lamp starts off; it extends detection range. Break line of sight with cargo, listen for steps and change cover before the Hound corners you. Escape or Exit returns to the demo. No mic, camera, recording, saved profile or remote AI.

- sense.js blends gaze, memory, fatigue and drive heat with instinct.js. loom.js rigs the moving hoses, vents and exhaust. diagnostics.js groups instanced parts by function, animating separation from their live transforms.
- harbor.js controls weather, sky lighting, ships and beacon; spray.js coordinates the swimmer, foot pressure, scarring, jets and debris. The atlas repeats after 60 m of treadmill travel. Fluid, steam, damage and heat are visual approximations.
- hunt.js uses container bounds for both occlusion and movement, plus a lane-based patrol with pursuit, memory and end-of-cover checks. camera.js composes the director shots. Sound starts only on user request.

## Salt and steel / v4

The entrance to the jaw is hollow: look down the axis to see successive counter-rotating teeth. Follow Engine while switching Idle → Run → Modes + / Vent to see the dial respond. It is a stylized indicator driven by machine load and cooling, not a physical pressure model.

- mill.js builds the intake sleeves and teeth, visor, claw profiles, bearing faces and live manifold gauges. forge.js uses local stock coordinates for edge wear and a screen-space surface gradient for scratches, corrosion and rain. The 5,899 count is instanced Hound parts only, excluding scenery.
- chandlery.js adds corrugated siding, procedural signage, shelf and window details, fenders and mooring fittings. basin.js and tide.js shade the moon, deck impacts and pilings. Steam expands and fades with particle age. Rain ripples still shade the mobile deck even without its desktop reflection pass.
- The catalog cover is exported directly from the 1680 × 1050 WebGL canvas, with no HUD, camera feed or generated-media service.

## Hold the line / v5

Tap **Battle** by Modes to call up Undertow, or leave Auto untouched for the first eight seconds. The original v5 encounter ran for 23.6 simulation seconds and returned to patrol (or the selected manual gait). A request during a committed action queues behind it. Choose Full view to get the directed camera back after dragging. Pause or use ¼× to inspect the contact poses. Walk and The Hunt stay separate.

- guard.js coordinates the turn, recoil, jaw lock and final counter with the camera and sound cues. undertow.js extends the swimmer into an articulated offshore salvage machine. Its moving snout is limited by the Hound's bite point; the wrist follows the jaw during the struggle, then the severed hand tumbles out onto the deck.
- wreckage.js records tears in the deck atlas. Both the floor and mirror omit torn areas. Lifted timber, straps and the latest severed claw move with the pier. The Hound's hit shoulder stays buckled and discolored. Grab also buckles the crate or drum before the throw.
- Damage is visual, not collision geometry. It lasts within the page, with bounded pools for debris and the existing 60 m deck repeat. Each boarding attempt begins with an intact swimmer. The encounter is choreographed, not a rigid-body simulation. Hound diagnostics still apply to the Hound alone.

## Changing tides / v6

Every Auto encounter and Battle request draws a fresh sequence. Undertow stalks, flanks or vaults out of the channel. Two or three exchanges follow: locking horns, sidestepping a deck strike, ducking a sweep and countering, or trading rushes. Some fights include a forearm capture and tear. The Hound finishes with a hammer drop, a sideways throw or a struggle at the edge.

- encounter.js draws 36 ordered exchange lists × 2 wrist outcomes × 3 finishes. All 216 are used before a shuffle repeats within a continuous page visit. Entrance, side, grip spacing, camera, tempo and pitch vary separately. The previous entrance, lead exchange and finish are remembered in session storage when available. Damage and the full shuffle reset on reload.
- The schedule is in simulation seconds. guard.js, undertow.js, wreckage.js and sound.js share the same contacts. Pause, quarter speed, orbit and inspection still work. The Hunt is separate.
- Enable sound to fetch blackwater.mp3 once. The clip list in foley.js indexes 16 original ElevenLabs Sound Effects v3 cues (eleven_text_to_sound_v3, 44.1 kHz). The MP3 comment contains the prompt and settings for each. Short fades and silent guards isolate neighboring clips. Synthesized motors, room reflections and impact bass continue beneath the samples. Synth cues cover loading and unavailable audio.
