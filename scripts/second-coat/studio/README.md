# The cast of The Second Coat

The 21 dressed models, 63 image maps and the pose library in this project are ready to use. For a scene or animation edit, change the JavaScript in `src/` and run `npm run build` from the project folder. Each glTF file can also be opened in a 3D editor. Its binary buffer and maps must stay alongside it.

## How the performances are built

1. `costumes.py` sets each person's measurements, face, hair, costume and accessories. `tailor.py` reads MPFB data, blends the shape targets and fits the joint locations and garments. `fit.py` assembles the costume. `weave.py` exports 55 joints, four influences per vertex, sparse expressions, normals, tangents for normal maps and ambient occlusion. Skin covered by clothing is trimmed.
2. `probe.py` measures the fingers and palm from the exported model. `grasp.py` fits each set of joints against particular tool profiles. It works in millimetres, then writes poses for `src/grips.js`. The right hand supplies a local frame that can be mirrored for the left. The code fits a soft contact allowance at the pads. For the three shop workers, `handcraft.js` subdivides the surface at runtime while preserving the wrist boundary. It shapes the knuckles, pads, tendons and nail plates in finger coordinates. `workwear.js` applies a localized flattening and widening of the fingertips under load, along with soft contact shadows. This is an approximation for the camera.
3. The runtime reads a packed subset of these models. Keep joint order, material and mesh extras, sparse position morphs, external buffers, UVs, normalized byte weights and the original accessor layout if editing the files directly. A general glTF exporter may change those conventions. The character's tint, facial hair shading, helmets and glasses are applied on stage.
4. To adjust a tool, check the contact profile in `grasp.py` and the prop dimensions in the staging module. To adjust the motion, change the prop trajectory or the planted feet. The arm solver works from the shoulder and wrist with fixed bone lengths. For the squeegee, inspect the top and bottom reversals, side step and release in `src/apply.js`. The left pinch follows the next-to-last vertex of the tape's centre row. Both surfaces share the same grid spacing. The toe is built from cross sections that move with pressure. The stroke drives the drag sound and the optional close-up lens.

## Vinyl application

The pink card in [GK Motor Factors’ hinge demonstrations](https://www.gkmotorfactors.com/post/hingemethod) supplies seven strokes. The tracker samples the [first demonstration](https://video.wixstatic.com/video/3e66d5_d85437b758f14e4bbdd8b07efcddf9ad/720p/mp4/file.mp4) between 62.65 and 64.87 seconds, excluding the repositioning between groups of strokes. The installer works on a flat surface. Our installer works upright on glass, with the card traveling 900 mm per pass. The hand poses, wrist rotation and the supporting grip on the film are animated separately. The diagonal fold and the second hand taking up the tape draw on the removal sequence near the end of the demonstration.

To rebuild `src/strokes.json`, run `python trace.py path/to/hinge.mp4` in this folder with FFmpeg on the path and NumPy and SciPy installed. The script resamples at 60 Hz and tracks the median position of the visible pink plastic. Each of the 13 keys per stroke gives distance along the stroke and sideways deviation, in thousandths of its length. `src/apply.js` blends the measured progress with a smooth start and stop. Sideways motion rolls the wrist without moving the felt edge across the glass during a pass. The player uses only the derived curves. No video is bundled or streamed.

## Hands and flexible sheets

At 5:20.46 a powered flatbed roller lays translucent masking paper onto the vinyl. In `src/filmstock.js`, the two spindles rotate by the length of the paid-out paper divided by each radius. At 5:24 the camera looks through the glass. The gap from the sheet to the pane determines how much of the adhesive's pale surface is still visible. The dark contact line follows the same motion as the felt in Edge view. The last shot follows the bend in the film as it peels off. No performers appear in the film during these shots. Stepping out with X during application or peeling lets you inspect the original performance from another angle.

In `src/freight.js`, each carrier places their feet along a different path. Wrist roll uses the axis of the carrying bar. The operator’s finger curve in `src/grips.js` defines the reach to the display. For the last painter, the same file keeps the thumb, index and middle finger fitted to the shaft while the ring and little fingers can flex independently. The handle coordinate in `src/tailor.js` is 99 mm from the nominal tip for the short lettering grip. The moving brush head shifts this origin with the bristle load.

## Optional model regeneration

Use a separate working copy for regeneration. The Python tools overwrite the selected models and fitted poses. They were tested with Python 3.12.10, NumPy 2.5.1, SciPy 1.18.0 and Pillow 12.3.0. These are authoring tools only.

In this directory, put the [MPFB data](https://github.com/makehumancommunity/mpfb2/tree/0bf1118c5918b60c6f86c7ad7f05fa3cf1012613/src/mpfb/data) under `base/src/mpfb/data/` or point `VALE_MH_DATA` to that data directory. The required subtrees are `3dobjs/`, `targets/` and `rigs/standard/`. Extract the [MakeHuman CC0 packs](https://static.makehumancommunity.org/assets/assetpacks.html) listed below. Place the system pack in `system/` so that `system/skins/` and `system/clothes/` exist. Merge the five other packs under `extras/` so that `extras/clothes/jujube_newsboy_cap/` exists. Only graphical data is read.

Run `python fit.py` followed by `python grasp.py`, then return to the project directory and rebuild. Both commands accept space-separated role names for partial rebuilds, for example `python fit.py vic nick` and `python grasp.py vic nick`. To use other destinations, set `VALE_CLOSET` to the asset directory and `VALE_GRIP_FILE` to the pose JSON path. Paths are resolved from this directory.

## Archive fingerprints

These are the SHA-256 digests of the source archives used for this edition. For contributors and rights, see the [asset ledger](../credits.txt).

- [makehuman_system_assets](https://files2.makehumancommunity.org/asset_packs/makehuman_system_assets/makehuman_system_assets_cc0.zip)
  `b542127a8e25547c7c29c19f2d1d2adb9a664c80396ecd694095dbc8028a0107`
- [bodyparts05](https://files2.makehumancommunity.org/asset_packs/bodyparts05/bodyparts05_cc0.zip)
  `262bba42246f85b2a91f493dd920296b258a3b4544eb495c91c4d08e57c528fd`
- [hats01](https://files2.makehumancommunity.org/asset_packs/hats01/hats01_cc0.zip)
  `97b70d7bd90e74ee87a49faeb7c4a1b2762b311902974db575851daaae05b50e`
- [shirts01](https://files2.makehumancommunity.org/asset_packs/shirts01/shirts01_cc0.zip)
  `a5a723b0e84a109bb190fcfeac7f1de4138d875da3e30fe5b3340eac9f38bcd3`
- [pants01](https://files2.makehumancommunity.org/asset_packs/pants01/pants01_cc0.zip)
  `e4e0ec60db34f279be291a83cfd7b342a7c5cf09bb7676682a5f39f4f6ac4ad9`
- [gloves01](https://files2.makehumancommunity.org/asset_packs/gloves01/gloves01_cc0.zip)
  `ecdaee1d02749d17352791d415cb622a883350cc8a4b90eda3725aef35d9afb2`
