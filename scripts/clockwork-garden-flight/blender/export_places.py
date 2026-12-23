"""work/stage.blend + work/places.pickle → public/places.bin.gz: the pool, the grotto, the benches and the wild end; their flowers with every place a bee can stand on them;
the creatures; the hidden wheels; and a plain set of triangles for the bee to bump into. Fetched by the page once the rest is running.
Things grown in code carry their colour and surface on their points: uv = (kind + roughness, height or way of moving), c = (√colour, openness)."""
import bpy, sys, os, json, math, random, pickle, time
HERE = os.path.dirname(os.path.abspath(__file__)); FILM = os.path.join(HERE, '..', '..', 'clockwork-garden-photoreal', 'src'); WORK = os.path.join(HERE, '..', 'work'); PUB = os.path.join(HERE, '..', 'public'); sys.path[:0] = [FILM, HERE]
import numpy as np
from mathutils import Vector, Matrix
from pack import *; from lib import *; import organic, fauna, places
from organic import perch, LEAF, FILM as FILM_
T0 = time.time(); say = lambda *a: print('[%.0fs]' % (time.time() - T0), *a, flush=True)
bpy.ops.wm.open_mainfile(filepath=os.path.join(WORK, 'stage.blend')); D = pickle.load(open(os.path.join(WORK, 'places.pickle'), 'rb')); S = json.load(open(os.path.join(WORK, 'stage.json'))); K = Pack(); C = bpy.data.collections; legs = {k: v[3] for k, v in S['legs'].items()}; L34 = lambda M: [list(r) for r in M][:3]
class sk_:      # (what perch wants of a Skin)
    def __init__(s, V, F): s.V, s.F = V.tolist(), F.tolist()
def painted(V, C_, P, F, tris=None):
    """→ arrays p n col par idx, thinned to about so many triangles"""
    me = bpy.data.meshes.new('t'); me.vertices.add(len(V)); me.vertices.foreach_set('co', V.ravel()); me.loops.add(len(F) * 3); me.loops.foreach_set('vertex_index', F.ravel().astype(np.int32)); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start', np.arange(len(F), dtype=np.int32) * 3); me.update(calc_edges=True); me.validate(); me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), bool))
    a = me.attributes.new('Col', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.c_[C_, np.ones(len(V))].astype(np.float32).ravel()); b = me.attributes.new('Par', 'FLOAT_VECTOR', 'POINT'); b.data.foreach_set('vector', P.ravel()); o = bpy.data.objects.new('t', me); bpy.context.scene.collection.objects.link(o)
    if tris and len(F) > tris * 1.1: d = o.modifiers.new('d', 'DECIMATE'); d.ratio = tris / len(F)
    bpy.context.view_layer.update(); e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); m = e.to_mesh(); m.calc_loop_triangles(); n = len(m.vertices); g = lambda q, k, w: (lambda x: (q.foreach_get(k, x), x.reshape(-1, w))[1])(np.empty(n * w, np.float32)); r = dict(p=g(m.vertices, 'co', 3), n=g(m.vertex_normals, 'vector', 3), col=g(m.attributes['Col'].data, 'color', 4)[:, :3], par=g(m.attributes['Par'].data, 'vector', 3)); i = np.empty(len(m.loop_triangles) * 3, np.int32); m.loop_triangles.foreach_get('vertices', i); e.to_mesh_clear(); bpy.data.objects.remove(o); bpy.data.meshes.remove(me)
    t = i.reshape(-1, 3); ar = np.linalg.norm(np.cross(r['p'][t[:, 1]] - r['p'][t[:, 0]], r['p'][t[:, 2]] - r['p'][t[:, 0]]), axis=1); t = t[ar > 1e-14]; use, inv = np.unique(t, return_inverse=True); r = {k: v[use] for k, v in r.items()}; r['idx'] = inv.reshape(-1).astype(np.uint32); return r
def skin(name, a, tree, dist, rays, h=None, order=False):
    leafy = np.isin(np.round(a['par'][:, 0]), (LEAF, FILM_)); ao = np.empty(len(a['p']), np.float32)
    for two in (False, True): k = leafy == two; ao[k] = occlusion(a['p'][k], a['n'][k], tree, dist, rays, two, dist * .006) if k.any() else 0
    kind = np.round(a['par'][:, 0]); m = dict(p=a['p'], n=a['n'], idx=a['idx'], uv=np.stack([kind + np.clip(a['par'][:, 1], .02, .98), h if h is not None else a['par'][:, 2]], 1).astype(np.float32), c=np.c_[np.sqrt(np.clip(a['col'], 0, 1)), ao].astype(np.float32)); K.mesh(name, m, mat='skin'); return m
# ---- things grown: near and far
BUD = dict(banana=(9000, 1500), banana2=(9000, 1500), birdbox=(9e9, 400), bolete=(3200, 500), bonnet=(3600, 600), cactus=(6500, 900), cog=(9e9, 300), cogs=(15000, 1500), cogs2=(11000, 1100), fallen=(3400, 900), fallen2=(4200, 1100), foxglove=(26000, 2800), hive=(9e9, 3500), ivy_floor=(7000, 1500), ivy_hang=(7500, 1500), ivy_hang2=(5600, 1100), ivy_wall=(8200, 1300), ivy_wall2=(9200, 1500), lavender=(17000, 2400), lavender2=(14000, 2000), lemontree=(24000, 4500), lily=(9e9, 1000), nest=(28000, 1500), orchid=(13000, 1600), pad=(9e9, 600), pinnate=(9e9, 200), poppy=(9000, 1200), reeds=(9e9, 500), sash=(9e9, 300), sunflower=(24000, 3400), twine=(9000, 800), wisteria=(9500, 1700))
RIGID = ('birdbox', 'cog', 'cogs', 'hive', 'sash', 'twine', 'cactus', 'nest', 'bolete', 'bonnet', 'fallen', 'pad', 'lily'); HANG = ('wisteria', 'ivy_hang'); base = lambda n: n if n in BUD else n.rstrip('0123456789')
PL = [e for e in C['places'].objects if e.instance_collection]; count = {}
for e in PL: count[e.instance_collection.name] = count.get(e.instance_collection.name, 0) + 1
plants, INST, FL, hard = [], [], [], []       # kinds; (kind, matrix); flowers; what can be bumped into
kinds = {}
for n, k in D['kinds'].items():
    if n in ('web', 'pollen_fill') or (count.get('k_' + n, 0) == 0): continue
    b = base(n); near, far = BUD[b]; V, F = k['V'], k['F']; size = float(np.linalg.norm(V.max(0) - V.min(0))); tree = BVHTree.FromPolygons(V.tolist(), F.tolist()); rigid = b.startswith(RIGID); hang = b.startswith(HANG); top = float(np.abs(V[:, 2]).max()); lods = []
    for l, t in enumerate((near, far)): a = painted(V, k['C'], k['P'], F, t); h = np.zeros(len(a['p']), np.float32) if rigid else np.clip(np.abs(a['p'][:, 2]) / top, 0, 1); m = skin(f'k_{n}|0|{l}', a, tree, size * (.22 if size > .5 else .35), 18 if l == 0 else 12, h); lods.append([f'k_{n}|0|{l}'])
    kinds[n] = len(plants); plants.append(dict(name='k_' + n, lod=lods, skin=1, rigid=int(rigid), hang=int(hang), spots=[]))
    for q in k['spots']:
        if not isinstance(q, dict): continue
        pose = lambda q, p=None: perch(tree, p or q['p'], q['n'], q['x'], legs, hold=.013); A = q.get('any') or [q]; s = dict(sp=q['sp'], poses=[pose(w) for w in A])
        if 'to' in q: s['to'] = pose(q, q['to'])
        if q.get('cling'): s['cling'] = 1
        plants[-1]['spots'].append(s)
    say(n, count['k_' + n], len(F), [K.index['mesh'][x[0]]['ni'] // 3 for x in lods], 'spots', len(plants[-1]['spots']))
# the hive takes deliveries on its landing board
hv = D['kinds']['hive']; t = BVHTree.FromPolygons(hv['V'].tolist(), hv['F'].tolist()); plants[kinds['hive']]['spots'] = [dict(sp='hive', poses=[perch(t, Vector((x, -.046, -.1425)), (0, 0, 1), (-x * 2, 1, 0), legs) for x in (0, -.05, .05)])]
f = D['kinds']['pollen_fill']; w = dict(p=f['V'], n=np.zeros_like(f['V']), col=f['C'], par=f['P'], idx=f['F'].reshape(-1)); tri = f['V'][f['F']]; nn = np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]); [np.add.at(w['n'], f['F'][:, i], nn) for i in range(3)]; w['n'] /= np.linalg.norm(w['n'], axis=1, keepdims=True) + 1e-12; w['n'] *= -np.sign(w['n'][:, 1:2] + 1e-9); skin('pollen_fill', w, t, .02, 16); K.index['cells'] = len(places.hive_cells())
# ---- scans: as they are, near and far
SKIP = ('vintage_pocket_watch_glass',); GLASS = ('vintage_oil_lamp_glass', 'magnifying_glass_01_lense'); TX = {'vintage_pocket_watch_hands': 'vintage_pocket_watch', 'cheiridopsis_succulent_flower': 'cheiridopsis_succulent', 'brass_goblets_01': 'brass_goblet_01', 'brass_goblets_02': 'brass_goblet_02', 'brass_goblets_03': 'brass_goblet_03'}; PB = dict(rock_moss=(6500, 900), stone_01=(420, 90), bark_debris=(1400, 250), dead_tree=(12000, 1600), tree_stump=(7000, 900), dry_branches=(3000, 700), wicker=(9000, 1200), radio=(9e9, 1500), vintage=(9e9, 900), watering=(9e9, 1200), lemon=(900, 160), planter=(2200, 360), cheiri=(7000, 900), garden_gloves=(5000, 500), small_oil=(7000, 700), wooden_table=(9e9, 196), wooden_bookshelf=(9e9, 1500)); glass = []; used = sorted(c for c in count if not c.startswith('k_'))
def split(o):
    """An object's points per material"""
    q = bpy.data.objects.new('tmp', o.data.copy()); bpy.context.scene.collection.objects.link(q)
    for md in o.modifiers:
        if md.type == 'SUBSURF': s = q.modifiers.new('s', 'SUBSURF'); s.levels = 1
    bpy.context.view_layer.update(); return q
def cut(o, tris, mats=None):
    q = split(o); a0 = arrays(q); t = len(a0['idx']) // 3
    if t > tris * 1.15: d = q.modifiers.new('d', 'DECIMATE'); d.ratio = tris / t; bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get(); e = q.evaluated_get(dg); me = e.to_mesh(); me.calc_loop_triangles(); mi = np.empty(len(me.loop_triangles), np.int32); me.loop_triangles.foreach_get('material_index', mi); tp = np.empty(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get('vertices', tp); co = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', co); cen = co.reshape(-1, 3)[tp.reshape(-1, 3)].mean(1); e.to_mesh_clear(); a = arrays(q); names = [m.name.split('.0')[0] if m else '' for m in o.data.materials] or ['']; M = np.array(o.matrix_basis); out = {}
    if len(set(names)) > 1:       # which material each remaining triangle has: by where its middle is
        c2 = a['p'][a['idx'].reshape(-1, 3)].mean(1); from mathutils.kdtree import KDTree; kt = KDTree(len(cen)); [kt.insert(v, i) for i, v in enumerate(cen.tolist())]; kt.balance(); mt = np.array([mi[kt.find(v)[1]] for v in c2.tolist()])
    else: mt = np.zeros(len(a['idx']) // 3, int)
    bpy.data.objects.remove(q); a['p'] = (a['p'] @ M[:3, :3].T + M[:3, 3]).astype(np.float32); a['n'] = (a['n'] @ np.linalg.inv(M[:3, :3])).astype(np.float32); a['n'] /= np.linalg.norm(a['n'], axis=1, keepdims=True) + 1e-9
    for i in set(mt.tolist()): t = a['idx'].reshape(-1, 3)[mt == i]; use, inv = np.unique(t, return_inverse=True); nm = names[min(i, len(names) - 1)]; r = dict(p=a['p'][use], n=a['n'][use], uv=a['uv'][use], idx=inv.reshape(-1).astype(np.uint32)); out[nm] = join([out[nm], r]) if nm in out else r
    return out
low = {}; pk = {}
for cn in used:
    objs = [o for o in C[cn].objects if o.type == 'MESH']; bud = next((v for k, v in PB.items() if cn.startswith(k)), (6000, 900)); tot = sum(len(o.data.polygons) for o in objs); lods = []; tree = None
    for l, t in enumerate(bud):
        P_ = {}
        for o in objs:
            for m, a in cut(o, max(60, t * len(o.data.polygons) / tot)).items(): P_[m] = join([P_[m], a]) if m in P_ else a
        if l == 0: w = join(list(P_.values())); tree = bvh(w['p'], w['idx']); size = float(np.linalg.norm(w['p'].max(0) - w['p'].min(0)))
        names = []
        for j, (m, a) in enumerate(P_.items()):
            if m in SKIP: continue
            if m in GLASS:
                if l == 0: glass.append((cn, a))
                continue
            ao = occlusion(a['p'], a['n'], tree, size * .45, 16 if l else 20, False, size * .003); a['c'] = np.stack([ao, np.zeros(len(ao)), np.zeros(len(ao)), np.zeros(len(ao))], 1).astype(np.float32); nm = f'{cn}|{j}|{l}'; K.mesh(nm, a, mat=TX.get(m, m)); names.append(nm)
        lods.append(names); low[cn] = join([a for m, a in P_.items() if m not in SKIP + GLASS])
    pk[cn] = len(plants); plants.append(dict(name=cn, lod=lods, rigid=1, spots=[])); say(cn, count[cn], [sum(K.index['mesh'][x]['ni'] for x in q) // 3 for q in lods])
fi = 0
for e in PL:
    n = e.instance_collection.name; M = e.matrix_world
    if n == 'k_web': continue
    if n.startswith('k_'):
        k = kinds[n[2:]]
        if n == 'k_cog': continue        # (the page turns these itself)
        if 'flower' in e or n == 'k_hive': FL.append(dict(k=k, M=L34(M), hang=plants[k]['hang'])); continue
    else: k = pk[n]
    INST.append((k, np.array(M)[:3]))
INST.sort(key=lambda t: t[0]); K.index['plants'] = plants; K.index['inst'] = dict(kind=K.put(np.array([k for k, _ in INST], np.uint16)), m=K.put(np.array([m for _, m in INST], np.float32)), n=len(INST)); K.index['flowers'] = FL; say('instances', len(INST), 'flowers', len(FL))
# ---- what is there only once
dg = bpy.context.evaluated_depsgraph_get(); O = bpy.data.objects; world = lambda ns: join([arrays(O[n], dg, O[n].matrix_world) for n in ns]); SO = {}
for name, ns, mat in (('p_iron', ['p_iron'], 'iron'), ('p_brick', ['p_brick'], 'brick'), ('p_stone', ['p_stone'], 'stone'), ('silt', ['pool_floor'], 'silt'), ('p_soil', [o.name for o in C['places'].objects if o.name.startswith('pot_soil')], 'soil'), ('bark', ['log'], 'bark')): a = world(ns); SO[name] = a; K.mesh(name, a, mat=mat)
K.mesh('pool', world(['water_pool']), mat='water'); K.mesh('rill', world(['water_rill']), mat='water'); a = world(['pages']); a['c'] = np.tile(np.array([[1, 0, 0, 0]], np.float32), (len(a['p']), 1)); K.mesh('pages|0|0', a, mat='pages'); 
def raw(o): me = o.data; me.calc_loop_triangles(); g = lambda k, w: (lambda x: (me.attributes[k].data.foreach_get('color' if k == 'Col' else 'vector', x), x.reshape(-1, w))[1])(np.empty(len(me.vertices) * w, np.float32)); v = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', v); f = np.empty(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get('vertices', f); return v.reshape(-1, 3), g('Col', 4)[:, :3], g('Par', 3), f.reshape(-1, 3)
Q = [raw(O[n]) for n in ('trunk', 'trunk.001')]; V = np.concatenate([q[0] for q in Q]); F = np.concatenate([Q[0][3], Q[1][3] + len(Q[0][0])]); skin('trunk', painted(V, np.concatenate([q[1] for q in Q]), np.concatenate([q[2] for q in Q]), F), BVHTree.FromPolygons(V.tolist(), F.tolist()), .1, 12, np.zeros(len(V), np.float32)); SO['trunk'] = dict(p=V, idx=F.reshape(-1))
g = []
for cn, a in glass:
    for e in PL:
        if e.instance_collection.name == cn: M = np.array(e.matrix_world); q = dict(a); q['p'] = (a['p'] @ M[:3, :3].T + M[:3, 3]).astype(np.float32); q['n'] = a['n'] @ np.linalg.inv(M[:3, :3]); q['n'] = (q['n'] / np.linalg.norm(q['n'], axis=1, keepdims=True)).astype(np.float32); g.append(q)
K.mesh('glass', join(g), mat='glass')
# the web, as threads and drops: ends, ways and thicknesses, which the page draws no thinner than it can show
class Rec:
    T, B = [], []
    def tube(s, P, r, *a, **k): s.T += [(tuple(P[i]), tuple(P[i + 1]), r) for i in range(len(P) - 1)]
    def ball(s, c, r, *a, **k): s.B.append((tuple(c), r[0]))
keep = places.Skin; places.Skin = Rec; q = places.web(); places.Skin = keep; WM = np.array(Matrix(D['web'])); tr = lambda p: WM[:3, :3] @ np.array(p) + WM[:3, 3]; K.index['web'] = dict(t=K.put(np.array([[*tr(a), *tr(b), r] for a, b, r in q.T], np.float32)), b=K.put(np.array([[*tr(c), r] for c, r in q.B], np.float32)), at=tr((0, 0, 0)).tolist(), n=(WM[:3, 1]).tolist(), R=.27)
say('web', len(q.T), len(q.B))
# ---- the creatures, facing +X, each moved by the page as its points say
BE = [(n, (lambda k=k: fauna.butterfly(k, .03, k + 1)), 11500, 2300) for k, n in enumerate(fauna.KINDS)] + [(f'dragonfly{k}', (lambda k=k: fauna.dragonfly(k + 1)), 9e9, 1800) for k in range(3)] + [(f'fish{k}', (lambda k=k: fauna.fish(k + 1, hue=k)), 9e9, 700) for k in range(3)] + [('frog', fauna.frog, 9000, 1700), ('snail', fauna.snail, 8500, 1500), ('ladybird', fauna.ladybird, 6000, 700), ('beetle', fauna.beetle, 6000, 800), ('ant', fauna.ant, 1600, 260), ('spider', fauna.spider, 9000, 1300), ('robin', fauna.robin, 32000, 5500), ('robinwing', fauna.robin_wings, 9e9, 1200)]; BI = {}
for n, fn, near, far in BE:
    s = fn(); s = s[0] if isinstance(s, tuple) else s; V, Cc, P_ = (np.array(x, np.float32).reshape(-1, 3) for x in (s.V, s.C, s.P)); F = np.array([t for f in s.F for t in ([f] if len(f) == 3 else [(f[0], f[i], f[i + 1]) for i in range(1, len(f) - 1)])], np.uint32); tree = BVHTree.FromPolygons(V.tolist(), F.tolist()); size = float(np.linalg.norm(V.max(0) - V.min(0))); ls = []
    for l, t in enumerate((near, far)): a = painted(V, Cc, P_, F, t); skin(f'b_{n}|{l}', a, tree, size * .25, 14 if l == 0 else 10); ls.append(K.index['mesh'][f'b_{n}|{l}']['ni'] // 3)
    hips = {}
    for i in range(1, 7): k = np.floor(P_[:, 2]) == i; hips[i] = V[k & (P_[:, 2] % 1 < .12)].mean(0).tolist() if (k & (P_[:, 2] % 1 < .12)).any() else None
    k = np.floor(P_[:, 2]) == 9; BI[n] = dict(size=size, lo=V.min(0).tolist(), hi=V.max(0).tolist(), hips=hips, head=V[k & (P_[:, 2] % 1 < .2)].mean(0).tolist() if (k & (P_[:, 2] % 1 < .2)).any() else [0, 0, 0]); say(n, len(F), ls)
K.index['beasts'] = BI
# ---- to bump into: one plain skin of everything hard
def thin(p, idx, tris):
    if len(idx) // 3 <= tris * 1.1: return p, idx
    a = painted(p.astype(np.float32), np.zeros((len(p), 3), np.float32), np.zeros((len(p), 3), np.float32), idx.reshape(-1, 3), tris); return a['p'], a['idx']
HB = dict(rock_moss=1100, stone_01=40, bark_debris=60, dead_tree=900, tree_stump=300, dry_branches=300, wicker=700, lemon=40, planter=320, cheiri=120, garden_gloves=150, watering=1300, wooden_bucket=900, wooden_crate=700, wooden_bookshelf=900, vintage_radio=250, binder=200, potted=250); T = []; NOT = ('trowel', 'pliers', 'screw', 'vintage_pocket', 'magnify', 'bark_debris', 'dry_branches')
for cn in used:
    if cn.startswith(NOT): continue
    a = low[cn]; src = [o for o in C[cn].objects if o.type == 'MESH']; t = next((v for k, v in HB.items() if cn.startswith(k)), 300); w = join([dict(p=x['p'], idx=x['idx']) for o in src for x in cut(o, max(30, t * len(o.data.polygons) / sum(len(q.data.polygons) for q in src))).values()])
    for e in PL:
        if e.instance_collection.name == cn: M = np.array(e.matrix_world); q = w['p'] @ M[:3, :3].T + M[:3, 3]; T.append(q[w['idx'].reshape(-1, 3)])
    say('  hard', cn, len(w['idx']) // 3 * count[cn])
for n, t in (('birdbox', 960), ('hive', 2200), ('sash', 200), ('cactus0', 200), ('cactus1', 300), ('cactus2', 200), ('banana', 0)):
    if not t: continue
    k = D['kinds'][n]; p, i = thin(k['V'], k['F'].reshape(-1), t)
    for e in PL:
        if e.instance_collection.name == 'k_' + n: M = np.array(e.matrix_world); T.append((p @ M[:3, :3].T + M[:3, 3])[i.reshape(-1, 3)])
for n, t in (('p_brick', 13000), ('p_stone', 9e9), ('p_iron', 9e9), ('bark', 2600), ('trunk', 500)): p, i = thin(SO[n]['p'], SO[n]['idx'], t); T.append(p[i.reshape(-1, 3)])
T = np.concatenate(T).astype(np.float32); u, inv = np.unique(np.round(T.reshape(-1, 3), 4), axis=0, return_inverse=True); K.index['hard'] = dict(p=K.places(u.astype(np.float32)), i=K.packed(inv.reshape(-1, 3).astype(np.uint32), 3)); np.save(os.path.join(WORK, 'hard.npy'), T); say('hard', len(T))
K.index.update(finds=D['finds'], crafts=D['crafts'], hive=L34(D['hive']), nest=D['nest'], log=L34(D['log']), lip=D['lip'], foot=D['foot'], pool=D['pool'], shelves=D['shelves']); K.save(os.path.join(PUB, 'places.bin.gz')); say('done')
