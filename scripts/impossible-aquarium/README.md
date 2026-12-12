# The Impossible Aquarium

An original real-time film and explorable reef for [jez237.com](https://jez237.com/demos/impossible-aquarium/). The film runs for ten minutes in eight chapters. When it ends, the water and animals keep moving and you have the camera.

## Run

Open the built `index.html` in a current browser with WebGL 2 and graphics acceleration. The offline edition needs no server, credentials, external fonts or network requests. Select **Watch** or **Explore** to start sound.

To build from this directory with Node.js 22 or newer, run `npm ci` then `npm run build`. Open `build/index.html` locally. A site checkout can run `node build.mjs ../../demos/impossible-aquarium --site` to update the public HTML and three local WOFF2 files. The hosted edition uses same-origin fonts to respect the site’s content policy.

The source includes the compressed mesh, occlusion data and collision volume in `src/data/stone.gz`. To regenerate it, use a separate Python environment with `pip install -r art/requirements.txt`, then run `python art/stone.py`. This offline step is optional and requires several gigabytes of memory.

## Explore

Drag to turn, scroll or pinch to approach, double-tap to move closer, or tap a fish to follow it. Touches create waves outside. Inside, drag through the plankton at night. Tap the ripple icon, press B or hold Shift while dragging to keep the camera still. Use Settings to change the daylight, volume, motion and resolution.

- Space plays, pauses or resumes. Brackets change chapters. Press a number from 1 to 8 to start that chapter.
- WASD moves. Q and E move down and up. Arrow keys turn the camera.
- R drifts, X toggles the macro lens and M mutes.
- F enters fullscreen. H hides the interface. Esc restores it. Shift + S saves a clean PNG.
- Press ? for help, L for settings or C for chapters.
- The backtick key opens frame diagnostics. Comma and period move between camera marks. Add `?t=89` to cue a time in seconds or `?still&t=89` for a clean fixed frame.

## Materials and credits

All geometry, animation, lighting, sound and music were built for this piece. The film uses Three.js, custom GLSL and native Web Audio. DM Sans and Newsreader are embedded in the standalone edition and served with the hosted version. The Three.js MIT and font OFL texts are included in `references/` and in the HTML.

Visual studies included [Red Sea reef footage](https://commons.wikimedia.org/wiki/File:Unterwasserwelt_im_Roten_Meer,_Ägypten_DSCF7263.webm), a [copperband profile](https://commons.wikimedia.org/wiki/File:Chelmon_rostratus_Luc_Viatour.jpg), [Bonaire shrimp](https://www.allatsea.net/colorful-shrimp-of-bonaire/) and [Goniopora macro photography](https://topshelfaquatics.com/products/tsa-jujube-nebula-goniopora-coral). No media from those sources is bundled.

## The eight chapters

| Time | Subject |
| --- | --- |
| 0:00 | The weight of water |
| 1:10 | The other side |
| 2:20 | The cleaning station |
| 3:45 | A forest the size of a hand |
| 5:00 | The turn |
| 6:20 | The night shift |
| 7:40 | The ocean remembers |
| 9:00 | A second ocean |

## Source map

- `src/main.js`, `film.js`, `diver.js` and `interface.js` coordinate independent film and ecosystem clocks, camera composition, controls and display quality.
- `renderer.js`, `water.js`, `light.js` and `gallery.js` handle the render passes, caustics, projected optics, underwater scattering and floor reflection.
- `geology.js`, `coral.js`, `tissue.js` and `fragments.js` build the environment. `art/stone.py` contains the original layout sketch and field construction.
- `life.js` and `fish.js` define the animal profiles, skin, fins, movement and school. `shrimp.js`, `forest.js`, `night.js` and `visitors.js` contain the close encounters and some surprises.
- `drift.js`, `memory.js` and `pearl.js` cover suspended debris, touch response, the bounded record of gestures, wakes, the rising bubble and the drop.
- `sound.js` holds the complete music score, timbres and ambient sound synthesis. Sound begins on interaction.
- `qa/` contains the browser test scripts. See [test instructions](qa/README.md).
