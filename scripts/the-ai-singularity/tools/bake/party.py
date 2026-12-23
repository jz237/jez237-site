# blender -b --python party.py -- <ph dir> <out dir> : a table laid in the road, and an instrument
import bpy, sys, os, math, random
from mathutils import Matrix, Vector
A = sys.argv[sys.argv.index('--') + 1:]; PH, OUT = A[:2]; os.makedirs(OUT, exist_ok=True); R = random.Random(4)
def bring(n, at=(0, 0, 0), rot=0., s=1., tilt=(0, 0), tris=6000):
    old = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'{PH}/{n}/{n}.gltf'); new = [o for o in bpy.data.objects if o not in old]; ms = [o for o in new if o.type == 'MESH']
    for o in ms: o.data = o.data.copy(); o.data.transform(o.matrix_world); o.parent = None; o.matrix_world = Matrix()
    [bpy.data.objects.remove(o) for o in new if o.type != 'MESH']; bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in ms]; bpy.context.view_layer.objects.active = ms[0]
    if len(ms) > 1: bpy.ops.object.join()
    o = bpy.context.object; k = sum(len(p.vertices) - 2 for p in o.data.polygons)
    if k > tris: m = o.modifiers.new('d', 'DECIMATE'); m.ratio = tris / k; bpy.ops.object.modifier_apply(modifier='d')
    v = [q.co for q in o.data.vertices]; lo = [min(q[i] for q in v) for i in range(3)]; hi = [max(q[i] for q in v) for i in range(3)]; print('SIZE', n, [round(b - a, 2) for a, b in zip(lo, hi)]); o.data.transform(Matrix.Translation(Vector(at)) @ Matrix.Rotation(rot, 4, 'Z') @ Matrix.Rotation(tilt[0], 4, 'X') @ Matrix.Rotation(tilt[1], 4, 'Y') @ Matrix.Scale(s, 4) @ Matrix.Translation((-(lo[0] + hi[0]) / 2, -(lo[1] + hi[1]) / 2, -lo[2]))); return o, [b - a for a, b in zip(lo, hi)]
def out(n, px):
    for im in bpy.data.images:
        if im.size[0] > px: im.scale(px, px)
    bpy.ops.object.select_all(action='SELECT'); f = f'{OUT}/{n}.glb'; bpy.ops.export_scene.gltf(filepath=f, export_format='GLB', use_selection=True, export_image_format='WEBP', export_image_quality=80, export_yup=True); print('PROP', n, sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in bpy.data.objects if o.type == 'MESH'), os.path.getsize(f) // 1024, 'KB')
bpy.ops.wm.read_factory_settings(use_empty=True); o, s = bring('wooden_picnic_table', (0, 0, 0), 0, 1, tris=9000); L = max(s[0], s[1]); H = s[2]; along = s[1] > s[0]; P = lambda a, b, h=0: (b, a, H + h) if along else (a, b, H + h); print('TABLE', L, H, along)
for n, a, b, r, k, t in (('carrot_cake', -.55, .02, .4, 1, 9000), ('wooden_bowl_01', .05, .10, 0, 1, 3000), ('croissant', .34, -.12, .7, 1, 3000), ('croissant', .42, -.02, 2.1, 1, 3000), ('wine_bottles_01', .72, .10, .3, 1, 9000), ('metal_jug', -.22, -.16, 1.2, 1, 5000), ('wooden_bowl_02', -.80, -.12, 0, 1, 3000), ('Lantern_01', .20, .04, .5, 1, 7000)): bring(n, P(a, b), r, k, tris=t)
for i in range(6): a = R.random() * 6.28; bring('food_apple_01', P(.05 + .06 * math.cos(a), .10 + .06 * math.sin(a), .035 + .03 * (i % 2)), a, 1, tris=1200)
out('table', 512)
bpy.ops.wm.read_factory_settings(use_empty=True); bring('Ukulele_01', (0, 0, 0), tris=12000); out('uke', 1024)
