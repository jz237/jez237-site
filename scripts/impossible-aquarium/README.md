# The Impossible Aquarium

An original real-time film and explorable reef for [jez237.com](https://jez237.com/demos/impossible-aquarium/). The first public preview includes *The Weight of Water*, *The Other Side* and the free camera. The film currently runs 2 minutes and 20 seconds, then drifts around the aquarium.

## Run

Open the built `index.html` in a current browser with WebGL 2 and graphics acceleration. No server, credentials, external fonts or network requests are needed. Select **Watch** or **Explore** to start sound.

To build from this directory with Node.js 22 or newer, run `npm ci` then `npm run build`. Open `build/index.html` locally. A site checkout can run `node build.mjs ../../demos/impossible-aquarium` to update just the public file.

The source includes the compressed mesh, occlusion data and collision volume in `src/data/stone.gz`. To regenerate it, use a separate Python environment with `pip install -r art/requirements.txt`, then run `python art/stone.py`. This offline step is optional and requires several gigabytes of memory.

## Explore

Drag to turn, scroll or pinch to approach, double-tap to move closer, or tap a fish to follow it. Touches create waves outside. Inside, drag through the plankton at night. Hold Shift while dragging to keep the camera still. Use Settings to change the daylight, volume, motion and resolution.

- Space plays, pauses or resumes. Brackets change chapters.
- WASD moves. Q and E move down and up. Arrow keys turn the camera.
- R drifts, X toggles the macro lens and M mutes.
- F enters fullscreen. H hides the interface. Esc restores it. Shift + S saves a clean PNG.
- Press ? for help, L for settings or C for chapters.
- The backtick key opens frame diagnostics. Comma and period move between camera marks. Add `?t=89` to cue a time in seconds or `?still&t=89` for a clean fixed frame.

## Materials and credits

All geometry, animation, lighting, sound and music were built for this piece. The film uses Three.js, custom GLSL and native Web Audio. DM Sans and Newsreader are embedded with the scene. The Three.js MIT and font OFL texts are included in `references/` and in the HTML.

Visual studies included [Red Sea reef footage](https://commons.wikimedia.org/wiki/File:Unterwasserwelt_im_Roten_Meer,_Ägypten_DSCF7263.webm), a [copperband profile](https://commons.wikimedia.org/wiki/File:Chelmon_rostratus_Luc_Viatour.jpg), [Bonaire shrimp](https://www.allatsea.net/colorful-shrimp-of-bonaire/) and [Goniopora macro photography](https://topshelfaquatics.com/products/tsa-jujube-nebula-goniopora-coral). No media from those sources is bundled.
