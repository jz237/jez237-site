# The Clockwork Garden: free flight

The glasshouse of the path-traced film (`scripts/clockwork-garden-photoreal`), to fly through in a browser. Its own WebGL 2 renderer, no libraries.
It is shown over the garden's one page, `demos/clockwork-garden/index.html` (written by hand), which also has the film. The first, three.js garden was taken off the site on 2026-12-23; its source is in `scripts/clockwork-garden`.

- `index.html`, `src/` – the page as served in development (`/scripts/clockwork-garden-flight/`). `flight.js` flies and lands, `scene.js` and `engine.js` draw, `sound.js` makes the sound, `touch.js` the thumbs, `plants.js` makes the leaves solid and springy, `life.js` the butterflies and the other bees. The second half loads while the first is flying: `places.js` brings it in and keeps the hidden places, the hive and the workbench bees; `wild.js` is the rest of the wildlife; `solid.js` is what the bee cannot fly through.
- `blender/` – turns the film's scene into data. `tools/` – packs it, tests it, builds the published copy; `page.mjs` tests the one page around it.
- `public/` – what the page downloads (about 27 MB before the flight starts, then 18 MB more in the background). `work/` – large intermediate files, not kept in Git.

Address options: `?q=high|medium|low` (touch screens start at low), `?stats`, `?scale=.8`, `?debug`, `?notimer`, `?first` (without the second half).

## Making the data again

The film's downloaded scans must be in `../clockwork-garden-photoreal/assets`. `B` is Blender 5.2 with `-b --factory-startup --disable-autoexec -noaudio -P`.

1. `B blender/stage.py -- s8` – the film's last shot, plus the near end of the house (`nearend.py`) and the flowers to land on
2. `B blender/light.py -- grid`, then `views`, `sky`, `lut`; then `python tools/light.py`
3. `B blender/export.py`, `B blender/export_places.py` (the second half, → `places.bin.gz`) and `B blender/bee.py`
4. `B blender/textures.py`, then `python tools/webp.py` (`petals.py` makes the petals' picture)

If the download changes size, change `TOTAL` in `src/main.js`: it drives the loading bar.

## Checking

With the repository served at `localhost:3000`, and a browser and an empty profile folder as arguments:

- `tools/play.mjs` – keyboard and mouse at full speed, with frame times and errors
- `tools/phone.mjs` – the same by touch, at a phone's size
- `tools/tour.mjs` – pictures along the house, and a landing on every flower
- `tools/foliage.mjs` – flies into the beds from 90 places with leaves solid and not: what it passes through, and whether it gets out
- `tools/logic.mjs … tools/finds.js` – finds a way in to each hidden place through open air and flies it with the player's own controls
- `tools/logic.mjs … tools/wild.js` – the wildlife at eight places: nothing lost, stuck or out of the house
- `tools/life.mjs` – ten minutes of the butterflies and the other bees, and the count of flowers visited
- `tools/look.mjs` – pictures from any list of places
- `tools/edge-cases.mjs` – a slow device, no WebGL, a lost graphics card, a failed download (of either half), sound levels

## Publishing

`node tools/build.mjs` writes `demos/clockwork-garden/flight/`, with the scripts and data in a folder named after their contents (`r` and eight figures): browsers keep files for hours, and a new page must never meet old data. `scripts/` itself is not published.
