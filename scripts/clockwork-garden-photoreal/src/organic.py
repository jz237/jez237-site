"""Things grown rather than scanned: meshes whose colour, kind of surface and way of moving are painted on their points, so that Cycles and the browser draw the same thing. Metres, Z up."""
import bpy, math, random, numpy as np
from mathutils import Vector, Matrix, noise
from mathutils.bvhtree import BVHTree
from lib import Mat, tube, frame, bezier, ellipsoid, lathe
MATTE, LEAF, METAL, WET, FILM = range(5)         # what a point is made of: LEAF lets light through, FILM is an insect's wing
WAVE, THROAT, HEAD, WL, WR = 10, 11, 9, 7, 8     # how a point moves (1..6: legs); its fraction says how much
S = lambda a, b, t: (lambda x: x * x * (3 - 2 * x))(min(1.0, max(0.0, (t - a) / (b - a)))) if a != b else float(t > a)
lerp = lambda a, b, k: tuple(x + (y - x) * k for x, y in zip(a, b))
nz = lambda *p: noise.noise(p if len(p) == 3 else (*p, 0))
def skin_material():
    m = bpy.data.materials.get('skin')
    if m: return m
    m = Mat('skin'); at = m.n('Attribute', attribute_name='Col'); par = m.n('SeparateXYZ', {0: m.n('Attribute', attribute_name='Par').outputs['Vector']}); k, ro = par.outputs[0], par.outputs[1]; P = m.coord('Object')
    f1 = m.noise(P, 1100, 4); f2 = m.noise(P, 140, 4); g = m.math('ADD', m.rng(f1, .3, .7, .84, 1.12), m.rng(f2, .3, .7, -.08, .08)); col = m.mix(1.0, at.outputs['Color'], m.n('CombineXYZ', {0: g, 1: g, 2: g}).outputs[0], 'MULTIPLY'); is_ = lambda v: m.math('COMPARE', k, float(v), .4)
    nb = m.bump(f1, .35, .0002); p = m.n('BsdfPrincipled', {'Base Color': col, 'Roughness': ro, 'Metallic': is_(METAL), 'Normal': nb, 'Specular IOR Level': .42, 'Coat Weight': m.math('MULTIPLY', is_(WET), .9), 'Coat Roughness': .05})
    t = m.n('BsdfTranslucent', {'Color': m.mix(1.0, col, (1.25, 1.2, .85), 'MULTIPLY'), 'Normal': nb}); a = m.n('MixShader', {0: m.math('MULTIPLY', is_(LEAF), .42), 1: p.outputs[0], 2: t.outputs[0]})
    lw = m.n('LayerWeight', {'Blend': .3}); film = m.n('MixShader', {0: m.math('ADD', m.math('MULTIPLY', lw.outputs['Fresnel'], .7), .06, clamp=True), 1: m.n('BsdfTransparent', {'Color': (.93, .95, .95)}).outputs[0], 2: m.n('BsdfGlossy', {'Color': (.9, .97, 1.0), 'Roughness': .12}).outputs[0]})
    return m.done(m.n('MixShader', {0: is_(FILM), 1: a.outputs[0], 2: film.outputs[0]}))
class Skin:
    def __init__(self): self.V, self.F, self.C, self.P, self.n = [], [], [], [], 0
    def add(self, V, F, col, mat=MATTE, ro=.6, k=0, M=None):
        """col, ro, k: one value, one per point, or a function of the point."""
        V = [Vector(v) for v in V]; per = lambda q: [q(v) for v in V] if callable(q) else q if isinstance(q, list) else [q] * len(V); C, R, K = per(col), per(ro), per(k)
        if M is not None: V = [M @ v for v in V]
        self.V += [tuple(v) for v in V]; self.C += [tuple(c[:3]) for c in C]; self.P += [(mat, r, q) for r, q in zip(R, K)]; self.F += [tuple(i + self.n for i in f) for f in F]; self.n += len(V); return self
    def sheet(self, fn, nu, nv, mat=LEAF, ro=.5, k=0, M=None, wrap=False):
        """fn(u, v) → (place, colour)"""
        Q = [fn(i / nu, j / nv) for i in range(nu + 1) for j in range(nv if wrap else nv + 1)]; w = nv if wrap else nv + 1; F = [(i * w + j, i * w + (j + 1) % w, (i + 1) * w + (j + 1) % w, (i + 1) * w + j) for i in range(nu) for j in range(nv)]
        return self.add([q[0] for q in Q], F, [q[1] for q in Q], mat, ro, k, M)
    def tube(self, P, r, col, seg=8, mat=MATTE, ro=.6, k=0, M=None): V, F = tube(P, r, seg); return self.add(V, F, col, mat, ro, k, M)
    def ball(self, c, r, col, nu=16, nv=10, mat=MATTE, ro=.6, k=0, rot=None, M=None): V, F = ellipsoid(c, r, nu, nv, rot); return self.add(V, F, col, mat, ro, k, M)
    def lathe(self, prof, o, ax, col, seg=32, mat=MATTE, ro=.6, k=0, M=None): V, F = lathe(prof, o, ax, seg); return self.add(V, F, col, mat, ro, k, M)
    def join(self, other, M=None): return self.add(other.V, other.F, other.C, 0, 0, 0, M)._par(other)
    def _par(self, o): self.P[-o.n:] = o.P; return self
    def mesh(self, name, want=None):
        V, F, C, P = self.V, self.F, self.C, self.P
        if want is not None:       # only the faces whose first point moves this way
            F = [f for f in F if want(P[f[0]][2])]; use = sorted({i for f in F for i in f}); at = {i: j for j, i in enumerate(use)}; F = [tuple(at[i] for i in f) for f in F]; V, C, P = [V[i] for i in use], [C[i] for i in use], [P[i] for i in use]
        me = bpy.data.meshes.new(name); me.from_pydata(V, [], F); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); a = me.attributes.new('Col', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.c_[np.array(C, np.float32).reshape(-1, 3), np.ones(len(V))].astype(np.float32).ravel()); b = me.attributes.new('Par', 'FLOAT_VECTOR', 'POINT'); b.data.foreach_set('vector', np.array(P, np.float32).ravel()); me.materials.append(skin_material()); me.update(); return me
    def obj(self, name, c, M=None, want=None):
        o = bpy.data.objects.new(name, self.mesh(name, want)); c.objects.link(o)
        if M is not None: o.matrix_world = M
        return o
def fuse(parts, vox, smooth=6, relax=.5):
    """Runs balls and tubes together into one skin: parts [(V, F)] → V, F"""
    me = bpy.data.meshes.new('f'); V, F = [], []
    for v, f in parts: n = len(V); V += [tuple(q) for q in v]; F += [tuple(i + n for i in g) for g in f]
    me.from_pydata(V, [], F); o = bpy.data.objects.new('f', me); bpy.context.scene.collection.objects.link(o); q = o.modifiers.new('r', 'REMESH'); q.mode = 'VOXEL'; q.voxel_size = vox; s = o.modifiers.new('s', 'SMOOTH'); s.factor = relax; s.iterations = smooth; bpy.context.view_layer.update(); e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); m = e.to_mesh(); r = [v.co.copy() for v in m.vertices], [tuple(p.vertices) for p in m.polygons]; e.to_mesh_clear(); bpy.data.objects.remove(o); return r
def blade(L, W, prof, b0, b1, cup=.2, ruf=.05, seed=0, col=lambda u, v: (.1, .2, .04), keel=.0, side=0.0):
    """A petal or a leaf along +Y with its face to +Z: prof(u) its half width, b0..b1 how it bends (radians up from flat). → fn for Skin.sheet"""
    N = 60; line = []; y = z = 0.0
    for i in range(N + 1): th = b0 + (b1 - b0) * (i / N) ** 1.2; line.append((y, z, th)); y += math.cos(th) * L / N; z += math.sin(th) * L / N
    def fn(u, v):
        k = u * N; i = min(N - 1, int(k)); f = k - i; a, b = line[i], line[i + 1]; cy, cz, th = (a[q] + (b[q] - a[q]) * f for q in range(3)); s = v * 2 - 1; hw = W * prof(u); up = cup * hw * s * s + ruf * W * nz(u * 4 + seed, s * 1.5, seed * 1.7) + ruf * .9 * W * nz(u * 9 + seed, 3 * math.copysign(1, s), seed) * abs(s) ** 3 - keel * W * math.exp(-(s / .08) ** 2)
        return Vector((s * hw + side * u * u, cy - math.sin(th) * up, cz + math.cos(th) * up)), col(u, s)
    return fn
def tree_of(sk): return BVHTree.FromPolygons(sk.V, sk.F)
def perch(tree, p, n, x, legs, lift=.0068, hold=.013):
    """Where a bee stands on any surface: p on it, n away from it, x the way it faces. → dict(org, R, feet), in the surface's own frame. legs: {name: foot in the bee's millimetres}"""
    n = Vector(n).normalized(); x = Vector(x); x = (x - n * x.dot(n)).normalized(); y = n.cross(x); R = Matrix((x, y, n)).transposed(); h = tree.ray_cast(Vector(p) + n * .006, -n, .03)[0]; o = (h or Vector(p)) + n * lift; feet = {}
    for L, F in legs.items(): q = o + R @ (Vector((F[0], F[1], 0)) * .001); h = tree.ray_cast(q + n * .002, -n, hold); feet[L] = list(h[0] if h[0] else q - n * lift * .95)
    return dict(org=list(o), R=[list(r) for r in R], feet=feet)
