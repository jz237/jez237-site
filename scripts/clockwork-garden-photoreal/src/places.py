"""The far part of the house, door to end: an arch of wisteria, a lily pool, a rock grotto, a potting bench and the maker's workbench with its hive, and an end gone wild; and what is hidden in each.
build(st) adds it all to a film stage. Everything made goes through one of four doors, so that the browser's exporter can find it again: scan(), grown(), flower(), solid()."""
import bpy, math, random, os, json
from mathutils import Vector, Matrix, Euler, noise
from mathutils.bvhtree import BVHTree
from lib import *; from organic import *; import flora, fauna, house, render_setup as rs
from house import X0, X1, Y0, Y1, WALL, EAVE, RIDGE, XC, PATH, box
V3 = lambda *a: Vector(a)
class Places:
    def __init__(self, st):
        self.st = st; self.c = coll('places'); self.r = random.Random(4); self.gen, self.items, self.flowers, self.solids, self.finds, self.props = {}, [], [], {}, [], {}; self.kinds = {}
    # ---- ways in
    def load(self, asset, groups, leaves=False):
        if asset in house.LIB: return house.LIB[asset]
        out = house.load(asset, groups, 1.0, leaves); d = os.path.join(rs.ASSETS, asset, 'textures'); alt = next((f for f in os.listdir(d) if f.endswith('_tint.jpg')), None); done = set()
        for c, _ in out:
            for o in c.objects:
                for sl in o.material_slots:
                    m = sl.material
                    if not m or m.name in done or not m.node_tree: continue
                    done.add(m.name)
                    if alt:
                        for n in m.node_tree.nodes:
                            if n.type == 'TEX_IMAGE' and n.image and 'diff' in n.image.name + n.image.filepath: n.image = bpy.data.images.load(os.path.join(d, alt), check_existing=True)
                    if asset.startswith('rock_moss') or asset in ('stone_01', 'dead_tree_trunk'): mossy(m, .55 if asset.startswith('rock') else .35)
        return out
    def scan(self, asset, i, loc, yaw=0, s=1.0, tilt=(0, 0), M=None):
        col, _ = house.LIB[asset][i]; e = bpy.data.objects.new(col.name + '_p', None); e.instance_type = 'COLLECTION'; e.instance_collection = col; e.matrix_world = M or Matrix.LocRotScale(Vector(loc), Euler((tilt[0], tilt[1], yaw)), Vector((s,) * 3)); self.c.objects.link(e); self.props[col.name] = asset; return e
    def kind(self, name, fn, *a, **k):
        """A grown thing by name: made once, stood many times. The exporter calls fn again with less detail for far away."""
        if name not in self.kinds: q = fn(*a, **k); sk, sp = q if isinstance(q, tuple) else (q, []); c = bpy.data.collections.new('k_' + name); sk.obj('k_' + name, c); self.kinds[name] = (c, sk, sp); self.gen[name] = [fn.__module__ + '.' + fn.__name__, list(a), k]
        return self.kinds[name]
    def grown(self, name, loc, yaw=0, s=1.0, tilt=(0, 0), M=None, into=None):
        e = bpy.data.objects.new('k_' + name + '_i', None); e.instance_type = 'COLLECTION'; e.instance_collection = self.kinds[name][0]; e.matrix_world = M or Matrix.LocRotScale(Vector(loc), Euler((tilt[0], tilt[1], yaw)), Vector((s,) * 3)); (into or self.c).objects.link(e); return e
    def flower(self, name, loc, yaw=0, s=1.0, tilt=(0, 0), hang=0):
        e = self.grown(name, loc, yaw, s, tilt); e['flower'] = 1; self.flowers.append(dict(kind=name, M=[list(r) for r in e.matrix_world], hang=hang)); return e
    def solid(self, mat, fn, *a): b = self.solids.setdefault(mat, Build()); fn(b, 'x', *a)
    def raw(self, mat, V, F): self.solids.setdefault(mat, Build()).add('x', V, F, False)
    def find(self, key, name, p, R, gear, n=(0, 0, 1), s=1.0): self.finds.append(dict(key=key, name=name, p=list(p), r=R, gear=list(gear), n=list(n), s=s))
    # ---- helpers
    def carve(self, boxes, out=.0):
        n = 0
        for e in [o for o in self.st.pl.objects]:
            l = e.matrix_world.translation if e.instance_collection else (Vector(e.data.vertices[0].co) if e.type == 'MESH' else e.location)
            if any(x0 < l.x < x1 and y0 < l.y < y1 and l.z < z1 and not (z1 < 2.7 and e.name.startswith('basket')) for x0, x1, y0, y1, z1 in boxes): bpy.data.objects.remove(e); n += 1
        print('CARVED', n)
    def rays(self):
        """Everything placed so far as one surface to set things on."""
        bpy.context.view_layer.update(); V, F = [], []; dg = bpy.context.evaluated_depsgraph_get()
        for i in dg.object_instances:
            o = i.object
            if o.type != 'MESH' or not i.parent and o.name.split('.')[0] not in self.near_: continue
            if i.parent and i.parent.original.name not in self.c.objects: continue
            me = o.data; m = i.matrix_world.copy(); n = len(V); V += [m @ v.co for v in me.vertices]; F += [tuple(q + n for q in p.vertices) for p in me.polygons]
        return BVHTree.FromPolygons(V, F)
    near_ = ()
def mossy(mat, k):
    """Moss on whatever faces the sky, breaking up at its edge."""
    t = mat.node_tree; p = next((n for n in t.nodes if n.type == 'BSDF_PRINCIPLED'), None)
    if not p or not p.inputs['Base Color'].is_linked: return
    m = Mat.__new__(Mat); m.m, m.t = mat, t; bc = p.inputs['Base Color']; src = bc.links[0].from_socket; g = m.n('NewGeometry'); up = m.n('SeparateXYZ', {0: g.outputs['Normal']}).outputs[2]; P = g.outputs['Position']; f = m.math('ADD', up, m.math('MULTIPLY', m.math('SUBTRACT', m.noise(P, 5, 6, .65), .5), 2.4)); f = m.rng(f, k - .12, k + .30, 0, 1, True); c = m.mix(m.noise(P, 60, 4, .6), (.030, .055, .008), (.13, .17, .030)); t.links.new(m.mix(f, src, c), bc)
def block(b, m, c, s, rot=None, bev=.006, r=None):
    """A box with its edges knocked off, each corner a little out of true."""
    c = Vector(c); h = [q / 2 for q in s]; bev = min(bev, min(h) * .6); V, F = [], []; j = (lambda: r.gauss(0, bev * .35)) if r else (lambda: 0); idx = {}
    for sx in (-1, 1):
        for sy in (-1, 1):
            for sz in (-1, 1):
                k = Vector((j(), j(), j()))
                for ax in range(3): p = Vector((sx * h[0], sy * h[1], sz * h[2])) - Vector([(sx, sy, sz)[i] * (0 if i == ax else bev) for i in range(3)]); p = p + k * (1 if 1 else 0); idx[sx, sy, sz, ax] = len(V); V.append(tuple(c + (rot @ p if rot else p)))
    g = lambda *a: idx[a]; s2 = (-1, 1)
    for a in s2: F += [(g(a, -1, -1, 0), g(a, 1, -1, 0), g(a, 1, 1, 0), g(a, -1, 1, 0))[::a], (g(-1, a, -1, 1), g(1, a, -1, 1), g(1, a, 1, 1), g(-1, a, 1, 1))[::-a], (g(-1, -1, a, 2), g(1, -1, a, 2), g(1, 1, a, 2), g(-1, 1, a, 2))[::a]]
    for a in s2:
        for q in s2: F += [(g(a, q, -1, 0), g(a, q, 1, 0), g(a, q, 1, 1), g(a, q, -1, 1))[::-a * q], (g(a, -1, q, 0), g(a, 1, q, 0), g(a, 1, q, 2), g(a, -1, q, 2))[::a * q], (g(-1, a, q, 1), g(1, a, q, 1), g(1, a, q, 2), g(-1, a, q, 2))[::-a * q]]
    for x in s2:
        for y in s2:
            for z in s2: F.append((g(x, y, z, 0), g(x, y, z, 1), g(x, y, z, 2))[::x * y * z])
    b.add(m, V, F, False)
def bricks(P, x0, x1, y, z1, skip=(), z0=.10, coping=True):
    """A wall across the house, brick by brick: two skins thick, laid in stretchers."""
    r = P.r; k = 0; z = z0
    while z < z1:
        for skin in (0, 1):
            x = x0 - (.1125 if (k + skin) % 2 else 0)
            while x < x1:
                a, b = max(x, x0), min(x + .215, x1)
                if b - a > .05 and not any(s == skin and abs((a + b) / 2 - sx) < .11 and abs(z + .034 - sz) < h for sx, sz, h, s in skip) and not (z > z1 - .16 and r.random() < .06): block(P.solids.setdefault('brick', Build()), 'x', ((a + b) / 2, y + (skin - .5) * .112, z + .0325), (b - a - .001, .1025, .065), Euler((r.gauss(0, .008), r.gauss(0, .006), r.gauss(0, .008))).to_matrix(), .004, r)
                x += .225
        z += .0745; k += 1
    if coping:
        x = x0 - .02
        while x < x1: w = r.uniform(.36, .5); block(P.solids.setdefault('stone', Build()), 'x', (min(x + w / 2, x1 - .1), y, z + .02), (w - .006, .30, .05), Euler((r.gauss(0, .01), r.gauss(0, .01), 0)).to_matrix(), .008, r); x += w
    box(P.solids.setdefault('stone', Build()), 'x', ((x0 + x1) / 2, y, (z0 + z) / 2 - .06), (x1 - x0 - .01, .006, z - z0 - .12)); return z
# ---- the pieces nobody scanned -------------------------------------------------------------------------------------
wood = lambda a=(.22, .15, .09), b=(.11, .07, .04), ax=2: (lambda p: lerp(a, b, .5 + .5 * nz(*[p[i] * (9 if i == ax else 130) for i in range(3)])))
def board(s, c, size, rot=None, col=None, ax=2, ro=.75):
    c = Vector(c); R = rot or Matrix.Identity(3); g = [[-1, 1], [-1, 1], [-1, 1]]; n = max(2, int(size[ax] / .02)); V, F = [], []; o = [i for i in range(3) if i != ax]; e = .0012
    ring = [(-1, -1, 1), (1, -1, 1), (1, 1, 1), (-1, 1, 1)]
    for i in range(n + 1):
        for a, b, _ in ring: p = [0, 0, 0]; p[ax] = (i / n - .5) * size[ax]; w = 1 + .02 * nz(i * .7, a, b); p[o[0]] = a * (size[o[0]] / 2 - e) * w; p[o[1]] = b * (size[o[1]] / 2 - e) * w; V.append(tuple(p))
    F = [(i * 4 + j, i * 4 + (j + 1) % 4, i * 4 + 4 + (j + 1) % 4, i * 4 + 4 + j) for i in range(n) for j in range(4)] + [(3, 2, 1, 0), (n * 4, n * 4 + 1, n * 4 + 2, n * 4 + 3)]
    if ax == 1: F = [f[::-1] for f in F]
    f = col or wood(ax=ax); s.add([c + R @ Vector(v) for v in V], F, [f(Vector(v) + c) for v in V], MATTE, ro)
def flat(s, F_, C): return s
def birdbox():
    """A nest box: 13 cm across, its hole to -Y."""
    s = Skin(); W, D_, H, t = .125, .125, .19, .012; w = wood((.33, .27, .20), (.17, .13, .09)); front = (0, -D_ / 2, H / 2); N = 40; R = .024; hz = .125; V, F, C = [], [], []
    for lay, y in ((0, -D_ / 2 - t / 2), (1, -D_ / 2 + t / 2)):
        for k in range(N):
            a = 2 * math.pi * k / N; c, q = math.cos(a), math.sin(a); V.append(Vector((c * R, y, hz + q * R))); m = 1 / max(abs(c) / (W / 2), abs(q) / ((H - hz) if q > 0 else hz)); V.append(Vector((c * m, y, hz + q * m)))
    for k in range(N): a, b = 2 * k, 2 * ((k + 1) % N); F += [(a, a + 1, b + 1, b), (a + 2 * N, b + 2 * N, b + 2 * N + 1, a + 2 * N + 1), (a, b, b + 2 * N, a + 2 * N)]
    s.add(V, F, w, MATTE, .8); board(s, (-W / 2 - t / 2, 0, H / 2), (t, D_ + t, H), col=w); board(s, (W / 2 + t / 2, 0, H / 2), (t, D_ + t, H), col=w); board(s, (0, D_ / 2, H / 2), (W, t, H), col=w); board(s, (0, 0, t / 2), (W, D_, t), col=w, ax=1); board(s, (0, -.02, H + .012), (W + .05, D_ + .07, .013), Euler((.16, 0, 0)).to_matrix(), lambda p: lerp((.10, .13, .05), (.19, .15, .10), .5 + .8 * nz(p.x * 40, p.y * 40)), ax=1)
    for k in range(26): r = random.Random(k); a = r.uniform(0, 6.28); s.tube([(math.cos(a + q) * r.uniform(.02, .05), math.sin(a + q) * .045, t + .004 + .01 * r.random()) for q in (0, .5, 1)], .0006, (.36, .28, .14), 3)
    return s
def sash(w=.62, h=.92):
    """An old window frame with no glass left in it."""
    s = Skin(); p = lambda q: lerp((.52, .50, .42), (.20, .14, .09), S(-.02, .14, nz(q.x * 21, q.y * 21, q.z * 9) + .3 * nz(q.x * 90, q.z * 90)))
    for x in (-1, 1): board(s, (x * w / 2, 0, h / 2), (.045, .035, h + .045), col=p)
    for z in (0, h): board(s, (0, 0, z), (w - .045, .034, .045), col=p, ax=0)
    return s
def web(R=.24, seed=3, drops=True):
    """A garden spider's web in the XZ plane with the night's dew on it: threads as they are, a tenth of a millimetre."""
    r = random.Random(seed); s = Skin(); n = 26; c = Vector((0, 0, 0)); T = []; an = [2 * math.pi * (k + r.uniform(-.22, .22)) / n for k in range(n)]; rim = [R * r.uniform(.92, 1.18) * (1 / max(abs(math.cos(a)) / 1.0, abs(math.sin(a)) / 1.25)) ** .6 for a in an]; col = (.72, .74, .76); P = lambda k, q: Vector((math.cos(an[k % n]) * q, .004 * nz(k * .7, q * 9), math.sin(an[k % n]) * q))
    for k in range(n): s.tube([c, P(k, rim[k])], .00006, col, 3, WET, .2)
    for i in range(30):
        q = .020 + (R * .84 - .020) * (i / 29) ** 1.08
        for k in range(n): a, b = P(k, q * (1 + .02 * nz(k, i))), P(k + 1, q * (1 + .02 * nz(k + 1, i))); m = (a + b) / 2 * .985 - Vector((0, 0, .0008)); s.tube([a, m, b], .00005, col, 3, WET, .2); drops and [s.ball(a.lerp(m, t) if t < 1 else m.lerp(b, t - 1), (z := r.uniform(.00028, .00062), z, z), (.80, .84, .88), 6, 4, WET, .04) for t in (.35, .85, 1.4, 1.8) if r.random() < .75]
    return s
def fall_mesh(P, t):
    """The thread of water off the rock, at a time: strands that pinch and swell and come apart into drops as they fall."""
    A, B = P.lip, Vector(P.foot); n, m = 230, 36; V = []
    for i in range(n + 1):
        u = i / n; tt = math.sqrt(u); z = A.z + .02 + (B.z - A.z - .02) * u; y = A.y + .008 * nz(tt * 3 - t * 2.2, 5) * tt; x = A.x + (B.x - A.x) * tt + .006 * nz(tt * 4 - t * 2.5, 9) * tt; w = (.0100 - .0040 * tt) * (1 + S(.30, .75, u) * (.42 * nz(tt * 34 - t * 21, 3) + .30 * nz(tt * 71 - t * 44, 8))); fl = 2.1 - 1.0 * S(0, .5, u); d = .22 + .30 * u
        for j in range(m): a = 6.283 * j / m; c, q = math.cos(a), math.sin(a); k = 1 + d * nz(c * 1.3, q * 1.3, tt * 9 - t * 6) + d * .55 * nz(c * 3.1, q * 3.1, tt * 24 - t * 15 + 7); V.append((x + c * w * k, y + q * w * k * fl, z))
    return V, [(i * m + j, i * m + (j + 1) % m, (i + 1) * m + (j + 1) % m, (i + 1) * m + j) for i in range(n) for j in range(m)]
def break_panes(P):
    """The far end has lost some of its glass; what is left in those frames is jagged."""
    r = random.Random(17); o = next(o for o in P.st.root.all_objects if o.name.startswith('panes')); me = o.data; UV = me.uv_layers[0].data; V, F, U = [], [], []; gone = 0
    for p in me.polygons:
        q = [me.vertices[i].co.copy() for i in p.vertices]; u = [tuple(UV[l].uv) for l in p.loop_indices]; c = sum(q, Vector()) / 4; y = c.y
        if y > 17.4 and r.random() < .13 + .10 * (c.z > 2.6):
            gone += 1; at = lambda a, b: ((q[0].lerp(q[1], a)).lerp(q[3].lerp(q[2], a), b), (a, b))
            for ca, cb in ((0, 0), (1, 0), (1, 1), (0, 1)):
                if r.random() < .35: continue
                e = r.uniform(.12, .55), r.uniform(.12, .55), r.uniform(.03, .2), r.uniform(.03, .2); sg = lambda k, v: v if k == 0 else 1 - v; Q = [at(ca, cb), at(sg(ca, e[0]), cb), at(sg(ca, e[2]), sg(cb, e[3])), at(ca, sg(cb, e[1]))]; n = len(V); V += [w[0] for w in Q]; U += [w[1] for w in Q]; F.append((n, n + 1, n + 2, n + 3))
        else: n = len(V); V += q; U += u; F.append(tuple(range(n, n + len(q))))
    g = mesh_obj('panes', V, F, me.materials[0], o.users_collection[0], smooth=False, uvs=U, mm=False); nm = o.name; bpy.data.objects.remove(o); g.name = nm; print('BROKEN', gone)
    Vs, Fs, Us = [], [], []
    for _ in range(70): x, y = (r.uniform(X0 + .3, .5) if r.random() < .5 else r.uniform(1.85, X1 - .3)) if r.random() < .8 else r.uniform(*PATH), r.uniform(17.6, 20.8); a = r.uniform(0, 6.28); R = Euler((r.gauss(0, .25), r.gauss(0, .25), a)).to_matrix(); q = r.uniform(.03, .13); n = len(Vs); Vs += [Vector((x, y, .175 if not PATH[0] < x < PATH[1] else .018)) + R @ Vector((cx * q, cy * q, 0)) for cx, cy in ((-1, -.3), (.2, -.6), (1, .1), (-.1, .7))]; Us += [(.5, .5)] * 4; Fs.append((n, n + 1, n + 2, n + 3))
    mesh_obj('panes_shards', Vs, Fs, me.materials[0], P.c, smooth=False, uvs=Us, mm=False)
CELL = .0125
def hive_cells(nx=11, nz_=13):
    out = []
    for j in range(nz_):
        for i in range(nx - (j % 2)): out.append(((i - (nx - 1) / 2 + .5 * (j % 2)) * CELL * math.sqrt(3), (j - (nz_ - 1) / 2) * CELL * 1.5))
    return out
def hive():
    """The brass hive, its comb to -Y: hexagonal cells in a riveted case with a landing board, and an open back to creep in by."""
    s = Skin(); br = lambda p: lerp((.82, .55, .22), (.30, .16, .055), S(-.05, .45, nz(p.x * 40, p.y * 40, p.z * 40) + .5 * nz(p.x * 210, p.y * 210, p.z * 210))); dk = lambda p: lerp((.42, .24, .09), (.16, .085, .035), .5 + .5 * nz(p.x * 70, p.y * 70, p.z * 70)); D_ = .016; ri = CELL * .90
    for k, (x, z) in enumerate(hive_cells()):
        V, F = [], []
        for y, q in ((-D_, ri * .97), (-D_, CELL * 1.0), (0, CELL * 1.0), (0, .0003), (-.0015, ri * .97), (-D_, ri * .97)):
            for a in range(6): t = math.pi / 6 + a * math.pi / 3; V.append((x + math.cos(t) * q, y, z + math.sin(t) * q))
        F = [(r * 6 + a, r * 6 + (a + 1) % 6, r * 6 + 6 + (a + 1) % 6, r * 6 + 6 + a) for r in (0,) for a in range(6)] + [(24 + a, 30 + a, 30 + (a + 1) % 6, 24 + (a + 1) % 6) for a in range(6)] + [tuple(24 + a for a in range(6))]; s.add(V, F, br, METAL, .32)
    W, H = .270, .285; t = .008
    for x in (-1, 1): s.lathe([(-H / 2 - .02, .0001), (-H / 2 - .02, .012), (H / 2 + .02, .012), (H / 2 + .02, .0001)], (x * W / 2, .03, 0), (0, 0, 1), br, 16, METAL, .3); s.ball((x * W / 2, .03, H / 2 + .030), (.015,) * 3, br, 18, 12, METAL, .25)
    def plate(c, sz): V, F = [], []; b = Build(); block(b, 'p', c, sz, None, .0016); v, f, _ = b.parts['p']; s.add(v, f, br, METAL, .34)
    plate((0, .040, H / 2 + .004), (W, .115, t)); plate((0, .040, -H / 2 - .004), (W, .115, t)); plate((-W / 2 + .004, .040, 0), (t, .112, H)); plate((W / 2 - .004, .040, 0), (t, .112, H)); plate((0, .098, .055), (W, .005, H - .12)); plate((0, -.032, -H / 2 - .004), (W * .74, .075, .005))
    s.sheet(lambda u, v: (Vector(((u - .5) * W, .030 + math.cos((v - .5) * 2.7) * .062 - .002, H / 2 + .008 + 0)) if 0 else Vector(((u - .5) * W * 1.04, .040 + math.sin((v - .5) * math.pi) * .062, H / 2 + .008 + .050 * math.cos((v - .5) * math.pi)))), 2, 18, METAL, .34) if 0 else None
    N = 24; s.sheet(lambda u, v: (lambda a: (Vector((math.cos(a) * W * .52 * (1 - .92 * u ** 1.6), .040 + math.sin(a) * .066 * (1 - .92 * u ** 1.6), H / 2 + .008 + .075 * math.sin(u * math.pi / 2))), br(Vector((math.cos(a), math.sin(a), u)) * .2)))(v * 6.283), 14, 40, METAL, .34, wrap=True); s.ball((0, .040, H / 2 + .092), (.013, .013, .013), br, 18, 12, METAL, .22); s.tube([(0, .04, H / 2 + .10), (0, .04, H / 2 + .125)], .0022, br, 8, METAL, .25); 
    for x in (-1, 1):
        for i in range(7): s.ball((x * (W / 2 - .004), -.0165, (i - 3) * .044), (.0030, .0022, .0030), dk, 10, 6, METAL, .3)
        s.tube([(x * W * .32, .07, -H / 2), (x * W * .42, .08, -H / 2 - .10), (x * W * .46, .085, -H / 2 - .20)], [.007, .006, .008], dk, 10, METAL, .4); s.tube([(x * W * .32, .0, -H / 2), (x * W * .42, -.02, -H / 2 - .10), (x * W * .46, -.03, -H / 2 - .20)], [.007, .006, .008], dk, 10, METAL, .4)
    random.seed(5)
    for (x, z, q, n) in ((-.075, .060, .040, 32), (-.012, .020, .046, 38), (.060, .060, .034, 28), (.072, -.018, .030, 24), (-.080, -.045, .036, 30)): V, F = gear((x, .101 + .004 * (n % 3), z), (0, 1, 0), q, n, .0035, 5); s.add(V, F, br, METAL, .28)
    return s
def fill():
    """Pollen in the cells, from the bottom up, cell by cell: 2·CELLFACES faces each"""
    s = Skin(); r = random.Random(3); order = sorted(range(len(hive_cells())), key=lambda k: hive_cells()[k][1] * 3 + abs(hive_cells()[k][0]) + r.uniform(0, .02)); C = hive_cells()
    for k in order: x, z = C[k]; c = lerp(r.choice(((.88, .52, .05), (.92, .66, .12), (.80, .36, .04), (.84, .62, .30), (.62, .30, .10))), (.9, .6, .1), .3); y0 = -r.uniform(.009, .0128); s.sheet(lambda u, v: (Vector((x + math.cos(v * 6.283) * CELL * .86 * (1 - u), y0 - .0022 * math.sin(u * 1.57) + .0006 * nz(u * 5, v * 9, k), z + math.sin(v * 6.283) * CELL * .86 * (1 - u))), lerp(c, tuple(q * .7 for q in c), .5 + .5 * nz(u * 9, v * 20, k))), 4, 12, MATTE, .85, wrap=True)
    return s
def cog(R=.013, n=18):
    s = Skin(); random.seed(n); V, F = gear((0, 0, 0), (0, 0, 1), R, n, .0024, 5); s.add(V, F, lambda p: lerp((.95, .67, .28), (.55, .30, .10), S(.1, .6, nz(p.x * 300, p.y * 300, p.z * 300))), METAL, .22); s.lathe([(-.0022, .0001), (-.0022, .0022), (.0024, .0022), (.0024, .0001)], (0, 0, 0), (0, 0, 1), (.36, .35, .34), 14, METAL, .25); return s
def cogs(seed=1, n=14):
    """Loose wheels, springs and screws on the workbench."""
    r = random.Random(seed); random.seed(seed); s = Skin(); tone = [((.85, .57, .23), (.28, .15, .05)), ((.52, .52, .51), (.12, .10, .09)), ((.60, .32, .16), (.16, .07, .03))]
    for k in range(n): a, q = r.uniform(0, 6.28), .13 * math.sqrt(r.random()); R = r.choice((.005, .007, .010, .014, .019)); V, F = gear((math.cos(a) * q, math.sin(a) * q, .0009 + .0005 * (k % 3)), (r.gauss(0, .06) * .2, r.gauss(0, .06) * .2, 1), R, int(R * 1300) + 6, .0014, r.choice((4, 5, 6))); t = r.choice(tone); s.add(V, F, lambda p, t=t: lerp(t[0], t[1], S(0, .6, nz(p.x * 260, p.y * 260, p.z * 260 + k))), METAL, .28)
    for k in range(9): a, q = r.uniform(0, 6.28), r.uniform(.03, .15); c = Vector((math.cos(a) * q, math.sin(a) * q, .0011)); d = Vector((math.cos(k), math.sin(k), .10)); s.tube([c, c + d * .007], .0010, (.30, .30, .32), 7, METAL, .3); s.tube([c + d * .007, c + d * .0088], .0021, (.10, .12, .20), 10, METAL, .25)
    c = Vector((.06, -.08, .0005)); s.tube([c + Vector((math.cos(t * .5) * (.004 + t * .00022), math.sin(t * .5) * (.004 + t * .00022), 0)) for t in range(76)], .0004, (.09, .11, .22), 4, METAL, .25); return s
def twine(R=.030):
    s = Skin(); P = []
    for i in range(1500): t = i / 1500; a = i * .42; b = i * .0229; q = R * (.92 + .08 * nz(i * .02, 1)); u = Vector((math.cos(a), math.sin(a) * math.cos(1.05), math.sin(a) * math.sin(1.05))); P.append(tuple(Matrix.Rotation(b, 3, 'Z') @ u * q + Vector((0, 0, R))))
    s.tube(P, .0011, lambda p: lerp((.58, .42, .22), (.36, .24, .11), .5 + .5 * nz(p.x * 700, p.y * 700, p.z * 700)), 4, ro=.9); s.tube([P[-1], (R, .02, .004), (R * 1.6, .05, .0015), (R * 1.1, .09, .0015), (R * 2.2, .12, .0015)], .0011, (.5, .36, .18), 4, ro=.9); return s
def reeds(seed=1, n=26, h=.85, det=1.0):
    r = random.Random(seed); s = Skin()
    for k in range(n): a, q = r.uniform(0, 6.28), .10 * math.sqrt(r.random()); L = h * r.uniform(.6, 1.05); s.sheet(blade(L, .024, lambda u: .5 * (1 - u ** 3) * (.6 + .4 * S(0, .2, u)), 1.5 - r.uniform(0, .25), r.uniform(.5, 1.3), .5, .02, k, flora.leafcol((.09, .17, .035), (.15, .24, .06), (.12, .20, .05), 1, k)), int(12 * det) + 3, 2, M=Matrix.Translation((math.cos(a) * q, math.sin(a) * q, 0)) @ Matrix.Rotation(a, 4, 'Z'))
    return s, []
def bark_log(L=1.15, R=.165):
    V, F = [], []; nu, nv = 60, 56; f = lambda u, a: 1 + .10 * nz(math.cos(a) * 2, math.sin(a) * 2, u * 2.2) + .05 * nz(math.cos(a) * 8, math.sin(a) * 8, u * 7); jag = lambda a, e: .045 * nz(math.cos(a) * 3, math.sin(a) * 3, e * 9)
    for lay in (0, 1):
        for i in range(nu + 1):
            for j in range(nv): a = 6.283 * j / nv; u = i / nu; q = R * f(u, a) * (1 if not lay else .70 + .05 * nz(u * 6, math.cos(a) * 3, 4)); V.append(((u - .5) * (L + jag(a, 1 if u > .5 else 2) * 2), math.cos(a) * q, math.sin(a) * q))
    n = (nu + 1) * nv; g = lambda l, i, j: l * n + i * nv + j % nv
    for i in range(nu):
        for j in range(nv): F += [(g(0, i, j), g(0, i, j + 1), g(0, i + 1, j + 1), g(0, i + 1, j))[::-1], (g(1, i, j), g(1, i, j + 1), g(1, i + 1, j + 1), g(1, i + 1, j))]
    for j in range(nv): F += [(g(0, 0, j), g(1, 0, j), g(1, 0, j + 1), g(0, 0, j + 1))[::-1], (g(0, nu, j), g(1, nu, j), g(1, nu, j + 1), g(0, nu, j + 1))]
    return V, F
def water_material():
    m = bpy.data.materials.get('pool')
    if m: return m
    m = Mat('pool'); g = m.n('NewGeometry').outputs['Position']; nb = m.bump(m.noise(g, 9, 3, .5), .10, .012); gl = m.n('BsdfGlass', {'IOR': 1.333, 'Roughness': .0, 'Color': (.80, .90, .84), 'Normal': nb}); lp = m.n('LightPath'); tr = m.n('BsdfTransparent', {'Color': (.72, .84, .76)}); return m.done(m.n('MixShader', {0: m.math('MAXIMUM', lp.outputs['Is Shadow Ray'], lp.outputs['Is Diffuse Ray']), 1: gl.outputs[0], 2: tr.outputs[0]}))
def page_material():
    m = bpy.data.materials.get('pages')
    if m: return m
    m = Mat('pages'); im = bpy.data.images.load(os.path.join(rs.HERE, '..', 'assets', 'pages.png'), check_existing=True); t = m.n('TexImage', image=im); return m.done(m.n('BsdfPrincipled', {'Base Color': t.outputs[0], 'Roughness': .85, 'Normal': m.bump(m.noise(m.coord('Object'), 900, 4), .2, .0002)}))
WATER = .385; POOL = (-2.02, .28, 6.95, 9.65)
def build(st):
    P = Places(st); break_panes(P); r = P.r; c = P.c; L = house.LIB; pl = lambda a, i=None: (a, r.randrange(len(L[a])) if i is None else i)
    rk1 = P.load('rock_moss_set_01', [[f'rock_moss_set_01_rock0{k}'] for k in (1, 2, 3, 4, 5, 6)]); P.load('rock_moss_set_02', [[f'rock_moss_set_02_rock{k}'] for k in ('07', '08', '09', '10', '11', '12', '13')])
    for a, g in (('watering_can_metal_01', [['watering_can_metal_01']]), ('stone_01', [['stone_01_LOD0']]), ('tree_stump_01', [['tree_stump_01']]), ('dead_tree_trunk', [['dead_tree_trunk']]), ('dry_branches_medium_01', [[f'dry_branches_medium_01_{k}'] for k in 'abc']), ('bark_debris_01', [[f'bark_debris_01_{k}_LOD0'] for k in 'abcd']), ('lemon', [['lemon']]), ('wooden_table_02', [['wooden_table_02']]), ('wooden_bookshelf_worn', [['wooden_bookshelf_worn']]), ('trowel_01', [['trowel_01']]), ('garden_gloves_01', [['garden_gloves_01']]), ('seeding_tray_01', [['seeding_tray_01']]), ('wicker_basket_01', [['wicker_basket_01']]), ('small_oil_can_01', [['small_oil_can_01']]), ('screwdrivers_02', [['screwdrivers_02_a'], ['screwdrivers_02_b']]), ('pliers', [['pliers_a', 'pliers_b', 'pliers_pin']]), ('wooden_bucket_01', [['wooden_bucket_01', 'wooden_bucket_01_handle']]), ('wooden_ladder', [['wooden_ladder_supports', 'wooden_ladder_steps']]), ('brass_goblets', [['brass_goblet_01'], ['brass_goblet_02'], ['brass_goblet_03']]), ('vintage_oil_lamp', [['vintage_oil_lamp', 'vintage_oil_lamp_glass']]), ('magnifying_glass_01', [['magnifying_glass_01']]), ('binder_notebook', [['binder_notebook'], ['binder_notebook_closed']]), ('vintage_pocket_watch', [['vintage_pocket_watch', 'vintage_pocket_watch_hour_hand', 'vintage_pocket_watch_minute_hand', 'vintage_pocket_watch_second_hand']]), ('vintage_radio_transceiver', None), ('potted_plant_04', [['potted_plant_04_pot', 'potted_plant_04_plant', 'potted_plant_04_ground', 'potted_plant_04_dirt']]), ('wooden_crate_01', [['wooden_crate_01'], ['wooden_crate_01_lid']])):
        if g is None:
            g = [['vintage_radio_transceiver', 'vintage_radio_transceiver_dial']]
        P.load(a, g)
    P.load('periwinkle_plant', [[f'periwinkle_plant_0{k}_LOD0'] for k in range(1, 7)], True); P.load('flower_gazania', [[f'flower_gazania_{k}_LOD0'] for k in 'cdefgh'], True); P.load('dandelion_01', [[f'dandelion_01_{k}_LOD0'] for k in 'abcde'], True); P.load('cheiridopsis_succulent', [[f'cheiridopsis_succulent_{k}_LOD0'] for k in 'abcdegh'], True)
    # room for it all
    P.carve([(X0, .60, 5.75, 6.55, 2.6), (1.75, X1, 5.75, 6.55, 2.6), (POOL[0] - .3, .62, 6.55, 10.05, 3.6), (1.9, X1, 6.6, 9.9, 1.25), (X0, .62, 10.2, 13.35, 3.6), (1.75, X1, 10.0, 13.35, 3.6), (X0, .62, 13.2, 17.45, 3.0), (1.75, X1, 13.2, 17.45, 3.6), (X0, .60, 17.4, 21, 3.0), (1.75, X1, 17.4, 21, 3.0), (.4, 1.95, 6.2, 21, 2.2)]); FERN, SOR, CEL, WEED, SHR, NET = 'fern_02', 'shrub_sorrel_01', 'celandine_01', 'weed_plant_02', 'shrub_01', 'nettle_plant'
    def low(xr, yr, n, kinds, sr=(.6, 1.1), z=.10):
        for _ in range(n): a = r.choice(kinds); house.put(st.pl, r.choice(L[a]), (r.uniform(*xr), r.uniform(*yr), z), r.uniform(0, 6.28), r.uniform(*sr), (r.gauss(0, .08), r.gauss(0, .08)))
    def clear_near(x, y, m, z1=1.6):
        for e in [o for o in st.pl.objects if o.instance_collection]:
            l = e.matrix_world.translation
            if math.hypot(l.x - x, l.y - y) < m and l.z < z1: bpy.data.objects.remove(e)
    # ==== among the beds: foxgloves, poppies, lavender
    for k in range(3): P.kind(f'foxglove{k}', flora.foxglove, seed=k + 1, h=(1.12, 1.0, 1.2)[k], hue=k)
    for k in range(3): P.kind(f'poppy{k}', flora.poppy, seed=k + 3, h=(.66, .58, .72)[k])
    P.kind('lavender', flora.lavender); P.kind('lavender2', flora.lavender, seed=9, n=44, h=.46)
    for x, y, k, yaw, s in ((.36, 4.15, 0, .55, 1), (.10, 4.55, 1, .5, 1.02), (.40, 4.95, 2, .7, .92), (-.45, 4.9, 0, .6, 1.08), (2.02, 3.95, 1, -.75, .98), (2.35, 4.45, 0, -.7, 1.05), (2.02, 5.05, 2, -.8, .95), (2.6, 5.3, 1, -.7, 1.06), (.34, 10.12, 0, .5, .95), (-.35, 5.45, 1, .5, .95)): clear_near(x, y, .20); P.flower(f'foxglove{k}', (x, y, .12), yaw, s)
    for x, y, k in ((.40, 3.35, 0), (.18, 3.65, 1), (.42, 5.45, 2), (2.0, 3.35, 2), (2.25, 3.0, 0), (1.95, 5.55, 1), (2.45, 3.6, 0), (2.05, 10.05, 0), (2.3, 9.75, 2), (-.1, 3.2, 2)): clear_near(x, y, .13, .9); P.flower(f'poppy{k}', (x, y, .12), r.uniform(-.5, .5), r.uniform(1.0, 1.25))
    for x, y, k in ((.44, 2.45, 0), (.45, 2.95, 1), (1.92, 2.35, 1), (1.93, 2.75, 0), (1.95, 4.55, 0), (.42, 5.7, 1), (1.95, 6.75, 0), (1.96, 7.45, 1), (1.95, 9.35, 0)): clear_near(x, y, .17, .8); P.flower(('lavender', 'lavender2')[k], (x, y, .12), r.uniform(0, 6.28), r.uniform(.9, 1.1))
    # ==== the arch: painted iron, wisteria over all of it
    ir = P.solids.setdefault('iron', Build()); hoop = lambda y, dz=0: [(PATH[0] - .08, y, .05), (PATH[0] - .08, y, 1.0)] + [(XC2 + math.cos(math.pi - a) * .63, y, 1.75 + dz + math.sin(a) * .62) for a in [math.pi * k / 20 for k in range(21)]] + [(PATH[1] + .08, y, 1.0), (PATH[1] + .08, y, .05)]; XC2 = (PATH[0] + PATH[1]) / 2
    for y in (5.92, 6.18, 6.44): ir.add('x', *tube(hoop(y), .011, 8))
    for a in [math.pi * k / 9 for k in range(10)]: x, z = XC2 + math.cos(math.pi - a) * .63, 1.75 + math.sin(a) * .62; ir.add('x', *tube([(x, 5.92, z), (x, 6.44, z)], .006, 6))
    for x0, x1 in ((X0 + .12, PATH[0] - .08), (PATH[1] + .08, X1 - .12)):      # and a screen each side
        for z in (.12, 2.06): ir.add('x', *tube([(x0, 6.18, z), (x1, 6.18, z)], .011, 8))
        n = int((x1 - x0) / .22); w = (x1 - x0) / n
        for k in range(-9, n + 1):
            for d in (1, -1):
                a = Vector((x0 + k * w, 6.18, .12)); b = a + Vector((d * 1.94, 0, 1.94)) if d > 0 else None; a, b = (a, b) if d > 0 else (Vector((x0 + k * w + 1.94, 6.186, .12)), Vector((x0 + k * w, 6.186, 2.06))); t0, t1 = 0, 1; dx = b.x - a.x
                ts = sorted(((x0 - a.x) / dx, (x1 - a.x) / dx)); t0, t1 = max(0, ts[0]), min(1, ts[1]); t1 - t0 > .03 and ir.add('x', *tube([a.lerp(b, t0), a.lerp(b, t1)], .0045, 5))
    for k in range(6): P.kind(f'wisteria{k}', flora.wisteria, seed=k + 1, L=(.34, .28, .40, .30, .36, .25)[k])
    for k in range(2): P.kind(f'pinnate{k}', flora.pinnate, seed=k + 1, L=(.24, .30)[k])
    for k in range(34):       # flowers from the crown of the arch and along the top of the screens
        if k < 16: a = math.pi * (.14 + .72 * r.random()); x, y, z = XC2 + math.cos(a) * .60, r.uniform(5.90, 6.46), 1.73 + math.sin(a) * .62
        else: x = r.uniform(X0 + .4, .45) if k % 2 else r.uniform(1.95, X1 - .3); y = 6.18 + r.uniform(-.08, .08); z = r.uniform(1.75, 2.12)
        j = r.randrange(6); (P.flower(f'wisteria{j}', (x, y, z), r.uniform(0, 6.28), r.uniform(.9, 1.15), hang=1) if k % 2 == 0 else P.grown(f'wisteria{j}', (x, y, z), r.uniform(0, 6.28), r.uniform(.85, 1.2)))
    for k in range(250):
        if k < 105: a = math.pi * r.random(); n_ = Vector((math.cos(a), r.gauss(0, .5), math.sin(a))); p = V3(XC2 + math.cos(a) * .64, r.uniform(5.86, 6.50), 1.76 + math.sin(a) * .63)
        elif k < 135: s_ = r.choice((-1, 1)); p = V3(XC2 + s_ * .63, r.uniform(5.88, 6.48), r.uniform(.5, 1.75)); n_ = Vector((s_, r.gauss(0, .5), .2))
        else: x = r.uniform(X0 + .2, .5) if r.random() < .58 else r.uniform(1.9, X1 - .2); p = V3(x, 6.18 + r.uniform(-.05, .05), 2.12 - 1.7 * r.random() ** 1.5); n_ = Vector((r.gauss(0, .3), r.choice((-1, -1, 1)), .25))
        g = Vector((r.gauss(0, 1), r.gauss(0, 1), -.35)); P.grown(f'pinnate{k % 2}', p, s=1, M=Matrix.Translation(p) @ frame(n_.normalized(), g).to_4x4() @ Matrix.Scale(r.uniform(.8, 1.25), 4))
    for x, s_ in ((PATH[0] - .08, 1), (PATH[1] + .08, -1)): T = Skin(); T.tube([(x + .03 * math.cos(z * 9), 6.18 + .05 * math.sin(z * 9), z) for z in [.1 + 1.75 * k / 60 for k in range(61)]], [.022 - .010 * k / 60 for k in range(61)], wood((.24, .19, .13), (.12, .09, .06)), 9, ro=.9); T.obj('trunk', c)
    P.kind('birdbox', birdbox); P.grown('birdbox', (.40, 6.10, 1.72), .15); P.find('birdbox', 'the old nest box on the arch', (.40, 6.10, 1.80), .055, (.40, 6.115, 1.738))
    # ==== the pool
    x0, x1, y0, y1 = POOL; sb = P.solids.setdefault('stone', Build()); gap = (x1, 7.72, .24)
    for row, z in enumerate((.12, .27)):
        for side in range(4):
            a, b = (y0, y1) if side < 2 else (x0, x1); t = a - (.2 if row else 0)
            while t < b:
                w = r.uniform(.34, .52); e = min(t + w, b); s_ = max(t, a); t += w
                if e - s_ < .06: continue
                m = (s_ + e) / 2; ctr = (x1 if side == 0 else x0, m, z) if side < 2 else (m, y0 if side == 2 else y1, z)
                if side == 0 and row == 1 and abs(m - gap[1]) < .25: gapw = (s_, e); continue
                block(sb, 'x', ctr, (.18, e - s_ - .006, .142) if side < 2 else (e - s_ - .006, .18, .142), Euler((r.gauss(0, .006),) * 3).to_matrix(), .010, r)
    s_, e = gapw; m = (s_ + e) / 2      # where a block has gone: a dry little room in the thickness of the wall
    for ctr, sz in (((x1 - .16, m, .27), (.02, e - s_ + .1, .16)), ((x1 - .06, s_ - .01, .27), (.20, .02, .16)), ((x1 - .06, e + .01, .27), (.20, .02, .16)), ((x1 - .06, m, .335), (.2, e - s_, .012)), ((x1, m + .07, .27), (.18, e - s_ - .16, .142))): block(sb, 'x', ctr, sz, None, .004, r)
    P.find('poolwall', 'a missing stone in the pool wall', (x1 - .03, s_ + .065, .265), .085, (x1 - .055, s_ + .075, .203))
    for side in range(4):
        a, b = (y0 - .10, y1 + .10) if side < 2 else (x0 + .12, x1 - .12); t = a
        while t < b - .02: w = min(r.uniform(.5, .8), b - t); w = b - t if b - t - w < .2 else w; m = t + w / 2; t += w; block(sb, 'x', (x1 + .01 if side == 0 else x0 - .01, m, .372) if side < 2 else (m, y0 - .01 if side == 2 else y1 + .01, .372), (.27, w - .007, .058) if side < 2 else (w - .007, .27, .058), Euler((r.gauss(0, .006),) * 3).to_matrix(), .012, r)
    n = 26; mesh_obj('pool_floor', [(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * j / n, .055 + .03 * nz(i * .4, j * .4)) for j in range(n + 1) for i in range(n + 1)], [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(n) for i in range(n)], house.tex_material('forest_leaves_03', .9, (.20, .24, .14), wet=0, name='silt'), c, mm=False)
    n = 60; w_ = mesh_obj('water_pool', [(x0 + .08 + (x1 - x0 - .16) * i / n, y0 + .08 + (y1 - y0 - .16) * j / n, WATER) for j in range(n + 1) for i in range(n + 1)], [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(n) for i in range(n)], water_material(), c, mm=False)
    for k in range(4): P.kind(f'pad{k}', flora.pad, seed=k + 5, R=(.13, .155, .11, .14)[k])
    P.kind('lily0', flora.lily, seed=6, hue=0); P.kind('lily1', flora.lily, seed=4, hue=1); P.kind('reeds', reeds); pads = []
    for k, (x, y) in enumerate(((-.12, 7.35), (-.42, 7.62), (-.10, 8.05), (-.62, 8.15), (-1.0, 7.45), (-1.35, 8.0), (-.35, 8.72), (-.80, 9.05), (-1.45, 8.9), (-.12, 9.2), (-1.7, 7.4), (-.75, 7.2), (-1.12, 8.55), (-1.62, 9.3))): P.flower(f'pad{k % 4}', (x, y, WATER), r.uniform(0, 6.28), r.uniform(.85, 1.15)); pads.append((x, y))
    for x, y, k in ((-.30, 7.86, 0), (-.86, 7.78, 1), (-.52, 8.95, 1), (-1.22, 8.30, 0), (-.95, 9.28, 0)): P.flower(f'lily{k}', (x, y, WATER + .001), r.uniform(0, 6.28), r.uniform(1.0, 1.2))
    for x, y, s in ((-1.78, 9.42, 1.1), (-1.86, 9.05, .9), (-1.82, 7.15, 1.0), (.02, 9.46, .75)): P.grown('reeds', (x, y, .10), r.uniform(0, 6.28), s)
    P.kind('banana', flora.banana); P.kind('banana2', flora.banana, seed=4, h=1.05); P.grown('banana', (-1.75, 10.02, .10), .9, 1.1); P.grown('banana2', (-1.0, 10.0, .10), 2.0, .9); P.grown('banana2', (3.15, 10.0, .10), .4, 1.15)
    for k, f in enumerate(((-.75, -.45, .42), (-.55, -.75, .35), (-.85, -.10, .40))): P.kind(f'sunflower{k}', flora.sunflower, seed=k + 2, h=(1.75, 1.45, 1.95)[k], face=f)
    for x, y, k, s in ((2.22, 7.15, 1, 1.0), (2.62, 7.6, 0, 1.02), (2.25, 8.15, 0, .95), (2.95, 8.3, 2, 1.0), (2.45, 8.85, 2, .93), (3.05, 7.2, 2, .98)): clear_near(x, y, .22); P.flower(f'sunflower{k}', (x, y, .10), r.uniform(-.2, .2), s)
    low((-2.0, .5), (6.5, 6.85), 26, (SOR, CEL, WEED)); low((1.8, 3.5), (6.5, 9.9), 90, (SOR, CEL, WEED)); low((-2.0, .5), (9.85, 10.2), 26, (SOR, FERN, WEED)); low((.40, .56), (6.6, 10.1), 26, (SOR, WEED), (.4, .7)); low((1.9, 3.4), (6.7, 9.8), 24, (SHR,), (.45, .75))
    for k in range(16): house.put(st.pl, r.choice(L['periwinkle_plant']), (r.choice((r.uniform(.40, .54), r.uniform(1.82, 2.1))), r.uniform(6.6, 10), .10), r.uniform(0, 6.28), r.uniform(.8, 1.2))
    # ==== the grotto
    R1, R2 = 'rock_moss_set_01', 'rock_moss_set_02'
    pts = {}
    def rk(a, i, yaw, h, y, z, xmax=None, xmin=None, tilt=(0, 0), sx=1.0):
        """Rock i, h metres high, standing at z with its inner face at xmax (left of the path) or xmin (right)."""
        col = L[a][i][0]
        if col.name not in pts: pts[col.name] = [o.matrix_basis @ v.co for o in col.objects for v in list(o.data.vertices)[::3]]
        R = Euler((tilt[0], tilt[1], yaw)).to_matrix(); Q = [R @ v for v in pts[col.name]]; s_ = h / (max(q.z for q in Q) - min(q.z for q in Q)); mid = [q for q in Q if abs(q.y - (max(q.y for q in Q) + min(q.y for q in Q)) / 2) < .25 / s_]; X = (xmax - max(q.x for q in mid) * s_) if xmax is not None else (xmin - min(q.x for q in mid) * s_); return P.scan(a, i, (X, y - (max(q.y for q in Q) + min(q.y for q in Q)) / 2 * s_, z - min(q.z for q in Q) * s_), yaw, s_, tilt)
    # left: two shoulders with a hollow between them; right: one wall; and great stones across the top (set down below, once the planting has been worked out)
    rk(R1, 3, .4, 1.05, 10.98, -.12, xmax=.44); rk(R1, 5, 2.1, .85, 11.05, .72, xmax=.52); rk(R1, 0, 1.2, 1.10, 13.0, -.12, xmax=.46); rk(R1, 4, 1.7, .85, 12.92, .74, xmax=.54); rk(R1, 3, 2.6, 1.55, 11.98, -.2, xmax=-.24); rk(R2, 0, 1.45, .30, 11.95, 1.02, xmax=.12)
    rk(R1, 2, .8, 1.05, 10.95, -.15, xmin=1.92); rk(R1, 0, 2.4, .9, 11.1, .72, xmin=1.84); rk(R1, 3, 3.6, 1.15, 12.1, -.12, xmin=1.94); rk(R1, 5, .5, .85, 12.25, .82, xmin=1.86); rk(R1, 4, 1.0, 1.0, 13.0, -.1, xmin=1.90); rk(R1, 1, 2.0, .8, 12.95, .72, xmin=1.88)
    caps = [rk(R1, 1, 1.42, .72, 11.05, 1.62, xmax=2.30), rk(R1, 5, 1.70, .70, 12.0, 1.66, xmax=2.36), rk(R1, 0, 1.35, .74, 12.92, 1.60, xmax=2.36)]; rk(R2, 5, 1.2, .36, 10.45, -.05, xmax=.40); rk(R2, 3, .4, .34, 13.35, -.05, xmin=1.86); rk(R2, 1, .4, .30, 10.45, -.05, xmin=1.92)
    P.lip = V3(.115, 11.95, 1.245); foot = (.17, 11.95, .165); P.foot = foot; fall = Mat('fall'); lw = fall.n('LayerWeight', {'Blend': .35}).outputs['Facing']; fall.done(fall.n('MixShader', {0: fall.math('ADD', fall.math('MULTIPLY', lw, .60), .10), 1: fall.n('BsdfTransparent', {'Color': (.93, .96, .95)}).outputs[0], 2: fall.n('MixShader', {0: .35, 1: fall.n('BsdfGlossy', {'Roughness': .06, 'Color': (1, 1, 1)}).outputs[0], 2: fall.n('BsdfTranslucent', {'Color': (.86, .93, .96)}).outputs[0]}).outputs[0]})); V, F = fall_mesh(P, 0); P.fall = mesh_obj('water_fall', V, F, water_material(), c, mm=False)
    bank = [(1 + .22 * nz(math.cos(6.283 * k / 40) * 2, math.sin(6.283 * k / 40) * 2, 5)) for k in range(40)]; n = 40; mesh_obj('water_rill', [(.13 + math.cos(6.283 * k / n) * .34 * bank[k] * q, 11.95 + math.sin(6.283 * k / n) * .42 * bank[k] * q, .165) for q in (.001, .25, .5, .75, 1) for k in range(n)], [(q * n + k, q * n + (k + 1) % n, q * n + n + (k + 1) % n, q * n + n + k)[::-1] for q in range(4) for k in range(n)], water_material(), c, mm=False)
    for k in range(20): a = 6.283 * k / 20; q = bank[2 * k] * 1.0; P.scan('stone_01', 0, (.13 + math.cos(a) * .36 * q, 11.95 + math.sin(a) * .44 * q, .135), r.uniform(0, 6.28), r.uniform(.7, 1.5))
    P.find('fall', 'the ledge behind the waterfall', (.0, 12.02, .30), .13, (.02, 12.04, .36)); rk(R2, 3, 1.0, .20, 12.02, .07, xmax=.11); T = P.rays()
    for k in range(3): P.kind(f'bonnet{k}', flora.mushrooms, seed=k + 9, kind=0, n=(9, 6, 11)[k])
    for k in range(3): P.kind(f'bolete{k}', flora.mushrooms, seed=k + 2, kind=1, n=(5, 7, 3)[k])
    down = lambda x, y, z=2.0: T.ray_cast(V3(x, y, z), V3(0, 0, -1), 3)
    for k in range(80):
        x = r.uniform(-.7, .56) if r.random() < .6 else r.uniform(1.74, 2.6); y = r.uniform(10.6, 13.2); h, nn, *_ = down(x, y, 1.75)
        if h is None or (nn.z if nn.z > 0 else -nn.z) < .55: h, nn = V3(x, y, .13), V3(0, 0, 1)
        nn = nn if nn.z > 0 else -nn
        if h.z > 1.5: continue
        M = Matrix.Translation(h - nn * .003) @ frame((nn + V3(0, 0, 1)).normalized()).to_4x4() @ Matrix.Rotation(r.uniform(0, 6.28), 4, 'Z')
        if k < 24: P.grown((f'bonnet{k % 3}' if k % 4 else f'bolete{k % 3}'), None, M=M @ Matrix.Scale(r.uniform(.8, 1.4), 4))
        else: a = r.choice((FERN, FERN, SOR, WEED, FERN)); house.put(st.pl, r.choice(L[a]), tuple(h), r.uniform(0, 6.28), r.uniform(.35, .85) * (1 if h.z < .3 else .7), (r.gauss(0, .1), r.gauss(0, .1)))
    low((-2.1, .5), (10.3, 10.7), 16, (FERN,), (.8, 1.2)); low((1.85, 3.4), (10.2, 10.7), 14, (FERN, SOR), (.7, 1.2)); low((.42, .56), (10.6, 13.2), 14, (SOR, FERN), (.4, .6)); low((1.78, 1.95), (10.6, 13.2), 14, (SOR, FERN), (.4, .6))
    for k in range(9): a = r.uniform(0, 6.28); P.scan('stone_01', 0, (foot[0] + .17 + math.cos(a) * .26, foot[1] + math.sin(a) * .33, .13), r.uniform(0, 6.28), r.uniform(.6, 1.3))
    P.kind('ivy_wall', flora.ivy, seed=13, kind='wall', size=.8); P.kind('ivy_wall2', flora.ivy, seed=17, kind='wall', size=.95); P.kind('ivy_hang', flora.ivy, seed=14, kind='hang', size=.9); P.kind('ivy_hang2', flora.ivy, seed=19, kind='hang', size=.6); P.kind('ivy_floor', flora.ivy, seed=15, kind='floor', size=.7)
    hung = [(x, y, r.uniform(0, 6.28), s * 1.2) for x, y, s in ((.80, 9, .55), (1.55, 9, .7), (1.25, 9, .45), (1.95, 9, .6), (.55, 15, .6), (1.4, 15, .5))]
    P.kind('orchid0', flora.orchid, seed=8); P.kind('orchid1', flora.orchid, seed=9)
    for x, y, k, yaw in ((.42, 12.62, 0, .7), (1.98, 11.35, 1, -.9), (.25, 10.95, 1, .5)): h, nn, *_ = down(x, y, 1.6); h = h if h and h.z < 1.4 else V3(x, y, .13); P.flower(f'orchid{k}', tuple(h - V3(0, 0, .01)), yaw, 1.05)
    def lay(e, col, yaw, s_, x, y, z, tilt=0):
        """Set a stone down again, by the middle of its underside"""
        e.instance_collection = col; R = Euler((0, tilt, yaw)).to_matrix(); Q = [R @ q * s_ for q in pts[col.name]]; m = lambda i: (max(q[i] for q in Q) + min(q[i] for q in Q)) / 2; e.matrix_world = Matrix.LocRotScale(V3(x - m(0), y - m(1), z - min(q.z for q in Q)), Euler((0, tilt, yaw)), V3(s_, s_, s_))
    long_ = L[R1][1][0]; lay(caps[0], long_, 1.0, .82, 1.18, 11.02, 1.29, -.055); lay(caps[2], long_, 1.0 + math.pi, .80, 1.16, 12.98, 1.38); lay(caps[1], caps[1].instance_collection, 1.7, .62, 2.86, 12.05, 1.46); T = P.rays()      # two lintels, a shoulder's width onto the stones each side, and light between them
    for x, y, a, s in hung:
        h, nn, *_ = T.ray_cast(V3(x, y, 2.02), V3(0, 1 if y < 11 else -1, 0), 4)
        if h: P.grown('ivy_hang2', h + nn * .012 * (1 if nn.y * (1 if y < 11 else -1) < 0 else -1), a, s)
    # ==== two walls and a doorway, then the bench on the right and the maker's bench on the left
    hx, hz = 2.262, .915; bricks(P, 1.92, X1 - .13, 13.55, 1.62, [(hx, hz, .075, 0), (hx + .11, hz, .075, 0)]); bricks(P, X0 + .13, .42, 13.55, 1.05); P.find('bricks', 'the gap behind the bricks', (hx + .05, 13.50, hz - .005), .075, (hx + .11, 13.515, hz - .052))
    for a, b in (((X0 + .13, .60), (13.67, 17.4)), ((1.74, X1 - .13), (13.67, 17.4))):
        y = b[0]
        while y < b[1]:
            d = r.uniform(.4, .62); x = a[0]
            while x < a[1] - .05: w = min(r.uniform(.4, .7), a[1] - x); w = a[1] - x if a[1] - x - w < .2 else w; block(P.solids['stone'], 'x', (x + w / 2, y + d / 2, .115), (w - .010, d - .010, .07), Euler((r.gauss(0, .005), r.gauss(0, .005), 0)).to_matrix(), .010, r); x += w
            y += d
    G0 = .15; tb = 1.10; TZ = G0 + .80 * tb
    for y in (14.62, 15.92): P.scan('wooden_table_02', 0, (3.02, y, G0), math.pi / 2, tb)
    P.scan('wooden_table_02', 0, (-1.35, 14.85, G0), math.pi / 2, tb); P.scan('wooden_table_02', 0, (-1.35, 16.3, G0), math.pi / 2, tb * .82); TZ2 = G0 + .80 * tb * .82
    P.scan('wooden_bookshelf_worn', 0, (2.88, 17.12, G0), 0, .98)
    T = P.rays(); top = lambda x, y, z: (lambda h: h.z if h else z - .1)(T.ray_cast(V3(x, y, z), V3(0, 0, -1), 3)[0])
    # -- the potting bench
    P.scan('watering_can_metal_01', 0, (2.82, 14.42, TZ), 2.5, 1.25); wc = [e.matrix_world @ o.matrix_basis @ v.co for e in [c.objects[-1]] for o in e.instance_collection.objects for v in o.data.vertices]; wb = [q for q in wc if q.z < TZ + .012]; wx, wy = (sum(q[i] for q in wb) / len(wb) for i in (0, 1)); print('CAN', wx, wy, max(q.z for q in wc)); P.find('can', 'the inside of the watering can', (wx, wy, TZ + .12), .10, (wx, wy, TZ + .016))
    pots = [(3.14, 14.15, 3), (3.12, 14.98, 5), (2.86, 15.05, 2), (3.16, 15.32, 4)]; pc = L['planter_pot_clay'][0][0]; ph = 0
    P.props[pc.name] = 'planter_pot_clay'; bb = [v.co for o in pc.objects for v in o.data.vertices]; PH, PR = max(q.z for q in bb), max(q.x for q in bb); print('POT', PH, PR, min(q.z for q in bb)); k_ = .11 / PR
    pot = lambda p, yaw=0, s=1.0, M=None: P.scan('planter_pot_clay', 0, p, yaw, k_ * s, M=M and M @ Matrix.Scale(k_ * s, 4))
    for x, y, n in pots:
        for j in range(n): pot((x + r.gauss(0, .003), y + r.gauss(0, .003), TZ + j * PH * k_ * .24 * .62), r.uniform(0, 6.28), .62)
    pot(None, s=.8, M=Matrix.Translation((2.68, 14.86, TZ + PR * k_ * .8 * .96)) @ Matrix.Rotation(2.2, 4, 'Z') @ Matrix.Rotation(math.pi / 2 + .12, 4, 'X')); P.find('benchpot', 'the fallen flowerpot', tuple(V3(2.68, 14.86, TZ + .088) + Matrix.Rotation(2.2, 3, 'Z') @ V3(0, -.075, 0)), .06, tuple(V3(2.68, 14.86, TZ + .0175) + Matrix.Rotation(2.2, 3, 'Z') @ V3(0, -.05, 0)))
    P.scan('seeding_tray_01', 0, (2.86, 15.62, TZ), .1, 1.05); P.scan('seeding_tray_01', 0, (3.10, 15.62, TZ), 1.7, 1.05); P.scan('trowel_01', 0, (2.70, 15.20, TZ + .045), 1.0, 1.0); P.scan('garden_gloves_01', 0, (2.80, 16.05, TZ), .6, 1.0); P.scan('wicker_basket_01', 0, (3.02, 16.35, TZ), 1.5, .95); P.scan('potted_plant_04', 0, (2.72, 16.42, TZ), .3, 1.0); P.scan('small_oil_can_01', 0, (3.2, 15.92, TZ), 2.2, .95)
    for k in range(9): a = k * 2.4; q = .035 + .07 * math.sqrt(k / 9); P.scan('lemon', 0, (3.02 + math.cos(a) * q, 16.35 + math.sin(a) * q * 1.2, TZ + .05 + (.055 if k in (0, 1, 2) else 0)), a, 1.0, (r.uniform(1, 2), 0))
    P.kind('twine', twine); P.grown('twine', (2.66, 15.42, TZ), .4, 1.25); sprout = L[CEL] + L[SOR]
    for ty, tx in ((15.62, 2.86), (15.62, 3.10)):
        for i in range(9): (r.random() < .75) and house.put(st.pl, r.choice(sprout), (tx + (i % 3 - 1) * .075, ty + (i // 3 - 1) * .075, TZ + .045), r.uniform(0, 6.28), r.uniform(.22, .38))
    # seed packets leaning along the back
    pk = Build(); UV = []; PK = [(3.30, 14.55 + .115 * k + r.uniform(-.01, .01), k) for k in range(5)] + [(2.62, 15.78, 5), (2.68, 15.84, 6)]; Vp, Fp, Up = [], [], []
    for x, y, k in PK:
        flat_ = k > 4; M = Matrix.Translation((x, y, TZ + (.0015 + .001 * (k - 5) if flat_ else .058))) @ (Matrix.Rotation(.5 * k, 4, 'Z') if flat_ else Matrix.Rotation(-math.pi / 2, 4, 'Z') @ Matrix.Rotation(math.pi / 2 - .22, 4, 'X')); w, h = .042, .058; k = k % 4; u0, v0 = .5 + .125 * k, 0
        n = len(Vp); g = 6
        for j in range(g + 1):
            for i in range(g + 1): a, b = i / g, j / g; Vp.append(tuple(M @ V3((a * 2 - 1) * w, (b * 2 - 1) * h, .003 * math.sin(a * 3.14) * math.sin(b * 3.14)))); Up.append((u0 + a * .125, v0 + b * .5))
        Fp += [(n + j * (g + 1) + i, n + j * (g + 1) + i + 1, n + (j + 1) * (g + 1) + i + 1, n + (j + 1) * (g + 1) + i) for j in range(g) for i in range(g)]
    for x in (X0 + .95, X1 - .95): P.solid('iron', lambda b, g, x=x: b.add(g, *lathe([(0, .060), (0, .092), (.010, .092), (.013, .086), (.014, .060)], (x, 15.96, TZ - .001), (0, 0, 1), 40))) if x > 0 else None       # an iron collar where the column comes up through the bench
    # -- shelves: cacti, succulents, the radio, brass
    for k in range(3): P.kind(f'cactus{k}', flora.cactus, seed=k + 12, kind=k % 2)
    sh = []; z = G0 + 2.2
    for x_ in (2.88,):
        while z > G0 + .1:
            h = T.ray_cast(V3(x_, 17.0, z), V3(0, 0, -1), 3)[0]
            if not h: break
            sh.append(h.z); z = h.z - .06
    sh = [a for i, a in enumerate(sh) if i == 0 or sh[i - 1] - a > .12]; print('SHELVES', [round(a, 3) for a in sh]); P.sh = sh
    def on(i, x, y=16.98): return (x, y, sh[min(i, len(sh) - 1)])
    def potsoil(p, R): m_ = 24; mesh_obj('pot_soil', [(p[0] + math.cos(6.283 * k / m_) * R * q, p[1] + math.sin(6.283 * k / m_) * R * q, p[2] + .010 * nz(k, q * 9)) for q in (.001, .33, .66, 1) for k in range(m_)], [(q * m_ + k, q * m_ + (k + 1) % m_, q * m_ + m_ + (k + 1) % m_, q * m_ + m_ + k)[::-1] for q in range(3) for k in range(m_)], bpy.data.materials['forest_leaves_03'], c, mm=False)
    small = lambda i, x, k, s=.45: (potsoil(V3(*on(i, x)) + V3(0, 0, PH * k_ * s * .80), .10 * s), pot(on(i, x), r.uniform(0, 6), s), P.grown(f'cactus{k}', V3(*on(i, x)) + V3(0, 0, PH * k_ * s * .80), r.uniform(0, 6), .9 if k != 1 else .85))
    small(0, 2.45, 0, .6); small(0, 2.72, 1, .55); P.scan('cheiridopsis_succulent', 5, on(0, 3.1), 1, .6); small(1, 2.40, 1, .42); small(1, 2.62, 2, .42); small(1, 3.32, 0, .42)
    P.scan('vintage_radio_transceiver', 0, V3(*on(2, 2.80, 17.08)) + V3(0, 0, .145), .12, 1.45); P.find('radio', 'the shelf behind the old radio', V3(*on(2, 2.46, 17.12)) + V3(0, 0, .055), .085, V3(*on(2, 2.40, 17.12)) + V3(0, 0, .004))
    for k in range(3): P.scan('brass_goblets', k, V3(*on(1, 2.92 + .14 * k, 17.02)), k, .62)
    for k in range(4): [pot(V3(*on(3, 2.42 + .22 * k)) + V3(0, 0, j * PH * k_ * .46 * .24), r.uniform(0, 6), .46) for j in range(1 + k % 3)]
    P.scan('watering_can_metal_01', 0, on(4, 3.1), .3, .8); P.scan('potted_plant_04', 0, on(4, 2.5), 0, .85)
    # -- under and beside it
    P.scan('wooden_crate_01', 0, (2.55, 15.35, G0), 1.45, .82); P.scan('wooden_crate_01', 1, None, M=Matrix.Translation((2.55, 15.35, G0)) @ Matrix.Rotation(1.45, 4, 'Z') @ Matrix.Scale(.82, 4) @ Matrix.Translation((.02, .11, .10)) @ Matrix.Rotation(-.36, 4, 'X')); P.find('crate', 'the crate under the bench', (2.55, 15.35, G0 + .15), .15, (2.56, 15.40, G0 + .035), s=1.2)
    P.scan('wooden_bucket_01', 0, (2.35, 14.10, G0), .5, .95); P.kind('fallen', flora.fallen); P.kind('fallen2', flora.fallen, seed=21, R=.5, n=60)
    # -- the lemon tree in its pot by the path
    P.kind('lemontree', flora.lemon_tree); tips = P.kinds['lemontree'][2]; lt = V3(.28, 17.02, G0 + PH * k_ * 1.55 * .82); pot((lt.x, lt.y, G0), 0, 1.55); P.grown('lemontree', lt, .6, 1.0); potsoil((lt.x, lt.y, lt.z - .012), .150)
    for q in tips[:22]: P.scan('lemon', 0, lt + Matrix.Rotation(.6, 3, 'Z') @ Vector(q) - V3(0, 0, .055), r.uniform(0, 6), r.uniform(.65, .9), (r.gauss(0, .2), r.gauss(0, .2)))
    # -- the maker's bench
    P.scan('binder_notebook', 0, (-1.13, 14.78, TZ), math.pi / 2 + .12, 1.15); P.scan('vintage_oil_lamp', 0, (-1.55, 15.28, TZ), 0, .82); P.scan('screwdrivers_02', 0, (-1.10, 15.22, TZ + .012), .5, .8); P.scan('screwdrivers_02', 1, (-1.16, 15.30, TZ + .012), .8, .8); P.scan('pliers', 0, None, M=Matrix.Translation((-1.15, 14.38, TZ + .009)) @ Matrix.Rotation(1.2, 4, 'Z') @ Matrix.Rotation(math.pi / 2, 4, 'X') @ Matrix.Scale(.8, 4)); P.scan('magnifying_glass_01', 0, None, M=Matrix.Translation((-1.38, 14.42, TZ + .014)) @ Matrix.Rotation(-.7, 4, 'Z') @ Matrix.Rotation(-math.pi / 2, 4, 'X') @ Matrix.Scale(.8, 4)); P.scan('small_oil_can_01', 0, (-1.62, 14.45, TZ), .4, .8)
    P.scan('vintage_pocket_watch', 0, None, M=Matrix.Translation((-1.42, 14.98, TZ + .0095)) @ Matrix.Rotation(2.0, 4, 'Z') @ Matrix.Rotation(-math.pi / 2, 4, 'X') @ Matrix.Scale(1.0, 4)); P.kind('cogs', cogs); P.kind('cogs2', cogs, seed=5, n=9); P.grown('cogs', (-1.30, 15.06, TZ - .0005), 0, .9); P.grown('cogs2', (-1.52, 14.72, TZ - .0005), 1, .8); P.crafts = [dict(p=(-1.20, 15.06, TZ + .0061), yaw=.5, tilt=.05, off=['fore', 'hind', 'wing', 'crystal']), dict(p=(-1.42, 14.78, TZ + .0061), yaw=-.4, tilt=.0, off=['fore', 'hind', 'ant', 'fla', 'head', 'man', 'prob', 'tib2', 'fem2', 'tar2']), dict(p=(-1.03, 14.52, TZ + .0061), yaw=.2, tilt=.0, off=[])]
    M = Matrix.Translation((-1.13, 14.78, TZ)) @ Matrix.Rotation(math.pi / 2 + .12, 4, 'Z') @ Matrix.Scale(1.15, 4); n = len(Vp); g = 8; T = P.rays()       # what is drawn on the notebook's page
    for j in range(g + 1):
        for i in range(g + 1): a, b = i / g, j / g; x, y = .006 + a * .128, -.084 + b * .168; h = T.ray_cast(M @ V3(x, y, .06), V3(0, 0, -1), .2)[0]; q = M @ V3(x, y, .0); Vp.append((q.x, q.y, h.z + .0007 if h and abs(h.z - TZ - .0135) < .003 else TZ + .0142)); Up.append((a * .5, b))
    Fp += [(n + j * (g + 1) + i, n + j * (g + 1) + i + 1, n + (j + 1) * (g + 1) + i + 1, n + (j + 1) * (g + 1) + i) for j in range(g) for i in range(g)]; mesh_obj('pages', Vp, Fp, page_material(), c, uvs=Up, mm=False)
    HV = Matrix.Translation((-1.28, 16.28, TZ2 + .345)) @ Matrix.Rotation(1.12, 4, 'Z'); P.kind('hive', hive); P.grown('hive', None, M=HV); P.kind('pollen_fill', fill); P.hive = HV; P.find('hive', 'the works inside the hive', tuple(HV @ V3(0, .055, -.075)), .055, tuple(HV @ V3(.05, .060, -.1355)))
    P.scan('wooden_ladder', 0, (-1.62, 13.98, G0 + 1.10 * .92), 1.35, .92); P.scan('potted_plant_04', 0, (-1.60, 16.72, TZ2), 0, 1.0); P.scan('wicker_basket_01', 0, (-.62, 13.92, G0), .3, 1.1); P.scan('wooden_crate_01', 0, (-.55, 17.08, G0), .15, .8)
    for i, x, y, z, s in ((6, -.55, 17.08, G0 + .20, .75), (2, -.62, 13.92, G0 + .03, .9)): P.scan('cheiridopsis_succulent', i, (x, y, z), r.uniform(0, 6), s)
    for k, (x, y) in enumerate(((.42, 13.86), (.44, 15.3), (1.88, 13.86), (.42, 16.35))): it = L[('potted_plant_01', 'potted_plant_02')[k % 2]][0]; house.put(st.pl, it, (x, y, G0), r.uniform(0, 6.28), .95)
    P.flower('orchid0', (-1.62, 16.0, TZ2), .9, .9); P.flower('orchid1', V3(*on(0, 3.42, 17.0)), -.4, .8)
    for x, y, s in ((.78, 13.44, 1.0), (1.42, 13.44, .8), (1.65, 13.44, 1.1), (.70, 18.48, 1.2), (1.05, 18.48, .85), (1.5, 18.48, 1.25), (-.2, 15.96, .8), (2.1, 15.96, .7)): P.grown('ivy_hang', (x, y, 3.72), r.uniform(0, 6.28), s)
    low((.42, .55), (13.8, 17.3), 16, (SOR, WEED), (.3, .5), .12); low((1.78, 1.9), (13.8, 17.3), 16, (SOR, WEED), (.3, .5), .12)
    # ==== the wild end
    LM = Matrix.Translation((-.42, 19.15, .275)) @ Matrix.Rotation(1.02, 4, 'Z') @ Matrix.Rotation(-.05, 4, 'Y'); V, F = bark_log(); mesh_obj('log', [tuple(LM @ V3(*v)) for v in V], F, house.tex_material('bark_brown_02', 1.4, (.95, .9, .85), wet=0, name='bark'), c, mm=False); P.log = LM; P.find('log', 'the hollow log', tuple(LM @ V3(.05, 0, -.02)), .13, tuple(LM @ V3(.08, .0, -.108)), s=1.3)
    P.scan('tree_stump_01', 0, (2.85, 19.45, .20), 1.0, .72); P.scan('dead_tree_trunk', 0, (-1.35, 19.9, .30), 1.25, .85, (0, .10)); P.scan('dry_branches_medium_01', 0, (.05, 20.0, .14), .4, .9); P.scan('dry_branches_medium_01', 1, (2.2, 18.5, .14), 1.4, .9); P.scan('dry_branches_medium_01', 2, (1.35, 19.8, .03), 2.2, .8); [P.scan('bark_debris_01', k, (r.uniform(-1.2, .5), r.uniform(18, 20.5), .12), r.uniform(0, 6), .6) for k in range(4)]
    P.scan('wooden_bucket_01', 0, None, M=Matrix.Translation((2.42, 18.22, .315)) @ Matrix.Rotation(.9, 4, 'Z') @ Matrix.Rotation(math.pi / 2 + .10, 4, 'X')); P.find('bucket', 'the fallen bucket', tuple(V3(2.42, 18.22, .30) + Matrix.Rotation(.9, 3, 'Z') @ V3(0, -.17, 0)), .13, tuple(V3(2.42, 18.22, .163) + Matrix.Rotation(.9, 3, 'Z') @ V3(0, -.16, 0)), s=1.2)
    T = P.rays()
    for k in range(26):
        u = r.uniform(-.5, .5); a = r.uniform(.3, 2.8); h, nn, *_ = T.ray_cast(LM @ V3(u, math.cos(a) * .4, math.sin(a) * .4), (LM.to_3x3() @ V3(0, -math.cos(a), -math.sin(a))), .5)
        if not h: continue
        nn = nn if nn.z > 0 else -nn; M = Matrix.Translation(h - nn * .004) @ frame((nn + V3(0, 0, .7)).normalized()).to_4x4() @ Matrix.Rotation(r.uniform(0, 6), 4, 'Z')
        if k < 9: P.grown(f'bonnet{k % 3}' if k % 3 else f'bolete{k % 2}', None, M=M @ Matrix.Scale(r.uniform(.7, 1.1), 4))
        else: house.put(st.pl, r.choice(L[SOR] + L[FERN]), tuple(h), r.uniform(0, 6.28), r.uniform(.25, .5))
    for k in range(30): x = r.uniform(X0 + .3, X1 - .3); P.grown(('fallen', 'fallen2')[k % 2], (x, r.uniform(17.5, 20.8), .012 if PATH[0] < x < PATH[1] else .155), r.uniform(0, 6.28), r.uniform(.8, 1.2))
    for y in (13.9, 14.9, 16.0, 16.9): P.grown('fallen', (1.17 + r.uniform(-.2, .2), y, .012), r.uniform(0, 6), .8)
    low((-2.0, .5), (17.6, 20.8), 80, (NET, SHR, WEED, FERN), (.7, 1.5)); low((1.85, 3.4), (17.7, 20.8), 70, (NET, SHR, WEED, FERN), (.7, 1.5)); low((-2.0, -.9), (18.2, 20.8), 26, (NET, SHR), (1.6, 2.6)); low((2.6, 3.4), (18.4, 20.8), 22, (NET, SHR), (1.6, 2.6)); low((.7, 1.65), (18.0, 20.7), 34, (SOR, WEED, CEL), (.3, .7), .01)
    for k in range(22): x = r.uniform(-1.6, .5) if k % 2 else r.uniform(1.85, 3.2); house.put(st.pl, r.choice(L['flower_gazania'] if k % 3 else L['dandelion_01']), (x, r.uniform(17.6, 20.5), .13), r.uniform(0, 6.28), r.uniform(.8, 1.3))
    iv = ('ivy_wall', 'ivy_wall2')
    for k in range(60):      # ivy in through both walls and over the roof bars
        s_ = -1 if k % 2 else 1; y = r.uniform(17.5, 20.8); xw = (X0 + .05 if s_ < 0 else X1 - .05); P.grown(iv[k % 4 == 1], None, M=Matrix.Translation((xw, y, r.uniform(.6, 2.2))) @ Matrix.Rotation(-s_ * math.pi / 2, 4, 'Z') @ Matrix.Scale(r.uniform(.9, 1.35), 4))
    for k in range(110):
        s_ = -1 if k % 2 else 1; pf = house.profile(s_, 20); i = r.randrange(0, 19); a, b = pf[i], pf[i + 1]; t = (b - a).normalized(); n_ = Vector((t.z * (1 if s_ < 0 else -1), 0, -abs(t.x))).normalized() if 1 else t; n_ = Vector((XC - a.x, 0, 1.9 - a.z)); n_ = (n_ - t * n_.dot(t)).normalized(); X = t.cross(-n_).normalized(); R = Matrix((X, -n_, t)).transposed() if Matrix((X, -n_, t)).transposed().determinant() > 0 else Matrix((-X, -n_, t)).transposed(); y = 17.6 + 3.2 * r.random() ** .8; P.grown(iv[k % 3 == 0], None, M=Matrix.Translation(Vector((a.x, y, a.z)) + n_ * .05) @ R.to_4x4() @ Matrix.Scale(r.uniform(.9, 1.4), 4))
    for k in range(16): P.grown(('ivy_hang', 'ivy_hang2')[k % 2], (r.uniform(-1.4, 2.8), r.uniform(18.0, 20.7), 0), M=None) if 0 else P.grown(('ivy_hang', 'ivy_hang2')[k % 2], (lambda x, y: (x, y, 3.0 + 1.75 * math.sqrt(max(0, 1 - ((x - XC) / 3) ** 2)) - .12))(r.uniform(-1.3, 2.7), r.uniform(18.0, 20.7)), r.uniform(0, 6), r.uniform(.8, 1.3))
    for k in range(12): P.grown('ivy_floor', (r.uniform(-1.9, .4) if k % 2 else r.uniform(1.9, 3.3), r.uniform(17.6, 20.6), .15), r.uniform(0, 6), r.uniform(.8, 1.2))
    P.kind('nest', fauna.nest); NP = V3(2.68, 18.48, 3.775); P.grown('nest', NP, 0, 1.15); P.find('nest', "the robin's nest", NP + V3(0, 0, .035), .075, NP + V3(-.035, -.012, .028)); P.nest = tuple(NP)
    P.kind('sash', sash); P.kind('web', web); SM = Matrix.Translation((-.06, 17.72, .16)) @ Matrix.Rotation(.10, 4, 'Z') @ Matrix.Rotation(-.10, 4, 'X'); P.grown('sash', None, M=SM); P.web = SM @ Matrix.Translation((0, 0, .52)); P.grown('web', None, M=P.web)
    # and one by the door, so that the first beds hide something too
    q = Matrix.Rotation(-2.0, 3, 'Z'); pot(None, s=.95, M=Matrix.Translation((2.02, -2.62, .12 + PR * k_ * .95)) @ Matrix.Rotation(-2.0, 4, 'Z') @ Matrix.Rotation(math.pi / 2 + .10, 4, 'X')); P.find('doorpot', 'the flowerpot by the door', tuple(V3(2.02, -2.62, .225) + q @ V3(0, -.10, 0)), .075, tuple(V3(2.02, -2.62, .141) + q @ V3(0, -.07, 0))); clear_near(2.02 - .15, -2.62, .30, 1.0)
    # -- a brass wheel waits in each hiding place
    P.kind('cog', cog)
    T = P.rays()
    for f in P.finds:      # each lies flat on whatever is really there
        g = V3(*f['gear']); w = {'fall': .14, 'nest': .028}.get(f['key'], .012); best = None
        for i in range(-4, 5):
            for j in range(-4, 5):
                q = g + V3(i / 4 * w, j / 4 * w, .02 if f['key'] not in ('fall', 'nest') else .06); hs = [T.ray_cast(q + V3(a * .011, b * .011, 0), V3(0, 0, -1), .4)[0] for a, b in ((0, 0), (1, 0), (-1, 0), (0, 1), (0, -1))]
                if None in hs or (f['key'] == 'fall' and min(h.z for h in hs) < .185) or (f['key'] != 'fall' and min(h.z for h in hs) < g.z - .035): continue
                zs = [h.z for h in hs]; k = (max(zs) - min(zs)) + .06 * math.hypot(i, j) / 4 * w; best = min(best or (9, 0), (k, (q.x, q.y, max(zs) + .003)))
        if best: f['gear'] = list(best[1])
        print('GEAR', f['key'], best)
    for f in P.finds: P.grown('cog', None, M=Matrix.Translation(f['gear']) @ frame(Vector((.12, -.1, 1))).to_4x4() @ Matrix.Scale(f['s'], 4))
    paint = bpy.data.materials['iron_paint']; mats = {'iron': paint, 'brick': bpy.data.materials['mossy_brick'], 'stone': bpy.data.materials['flag']}
    for k, b in P.solids.items(): V, F, _ = b.parts['x']; mesh_obj('p_' + k, V, F, mats[k], c, smooth=k == 'iron', mm=False)
    st.sc['finds'] = json.dumps(P.finds); bpy.context.view_layer.update(); print('PLACES', len(c.objects), 'flowers', len(P.flowers), 'finds', len(P.finds)); P.pool = POOL + (WATER,); st.places = P; return P
