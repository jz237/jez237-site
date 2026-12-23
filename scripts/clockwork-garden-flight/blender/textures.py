"""The scans' pictures, at the size a browser wants. Writes work/tex/*.npy for tools/webp.py.  Two per surface: colour+cut-out, and normal.xy+roughness+height.
With "-- places", those of the props instead: colour+metal, and normal.xy+roughness."""
import bpy, os, sys, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(HERE, '..', '..', 'clockwork-garden-photoreal', 'assets'); OUT = os.path.join(HERE, '..', 'work', 'tex'); OUT = OUT + ('_places' if 'places' in sys.argv else ''); os.makedirs(OUT, exist_ok=True)
SIZE = {'shrub_01': 2048, 'nettle_plant': 2048, 'calathea_orbifolia_01': 2048, 'shrub_04': 2048, 'concrete_moss': 2048, 'mossy_brick': 2048, 'forest_leaves_03': 2048}
def px(f, n):
    im = bpy.data.images.load(f, check_existing=False); im.colorspace_settings.name = 'Non-Color'; w, h = im.size; a = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(a); a = a.reshape(h, w, 4); k = w // n; bpy.data.images.remove(im); return a.reshape(n, k, n, k, 4).mean((1, 3)) if k > 1 else a
JOBS = [(a, a) for a in ('fern_02', 'anthurium_botany_01', 'calathea_orbifolia_01', 'nettle_plant', 'shrub_01', 'shrub_04', 'weed_plant_02', 'shrub_sorrel_01', 'celandine_01', 'concrete_moss', 'mossy_brick', 'forest_leaves_03')] + [('pachira_aquatica_01', 'pachira_aquatica_01_leaves'), ('pachira_aquatica_01', 'pachira_aquatica_01_bark'), ('potted_plant_01', 'potted_plant_01_pot'), ('potted_plant_01', 'potted_plant_01_leaves')]
PROPS = dict(rock_moss_set_01=1024, rock_moss_set_02=1024, stone_01=512, watering_can_metal_01=1024, tree_stump_01=512, dead_tree_trunk=1024, bark_debris_01=512, dry_branches_medium_01=512, binder_notebook=512, cheiridopsis_succulent=512, garden_gloves_01=512, lemon=256, magnifying_glass_01=256, planter_pot_clay=1024, pliers=256, potted_plant_04=512, screwdrivers_02=256, seeding_tray_01=512, small_oil_can_01=512, trowel_01=512, vintage_oil_lamp=512, vintage_pocket_watch=512, vintage_radio_transceiver=1024, wicker_basket_01=512, wooden_bookshelf_worn=1024, wooden_bucket_01=1024, wooden_crate_01=1024, wooden_ladder=512, wooden_table_02=1024, bark_brown_02=1024)
if 'places' in sys.argv: JOBS = [(a, a) for a in PROPS] + [('brass_goblets', f'brass_goblet_0{k}') for k in (1, 2, 3)]; SIZE = {**PROPS, 'brass_goblets': 256}
elif 'more' in sys.argv: JOBS = [(a, a) for a in ('periwinkle_plant', 'flower_gazania', 'dandelion_01')]
for asset, pre in JOBS:
    d = os.path.join(A, asset, 'textures'); fs = os.listdir(d); n = SIZE.get(asset, 1024); get = lambda k: next((px(os.path.join(d, f), n) for f in fs if f.startswith(pre + '_' + k)), None)
    tint = next((f for f in fs if f.endswith('_tint.jpg')), None); c, al, nr, rg, dp = (get(k) for k in ('diff', 'alpha', 'nor_gl', 'rough', 'disp')); c = px(os.path.join(d, tint), n) if tint else c; al = get('opacity') if al is None else al; mt = get('metal'); col = c[..., :3].copy(); a = al[..., :1] if al is not None else np.ones((n, n, 1), np.float32); a = (.02 + .98 * mt[..., :1] if mt is not None else a * .02) if 'places' in sys.argv and al is None else a
    if al is not None:      # carry the leaf's colour past its edge, so that shrunken copies don't pick up the background
        w = (a > .6).astype(np.float32); acc = col * w; W = w.copy(); fill = col.copy(); done = w.copy()
        for s in (1, 2, 4, 8, 16, 32, 64):
            for ax in (0, 1): acc = acc + np.roll(acc, s, ax) + np.roll(acc, -s, ax); W = W + np.roll(W, s, ax) + np.roll(W, -s, ax)
            m = np.maximum(W, 1e-6); m_ = acc / m; new = ((done < .5) & (W > 1e-4)); fill = np.where(new, m_, fill); done = np.where(new, 1, done)
        col = fill
    np.save(os.path.join(OUT, pre + '_c.npy'), (np.clip(np.concatenate([col, a], 2), 0, 1) * 255 + .5).astype(np.uint8)[::-1])
    np.save(os.path.join(OUT, pre + '_n.npy'), (np.clip(np.concatenate([nr[..., :2], rg[..., :1], dp[..., :1] if dp is not None else np.full((n, n, 1), .5, np.float32)], 2), 0, 1) * 255 + .5).astype(np.uint8)[::-1]); print('TEX', pre, n, al is not None, dp is not None, flush=True)
