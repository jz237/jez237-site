"""The scans' pictures, at the size a browser wants. Writes work/tex/*.npy for tools/webp.py.  Two per surface: colour+cut-out, and normal.xy+roughness+height."""
import bpy, os, sys, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(HERE, '..', '..', 'clockwork-garden-photoreal', 'assets'); OUT = os.path.join(HERE, '..', 'work', 'tex'); os.makedirs(OUT, exist_ok=True)
SIZE = {'shrub_01': 2048, 'nettle_plant': 2048, 'calathea_orbifolia_01': 2048, 'shrub_04': 2048, 'concrete_moss': 2048, 'mossy_brick': 2048, 'forest_leaves_03': 2048}
def px(f, n):
    im = bpy.data.images.load(f, check_existing=False); im.colorspace_settings.name = 'Non-Color'; w, h = im.size; a = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(a); a = a.reshape(h, w, 4); k = w // n; bpy.data.images.remove(im); return a.reshape(n, k, n, k, 4).mean((1, 3)) if k > 1 else a
JOBS = [(a, a) for a in ('fern_02', 'anthurium_botany_01', 'calathea_orbifolia_01', 'nettle_plant', 'shrub_01', 'shrub_04', 'weed_plant_02', 'shrub_sorrel_01', 'celandine_01', 'concrete_moss', 'mossy_brick', 'forest_leaves_03')] + [('pachira_aquatica_01', 'pachira_aquatica_01_leaves'), ('pachira_aquatica_01', 'pachira_aquatica_01_bark'), ('potted_plant_01', 'potted_plant_01_pot'), ('potted_plant_01', 'potted_plant_01_leaves')]
for asset, pre in JOBS:
    d = os.path.join(A, asset, 'textures'); fs = os.listdir(d); n = SIZE.get(asset, 1024); get = lambda k: next((px(os.path.join(d, f), n) for f in fs if f.startswith(pre + '_' + k)), None)
    c, al, nr, rg, dp = (get(k) for k in ('diff', 'alpha', 'nor_gl', 'rough', 'disp')); col = c[..., :3].copy(); a = al[..., :1] if al is not None else np.ones((n, n, 1), np.float32)
    if al is not None:      # carry the leaf's colour past its edge, so that shrunken copies don't pick up the background
        w = (a > .6).astype(np.float32); acc = col * w; W = w.copy(); fill = col.copy(); done = w.copy()
        for s in (1, 2, 4, 8, 16, 32, 64):
            for ax in (0, 1): acc = acc + np.roll(acc, s, ax) + np.roll(acc, -s, ax); W = W + np.roll(W, s, ax) + np.roll(W, -s, ax)
            m = np.maximum(W, 1e-6); m_ = acc / m; new = ((done < .5) & (W > 1e-4)); fill = np.where(new, m_, fill); done = np.where(new, 1, done)
        col = fill
    np.save(os.path.join(OUT, pre + '_c.npy'), (np.clip(np.concatenate([col, a], 2), 0, 1) * 255 + .5).astype(np.uint8)[::-1])
    np.save(os.path.join(OUT, pre + '_n.npy'), (np.clip(np.concatenate([nr[..., :2], rg[..., :1], dp[..., :1] if dp is not None else np.full((n, n, 1), .5, np.float32)], 2), 0, 1) * 255 + .5).astype(np.uint8)[::-1]); print('TEX', pre, n, al is not None, dp is not None, flush=True)
