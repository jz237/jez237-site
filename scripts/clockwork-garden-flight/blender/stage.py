"""Builds the film's closing stage (shot s8) with more blooms to land on, cuts back what stands in their way, and saves work/stage.blend
with a list of what is where (work/stage.json).   blender -b --factory-startup --disable-autoexec -noaudio -P stage.py -- s8"""
import bpy, sys, os, json, math, random, pickle
HERE = os.path.dirname(os.path.abspath(__file__)); FILM = os.path.join(HERE, '..', '..', 'clockwork-garden-photoreal', 'src'); WORK = os.path.join(HERE, '..', 'work'); sys.path.insert(0, FILM)
import numpy as np
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree
import film, flower, house, bee_rig, flora
flora.FINE = False
from lib import *
L = lambda m: [list(r) for r in m]
got = {}
def capture(st, rig, dur, bee, cam, nod=None, clear_n=9, tan=None, reach=None, nave=True, fly=()):
    cams = []
    for k in range(clear_n): p, g, l, ap, fo = cam(dur * k / (clear_n - 1)); cams.append((p, g, (Vector(fo) - Vector(p)).length + .05, tan or 18 / l * 1.12))
    got.update(st=st, rig=rig, cams=cams, fly=fly, cam=[(lambda c: dict(pos=list(c[0]), at=list(c[1]), lens=c[2], ap=c[3], focus=list(c[4])))(cam(f / 24)) for f in range(192)])
film.run = capture; film.s8(); st = got['st']; st.clear(got['cams'], got['fly'], True)

# the near end, which the film never looks at: a gable like the far one, the beds planted up to it, and low growth over the soil the film's lenses cleared
sys.path.insert(0, HERE); import nearend; nearend.build(st)
# more blooms, both beds, standing clear of the leaves: (place, facing, variant, size)
r = random.Random(77); VAR = [(3, 1.0), (8, 1.0), (14, .85), (23, .92), (41, .97)]; spots = []; have = [Vector(film.BP)] + [Vector(e.location) for e in st.near]; W_ = st.places; taken = [Vector((f['M'][0][3], f['M'][1][3])) for f in W_.flowers if not f['hang']]; free = lambda x, y, m=.27: all(math.hypot(x - q.x, y - q.y) > m for q in taken)
def tops():
    bpy.context.view_layer.update(); P = []; cache = {}
    for e in [o for o in st.pl.objects if o.instance_collection]:
        k = e.instance_collection.name
        if k not in cache: cache[k] = np.concatenate([np.c_[v[::max(1, len(v) // 500)], np.ones(len(v[::max(1, len(v) // 500)]))] @ np.array(Matrix.LocRotScale(o.location, o.rotation_euler, o.scale)).T for o in e.instance_collection.objects if o.type == 'MESH' for v in [np.array([q.co for q in o.data.vertices])]])
        P.append((e, (cache[k] @ np.array(e.matrix_world).T)[:, :3]))
    return P
P = tops(); tries = 0
while len(spots) < 32 and tries < 9000:
    tries += 1; left = r.random() < .6; x = r.uniform(-1.75, .42) if left else r.uniform(1.95, 3.1); y = r.uniform(-.9, 5.5)
    if any((Vector((x, y)) - Vector((h.x, h.y))).length < (.24 if y < 5 else .45) for h in have) or (abs(x) < .35 and y < .5) or not free(x, y): continue
    near = [E[(abs(E[:, 0] - x) < .10) & (abs(E[:, 1] - y) < .10) & (E[:, 2] < 1.7)] for _, E in P if abs(E[0, 0] - x) < 1.4 and abs(E[0, 1] - y) < 1.4]; top = max([n[:, 2].max() for n in near if len(n)], default=.5)
    if top > 1.12: continue
    z = max(.78, top + r.uniform(.10, .22)); n = Vector((r.gauss(.12 if left else -.2, .16), r.gauss(-.38, .16), 1)).normalized(); have.append(Vector((x, y, z))); spots.append(dict(p=[x, y, z], n=list(n), v=r.randrange(len(VAR)), s=r.uniform(.84, 1.08), spin=r.uniform(0, 6.28)))
# and thinner drifts of them down the rest of the house, and at the near end
r2 = random.Random(41); tries = 0; zones = [(12, -3.8, -.9), (6, 6.7, 9.8), (9, 17.7, 20.4)]      # (the pool, the grotto and the benches between have flowers of their own)
for want, ya, yb in zones:
    n0 = len(spots); tries = 0
    while len(spots) < n0 + want and tries < 6000:
        tries += 1; left = r2.random() < .55; x = r2.uniform(-1.8, .42) if left else r2.uniform(1.95, 3.2); y = r2.uniform(ya, yb)
        if any((Vector((x, y)) - Vector((h.x, h.y))).length < .34 for h in have) or not free(x, y) or (6 < y < 10 and x < 1.9): continue
        near = [E[(abs(E[:, 0] - x) < .10) & (abs(E[:, 1] - y) < .10) & (E[:, 2] < 1.7)] for _, E in P if abs(E[0, 0] - x) < 1.4 and abs(E[0, 1] - y) < 1.4]; top = max([n[:, 2].max() for n in near if len(n)], default=.5)
        if top > 1.15: continue
        z = max(.74, top + r2.uniform(.08, .22)); n = Vector((r2.gauss(.12 if left else -.2, .16), r2.gauss(-.3 if y > 2 else .3, .18), 1)).normalized(); have.append(Vector((x, y, z))); spots.append(dict(p=[x, y, z], n=list(n), v=r2.randrange(len(VAR)), s=r2.uniform(.82, 1.08), spin=r2.uniform(0, 6.28)))
cut = 0
for e, E in P:         # room round every head, and some sun on it
    for s in spots:
        q = E - np.array(s['p']); d2 = (q ** 2).sum(1); t = q @ np.array(film.SUN)
        if (d2 < .055 ** 2).any() or ((t > .02) & (t < .5) & (np.linalg.norm(q - t[:, None] * np.array(film.SUN), axis=1) < .045)).any(): bpy.data.objects.remove(e); cut += 1; break
print('BLOOMS', len(spots), 'CUT', cut)
extra = coll('extra')
import bpy as _b
VC = []
for i, (sd, op) in enumerate(VAR):
    c = bpy.data.collections.new(f'var{i}'); flower.bloom(f'v{i}', st.FM, sd, op, c, .5); VC.append(c)
stems = []
for k, s in enumerate(spots):
    n = Vector(s['n']); p = Vector(s['p']); M = Matrix.Translation(p) @ frame(n, Vector((0, 1, 0))).to_4x4() @ Matrix.Rotation(s['spin'], 4, 'Z') @ Matrix.Scale(s['s'], 4); s['M'] = L(M)
    e = bpy.data.objects.new(f'x{k}', None); e.instance_type = 'COLLECTION'; e.instance_collection = VC[s['v']]; e.matrix_world = M; extra.objects.link(e)
    a = p / MM; g = Vector((p.x * 1000 - n.x * 90, p.y * 1000 - n.y * 90 + 20, 90)); stems.append([a - n * .8, a - n * 25 * s['s'] + Vector((0, 0, -20)), a.lerp(g, .5) - n * 40, g]); flower.stem(f'xs{k}', stems[-1], st.FM, extra, 1.2, 160)
rig = got['rig']
for o in rig.coll.objects: o.hide_render = True
json.dump(dict(cam=got['cam'], sun=list(film.SUN), spots=spots, var=VAR, stand=dict(org=list(st.org), R=L(st.R3)), hero=L(Matrix.Translation(film.BP) @ st.BR.to_4x4() @ Matrix.Rotation(.35, 4, 'Z')), piv={k: [x / 1 for x in v] for k, v in rig.piv.items()}, axis=list(rig.axis), legs={k: [list(q) for q in v] for k, v in rig.legs.items()}), open(os.path.join(WORK, 'stage.json'), 'w'))
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(WORK, 'stage.blend'), compress=False); print('SAVED')
# what places.py made, as arrays for export_places.py (which would otherwise have to grow it all again)
P = st.places; kd = {}
for n, (c, sk, sp) in P.kinds.items():
    F = np.array([t for f in sk.F for t in ([f] if len(f) == 3 else [(f[0], f[i], f[i + 1]) for i in range(1, len(f) - 1)])], np.uint32); fix = lambda q: {k: ([fix(u) for u in v] if k == 'any' else tuple(v) if isinstance(v, Vector) else v) for k, v in q.items()}; kd[n] = dict(V=np.array(sk.V, np.float32), C=np.array(sk.C, np.float32), P=np.array(sk.P, np.float32), F=F, spots=[fix(q) if isinstance(q, dict) else tuple(q) for q in sp])
pickle.dump(dict(kinds=kd, flowers=P.flowers, finds=P.finds, crafts=P.crafts, hive=L(P.hive), nest=list(P.nest), web=L(P.web), log=L(P.log), lip=list(P.lip), foot=list(P.foot), shelves=P.sh, pool=list(P.pool)), open(os.path.join(WORK, 'places.pickle'), 'wb')); print('PLACES SAVED')
