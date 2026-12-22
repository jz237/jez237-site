# The Clockwork Garden, photoreal

A from-scratch rebuild of the garden's idea (a forgotten Victorian glasshouse and its mechanical bee) as a
path-traced Blender scene. One still and a short film, shown at https://jez237.com/demos/clockwork-garden-film/.
It shares nothing with the interactive garden in `scripts/clockwork-garden`.

Needs Blender 5.2 and an OptiX graphics card; Node 18+ for the downloads. From `src/`:

```
node fetch_assets.mjs                                             # 975 MB of CC0 scans into assets/ (git-ignored)
blender -b --factory-startup --disable-autoexec -P scene.py -- 3000 400 test-shot $(cat shot.txt)
blender -b --factory-startup -P grade.py -- ../renders/test-shot.png ../renders/test-shot.jpg
```

A quick proof is `scene.py -- 840 24 proof $(cat shot.txt)`. `studio.py -- bee` or `-- flower` renders either alone.

## The film

About 41 seconds, eight shots, 1920 x 1080 at 24 frames a second. From `src/`:

```
python make_rig.py                    # bee.py -> bee_rig.py (only after changing bee.py)
bash prev.sh "s3 s4" 12               # quick look at shots, every 12th frame, into renders/prev
bash render_film.sh                   # every frame at full quality into renders/film (resumable)
python sound.py ../renders/sound.wav  # the soundtrack, synthesised
python check.py s1 s2                 # flicker and stray bright pixels, per shot
python cut.py film ../renders/clockwork-garden-film.mp4
python web.py ../renders/clockwork-garden-film.mp4   # the page's videos and stills, each under 25 MiB
```

Python needs numpy, scipy and Pillow; ffmpeg does the encoding.

| Shot | |
|---|---|
| `s1` | down the empty nave |
| `s2` | the movement in the bee's back starts |
| `s3` | it wakes and grooms an antenna |
| `s4` | wings up, and off |
| `s5` | along the beds |
| `s6` | in to the anemone, and down |
| `s7` | feeding |
| `s8` | away again; the camera draws back; title |

| File | What it makes |
|---|---|
| `flower.py` | the anemone: petals, heart, stamens, stem (all modelled) |
| `bee.py` | the bee: 26 mm, aged brass and blued steel, bristles, watch movement under crystal, veined wings (all modelled) |
| `house.py` | the glasshouse, beds and flagstones (modelled), and the scanned planting |
| `scene.py` | sets the bee's feet on the petals, lays dew and pollen, clears the sightline and the sun's path, lights and frames |
| `shot.txt` | the settings of the chosen framing |
| `film.py` | the stage, the bee's joints and wing strokes, and the eight shots |
| `sound.py`, `cut.py`, `web.py` | the soundtrack; the grade, title and edit; the versions the site serves |
| `grade.py` | bloom, curve, vignette, fringing, grain |

Scans: [Poly Haven](https://polyhaven.com), CC0. The list is in `src/fetch_assets.mjs`.
