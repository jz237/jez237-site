# Dust Convoy · 043

A 90-second desert chase that loops forever: an armored war rig, twelve pursuers, a sandstorm with lightning and tornadoes, and the breakout back into daylight. Built for Jez on 2026-12-18 from his request for a Three.js demo with the look and energy of *Mad Max: Fury Road*. The vehicles, figures and world are original; nothing is taken from the film.

- Demo: https://jez237.com/demos/dust-convoy/
- The scene and its animation code are in `index.html`. There is no build step. Open the file's script to read or change it.
- `vendor/` holds Three.js r181 (MIT, see `vendor/LICENSE`). It is the only dependency.
- The page builds its terrain, vehicles and stencil lettering locally. The animated crew uses an embedded adaptation of MakeHuman hm08 and its default weights (CC0, Data Collection AB, Joel Palmius and Jonas Hauquier). Four local MP3s in `sound/` supply the original ElevenLabs score, engine, gravel and passing car. No external media requests.

## The four beats

| Film time | Beat | What happens |
| --- | --- | --- |
| 0–15 s | Calm | Aerial of the convoy as dots trailing dust; the storm is a band on the horizon |
| 15–45 s | Attack | Pursuers close in: harpoons, flares, thrown lances, a buggy flips and explodes (slow motion), a run through a canyon |
| 45–75 s | Storm | The wall swallows the convoy. Dark red murk, lightning, three funnels; two of them lift a bike and a hot rod |
| 75–90 s | Breakout | The rig bursts into daylight and the camera climbs back to the opening aerial |

Film time runs faster than real time through the action and drops to a crawl for four moments. The speed-up is solved at start-up so that one lap takes 90 real seconds.

## Controls

- Drag: orbit the camera. The director stops cutting while you hold it and takes over again a second after you let go. Scroll or pinch to zoom.
- Click or tap a pursuer: the rig's rear gunner throws an explosive lance at it. A click on open ground throws one there.
- Space, or the Nitro button: boost, with a flame jet from the stacks and a wider lens. Five-second cooldown.
- Buttons, with keys: Storm on/off (W), time of day: golden hour, noon, blue night (T), slow motion (S), sound (M), full screen (F). H hides the controls.
- Sound starts on the first click, as browsers require.

Address options: `?tod=noon` or `?tod=night`, `?storm=0`, `?t=30` (start at that film second), `?ui=0` (no controls, for screenshots), `?q=0`…`?q=4` (lock the detail level), `?calm=1` (reduced motion).

## How it is put together

The script includes: core (generated textures, dune maths, detail levels), renderer and film look, world, vehicle models, crew rigging, effects, convoy simulation, camera director and input, sound, HUD and main loop.

- **Film look.** The scene renders to a half-float HDR target. Its alpha channel carries depth, signed: positive for the world, negative for the convoy. One composite pass uses that for motion blur that streaks the ground but leaves the vehicles the camera travels with sharp, plus heat shimmer, bloom, grain, vignette and the grade.
- **World.** The desert repeats every 4,680 m, exactly one lap at cruising speed. Every pattern is periodic over that distance, so the convoy's position can wrap without a seam.
- **Vehicles.** Each body is one mesh welded from boxes, pipes, cones and balls. Colour, metalness, roughness and glow travel as vertex attributes; all wheels share a single instanced draw with a 128-segment curved tire profile. Four drummers use independently animated arms and mallets.
- **Particles.** Dust, fire, sparks and scrap are stateless on the GPU: each particle stores where and when it was born and the vertex shader works out the rest.
- **Storm.** The front is a displaced sheet whose shape is mirrored in JavaScript, so the murk closes in when the camera really crosses it.
- **Detail governor.** Pixel ratio is capped at 2. A five-step ladder (resolution, anti-aliasing, shadow size, particle count, blur samples) steps down when frames run long and back up when there is room.

## Safety and limits

- Lightning lights the storm with one soft pulse per strike, never a strobe, and strikes are at least a second apart. With the system's reduced-motion setting (or `?calm=1`) flashes and camera shake are cut to about a third.
- Needs WebGL 2 with half-float render targets. Without them the page says so instead of starting.
- The choreography is scripted, not a physics simulation. Vehicles steer clear of each other but can still brush through one another in a tight spot.
- The crew has stylized faces, clothing and articulated limbs; these are real-time models, not film footage.

## Original launch checks (before the crew and sound update)

Run in headless Chrome 158 on a real GPU (Radeon 8060S, ANGLE on OpenGL ES), 1680 × 1050, served with this site's Content-Security-Policy:

- A hands-off 97-second pass: all four beats in order and the loop wrap, 60.0 fps, 99% of frames within 19.8 ms, none over 21 ms, at the top detail level (4× MSAA), no console errors, no requests to other sites.
- Scripted input: drag to orbit and hand-back, a real click on a vehicle (lance, then kill), Space for nitro, the three toggles, a resize to 900 × 600 and a 390 × 844 phone layout.
- Sound: context running after the first click, output present and not clipping.
- Frames from every shot were reviewed for framing and defects, in all three times of day.

It was not tested on a phone or on integrated graphics older than this; the governor is there for those.
