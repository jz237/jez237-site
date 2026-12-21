# The Fourth Dimension

An eight-act interactive film for Jez. [Open the museum](https://jez237.com/demos/the-fourth-dimension/).

Choose sound or muted playback. **V** takes the camera and returns to the same
moment. **WASD** walks, drag to look, **Q/E** flies and **G** returns to the
floor. Use **B** to release the marked ball, **R** to clear it, **X** to
inspect or operate a nearby object and **L** for grazing light. **C** opens
chapters, **P** saves a picture, **F** toggles fullscreen. Touch controls are
in the player. In the observatory, **T** frames the model in the 4D lab.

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
- [How the rooms fit together](ENGINE.md) **contains spoilers**.

## Credits

Original concept and brief by Jez. Procedural architecture, material fields,
4D exhibits, light transport, camera choreography, live instruments, sound
design and interactive arrangement made for this film. Four new instrumental
movements and eight sound effects created with ElevenLabs. Room tone
created with Stable Audio 3 Medium on DGX Spark. These are part of the work,
not a separate sample library. Three.js (MIT), Cormorant Garamond and Manrope
(SIL OFL 1.1); full notices are in the public folder and included in the HTML.
