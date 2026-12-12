# Iron Hound · Blackwater Pier · IH / 037

Real-time interpretation of Jez’s mechanical creature. The cover is a browser-rendered frame. No source photo, model, film, or audio download is needed. Serve the repository over HTTP; the local import map shares Three.js r180 and its MIT license in ../anatomy-studio/vendor/.

Auto starts a patrol. The opening includes a close lunge. Dragging the camera disables the directed push-in until Full view is selected. Reduced motion starts paused and omits the push-in. Enable the speaker to hear the machinery. Space pauses motion, H hides controls, F requests fullscreen. Drag to orbit, pinch or scroll to zoom, right-drag to pan. Double-click or double-tap a moving part to track it. Full view or Escape releases it.

Idle, Stalk and Run select continuous manual motion. Lunge, Turn, Rear, Grab and Howl request individual actions in either mode. During a committed movement, one request is held until the action finishes. Select Auto to return to the patrol. Repeated grabs alternate loads. The four voices cycle across lunges, rises and calls.

- instinct.js sequences three patrol phrases on simulation time. hound.js rigs the creature, solves each leg through moving contact points and uses the pelvis as the pivot for rising.
- forge.js batches the components and textures metal in part-local coordinates. basin.js builds the wet pier, rain and lighting. tide.js displaces a water grid with crossing waves, surface chop and splash wakes. The physical cargo is animated along the deck, then tied to the jaw and released on a ballistic arc.
- lens.js provides optical zoom and depth-based shading. Detail is finite and small internal parts may intersect at extreme poses. Coarse pointers and small screens omit offscreen mirror and occlusion passes but keep the rig and waves.
- sound.js synthesizes the motor, hydraulic hiss, footsteps, water and calls with Web Audio, with a procedural impulse response and compression. No sample files or external services.
