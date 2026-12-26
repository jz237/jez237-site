# The Photographer

[Open the interactive film](https://jez237.com/demos/the-photographer/) · [More demos](https://jez237.com/demos/)

A fictional block of Market Street on June 18, 1946. The mounted print, the
scratches underfoot and the view from street level share one camera position.
A missing piece stays missing. Five objects let the rest of the morning move
again. Headphones help when following a sound down the street.

## Playing

- Choose **Step inside**. Use the magnifying glass to inspect the paper first.
- Drag to look. Use the walking stick on touch screens, or WASD and Shift.
  Tap a marker or press G for a guided approach. Steer to break away.
- Choose **Examine** or press E at an object. Reopen it from **Album** (J).
  The views inside a clue are optional. Follow the arrows, drag to look
  around and choose the name of a view to center it.
- Once you have the lens cap, **Album → Street camera** (F) lets you take your
  own photographs. Pan, pinch or use the wheel. Press F again or choose
  **Take photo**. After the ending, try the other camera positions and
  the roll of windows above the shops.
- **Save photograph** exports the selected print as a JPEG. Shots stay in
  memory in this tab, not on a server. Save copies before you reload or
  start over. The album holds the 17 most recent exposures.
- **?** pauses and shows the controls for the current view. M toggles sound;
  CC toggles the captions. The film respects the reduced-motion preference
  set when you enter.

## Source

Serve the folder over HTTP(S) with a modern WebGL 2 browser. The checked-in
release runs as is. It uses local assets, a Web Worker for image decoding
where available, and Web Audio after a gesture. No generator or voice
service is contacted at runtime.

Edit the individual modules, not the three generated files (`roll.js`,
`game.roll.js`, `chunk.roll.js`). With Node 20+ and esbuild 0.28.2 on PATH,
run `node build.mjs` here to repack them, or `node build.mjs --check` to
compare them with a fresh build. The import map resolves the local Three.js
modules. Keep `lab.js` next to the generated modules.

## Credits

- Original story and simulated street. The buildings, people and objects
  include original AI-assisted photographic studies made for this film.
  This is a fictional street, not a reconstruction of an archival print.
- Narration: seven original ElevenLabs takes. The soundscape combines
  locally generated field effects with real-time synthesis and spatial
  mixing. Some heel and metal transients use
  [Impact Sounds by Kenney](https://kenney.nl/assets/impact-sounds),
  released under [CC0](https://creativecommons.org/publicdomain/zero/1.0/).
- [Three.js](https://threejs.org/) — [MIT license](vendor/LICENSE).
- [Barlow Condensed](type/barlowcondensed-OFL.txt),
  [Libre Caslon Display](type/librecaslondisplay-OFL.txt) and
  [Kalam](type/kalam-OFL.txt) — SIL Open Font License.
