# Lantern 8

`src/lantern.js` (parts in `src/lantern/`), assets in `assets/lantern/`. Metres, origin at the centre of the glass, +Y up, front (stamp, hinge, thumbprint) toward +Z.

    const l = await createLantern(THREE, { base, detail: 'high' });
    l.group; l.update({ env, envMips, exposureHint, time, trueLight, resolution }); await l.setDetail('low'); l.dispose();

- Also: `l.prepare(renderer)` runs the once-per-frame irradiance pass early (otherwise the first lantern mesh drawn does it, saving and restoring the render target). `l.filamentRadiance` (300), `l.filamentSpill` (3), `l.triangles`, `l.level`.
- Call `update()` every frame before rendering. `time` may jump or run backward; the flicker depends only on its value.
- **Clear the target to (0,0,0,0) first and keep its alpha channel.** The refracted sky is blended *under* what is already there (`ONE_MINUS_DST_ALPHA`). If the target already holds an opaque picture the glass still works but shows the sky unbent.
- Composite as `lantern.rgb + sky * (1 - lantern.a)`.
- `env` is sampled as a plain GL cube in the frame of the scene (no x flip), Rec.2020 linear, full mip chain. Size and mip count are read from the texture; `envMips` is accepted but not needed. 512 per face is good, 1024 is better for the 12 cm shot.
- `exposureHint` only moves a half-float safety limit (2000 to 30000). `resolution` keeps the filament at least about a pixel wide without changing its light.

## Light
Everything comes from `env` and the filament. Metal: GGX taps, each reading the mip that covers its solid angle, with grooves too fine for the pixel turned into roughness. Glass: outer and inner skins are ellipsoids traced in the shader (reflection, second reflection from the inner skin, entry, exit, total internal reflection, absorption). The filament is a 2100 K Planck spectrum taken to Rec.2020.

**Liberty for the ledger:** `filamentSpill` lets the filament light the metal and soot three times more than its size and brightness allow. TRUE LIGHT sets it to 1 and stops the flicker.

## Rebuilding
`tools/lantern/go.sh <views|all|perf> [json] [tag] [maps]` bakes and renders on the GPU worker in a private copy. After any change to `parts.js`, `build.js` or `solder.mjs`, rerun it: `vis-*.bin` must match the mesh vertex for vertex (a mismatch warns and falls back to unshaded, unworn brass).
- `solder.mjs` implicit-surface solder · `bake-vis.mjs` ray-cast visibility, bent direction, crevices, edges, sight of the filament · `bake-maps.py` scratches, grain, thumbprint. All made here from code and a fixed seed; no outside assets.
