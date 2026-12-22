# Anatomy Studio asset preparation and validation

Install tooling here with `npm ci` (gltf-transform 4.5, meshoptimizer, three 0.180, Playwright) and `npx playwright install chromium`.
Blender 4.5 LTS must be on the box (`BLENDER` env, default `~/.local/bin/blender`).

```sh
bash fetch-models.sh                 # sparse clone of Z-Anatomy (PC-Version) into ~/.cache/anatomy-studio/z-anatomy (~230 MB)
blender -b --factory-startup -P blender-inspect.py -- --fbx <SkeletalSystem100.fbx> --system skeletal --out ~/.cache/anatomy-studio/work
python3 make-normalize.py            # work/normalize.json from skeletal landmarks (feet on y=0, trunk axis at origin)
bash run-exports.sh                  # eight headless Blender exports in parallel -> work/raw/*.glb (+ anchors, reports)
node prepare.mjs                     # compress to ../../demos/anatomy-studio/assets/*.glb, write manifest.json + descriptions.json
node pack.mjs                        # octahedral normals + gzip: assets/*.glb -> assets/*.glb.gz (what the studio loads), about half the bytes
node bake.mjs                        # shading, heart fat and smoother vessels, face and hands, written into the packed files; run once after pack.mjs (skips files already baked)
node bury.mjs                        # mark the pieces that are never seen from outside (`deep` in manifest.json), which the Realistic finish leaves undrawn; needs the site served
node check-assemblies.mjs            # prove the four nested assemblies resolve against real piece names
node stamp.mjs                       # content-hash every ?v= (imports, CSS, JSON, models) and write index.html's preload hints; run after pack.mjs and after any edit to the demo
node stamp.mjs --check               # exit 1 if any stamp is stale (also run by .github/workflows/anatomy-studio-stamps.yml)
# the verify files also run in CI, side by side: .github/workflows/anatomy-studio-verify.yml (reports; it does not gate publishing)
node compare-shots.mjs               # compare the pictures verify.mjs just saved with reference/*.jpg; --update replaces the references
# STUDIO_SLOW=4 multiplies every wait (CI uses it); STUDIO_SHOTS sets where verify.mjs saves its pictures
node preview.mjs                     # 1100x579 preview JPEG for the demos catalog (needs the site served on :8791)
node verify.mjs                      # Playwright checks against STUDIO_URL (default http://127.0.0.1:8791/demos/anatomy-studio/)
node verify-life.mjs                 # the living body and loading, as a separate run: either file can fail on its own
node verify-section.mjs              # transformed/LOD cap bounds, then all 2,270 meshes under software WebGL
```

`blender-inspect.py` dumps one CSV per FBX (name, suffix kind, parent chain, triangles, bounds). Read it before changing
`blender-export.py`: Z-Anatomy uses `.l/.r` sides, `.g` group empties, `.j`/`.i` 12-triangle label placeholders, `.t`/`.s`
label-anchor empties and `.ol/.or/.el/.er/.oNl…` muscle-attachment overlays on bones. `normalize.json` (translation that
puts the feet on y = 0 and the trunk axis at the origin) is computed from skeletal landmarks and applied to every system.

`rules.json` holds per-file triangle budgets; merge logic lives in `unit_for()` in `blender-export.py`: every bone, tooth,
cartilage, muscle, organ, heart and brain structure stays individual; vessels and nerves keep units to depth 4 of their tree;
small ligaments, lymph nodes, fasciae/bursae and skin sub-regions join their group per side. Decimation is budget-driven with
a floor for small pieces and a boost for the heart and brain. Each exported piece carries `id, name, system, file, side,
parent, path, merged, tris` as glTF extras; three.js sanitises node names, so the runtime keys everything on `extras.id`.

Skin (`regions`) gets its own treatment in `blender-export.py`: every Z-Anatomy region is a solidified shell (outer sheet,
inner sheet, rim), so each patch is split into smooth components and only components whose faces can see open air along
their normals are kept (`SKIN_ESCAPE`, default 0.08; concave skin such as an armpit still sees some, inner sheets see none).
The outer sheets are joined, welded, pinholes filled, border chains bridged run-by-run where another chain lies within
`SKIN_BRIDGE` (16 mm), slits and finger/toe tips capped, each sheet re-oriented the way the source faced, subdivided (x1
base, x2 full tier), border vertices seated onto neighbouring sheets, and finally split back into pieces by material with
the shared custom normals. `SKIN_DIAG=1` logs component escape fractions, bridge groups and the remaining open chains.

`prepare.mjs` welds, quantises (14-bit positions) and meshopt-compresses each file, asserts every file is under the 25 MiB
Cloudflare Pages limit, derives each piece's body region from its centre, matches descriptions with fallback rules
(exact → parenthetical → side → qualifier → “of …” → aliases → parent → path), computes the radial envelope used by
`explode-rules.js`, and resolves the assembly member lists by importing `demos/anatomy-studio/assemblies.js`.

`prepare.mjs` writes a full-resolution file only for systems that were decimated for the base tier; a system whose two tiers
have the same triangle count (skeleton, heart) gets no `assets/hi` file and no `hi` entry in the manifest.

`bake.mjs` casts rays from every vertex of a piece against that piece and stores the result as a per-vertex attribute (`_BAKE`:
shading, and on the heart fat and vessel roots). It takes about a minute and a half on all cores. A piece is shaded
by itself only (the skin's pieces count as one surface), so pulling the body apart never leaves a neighbour's shadow behind.

`stamp.mjs` hashes text with LF line endings, so Windows and Linux checkouts produce the same stamps. Each module's hash
covers its text after its own imports were stamped, so a change in a leaf module ripples up to `studio.js` and `index.html`,
and every importer uses the same URL for a module (two different `?v=` values would load it twice).

`verify-life.mjs` steps the motion by hand, so its checks do not depend on the frame rate: breathing, the heartbeat held at each
phase with the valves in the right position, pace, sway, head and neck, eyes and blinking, swallowing, the monitor, blood flow,
exact restoration on exploding, and lean loading. Under software WebGL the two files together take about twenty minutes.

`verify.mjs` runs headless Chromium with SwiftShader (`--use-angle=swiftshader --enable-unsafe-swiftshader`) and
`?quality=verify` (no shadows/AA) and checks piece counts per stage, rendered triangle count, explosion with intermediate
motion, exact reassembly, each nested study (only members visible, members framed, primary members separated), filters,
search, isolate and descriptions, finish modes, labels, sequence, keyboard, the non-overlapping all-parts board at three
viewports, mobile layout, deep links, the manual and reduced motion. Screenshots land in `STUDIO_SHOTS` or the temp dir.

The November 19 section regression checks cap passes only for meshes intersecting
the cut plane while the body is still. Previously every closed opaque mesh drew
two stencil passes and a full-screen cap, even when wholly on one side of the
plane; software rendering starved topology timers. Current world transforms and
LOD bounds are tested, and the conservative path is retained during shader-driven
life motion. The test checks all meshes without relaxing the existing topology
assertions or the behaviour suite's timeout.
