# The Fourth Dimension

An eight-act interactive film for Jez. [Watch the film](https://jez237.com/demos/the-fourth-dimension/) · [Seven discoveries](https://jez237.com/demos/the-fourth-dimension/?discover=all)

Choose sound or muted playback. **V** takes the camera and returns to the same
moment. **WASD** walks, drag to look, **Q/E** flies and **G** returns to the
floor. Use **B** to release the marked ball, **R** to clear it, **X** to
inspect or operate a nearby object and **L** for grazing light. **C** opens
chapters, **P** saves a picture, **F** toggles fullscreen. Touch controls are
in the player. In the observatory, **T** frames the model in the 4D lab.


## Seven discoveries · edition 3.0

In **[The Wet Trail](https://jez237.com/demos/the-fourth-dimension/?discover=trail)**, choose **Start with sound** or **Start muted** to follow
one marked sphere. The fork lifts it from the water. Try looking back at the
line just after the threshold, then find the same mark from the balcony.

From the regular film, **J → VII** brings you to the mechanism. Choose
**Lift & follow** for the guided ride. Drag or steer to take over. **Find
ball** returns to the action; **Walk** releases the camera. For a controlled
experiment use **Lift only**, **Roll**, **Pause** and **Continue**. After the
splash, **Retrieve** brings the body back. **Reset** starts a new experiment.
The **Gentle motion** option gives you a stationary seat in the west loggia
and a **Lift & roll** button. It also works partway through a ride.

Open the cabinet and let the light reach the brass. Try the same footstep
on wet and dry stone. Turn the winch through a small angle, reverse it, and
watch the brake catch. In the library, watch the lower corners of the pages
rather than the text.

Choose **Explore seven discoveries** on the title screen, or **J** at any
time. A number from 1 to 7 selects a bookmark while the index is open.
A bookmark selects a viewpoint without rewinding the film. **V** returns
to the saved time, including a paused frame. The original six can also be
reached on foot. Try the three plinths by the water: touch the object or
use its nearby action button. Inspection and raking light still work.

- **Quarry.** Pull the lens back to 1×, then magnify the vein. Tap the water and listen behind
  you. **See the pool** moves the observer, not the ball.
- **Meridian.** Drag the dial. Its W setting selects the machine room (1),
  library (2) or organ (3). Stop at 1.50 or 2.50, walk in, and step across
  the brass line. The other half is solid and usable. Centre the desired
  room for a full doorway if the slice has crossed a frame.
- **Tide.** Wind the handle and walk into the space between the two surfaces.
  Tap the water overhead or below, or use **Ripple**.
- **Screw.** Try either socket. Drag the screw itself or use the XW slider
  and repeat. Click **Withdraw** to remove it without resetting the turn.
- **Library.** Tap a visible spine or choose **Next book**. Open, read,
  enlarge, then step through the right-hand page. Look for the same number
  on the other binding. The large page is the way back.
- **Sound.** Strike the glasses or use 1–7 at the instrument. **Listen**
  plays the phrase and lights up the keys, even when muted. Try the crystal
  springs inside the court.

Walk buttons operate the same movement controls and collisions as the
visitor. Steer to interrupt one. Minus collapses the exhibit controls;
**H** hides them for pictures. A chapter selection, replay or return to the
title clears the experiments. Direct entries use the query parameter
**?discover=all** or **?discover=stone**, **lift**, **tide**, **screw**,
**library**, **music** to open an index selection. **?discover=trail**
goes straight to the Wet Trail title. Every entrance waits for a gesture.

## Source

From this directory, use Node 24 and npm:

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm test
npm run build
```

The inputs are this HTML template, `src/` and the authored assets in
`../../demos/the-fourth-dimension/assets/`. The build writes three files
to that public folder: `index.html`, `film.js` and `src/style.css`. Serve
the public directory over HTTP, not as an unbundled file. No provider
account, key, microphone, remote application script or generation service
is required. Audio starts only after a gesture.

- `director.js`, `gates.js`, `walk.js`: camera path, rigid threshold maps and exploration.
- `court.js`, `nave.js`, `observatory.js`, `fold.js`, `relics.js`: architecture and instruments.
- `polytope.js`: 4D rotations, projections and geometric plane sections.
- `renderer.js`, `shaders.js`, `temporal.js`: clipped views, illumination and motion stability.
- `score.js` and `audio.js`: musical cue sheet, live synthesis, convolution and spatial mixing.
- `curator.js`, `folio.js`: bookmarks, assisted walks, gestures and the index.
- `slices.js`, `annex.js`, `tide.js`, `inclusion.js`, `geode.js`: the oblique section and court instruments.
- `lathe.js`, `bindery.js`, `exlibris.js`, `harmonics.js`, `prism.js`, `orchard.js`: exhibits and optics.
- `course.js`, `trail.js`, `moisture.js`: curved stair, tracked body and drying marks.
- `lapidary.js`, `daylight.js`, `silver.js`, `speculum.js`: mineral cuts, sunlight and reflected eyes.
- `inertia.js`, `paper.js`, `acoustics.js`: moving mechanisms, page deformation and room-dependent early echoes.
- [How the rooms fit together](ENGINE.md) **contains spoilers**.

## Credits

Original concept and brief by Jez. Procedural architecture, material fields,
4D exhibits, light transport, camera choreography, live instruments, sound
design and interactive arrangement made for this film. Four new instrumental
movements and eight sound effects created with ElevenLabs. Room tone
created with Stable Audio 3 Medium on DGX Spark. These are part of the work,
not a separate sample library. Three.js (MIT), Cormorant Garamond and Manrope
(SIL OFL 1.1); full notices are in the public folder and included in the HTML.
