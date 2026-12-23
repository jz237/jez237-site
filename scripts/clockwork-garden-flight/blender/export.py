"""work/stage.blend → public/garden.bin.gz (house, plants, blooms, stems, where everything stands, where a bee can land)."""
import bpy, sys, os, json, math, random, re, time
HERE = os.path.dirname(os.path.abspath(__file__)); FILM = os.path.join(HERE, '..', '..', 'clockwork-garden-photoreal', 'src'); WORK = os.path.join(HERE, '..', 'work'); PUB = os.path.join(HERE, '..', 'public'); sys.path[:0] = [FILM, HERE]
import numpy as np
from mathutils import Vector, Matrix
from pack import *; import flower; from lib import *
T0 = time.time(); say = lambda *a: print('[%.0fs]' % (time.time() - T0), *a, flush=True)
bpy.ops.wm.open_mainfile(filepath=os.path.join(WORK, 'stage.blend')); S = json.load(open(os.path.join(WORK, 'stage.json'))); K = Pack(); dg = bpy.context.evaluated_depsgraph_get(); C = bpy.data.collections
# ---- the house and the ground: as they are
def solid(name, objs, mat): m = join([arrays(o, dg, o.matrix_world) for o in objs]); K.mesh(name, m, mat=mat); say(name, len(m['p']), len(m['idx']) // 3)
sh, gr, pl = C['shell'].objects, C['ground'].objects, C['planting'].objects
solid('long', [bpy.data.objects['iron.001']], 'iron'); solid('iron', [o for o in sh if o.name in ('iron', 'iron_near')] + [o for o in pl if o.type == 'MESH' and o.name.startswith('basket')], 'iron'); solid('panes', [o for o in sh if o.name.startswith('panes')] + [bpy.data.objects['panes_shards']], 'pane')
for k, pre, mat in (('brick', ('g_brick', 'wall_brick'), 'brick'), ('stone', ('g_stone', 'wall_stone'), 'stone'), ('soil', ('soil',), 'soil'), ('lawn', ('lawn',), 'lawn')): solid(k, [o for o in gr if o.name.startswith(pre)], mat)
# ---- plants: each scan once per level of detail, and a list of where they stand
def lod(o, tris):
    """The scan's own simpler version where it has one, else a collapse to about this many triangles."""
    q = bpy.data.objects.new('tmp', o.data.copy()); bpy.context.scene.collection.objects.link(q); q.matrix_world = o.matrix_world
    for md in o.modifiers:
        if md.type == 'SUBSURF': n = q.modifiers.new('s', 'SUBSURF'); n.levels = 1
    bpy.context.view_layer.update(); a = arrays(q); t = len(a['idx']) // 3
    if t > tris * 1.15: d = q.modifiers.new('d', 'DECIMATE'); d.ratio = tris / t; bpy.context.view_layer.update(); a = arrays(q)
    M = np.array(o.matrix_world); a['p'] = (a['p'] @ M[:3, :3].T + M[:3, 3]).astype(np.float32); a['n'] = (a['n'] @ np.linalg.inv(M[:3, :3])).astype(np.float32); a['n'] /= np.linalg.norm(a['n'], axis=1, keepdims=True) + 1e-9
    bpy.data.objects.remove(q); return a
def lib(asset, names):
    with bpy.data.libraries.load(os.path.join(FILM, '..', 'assets', asset, asset + '.blend'), link=False) as (s, d): d.objects = [n for n in s.objects if n in names]
    return {o.name.split('.0')[0]: o for o in d.objects if o}
ASSETS = ['fern_02', 'anthurium_botany_01', 'calathea_orbifolia_01', 'nettle_plant', 'shrub_01', 'shrub_04', 'weed_plant_02', 'shrub_sorrel_01', 'celandine_01', 'pachira_aquatica_01', 'planter_pot_clay', 'potted_plant_01', 'potted_plant_02', 'periwinkle_plant', 'flower_gazania', 'dandelion_01']
BUD = {'fern_02': (1500, 420), 'anthurium_botany_01': (2200, 500), 'calathea_orbifolia_01': (3800, 700), 'nettle_plant': (4200, 700), 'shrub_01': (4800, 700), 'shrub_04': (3600, 700), 'weed_plant_02': (1500, 260), 'shrub_sorrel_01': (900, 260), 'celandine_01': (900, 220), 'pachira_aquatica_01': (12000, 2600), 'potted_plant_01': (14000, 3000), 'potted_plant_02': (9000, 2400), 'planter_pot_clay': (2000, 500), 'periwinkle_plant': (1800, 350), 'flower_gazania': (2600, 500), 'dandelion_01': (2200, 450)}
used = {}
for e in pl:
    if e.instance_collection: used.setdefault(e.instance_collection.name, []).append(e)
PARTS, INST, bone = {}, [], 0
for cn, es in sorted(used.items()):
    asset = next(a for a in ASSETS if cn.startswith(a + '_')); parts = []
    objs = [o for o in C[cn].objects if o.type == 'MESH']; near, far = BUD[asset]; L0 = []; L1 = []
    for o in objs:
        base = o.name.split('.0')[0]; m = re.match(r'(.*)_LOD(\d)$', base); share = len(o.data.polygons) / sum(len(q.data.polygons) for q in objs); src = o; low = o
        if m and int(m[2]) < 3:
            alt = lib(asset, [m[1] + '_LOD3', m[1] + '_LOD2']); low = alt.get(m[1] + '_LOD3') or alt.get(m[1] + '_LOD2') or o; low.parent = None; low.matrix_world = o.matrix_world.copy()
        if 'pebbles' in base or 'dirt' in base: a0, a1 = lod(o, 7000), lod(o, 900)
        else: a0, a1 = lod(o, max(300, near * share)), lod(low, max(120, far * share))
        mat = o.data.materials[0].name.split('.0')[0]; L0.append((mat, a0)); L1.append((mat, a1))
    whole = join([a for _, a in L0]); tree = bvh(whole['p'], whole['idx']); size = float(np.linalg.norm(whole['p'].max(0) - whole['p'].min(0))); card = asset in ('fern_02',)
    for l, LL in enumerate((L0, L1)):
        for j, (mat, a) in enumerate(LL):
            leafy = 'pot' != mat[-3:] and 'clay' not in mat and 'bark' not in mat; ao = occlusion(a['p'], a['n'], tree, size * .45, 16 if l else 20, leafy, size * .004); h = np.clip(a['p'][:, 2] / max(.05, whole['p'][:, 2].max()), 0, 1); r = np.linalg.norm(a['p'][:, :2], axis=1) / size
            a['c'] = np.stack([ao * (1 if not card else .5) + (.5 if card else 0), h, np.clip(r * 2, 0, 1), np.zeros(len(h))], 1).astype(np.float32); nm = f'{cn}|{j}|{l}'; K.mesh(nm, a, mat=mat)
        parts.append([f'{cn}|{j}|{l}' for j in range(len(LL))])
    PARTS[cn] = parts; say(cn, len(es), [sum(len(a['idx']) // 3 for _, a in q) for q in (L0, L1)])
    for e in es: M = np.array(e.matrix_world)[:3]; INST.append((cn, M))
names = sorted(PARTS); K.index['plants'] = [dict(name=n, lod=PARTS[n]) for n in names]; INST.sort(key=lambda t: names.index(t[0]))
K.index['inst'] = dict(kind=K.put(np.array([names.index(n) for n, _ in INST], np.uint16)), m=K.put(np.array([m for _, m in INST], np.float32)), n=len(INST)); say('instances', len(INST))
# ---- blooms
FM = flower.materials(); tb0, el0 = flower.tube, flower.ellipsoid; ids = {'petal': 0, 'anther': 1, 'filament': 2, 'heart': 3}
VAR = [tuple(v) for v in S['var']] + [(31, -.55)]; BL = []
def bloom(i, sd, op, det, coarse):
    """coarse 0..2: how plainly the small parts are made. The petals' shapes don't depend on the detail."""
    n = [0, 0]
    def some(j, every, f, *a):      # (for far away: one in so many)
        n[j] += 1; return f(*a) if coarse < 3 or n[j] % every == 1 else ([], [])
    flower.tube = lambda p, r, seg=12, cap=True: some(0, 40, tb0, p if coarse == 0 else [p[0], p[len(p) // 2], p[-1]], r if not hasattr(r, '__len__') or coarse == 0 else [r[0], r[len(r) // 2], r[-1]], (5, 3, 3, 3)[coarse], False)
    flower.ellipsoid = lambda c, r, nu=32, nv=20, rot=None: some(1, 7, el0, c, r if coarse < 3 or nu >= 30 else [q * 2.3 for q in r], (8, 5, 4, 3)[coarse] if nu < 30 else (24, 12, 8, 6)[coarse], (6, 3, 2, 2)[coarse] if nu < 30 else (12, 7, 4, 3)[coarse], rot)
    c = flower.bloom(f'b{i}{coarse}', FM, sd, op, coll(f'b{i}_{coarse}'), 1.0)       # (built whole, then its petals thinned by rows)
    out = []; bpy.context.view_layer.update()
    for o in sorted(c.objects, key=lambda o: o.name):
        for md in list(o.modifiers): o.modifiers.remove(md)
        mat = o.data.materials[0].name.split('.0')[0]
        if mat == 'petal':
            me = o.data; q = 73; V = np.array([v.co for v in me.vertices]).reshape(111, q, 3); si = np.unique(np.round(np.linspace(0, 110, det[0] + 1)).astype(int)); sj = np.unique(np.round(np.linspace(0, 72, det[1] + 1)).astype(int)); G = V[np.ix_(si, sj)]; M = np.array(o.matrix_world); du = np.gradient(V, axis=0); dv = np.gradient(V, axis=1); N = np.cross(dv, du); N /= np.linalg.norm(N, axis=2, keepdims=True) + 1e-12; N[0] = N[2]; N[-1] = N[-3]; N = N[np.ix_(si, sj)]
            P = G.reshape(-1, 3) @ M[:3, :3].T + M[:3, 3]; N = N.reshape(-1, 3) @ M[:3, :3].T; N /= np.linalg.norm(N, axis=1, keepdims=True); nu, nv = len(si), len(sj); a, b = np.meshgrid(np.arange(nu - 1), np.arange(nv - 1), indexing='ij'); a = (a * nv + b).ravel(); idx = np.stack([a, a + 1, a + nv + 1, a, a + nv + 1, a + nv], 1).ravel(); U = np.stack(np.meshgrid(si / 110, sj / 72, indexing='ij'), 2).reshape(-1, 2); k = random.Random(o.name[2:]).random(); g = dict(p=P.astype(np.float32), n=N.astype(np.float32), uv=U.astype(np.float32), idx=idx.astype(np.uint32))
        else: g = arrays(o, None, o.matrix_world); k = 0; g['uv'] = np.zeros_like(g['uv'])
        g['c'] = np.tile(np.array([[1, k, 0, ids[mat] / 255]], np.float32), (len(g['p']), 1)); out.append(g)
    flower.tube, flower.ellipsoid = tb0, el0; return join(out)
def stand(tree, bx, by, head, pitch, legs, lift=.1):
    """film.Stage.settle, in the bloom's own frame"""
    Zb = Vector((0, 0, 1)); Xb = Vector((math.cos(head), math.sin(head), 0)); Xb = (Xb - Zb * math.tan(pitch)).normalized(); Yb = Zb.cross(Xb).normalized(); Zb = Xb.cross(Yb); R = Matrix((Xb, Yb, Zb)).transposed(); base = Vector((bx, by, 0)) * MM; need = []; down = lambda p: tree.ray_cast(p + Zb * .05, -Zb, .12)[0]
    for i in range(9):
        for j in range(7):
            x, y = -13 + i * 2.6, -3 + j; p = base + R @ (Vector((x, y, 0)) * MM); h = down(p)
            if h: need.append((h - p).dot(Zb) / MM + 3.6 * math.sqrt(max(.05, 1 - (y / 4.4) ** 2)) + (1.6 if x < -10 else 0))
    org = base + Zb * (float(np.quantile(need, .75)) + lift) * MM; feet = {}
    for L, F in legs.items(): p = org + R @ (Vector((F[0], F[1], 0)) * MM); h = down(p); z = (h - p).dot(Zb) / MM if h else -7.5; feet[L] = list(p + Zb * max(-9.3, min(-3.6, z)) * MM)
    return dict(org=list(org), R=[list(r) for r in R], feet=feet)
def hit(T, o, d):       # nearest hit along o + t d, t in 0..1
    e1, e2 = T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]; h = np.cross(d, e2); a = (e1 * h).sum(1); ok = np.abs(a) > 1e-14; f = np.where(ok, 1 / np.where(ok, a, 1), 0); s = o - T[:, 0]; u = f * (s * h).sum(1); q = np.cross(s, e1); v = f * (q @ d); t = f * (e2 * q).sum(1); k = ok & (u >= 0) & (v >= 0) & (u + v <= 1) & (t > 0) & (t < 1); return t[k].min() if k.any() else 1.0
def level(p, m):
    """Tips the bee forward where it stands until its tail clears the petals."""
    I = m['idx'].reshape(-1, 3); T = m['p'][I[m['c'][I[:, 0], 3] < .5 / 255]].astype(float); R0, o0 = np.array(p['R']), np.array(p['org']); best = -1
    for a in np.arange(0, .66, .05):
        c, s = np.cos(a), np.sin(a); R = R0 @ np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]]); f = np.array([3e-3, 0, 0]); o = o0 + R0 @ f - R @ f + R0[:, 2] * .001 * a * 1.5; W = lambda x: o + R @ np.array(x) * .001; g = 1.0
        for y, z in ((0, 0), (3.4, 0), (-3.4, 0), (0, 3), (0, -3.2)): A = W((-2, y, 2 + z)); B = W((-19.5, y * .5, -.6 + z * .5)); g = min(g, hit(T, A, B - A))
        if g > best + .02: best = g; p['R'], p['org'] = R.tolist(), o.tolist()
        if g >= 1: break
    p['clear'] = round(float(best), 2)
legs = {k: v[3] for k, v in S['legs'].items()}
for i, (sd, op) in enumerate(VAR):
    L = [bloom(i, sd, op, d, k) for k, d in enumerate(((44, 28), (16, 12), (6, 5), (5, 3)))]; full = L[0]; tree = bvh(full['p'], full['idx']); pet = full['c'][:, 3] < .5 / 255; info = dict(lod=[])
    for k, m in enumerate(L):
        two = m['c'][:, 3] < .5 / 255; ao = np.empty(len(m['p']), np.float32); ao[two] = 0; f = occlusion(m['p'], m['n'], tree, .03, 24, False, .0002); g = occlusion(m['p'][two], -m['n'][two], tree, .03, 24, False, .0002); m['c'][:, 0] = f; m['c'][two, 2] = g; K.mesh(f'bloom{i}|{k}', m, mat='bloom'); info['lod'].append(f'bloom{i}|{k}')
    if op > 0:
        info['land'] = []; I = full['idx'].reshape(-1, 3); fil = full['c'][I[:, 0], 3] * 255; surf = bvh(full['p'], I[np.abs(fil - 2) > .5].ravel())
        for a in range(12): th = a * math.pi / 6; info['land'].append(stand(surf, 6.7 * math.cos(th), 6.7 * math.sin(th), th + math.pi, .05, legs)); level(info['land'][-1], L[2])
        # dew on the petals, and pollen fallen from the heart
        r = random.Random(12 + i); PI = I[fil < .5]; pt = bvh(full['p'], PI.ravel()); PV = full['p']; A = np.linalg.norm(np.cross(PV[PI[:, 1]] - PV[PI[:, 0]], PV[PI[:, 2]] - PV[PI[:, 0]]), axis=1); cum = np.cumsum(A); dew = []; tries = 0
        while len(dew) < 170 and tries < 20000:
            tries += 1; f = PI[int(np.searchsorted(cum, r.random() * cum[-1]))]; w = np.array([r.random() + .01 for _ in range(3)]); w /= w.sum(); q = Vector((PV[f] * w[:, None]).sum(0)); n = Vector(np.cross(PV[f[1]] - PV[f[0]], PV[f[2]] - PV[f[0]])).normalized(); n = n if n.z > 0 else -n
            if n.z < .35: continue
            h = pt.ray_cast(q + n * .012, -n, .02)
            if not h[0] or (h[0] - q).length > .0012: continue
            s = min(1.0, .20 * (1 - r.random()) ** -.55); c = h[0] + n * s * .62 * MM
            if any((c - Vector(d[:3])).length < (s + d[6]) * 1.05 * MM for d in dew): continue
            dew.append([*c, *n, s])
        spill = []
        for _ in range(1500):
            d = (r.expovariate(1 / 6.5) + 5) * MM; a = r.uniform(0, 6.283); h = pt.ray_cast(Vector((math.cos(a) * d, math.sin(a) * d, .04)), Vector((0, 0, -1)), .08)
            if h[0]: spill.append([*(h[0] + Vector((0, 0, .00004))), r.uniform(.045, .08) * MM])
        info['dew'] = K.put(np.array(dew, np.float32)); info['spill'] = K.put(np.array(spill, np.float32))
    BL.append(info); say('bloom', i, [len(m['idx']) // 3 for m in L])
K.index['blooms'] = BL
# where the blooms stand: the film's own first (its seeds become the nearest variant), then the extra ones
Lm = lambda M: [list(r) for r in M][:3]; ST = [dict(v=0, M=S['hero'][:3], land=1)]; stems = [[Vector(v.co) for v in bpy.data.objects['stem'].evaluated_get(dg).data.vertices]]
NB = ((-.135, .17, .955, -.35, -.25, .85, 5), (.17, .30, 1.0, .30, -.45, 1.0, 8), (-.30, .46, 1.07, -.1, -.5, 1.0, 9), (.045, .52, .90, .2, -.3, .7, 14), (-.52, .30, .93, -.3, -.4, .9, 17), (.36, .62, .93, .4, -.3, .9, 19), (-.18, .85, 1.12, 0, -.4, .8, 23), (-.8, 1.2, 1.0, .2, -.4, 1, 27), (.38, 1.5, .98, .3, -.4, 1, 33), (-.45, 2.1, 1.1, .3, -.3, 1, 35), (.42, 3.1, .95, .4, -.2, .9, 41))
vmap = {5: 2, 8: 1, 9: 0, 14: 2, 17: 3, 19: 3, 23: 2, 27: 1, 33: 0, 35: 1, 41: 4}
for x, y, z, nx, ny, op, sd in NB: n = Vector((nx, ny, 1)).normalized(); ST.append(dict(v=vmap[sd], M=Lm(Matrix.Translation((x, y, z)) @ frame(n, Vector((0, 1, 0))).to_4x4()), land=1))
for k, (x, y, z) in enumerate(((.085, .10, .985), (-.075, .24, 1.06), (.25, .2, .90))): n = Vector((.2 - k * .2, -.3, 1)).normalized(); ST.append(dict(v=5, M=Lm(Matrix.Translation((x, y, z)) @ frame(n, Vector((0, 1, 0))).to_4x4() @ Matrix.Scale(.55, 4)), land=0))
for s in S['spots']: ST.append(dict(v=s['v'], M=s['M'][:3], land=1))
K.index['stand'] = ST
for k in range(len(S['spots'])): d = bpy.data.objects['xs%d' % k].modifiers.new('d', 'DECIMATE'); d.ratio = .3
bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get()
so = [bpy.data.objects['stem']] + [bpy.data.objects['sn%d' % k] for k in range(11)] + [bpy.data.objects['sb%d' % k] for k in range(3)] + [bpy.data.objects['xs%d' % k] for k in range(len(S['spots']))]; ms = []
for k, o in enumerate(so):
    a = arrays(o, dg, o.matrix_world); z = a['p'][:, 2]; a['uv'] = np.stack([np.clip((z - .1) / (z.max() - .1), 0, 1), np.full(len(z), k, np.float32)], 1).astype(np.float32); ms.append(a)
K.mesh('stems', join(ms), mat='stem'); say('stems', len(ms))
K.index['film'] = dict(cam=S['cam'], stand=S['stand'], sun=S['sun']); os.makedirs(PUB, exist_ok=True); K.save(os.path.join(PUB, 'garden.bin.gz')); say('done')
