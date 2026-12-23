"""The film's second half: the places beyond the first beds, and what lives in them. film.py calls these like its own shots."""
import bpy, math, random
import numpy as np
from mathutils import Vector, Matrix, Euler
from mathutils.bvhtree import BVHTree
from organic import Skin, tube
import film, fauna, places, bee_rig, organic
from film import S, mixf, wob, catmull, Pose, alive, tuck, flight, feed, bake, run, FPS, LEGS, MM, Z, solve
V3 = lambda *a: Vector(a)
yaw_ = lambda p, a, pit=0, s=1: Matrix.Translation(p) @ Matrix.Rotation(a, 4, 'Z') @ Matrix.Rotation(pit, 4, 'Y') @ Matrix.Scale(s, 4)
KN = fauna.KINDS

# ---- creatures: wings are parts that turn; everything softer is moved point by point before each frame
class Beast:
    def __init__(self, st, skin, name, head=(0, 0, 0), size=.03):
        self.st, self.head, self.size = st, Vector(head), size; self.root = bpy.data.objects.new(name, None); self.root.rotation_mode = 'QUATERNION'; st.root.objects.link(self.root); self.wing = {}
        fl = lambda k: math.floor(k + .001); K = {fl(p[2]) for p in skin.P}; self.body = skin.obj(name + '_b', st.root, want=lambda k: fl(k) not in (7, 8)) if K - {7, 8} else None
        if self.body: self.body.parent = self.root; me = self.body.data; n = len(me.vertices); a = np.empty(n * 3, np.float32); me.vertices.foreach_get('co', a); self.V = a.reshape(-1, 3).copy(); q = np.empty(n * 3, np.float32); me.attributes['Par'].data.foreach_get('vector', q); q = q.reshape(-1, 3)[:, 2]; self.code = np.floor(q + .001).astype(int); self.fr = np.clip((q - self.code) / .98, 0, 1)
        for c, s in ((7, -1), (8, 1)):
            if c in K: self.wing[s] = self.hang(skin.obj(f'{name}_w{s}', st.root, want=lambda k, c=c: fl(k) == c))
    def hang(self, o): o.parent = self.root; o.rotation_mode = 'QUATERNION'; o.cycles.motion_steps = 5; return o
    def go(self, dur, at, beat=None, sub=1, off=(0, 0, 0)):
        """at(t) → world matrix; beat(t) → the wings' angle"""
        n = int(round(dur * FPS)) + 1; ts = [i / sub for i in range((n + 1) * sub)] if beat else list(range(n + 1)); sec = lambda f: (f - 1) / FPS; M = [at(sec(f)) for f in ts]; s = M[0].to_scale().x; self.root.scale = (s,) * 3; bake(self.root, ts, M)
        for sd, o in self.wing.items(): bake(o, ts, [Matrix.Translation(off) @ Matrix.Rotation(sd * beat(sec(f)), 4, 'X') for f in ts])
        return self
    def pose(self, look=(0, 0), throat=0.0, wave=None, legs=None):
        V = self.V.copy(); c, f = self.code, self.fr
        for i in range(1, 7):
            if legs is not None and (c == i).any(): m = c == i; V[m] += np.array(legs[i - 1], np.float32) * f[m, None]
        m = c == 9
        if m.any():
            d = V[m] - np.array(self.head, np.float32); a, b = look[0] * f[m], look[1] * f[m]; x, y, z = d.T; x, y = x * np.cos(a) - y * np.sin(a), x * np.sin(a) + y * np.cos(a); x, z = x * np.cos(b) + z * np.sin(b), z * np.cos(b) - x * np.sin(b); V[m] = np.c_[x, y, z] + np.array(self.head, np.float32)
        if wave: m = c == 10; ph, am = wave; u = np.clip(.5 - V[m, 0] / .115, 0, 1); V[m, 1] += am * .115 * (.10 + u * u) * np.sin(ph - u * 4.2)
        m = c == 11
        if m.any() and throat: q = V[m] - np.array((.25, 0, .4), np.float32) * .052; V[m] += q / (np.linalg.norm(q, axis=1)[:, None] + 1e-6) * throat * f[m, None]
        self.body.data.vertices.foreach_set('co', V.ravel()); self.body.data.update()
def gait(t, v, stride): return [(-stride * math.cos(p), 0, max(0, math.sin(p)) * stride * .7) for i in range(6) for p in [t * v * math.pi / (2 * stride) + (0 if i in (0, 3, 4) else math.pi)]]
SZ = dict(morpho=.052, swallowtail=.040, admiral=.030, orangetip=.022, zebra=.032, brimstone=.029, luna=.052, moth=.022); HZ = dict(morpho=4.8, swallowtail=6.5, admiral=8.5, orangetip=10, zebra=5.2, brimstone=8, luna=4.5, moth=12)
def flutter(st, kind, dur, pts, seed=1, t0=0.0, rest=None):
    """A butterfly along pts, thrown up a little by each stroke; rest: seconds from which it sits with its wings closing and opening"""
    s = SZ[kind]; b = Beast(st, fauna.butterfly(KN.index(kind), s, seed), f'{kind}{seed}', size=s); hz = HZ[kind]; P = [Vector(p) for p in pts]; end = rest or dur
    ph = lambda t: 2 * math.pi * hz * (t + t0) + .8 * wob(t, seed + 60, 1.5); gl = lambda t: S(.15, .5, wob(t, seed + 90, .9)); pos = lambda t: catmull(P, min(1, max(0, t / end))) + (V3(.35 * s * wob(t, seed, 2.2), .35 * s * wob(t, seed + 5, 2), -.16 * s * math.sin(ph(t)) * (1 - gl(t))) + V3(0, 0, .5 * s * wob(t, seed + 9, 1.8))) * (1 if not rest else 1 - S(end - .4, end, t))
    def at(t):
        q = min(t, end - .06); v = catmull(P, min(1, (q + .06) / end)) - catmull(P, max(0, (q - .06) / end)); a = math.atan2(v.y, v.x) + .35 * wob(t if not rest else min(t, end), seed + 20, 1.6); return yaw_(pos(t), a, -.30 * (1 - (S(end - .3, end, t) if rest else 0)))
    def beat(t):
        fly = .42 + .92 * math.sin(ph(t)) * (1 - gl(t)) - .15 * gl(t)
        return fly if not rest else mixf(fly, .75 + .62 * math.sin(t * 2.4 + seed), S(end - .1, end + .15, t))
    return b.go(dur, at, beat, 6)
def dragonfly(st, dur, pts, seed=1):
    b = Beast(st, fauna.dragonfly(seed), f'dragonfly{seed}', size=.074); P = [Vector(p) for p in pts]; n = len(P) - 1        # still, a dart, still
    def pos(t): x = min(n - 1e-6, max(0, t / dur * n)); i = int(x); return P[i].lerp(P[i + 1], S(.62, .95, x - i)) + V3(wob(t, seed, 2), wob(t, seed + 4, 2), wob(t, seed + 8, 1.7)) * .005
    def at(t): v = pos(t + .10) - pos(t - .06); d = P[-1] - P[0]; w = min(1, v.length * 12); a = math.atan2(d.y + 9 * v.y, d.x + 9 * v.x) + .15 * wob(t, seed + 30, .8); return yaw_(pos(t), a, .25 * w)
    return b.go(dur, at, lambda t: .12 + .42 * math.sin(2 * math.pi * 30.7 * t), 16)
def fish(st, dur, pts, seed, hue):
    b = Beast(st, fauna.fish(seed, .115, hue), f'fish{seed}', size=.115); P = [Vector(p) for p in pts]
    def at(t): v = catmull(P, min(1, (t + .1) / (dur + .3))) - catmull(P, max(0, (t - .1) / (dur + .3))); return yaw_(catmull(P, max(0, t) / (dur + .3)), math.atan2(v.y, v.x))
    b.go(dur, at); st.each.append(lambda t: b.pose(wave=(t * 9 + seed, .13))); return b
def robin(st): return Beast(st, fauna.robin(1), 'robin', head=(.0076, 0, .0573), size=.135)
def still(b, M): b.root.scale = (M.to_scale().x,) * 3; b.root.location = M.translation; b.root.rotation_quaternion = M.to_quaternion(); return b

# ---- the stage, with its extras
def stage(seed=3):
    st = film.Stage(seed=seed); st.each = []; st.P = st.places; rig = bee_rig.build(st.root); st.legs = {L: tuple(rig.legs[L][3]) for L in LEGS}; return st, rig
def spots(st, kind, near=None):
    """Places to stand on a kind of flower: (flower's matrix, spot), the nearest to a point first"""
    out = [(Matrix(f['M']), q, f['kind']) for f in st.P.flowers if f['kind'].startswith(kind) for q in st.P.kinds[f['kind']][2]]; out.sort(key=lambda a: (a[0] @ Vector((a[1].get('any') or [a[1]])[0]['p']) - Vector(near)).length); res, tr = [], {}
    for M, q, k in out[:24]:
        if k not in tr: tr[k] = organic.tree_of(st.P.kinds[k][1])
        pose = lambda w, p=None: organic.perch(tr[k], p or w['p'], w['n'], w['x'], st.legs); res.append((M, dict(poses=[pose(w) for w in (q.get('any') or [q])], to=pose(q, q['to']) if q.get('to') is not None else None)))
    return res
def stand(M, pose):
    """→ the bee's matrix and its feet, in the world"""
    q = pose['R']; R = M.to_3x3().normalized() @ Matrix(q); return Matrix.LocRotScale(M @ Vector(pose['org']), R, None), {L: M @ Vector(p) for L, p in pose['feet'].items()}
def feet_on(P, F): inv = P.W.inverted(); P.feet = {L: (inv @ F[L]) / MM for L in LEGS}; return P
def flying(path, t, up=.22, bank=22, look=.16):
    v = path(t + .02) - path(t - .02); v = v if math.hypot(v.x, v.y) > 2e-4 else (lambda d: d.normalized() * .001 if d.length > 1e-6 else V3(0, .001, 0))(path(max(0, t) + .4) - path(max(0, t) - .4)); a = path(t + .15) + path(t - .15) - path(t) * 2; P = Pose(flight(path(t), v if v.length > 1e-5 else V3(0, 1, 0), max(-.7, min(.7, -(a.x * v.y - a.y * v.x) / (v.length + 1e-6) * bank)), up)); alive(P, t, .8); P.flap = 1.0; P.head = (.06 * wob(t, 5), look, 0); return tuck(P, t, 1.0)
def landing(t, TD, path, W, F, up=.3):
    """In along path, down at TD onto W with the feet at F, and there it feeds"""
    if t >= TD: P = Pose(W); feed(P, t); P.flap = 1 - S(TD + .08, TD + .5, t); P.spread = 1 - S(TD + .3, TD + 1.0, t); return feet_on(P, F)
    v = path(t + .03) - path(t - .03); q = flight(path(t), v if v.length > 1e-5 else W.col[0].to_3d(), 0, up).to_quaternion().slerp(W.to_quaternion(), S(TD - .7, TD - .02, t)); P = Pose(Matrix.LocRotScale(path(t), q, None)); alive(P, t, .8); P.flap = P.spread = 1.0; feet_on(P, F); return tuck(P, t, 1 - S(TD - .5, TD - .02, t))
def approach(pts, TD): return lambda t: (lambda u: catmull(pts, 1 - (1 - u) ** 1.55) + V3(wob(t, 90, 2.2), wob(t, 91, 2), wob(t, 92, 2.4)) * .004 * (1 - S(.75, 1, u)))(min(1, max(0, t / TD)))
def ripples(st, src, x0=-1.94, x1=.20, y0=7.03, y1=9.57, n=420):
    """The pool's surface, finely cut, with rings running out: src(t) → [(x, y, age, height)]"""
    old = next(o for o in bpy.data.objects if o.name.startswith('water_pool')); m = old.data.materials[0]; z = places.WATER; X, Y = np.meshgrid(np.linspace(x0, x1, n + 1), np.linspace(y0, y1, n + 1)); V = np.c_[X.ravel(), Y.ravel(), np.full(X.size, z)].astype(np.float32); bpy.data.objects.remove(old); i = np.arange(n * (n + 1)).reshape(n, n + 1)[:, :-1].ravel(); F = np.c_[i, i + 1, i + n + 2, i + n + 1]
    me = bpy.data.meshes.new('rings'); me.from_pydata(V.tolist(), [], F.tolist()); me.polygons.foreach_set('use_smooth', [True] * len(F)); me.materials.append(m); st.root.objects.link(bpy.data.objects.new('rings', me))
    def f(t):
        W = V.copy(); h = np.zeros(len(V), np.float32)
        for x, y, age, a in src(t):
            if 0 < age < 3: d = np.hypot(V[:, 0] - x, V[:, 1] - y); r = .24 * age; h += a * np.exp(-((d - r) / .035) ** 2) * np.cos((d - r) * 2 * math.pi / .030) * math.exp(-age * 1.1) * min(1, age * 8) / (1 + 5 * d)
        W[:, 2] += h; me.vertices.foreach_set('co', W.ravel()); me.update()
    st.each.append(f)
def shoot(st, rig, dur, bee, cam, **k):
    st.leaf_y = 99; run(st, rig, dur, (lambda t, F: bee(t)) if bee else None, cam, nave=False, **k)
def lead(path, D, *q):
    """A way for a butterfly that keeps company with the bee: offsets from the bee, evenly spread over the shot"""
    return [path(D * i / (len(q) - 1)) + V3(*a) for i, a in enumerate(q)]
def glow(st, at, to, watts, size, color=(1, .86, .66)):
    """A soft lamp out of the lens's sight, where an eye would have opened up to the dark"""
    d = bpy.data.lights.new('glow', 'AREA'); d.energy, d.size, d.color = watts, size, color; o = bpy.data.objects.new('glow', d); o.location = at; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = (Vector(to) - Vector(at)).to_track_quat('-Z', 'Y'); o.visible_camera = o.visible_glossy = o.visible_volume_scatter = False; st.root.objects.link(o)
trail = lambda path, D, n=60: [path(D * k / n) for k in range(n + 1)]

# ---- through the wisteria
def arch():
    st, rig = stage(); D = 5.2; pts = [(1.12, 4.3, 1.32), (1.20, 5.2, 1.40), (1.15, 6.15, 1.42), (1.02, 7.0, 1.30), (.55, 7.7, 1.02), (-.05, 8.2, .78)]; path = lambda t: catmull(pts, (t + .15) / (D + .5)) + V3(.012 * math.sin(t * 2.3), 0, .010 * math.sin(t * 6))
    flutter(st, 'zebra', D, lead(path, D, (.16, .42, .10), (.10, .34, .13), (-.10, .36, .11), (-.16, .30, .10), (-.02, .34, .20)), 2); flutter(st, 'swallowtail', D, lead(path, D, (-.22, .62, .02), (-.18, .50, .06), (-.14, .34, .05), (.10, .30, .08), (.22, .24, .12)), 3); flutter(st, 'orangetip', D, [(1.5, 7.4, 1.2), (1.3, 7.7, 1.35), (1.2, 8.6, 1.25), (1.5, 9.4, 1.4)], 4)
    def cam(t): b = path(t - .16); v = (path(t + .1) - path(t - .3)).normalized(); side = v.cross(Z).normalized(); return b - v * .125 + side * mixf(.035, -.045, S(.5, 4, t)) + V3(0, 0, .040), path(t) + v * .25 + V3(0, 0, .012), 22, .8, path(t)
    shoot(st, rig, D, lambda t: flying(path, t), cam, clear_n=16, reach=.35, fly=trail(path, D))
# ---- a foxglove, from the lip to the back of the bell
def fox():
    st, rig = stage(); L = [q for q in spots(st, 'foxglove0', (.40, 4.12, .85)) if q[1].get('to') and q[0].translation.y < 4.4]; M, sp = max(L[:14], key=lambda q: (q[0].to_3x3() @ Matrix(q[1]['poses'][0]['R'])).col[0].dot(V3(-.75, .62, .15))); W, F = stand(M, sp['poses'][0]); W1, F1 = stand(M, sp['to']); o = W.translation; X = W.col[0].to_3d(); D, TD = 5.0, 1.75; path = approach([o - X * .75 + V3(.35, -.1, .10), o - X * .42 + V3(.10, 0, .06), o - X * .17 + V3(0, 0, .035), o - X * .045 + V3(0, 0, .018), o], TD); side = X.cross(Z).normalized()
    def bee(t):
        if t < 2.5: return landing(t, TD, path, W, F)
        u = (t - 2.5) / 2.0; k = S(0, 1, u); P = Pose(W.lerp(W1, k)); feed(P, t); hop = lambda i: S(0, 1, min(1, max(0, u * 1.0 + .10 * math.sin(u * 22 + i * math.pi) * (0 < u < 1)))); feet_on(P, {L_: F[L_].lerp(F1[L_], hop(int(L_[0]) + (L_[1:] == '1'))) for L_ in LEGS}); return P
    flutter(st, 'brimstone', D, [o + V3(-.55, .5, .15), o + V3(-.25, .42, .06), o + V3(.1, .45, .12), o + V3(.5, .5, .02)], 5)
    cam = lambda t: (o - X * mixf(.090, .060, S(0, 5, t)) + side * mixf(.075, .048, S(0, 5, t)) + V3(0, 0, mixf(.030, .016, S(0, 5, t))), o + X * mixf(.004, .012, S(1.5, 4, t)) + V3(0, 0, .004), 30, 1.0, o); shoot(st, rig, D, bee, cam, reach=.12, fly=trail(path, TD))
# ---- over the lily pool
def pool():
    st, rig = stage(); D = 5.6; pts = [(.62, 6.9, .92), (.18, 7.22, .56), (-.22, 7.52, .430), (-.60, 7.98, .418), (-.80, 8.42, .425), (-.86, 8.85, .50), (-1.05, 9.3, .70)]; path = lambda t: catmull(pts, (t + .2) / (D + .5)) + V3(0, 0, .004 * math.sin(t * 8)); k0 = [i / 12 for i in range(int(D * 12))]
    ripples(st, lambda t: [(path(q).x, path(q).y, t - q, .00055 * math.exp(-((path(q).z - .418) / .03) ** 2)) for q in k0 if 0 < t - q < 3 and path(q).z < .48] + [(-1.3, 8.6, t - 1.2, .0008), (-.2, 8.4, t + .3, .0008), (-1.6, 7.8, t - 2.9, .0008)])
    dragonfly(st, D, [(-.35, 7.95, .60), (-.95, 8.15, .56), (-1.25, 8.65, .66), (-.55, 9.0, .60)], 1); dragonfly(st, D, [(-1.55, 8.6, .75), (-1.3, 7.9, .7), (-1.6, 7.5, .82)], 0)
    for i, q in enumerate((((-.1, 7.55, .28), (-.45, 7.85, .27), (-.72, 8.2, .29), (-1.2, 8.45, .27)), ((-.95, 8.0, .25), (-.72, 8.25, .27), (-.5, 8.6, .25), (-.2, 8.9, .26)), ((-1.4, 8.1, .29), (-1.0, 8.35, .28), (-.75, 8.7, .29), (-.9, 9.2, .27)), ((-.55, 7.75, .23), (-.9, 7.95, .24), (-1.3, 8.0, .23), (-1.6, 8.3, .25)))): fish(st, D, q, i + 1, i % 3)
    def cam(t): b = path(t - .14); v = path(t + .1) - path(t - .3); v.z = 0; v.normalize(); s = v.cross(Z); return V3(b.x, b.y, max(.425, b.z)) - v * .13 + s * mixf(.05, -.05, S(1, 4.5, t)) + V3(0, 0, mixf(.050, .030, S(0, 2, t))), path(t) + v * .10 - V3(0, 0, .006), 24, .9, path(t)
    shoot(st, rig, D, lambda t: flying(path, t), cam, clear_n=14, reach=.3, fly=trail(path, D))
# ---- a water lily, watched
def part_petals(st, kind, M, a, q, up, n=29, w=176):
    """The bee has room in the flower: any petal its body or a leg would pass through is a shorter one"""
    c, sk = kind[0], kind[1]; V0 = np.array(sk.V, np.float64); V = V0.copy(); size = np.ones(n)
    for go in range(14):
        tr = BVHTree.FromPolygons(V.tolist(), sk.F); pose = organic.perch(tr, V3(math.cos(a) * q, math.sin(a) * q, .028), (0, 0, 1), (-math.cos(a), -math.sin(a), 0), st.legs); R = Matrix(pose['R']); org = Vector(pose['org']) + V3(0, 0, up)
        if go == 0: o0 = org
        org = o0; l = (V[:n * w] - np.array(tuple(org))) @ np.array(R) * 1000; box = (l[:, 0] > -14.5) & (l[:, 0] < 9.5) & (np.abs(l[:, 1]) < 4.6) & (l[:, 2] > -2.6) & (l[:, 2] < 6); bad = set(np.nonzero(box.reshape(n, w).any(1))[0].tolist()); feet = {}
        for L, f in st.legs.items():
            g = org + R @ (Vector((f[0], f[1], 0)) * MM); hits = tr.ray_cast(g + R @ V3(0, 0, .001), R @ V3(0, 0, -1), .013)[0]; feet[L] = hits or g - R @ V3(0, 0, .0066); fl = R.transposed() @ (feet[L] - org) * 1000; hip = Vector((max(-1.5, min(5, f[0] * .35)), math.copysign(2.4, f[1]), -1.6)); d = fl - hip
            for kx in (.35, .55):
                for kz in (.6, 2.2):
                    kn = hip + d * kx + Vector((0, 0, kz)); J = [org + R @ (v * MM) for v in (hip, kn, kn.lerp(fl, .90))]
                    for p0, p1 in zip(J, J[1:]):
                        h = tr.ray_cast(p0, (p1 - p0).normalized(), (p1 - p0).length)
                        if h[0] is not None: i = sk.F[h[2]][0] // w; i < n and bad.add(i)
        if not bad: break
        for i in bad: size[i] = max(.30, size[i] * .86); s_ = slice(i * w, (i + 1) * w); root = V0[s_][:11].mean(0); V[s_] = root + (V0[s_] - root) * size[i]
    print('PETALS', go, sorted(bad), {i: round(float(z), 2) for i, z in enumerate(size) if z < 1}); me = next(iter(c.objects)).data; assert len(me.vertices) == len(V), (len(me.vertices), len(V)); me.vertices.foreach_set('co', V.astype(np.float32).ravel()); me.update()
    return stand(M, dict(org=list(org), R=pose['R'], feet={L: list(p) for L, p in feet.items()}))
def frog():
    st, rig = stage(); M, sp = min(spots(st, 'lily', (-.30, 7.86, .45))[:6], key=lambda q: (q[0] @ Vector(q[1]['poses'][0]['org']) - V3(-.26, 7.80, .44)).length); tr = organic.tree_of(P_[1]) if (P_ := st.P.kinds['lily0']) else None; pt = np.array(P_[1].V, np.float32); best = None      # where the petals leave most room for it
    for a in np.arange(0, 6.28, .13):
        for q in (.006, .012, .018, .024):
            for up in (0, .002, .004):
                pose = organic.perch(tr, V3(math.cos(a) * q, math.sin(a) * q, .028), (0, 0, 1), (-math.cos(a), -math.sin(a), 0), st.legs); org = Vector(pose['org']) + V3(0, 0, up); l = (pt - np.array(tuple(org), np.float32)) @ np.array(pose['R'], np.float32) * 1000; hit = ((l[:, 0] > -15) & (l[:, 0] < 11) & (np.abs(l[:, 1]) < 6) & (l[:, 2] > -3.2) & (l[:, 2] < 6)).sum() + .5 * ((l[:, 0] > -15) & (l[:, 0] < 3) & (np.abs(l[:, 1]) < 13) & (l[:, 2] > 1) & (l[:, 2] < 6)).sum(); W, F = stand(M, {**pose, 'org': list(org)}); f_ = W.col[0].to_3d().dot(V3(.6, .5, 0).normalized()); sc_ = hit + up * 800 + (99 if f_ < .1 else 0) - 3 * f_
                if best is None or sc_ < best[0]: best = (sc_, W, F, hit, a, q, up, f_)
    print('LILY', best[0], best[3:]); a, q, up = best[4:7]; W, F = part_petals(st, P_, M, a, q, up); o = W.translation; D = 4.4
    fr = still(Beast(st, fauna.frog(), 'frog', size=.052), yaw_(V3(-.13, 8.02, places.WATER + .006), -2.25)); st.each.append(lambda t: fr.pose(throat=.0024 * max(0, math.sin(t * 9)) * (1 if t % 2.2 < 1.5 else 0))); dragonfly(st, D, [(-.45, 8.55, .55), (-.05, 8.42, .56), (.02, 8.6, .62)], 2); fish(st, D, [(.05, 8.3, .28), (-.2, 8.1, .28), (-.5, 8.05, .27), (-.8, 8.2, .28)], 2, 0)
    def bee(t): P = Pose(W @ Matrix.Translation((.3 * MM * math.sin(t * 2.6), 0, 0))); feed(P, t); P.sweep, P.up = 2.84, .40; return feet_on(P, F)
    fo = lambda t: o.lerp(fr.root.location + V3(0, 0, .025), S(1.5, 2.5, t)); c = V3(-.40, 7.70, .468); cam = lambda t: (c + V3(-.02 + .012 * t, .006 * t, .004 * t), o.lerp(V3(-.13, 8.02, .41), mixf(.35, .62, S(1.2, 3, t))), 38, 1.3, fo(t)); shoot(st, rig, D, bee, cam, reach=.5, fly=())
# ---- on the pool's rim
def rim():
    st, rig = stage(); D = 3.4; c = V3(.27, 8.34, .4050); sn = Beast(st, fauna.snail(), 'snail', head=(.0314, 0, .0115), size=.032); at = lambda t: yaw_(c + V3(-.0003 * t, -.0030 * t, 0), -1.66); sn.go(D, at); st.each.append(lambda t: sn.pose(look=(.35 * wob(t, 3, .6), .25 * wob(t, 5, .5)))); la = Beast(st, fauna.ladybird(0), 'ladybird', size=.0078); so = bpy.data.objects['p_stone']; T = BVHTree.FromPolygons([so.matrix_world @ v.co for v in so.data.vertices], [tuple(q.vertices) for q in so.data.polygons]); la.go(D, lambda t: yaw_(T.ray_cast(c + V3(.003 + .0062 * t, -.070 + .010 * t, .03), V3(0, 0, -1), .08)[0] + V3(0, 0, .0002), 1.015)); st.each.append(lambda t: la.pose(legs=gait(t, .010, .0011)))
    flutter(st, 'orangetip', D, [(-.22, 8.62, .47), (-.12, 8.56, .462), (-.02, 8.60, .475), (.05, 8.70, .468), (.02, 8.86, .485)], 12); flutter(st, 'admiral', D, [(-.6, 9.0, .75), (-.35, 8.8, .62), (-.15, 9.0, .70), (.1, 9.3, .8)], 6); path = lambda t: V3(-.30 + .05 * t, 8.2 + .22 * t, .56 + .02 * math.sin(t * 2))
    cam = lambda t: (V3(.335 - .008 * t, 8.185 + .006 * t, .428), c + V3(-.010, .0, .016), 45, 1.4, c + V3(0, -.012, .012)); shoot(st, rig, D, lambda t: flying(path, t), cam, reach=.2, fly=())
# ---- the grotto
def splash(st, foot, mat, n=64):
    """Where the thread of water lands: drops thrown up, each on its own little arc, and rings on the rill"""
    r = random.Random(12); F = Vector(foot) + V3(0, 0, .002); V0, F0 = organic.ellipsoid((0, 0, 0), (1, 1, 1), 8, 6); V0 = np.array([tuple(v) for v in V0], np.float32); D = [(r.uniform(0, 6.28), r.uniform(.10, .42), r.uniform(.35, .95), r.uniform(.0007, .0019), r.random(), r.uniform(.8, 1.0)) for _ in range(n)]; me = bpy.data.meshes.new('splash'); me.from_pydata([(0, 0, -9)] * (n * len(V0)), [], [tuple(i + k * len(V0) for i in f) for k in range(n) for f in F0]); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.materials.append(mat); st.root.objects.link(bpy.data.objects.new('splash', me))
    def f(t):
        out = []
        for a, vh, vz, q, ph, sp in D:
            life = 2 * vz / 9.8 + .02; u = ((t / (life * 1.25) + ph) % 1) * life * 1.25; z = vz * u - 4.9 * u * u; p = F + V3(math.cos(a) * vh * u, math.sin(a) * vh * u, z if u < life else -.05); out.append(V0 * q * S(0, .02, u) * S(life, life - .03, u) + np.array(tuple(p), np.float32))
        me.vertices.foreach_set('co', np.concatenate(out).astype(np.float32).ravel()); me.update()
    st.each.append(f); Q = []; N = 70; mo = bpy.data.meshes.new('drops'); mo.from_pydata([(0, 0, -9)] * (N * len(V0)), [], [tuple(i + k * len(V0) for i in f_) for k in range(N) for f_ in F0]); mo.polygons.foreach_set('use_smooth', [True] * len(mo.polygons)); mo.materials.append(mat); st.root.objects.link(bpy.data.objects.new('drops', mo)); A_ = st.P.lip; Q = [(r.random(), r.uniform(0, 6.28), r.uniform(.004, .013), r.uniform(.0009, .0024), r.uniform(.25, .6)) for _ in range(N)]; H_ = A_.z - F.z; TF = math.sqrt(2 * H_ / 9.8)
    def drops(t):       # what comes away from the thread and falls beside it
        out = []
        for ph, a, off, q, u0 in Q: s_ = (t / TF + ph) % 1; u = s_ * s_; k_ = S(u0 - .1, u0 + .1, u) * S(1, .985, u); p = A_.lerp(F, u); p.x = A_.x + (F.x - A_.x) * s_ + math.cos(a) * off * s_; p.y = A_.y + math.sin(a) * off * 1.6 * s_; out.append(V0 * np.array([q, q, q * 1.3], np.float32) * k_ + np.array(tuple(p), np.float32))
        mo.vertices.foreach_set('co', np.concatenate(out).astype(np.float32).ravel()); mo.update()
    st.each.append(drops)
    k, m = 40, 90; ring = bpy.data.meshes.new('rill_rings'); R = np.linspace(.004, .15, m); A = np.arange(k) * 2 * math.pi / k; X, Y = (F.x + R[:, None] * np.cos(A)).ravel(), (F.y + R[:, None] * np.sin(A)).ravel(); i, j = np.meshgrid(np.arange(m - 1), np.arange(k), indexing='ij'); i, j = i.ravel(), j.ravel(); ring.from_pydata([(0, 0, 0)] * (m * k), [], np.c_[i * k + j, (i + 1) * k + j, (i + 1) * k + (j + 1) % k, i * k + (j + 1) % k].tolist()); ring.polygons.foreach_set('use_smooth', [True] * len(ring.polygons)); ring.materials.append(places.water_material()); st.root.objects.link(bpy.data.objects.new('rill_rings', ring))
    def g(t): h = .0011 * np.cos((R - .24 * t) * 2 * math.pi / .021) * np.exp(-R / .055) * (1 - R / .15); ring.vertices.foreach_set('co', np.c_[X, Y, F.z - .0012 + np.repeat(h, k)].astype(np.float32).ravel()); ring.update()
    st.each.append(g)
def grotto():
    st, rig = stage(); D = 5.4; P = st.P; pts = [(1.30, 11.0, .92), (1.02, 11.42, .80), (.72, 11.68, .72), (.46, 11.84, .66), (.33, 12.02, .58), (.18, 12.16, .48), (.02, 12.10, .42)]; path = lambda t: catmull(pts, (t + .1) / (D + .3)) + V3(0, .004 * math.sin(t * 5), .005 * math.sin(t * 6.4)); m = P.fall.data
    def water(t): V, _ = places.fall_mesh(P, t); m.vertices.foreach_set('co', np.array(V, np.float32).ravel()); m.update()
    st.each.append(water); splash(st, P.foot, P.fall.data.materials[0]); flutter(st, 'luna', D, [(.72, 12.75, .98), (.60, 12.40, .80), (.47, 12.18, .70), (.40, 11.98, .77), (.42, 11.70, .92), (.6, 11.5, 1.1)], 7); flutter(st, 'moth', D, [(.6, 12.4, .6), (.45, 12.2, .72), (.55, 12.0, .85), (.8, 12.2, .9)], 8); flutter(st, 'moth', D, [(.2, 11.4, .5), (.35, 11.55, .55), (.5, 11.4, .7), (.8, 11.5, .75)], 9)
    st.soft = True; glow(st, (1.05, 11.10, 1.25), (.20, 12.10, .55), .55, .5, (.92, .96, 1)); cam = lambda t: (V3(1.06, 11.40, .80).lerp(V3(.70, 11.70, .62), S(-.5, D + .6, t)), V3(.20, 12.06, .72).lerp(V3(.16, 12.06, .50), S(.5, D, t)), 25, .8, path(t)); shoot(st, rig, D, lambda t: flying(path, t), cam, clear_n=12, reach=.5, fly=trail(path, D))
# ---- the web
def web():
    st, rig = stage(); D = 3.8; P = st.P; C = P.web.translation; n = (P.web.to_3x3() @ V3(0, 1, 0)).normalized(); up = (P.web.to_3x3() @ V3(0, 0, 1)).normalized(); rt = up.cross(-n); sp = Beast(st, fauna.spider(), 'spider', size=.013); q0 = Matrix((-up, rt, (-up).cross(rt))).transposed()
    def at(t): k = S(1.55, 2.05, t); return Matrix.LocRotScale(C - n * .004 + rt * (.030 * k) + up * (.022 * k), q0 @ Matrix.Rotation(.9 * S(1.45, 1.6, t), 3, 'Z'), None)
    sp.go(D, at); st.each.append(lambda t: sp.pose(legs=[(.0012 * math.sin(t * 40 + i * 2) * (1.5 < t < 2.1),) * 3 for i in range(6)])); pts = [C + rt * .42 - n * .02 + up * .05, C + rt * .22 - n * .055 + up * .045, C + rt * .11 - n * .060 + up * .040, C - rt * .02 - n * .075 + up * .055, C - rt * .30 - n * .02 + up * .13]; path = lambda t: catmull(pts, (t + .1) / (D + .3)) + V3(0, 0, .004 * math.sin(t * 7)); flutter(st, 'orangetip', D, [C + n * .5 + rt * .3 + up * .05, C + n * .45 + rt * .1 + up * .12, C + n * .5 - rt * .15 + up * .04, C + n * .6 - rt * .4 + up * .2], 10)
    cam = lambda t: (C - n * mixf(.27, .20, S(-.5, 4, t)) - rt * mixf(.05, -.01, S(0, 4, t)) + up * .015, C + rt * .012 + up * .014, 32, 1.1, C.lerp(path(t), S(.6, 1.2, t) * (1 - S(1.7, 2.3, t)))); shoot(st, rig, D, lambda t: flying(path, t), cam, reach=.5, fly=trail(path, D))
# ---- the potting bench
def bench():
    st, rig = stage(); D = 4.6; tz = 1.03; pts = [(2.10, 13.95, 1.42), (2.42, 14.20, 1.31), (2.56, 14.52, 1.22), (2.60, 14.86, 1.185), (2.72, 15.22, 1.125), (2.80, 15.55, 1.16), (2.62, 15.95, 1.30)]; path = lambda t: catmull(pts, (t + .1) / (D + .3)) + V3(0, 0, .005 * math.sin(t * 5.5)); la = Beast(st, fauna.ladybird(1), 'ladybird', size=.0078); la.go(D, lambda t: yaw_(V3(2.60 + .010 * t, 15.32, tz + .0005), .2)); st.each.append(lambda t: la.pose(legs=gait(t, .010, .0011))); flutter(st, 'morpho', D, [(2.0, 15.6, 1.35), (2.25, 15.4, 1.40), (2.45, 15.7, 1.32), (2.5, 16.1, 1.42), (2.3, 16.6, 1.5)], 11)
    def cam(t): b = path(t - .12); return b + V3(mixf(-.125, -.10, S(0, 4, t)), mixf(-.075, -.115, S(0, 4, t)), .040), path(t) + V3(.05, .09, -.012), 24, .8, path(t)
    shoot(st, rig, D, lambda t: flying(path, t), cam, clear_n=12, reach=.3, fly=trail(path, D))
# ---- the maker's bench: the drawings, and bees that were never finished
def work():
    st, rig = stage(); D = 4.8; P = st.P
    for c in P.crafts:
        r = bee_rig.build(st.root); W = Matrix.Translation(c['p']) @ Matrix.Rotation(c['yaw'], 4, 'Z') @ Matrix.Rotation(c['tilt'], 4, 'Y'); q = Pose(W); q.feet = {L: r.legs[L][3] for L in LEGS}
        for g, m in {**solve(r, q, 0), **film.wings(r, q, 0)}.items(): r.E[g].matrix_world = m
        bpy.context.view_layer.update()
        for o in [o for o in r.coll.objects if o.parent and any(o.parent.name.split('.')[-1].startswith(k) or k in o.name for k in c['off'])]: bpy.data.objects.remove(o)
    pts = [(-.62, 14.30, 1.24), (-.86, 14.46, 1.135), (-1.00, 14.64, 1.095), (-1.10, 14.80, 1.085), (-1.13, 14.92, 1.09), (-1.10, 15.02, 1.10)]; path = lambda t: catmull(pts, (1 - (1 - min(1, t / (D + .4))) ** 1.5)) + V3(0, 0, .003 * math.sin(t * 6))
    st.soft = True; cam = lambda t: (V3(-.88, 14.40, 1.145).lerp(V3(-.90, 14.78, 1.125), S(.3, D + .8, t)), V3(-1.06, 14.60, 1.045).lerp(V3(-1.22, 15.02, 1.045), S(.3, D + .8, t)), 26, .9, path(t).lerp(V3(-1.20, 15.06, 1.045), S(3.0, 4.2, t))); shoot(st, rig, D, lambda t: flying(path, t, .34), cam, reach=.4, fly=trail(path, D))
# ---- home: the hive fills
def hive():
    st, rig = stage(); D = 5.0; P = st.P; H = P.hive; M = Matrix(H); W, F = stand(M, organic.perch(organic.tree_of(P.kinds['hive'][1]), V3(0, -.046, -.1425), (0, 0, 1), (0, 1, 0), st.legs)); o = W.translation; TD = 1.9; w = lambda *a: H @ V3(*a); path = approach([w(.22, -.60, .10), w(.12, -.34, .02), o + (w(.02, -.14, .05) - w(0, 0, 0)), o + V3(0, 0, .02), o], TD); e = P.grown('pollen_fill', None, M=H); f = [x for x in P.kinds['pollen_fill'][0].objects][0]; me = f.data; n = len(me.vertices); a = np.empty(n * 3, np.float32); me.vertices.foreach_get('co', a); a = a.reshape(-1, 3); per = n // 137; mid = a.reshape(137, per, 3).mean(1, keepdims=True)
    def fill(t): k = np.clip((38 + 66 * S(2.1, 5.0, t)) - np.arange(137), 0, 1)[:, None, None] ** .5; q = mid + V3_(0, .006, 0) * (1 - k) + (a.reshape(137, per, 3) - mid) * np.maximum(k, .001); me.vertices.foreach_set('co', q.astype(np.float32).ravel()); me.update()
    st.each.append(fill); r2 = bee_rig.build(st.root); W2 = Matrix.LocRotScale(W.translation + (w(.075, 0, 0) - w(0, 0, 0)), W.to_3x3() @ Matrix.Rotation(-.7, 3, 'Z'), None); q2 = {L: (W2 @ (W.inverted() @ F[L])) for L in LEGS}; st.mates = [(r2, lambda t: (lambda P_: feet_on(alive(P_, t + 9), q2))(Pose(W2)))]
    cam = lambda t: (w(mixf(.135, .085, S(0, D, t)), mixf(-.27, -.215, S(0, D, t)), mixf(-.055, -.030, S(0, D, t))), w(.005, -.03, mixf(-.075, -.045, S(1.6, D, t))), 26, .9, o.lerp(w(0, -.012, -.03), S(2.6, 3.8, t))); shoot(st, rig, D, lambda t: landing(t, TD, path, W, F), cam, reach=.35, fly=trail(path, TD))
V3_ = lambda *a: np.array(a, np.float32)
# ---- inside the hollow log
def log():
    st, rig = stage(); D = 4.0; LM = st.P.log; w = lambda *a: LM @ V3(*a); bt = Beast(st, fauna.beetle(), 'beetle', size=.021); T = st.P.rays(); fl = lambda u, v: (T.ray_cast(w(u, v, -.02), (LM.to_3x3() @ V3(0, 0, -1)), .3)[0] or w(u, v, -.11)); yw = math.atan2(LM.col[0].y, LM.col[0].x)
    def walk(u, v, a): return Matrix.Translation(fl(u, v)) @ Matrix.Rotation(yw + a, 4, 'Z')
    bt.go(D, lambda t: walk(-.045 + .011 * t, .035 - .003 * t, -.35)); st.each.append(lambda t: bt.pose(legs=gait(t, .012, .0026)))
    for i in range(7): a = Beast(st, fauna.ant(i), f'ant{i}', size=.0095); a.go(D, lambda t, i=i: walk(-.10 + .035 * i + (.020 * t if i % 3 else -.02 * t), -.030 + .008 * math.sin(i * 2 + t), 0 if i % 3 else math.pi)); st.each.append(lambda t, a=a, i=i: a.pose(legs=gait(t + i, .021, .0014)))
    pts = [w(1.05, .05, .20), w(.75, .02, .06), w(.52, .0, .01), w(.32, -.01, -.015), w(.19, .0, -.035), w(.125, .0, -.055)]; path = lambda t: catmull(pts, 1 - (1 - min(1, t / (D + .2))) ** 1.5) + V3(0, 0, .003 * math.sin(t * 6)); glow(st, w(-.17, .0, .03), w(.12, 0, -.09), .012, .10); glow(st, w(.42, 0, .04), w(-.05, 0, -.08), .03, .12, (.95, 1, .85)); cam = lambda t: (w(mixf(-.20, -.15, S(0, D, t)), -.015, -.045), w(.12, .0, -.058), 20, .55, w(-.03, .03, -.10).lerp(w(.08, 0, -.09), S(.8, 2.4, t)))
    shoot(st, rig, D, lambda t: flying(path, t, .3), cam, reach=.3, fly=trail(path, D))
# ---- the wild end, and everything in it on the wing
def wild():
    st, rig = stage(); D = 5.0; path = lambda t: V3(1.12 + .10 * math.sin(t * 1.2), 16.55 + .62 * t, 1.30 + .04 * math.sin(t * 1.7) + .008 * math.sin(t * 7))
    for i, (k, q) in enumerate((('morpho', ((.75, 17.2, 1.25), (.95, 17.6, 1.42), (.80, 18.2, 1.36), (.5, 18.8, 1.55), (.6, 19.5, 1.7))), ('swallowtail', lead(path, D, (.42, .62, .02), (.24, .42, .10), (.14, .34, .04), (.18, .40, .13))), ('admiral', lead(path, D, (-.10, .55, .16), (.05, .40, .15), (-.09, .30, .08), (-.12, .34, .02))), ('brimstone', lead(path, D, (.30, .40, .20), (.17, .32, .17), (.02, .36, .16), (.10, .30, .15))), ('zebra', lead(path, D, (-.55, .95, .24), (-.35, .75, .20), (-.24, .55, .20), (-.20, .42, .16))), ('orangetip', ((1.3, 18.8, .8), (1.15, 18.5, .92), (.9, 18.7, .85), (.8, 19.2, 1.0))))): flutter(st, k, D, q, 20 + i)
    rb = robin(st); wg = Beast(st, fauna.robin_wings(), 'rwing', size=.135); a, b = V3(2.75, 17.6, 2.35), V3(-.75, 19.3, 1.45); u = lambda t: S(-.2, 1.2, (t - .7) / 2.2)
    def at(t): p = a.lerp(b, max(0, (t - .7) / 2.2)) + V3(0, 0, .22 * math.sin(math.pi * min(1, max(0, (t - .7) / 2.2)))); return yaw_(p if t > .5 else p + V3(3, 0, 1), math.atan2(b.y - a.y, b.x - a.x), -.12)
    rb.go(D, at); wg.go(D, lambda t: at(t) @ Matrix.Translation((0, 0, .062)), lambda t: .25 + .95 * math.sin(2 * math.pi * 13.3 * t), 10); lf = [x for x in st.P.kinds]
    def cam(t): b = path(t - .15); return b + V3(mixf(.085, -.06, S(0, D, t)), -.135, .036), path(t) + V3(-.02, .30, .012), 24, .8, path(t)
    shoot(st, rig, D, lambda t: flying(path, t), cam, clear_n=14, reach=.4, fly=trail(path, D))
# ---- the robin
def nest():
    st, rig = stage(); D = 4.2; N = Vector(st.P.nest); rb = still(robin(st), yaw_(N + V3(.004, .004, .012), -2.35)); K = [(0, .1, .0), (.9, .75, -.15), (1.7, .35, .10), (2.4, .55, -.28), (3.1, .15, .05), (9, 0, 0)]
    def look(t): i = max(j for j, q in enumerate(K) if q[0] <= t); a, b = K[max(0, i - 1)], K[i]; k = S(0, .13, t - b[0]) if i else 1; return mixf(a[1], b[1], k), mixf(a[2], b[2], k)
    st.each.append(lambda t: rb.pose(look=look(t))); pts = [N + V3(-.55, -.10, .02), N + V3(-.36, -.19, .06), N + V3(-.235, -.215, .085), N + V3(-.20, -.225, .080), N + V3(-.225, -.20, .095), N + V3(-.42, -.05, .22)]; path = lambda t: catmull(pts, (t + .1) / (D + .3)) + V3(.003 * wob(t, 3, 2), .003 * wob(t, 4, 2), .004 * math.sin(t * 6))
    def bee(t): P = flying(path, t, .34); d = N - path(t); a = math.atan2(d.y, d.x); k = S(.7, 1.4, t) * (1 - S(3.1, 3.7, t)); W = Matrix.LocRotScale(path(t), P.W.to_quaternion().slerp((Matrix.Rotation(a, 4, 'Z') @ Matrix.Rotation(-.35, 4, 'Y')).to_quaternion(), k), None); P.W = W; return P
    st.soft = True; cam = lambda t: (N + V3(-.335, -.315, .115 + .004 * t).lerp(V3(-.29, -.305, .13), S(0, D, t)), N + V3(-.045, -.045, .066), 34, 1.0, path(t).lerp(N + V3(-.04, -.04, .08), S(.5, 1.0, t))); shoot(st, rig, D, bee, cam, reach=.5, fly=trail(path, D))
SHOTS = dict(arch=arch, fox=fox, pool=pool, frog=frog, rim=rim, grotto=grotto, web=web, bench=bench, work=work, hive=hive, log=log, wild=wild, nest=nest)
