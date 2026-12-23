# The Clockwork Garden, photoreal

A from-scratch rebuild of the garden's idea (a forgotten Victorian glasshouse and its mechanical bee) as a
path-traced Blender scene. One still and a short film, shown at https://jez237.com/demos/clockwork-garden-film/.
It shares nothing with the interactive garden in `scripts/clockwork-garden`.

Needs Blender 5.2 and an OptiX graphics card; Node 18+ for the downloads. From `src/`:

```
node fetch_assets.mjs                                             # about 1.7 GB of CC0 scans into assets/ (git-ignored)
blender -b --factory-startup --disable-autoexec -P scene.py -- 3000 400 test-shot $(cat shot.txt)
blender -b --factory-startup -P grade.py -- ../renders/test-shot.png ../renders/test-shot.jpg
```

A quick proof is `scene.py -- 840 24 proof $(cat shot.txt)`. `studio.py -- bee` or `-- flower` renders either alone.

## The film

About 102 seconds, 21 shots, 1920 x 1080 at 24 frames a second. From `src/`:

```
python make_rig.py                    # bee.py -> bee_rig.py (only after changing bee.py)
bash prev.sh "s3 s4" 12               # quick look at shots, every 12th frame, into renders/prev
bash render_film.sh                   # every frame at full quality into renders/film (resumable; about 6 s a frame, one shot at a time)
python sound.py ../renders/sound.wav  # the soundtrack, synthesised
python check.py s1 s2                 # flicker and stray bright pixels, per shot
python cut.py film ../renders/clockwork-garden-film.mp4
python web.py ../renders/clockwork-garden-film.mp4   # the page's videos and stills, each under 25 MiB, and hd/ for player.js
node check_page.mjs <browser.exe> <profile dir>       # plays the page: seeking, the end, lost and slow connections (served at localhost:3000)
```

Python needs numpy, scipy and Pillow; ffmpeg does the encoding.

The running order and lengths are in `src/order.py`.

| Shot | |
|---|---|
| `s1` | down the empty nave |
| `s2`, `s3`, `s4` | the movement in the bee's back starts; it wakes and grooms an antenna; wings up, and off |
| `s5` | along the beds |
| `fox` | into a foxglove |
| `arch`, `pool`, `frog`, `rim` | through the wisteria, over the lily pool, a lily and a frog, a snail on the rim |
| `grotto`, `bench`, `web` | past the thread of water, along the potting bench, by a spider's web |
| `wild`, `log`, `nest` | the end gone wild, inside a hollow log, a robin on its nest |
| `work`, `hive` | the maker's bench with its unfinished bees; the hive's cells fill |
| `s6`, `s7` | in to the anemone, and feeding |
| `s8` | away again; the camera draws back; title |

| File | What it makes |
|---|---|
| `flower.py` | the anemone: petals, heart, stamens, stem (all modelled) |
| `bee.py` | the bee: 26 mm, aged brass and blued steel, bristles, watch movement under crystal, veined wings (all modelled) |
| `house.py` | the glasshouse, beds and flagstones (modelled), and the scanned planting |
| `scene.py` | sets the bee's feet on the petals, lays dew and pollen, clears the sightline and the sun's path, lights and frames |
| `shot.txt` | the settings of the chosen framing |
| `film.py` | the stage, the bee's joints and wing strokes, and shots `s1` to `s8` |
| `more.py` | the thirteen shots of the far places, and how the wildlife moves |
| `places.py` | everything past the first beds: arch, pool, grotto, benches, wild end, and the thirteen hidden places |
| `flora.py`, `fauna.py`, `organic.py` | the modelled plants, the wildlife, and the tools both are made with |
| `pages.py`, `retint.py` | the notebook page and seed packets; three scans recoloured |
| `survey.py`, `specimen.py`, `reach.py`, `strip.py` | for checking: stills from anywhere, models on a table, whether a bee can reach each hidden place, contact sheets |
| `sound.py`, `cut.py`, `web.py` | the soundtrack; the grade, title and edit; the versions the site serves |
| `grade.py` | bloom, curve, vignette, fringing, grain |

Scans: [Poly Haven](https://polyhaven.com), CC0. The list is in `src/fetch_assets.mjs`.
