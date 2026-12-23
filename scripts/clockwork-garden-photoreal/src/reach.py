"""Can a bee get to every hidden wheel? Floods the air outward from each one, 8 mm at a time, through any gap 26 mm wide.
  blender -b renders/stage.blend … -P reach.py     prints each place, whether it is open, and the way out (every 4 cm)"""
import bpy, json, math
from collections import deque
from mathutils import Vector
from mathutils.bvhtree import BVHTree
sc = bpy.context.scene; bpy.context.view_layer.update(); finds = json.loads(sc['finds']); rigid = {}; keep = bpy.data.collections['places'].objects; dg = bpy.context.evaluated_depsgraph_get(); near = [Vector(f['gear']) for f in finds]; V, F = [], []
skip = ('k_pinnate', 'k_wisteria', 'k_ivy', 'k_cog', 'water_', 'k_poppy', 'k_fox', 'k_lav', 'k_fallen', 'k_web', 'panes')
for i in dg.object_instances:
    o = i.object
    if o.type != 'MESH': continue
    par = i.parent.original.name if i.parent else None; nm = o.name if par is None else par
    if (par is None and o.name not in keep and not o.name.startswith(('iron', 'g_', 'soil'))) or (par and par not in keep) or nm.startswith(skip): continue
    m = i.matrix_world.copy(); P = [m @ v.co for v in o.data.vertices]
    if len(P) > 200 and not any(min((p - g).length for p in P[::max(1, len(P) // 400)]) < 1.2 for g in near): continue
    n = len(V); V += P; F += [tuple(q + n for q in p.vertices) for p in o.data.polygons]
T = BVHTree.FromPolygons(V, F); h = .008; R = .0125; print('MESH', len(F))
for f in finds:
    g = Vector(f['gear']); best = None
    def free(p): q = T.find_nearest(p, .06); return q[0] is None or q[3] > R
    start = next((g + Vector(d) * k for k in (.016, .022, .03, .04, .05) for d in ((0, 0, 1), (.4, 0, .9), (-.4, 0, .9), (0, .4, .9), (0, -.4, .9), (.8, 0, .5), (-.8, 0, .5), (0, .8, .5), (0, -.8, .5)) if free(g + Vector(d) * k)), None)
    if start is None: d = T.find_nearest(g + Vector((0, 0, .02))); print('SHUT  ', f['key'], 'no room at the wheel', None if d[0] is None else round(d[3], 4)); continue
    Q = deque([(0, 0, 0)]); seen = {(0, 0, 0): None}; end = None; at = lambda c: start + Vector(c) * h
    while Q and len(seen) < 220000:
        c = Q.popleft()
        if (at(c) - start).length > .34: end = c; break
        for d in ((1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)):
            e = (c[0] + d[0], c[1] + d[1], c[2] + d[2])
            if e not in seen and free(at(e)): seen[e] = c; Q.append(e)
    W = []; c = end
    while c is not None: W.append(at(c)); c = seen[c]
    print('OPEN  ' if end else 'SHUT  ', f['key'], 'cells', len(seen), 'rest z', round(g.z - (T.ray_cast(g + Vector((0, 0, .01)), Vector((0, 0, -1)), .5)[0] or Vector((0, 0, -9))).z, 4), 'way', [tuple(round(x, 3) for x in p) for p in W[::-1][::6]])
