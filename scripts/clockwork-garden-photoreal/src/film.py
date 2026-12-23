"""The film, one shot at a time, resumable (frames already on disk are skipped).
  blender -b --factory-startup --disable-autoexec -P film.py -- SHOT [first last step] [key=value …]
  keys: scale (percent of 1920x1080), spp, nt (noise threshold), out (folder under renders/), fog"""
import bpy, sys, os, math, time, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from mathutils.bvhtree import BVHTree
from bpy_extras import anim_utils
from lib import *; import render_setup as rs, flower, bee_rig, house
A = sys.argv[sys.argv.index('--') + 1:]; pos = [a for a in A if '=' not in a]; K = dict(a.split('=') for a in A if '=' in a); num = lambda k, d: float(K.get(k, d))
SHOT = pos[0]; FPS = 24; BP = Vector((0, 0, 1.02)); SUN = Vector((-.61, .71, .36)).normalized(); Z = Vector((0, 0, 1))
FOG = {'arch': .005, 'fox': .003, 'pool': .003, 'frog': .002, 'rim': .002, 'grotto': .010, 'web': .004, 'bench': .003, 'work': .002, 'hive': .003, 'log': .004, 'wild': .005, 'nest': .002, 's1': .006, 's4': .003, 's5': .005, 's6': .003, 's8': .0045}
S = lambda a, b, t: (lambda x: x * x * (3 - 2 * x))(min(1.0, max(0.0, (t - a) / (b - a))))
mixf = lambda a, b, k: a + (b - a) * k
wob = lambda t, s, f=1.0: noise.noise((t * f, s * 7.31, s * 1.7))         # a slow hand: -1..1 or so
def catmull(P, u):
    P = [Vector(p) for p in P]; n = len(P) - 1; x = min(n - 1e-6, max(0, u * n)); i = int(x); t = x - i; a, b, c, d = (P[max(0, min(n, j))] for j in (i - 1, i, i + 1, i + 2))
    return .5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)
def basis(x, z): x = x.normalized(); y = z.cross(x).normalized(); return Matrix((x, y, x.cross(y))).transposed()

# ---- the stage ------------------------------------------------------------------------------------------
class Stage:
    def __init__(self, seed=3, spin=.35, ny=-.55, nx=.10, dew=230, dewseed=12):
        bpy.ops.wm.read_factory_settings(use_empty=True); self.sc = bpy.context.scene; root = self.root = self.sc.collection; FM = self.FM = flower.materials(); self.items = []
        self.nrm = Vector((nx, ny, 1)).normalized(); self.BR = frame(self.nrm, Vector((0, 1, 0))); BM = Matrix.Translation(BP) @ self.BR.to_4x4() @ Matrix.Rotation(spin, 4, 'Z')
        hero = flower.bloom('hero', FM, seed, 1.0, root, 1.0)
        for o in hero.objects: o.matrix_world = BM @ o.matrix_world
        bpy.context.view_layer.update(); self.dg = bpy.context.evaluated_depsgraph_get()
        self.surf, _, _ = self.bvh([o for o in hero.objects if o.type == 'MESH' and 'filament' not in o.name]); self.pet, self.PV, self.PF = self.bvh([o for o in hero.objects if '_p' in o.name]); self._dew(root, dew, dewseed)
        self.pivot = BP - self.nrm * .055; self.sway = bpy.data.objects.new('sway', None); self.sway.rotation_mode = 'QUATERNION'; self.sway.location = self.pivot; root.objects.link(self.sway); bpy.context.view_layer.update()
        for o in list(hero.objects) + self.wet: mw = o.matrix_world.copy(); o.parent = self.sway; o.matrix_parent_inverse = Matrix.Translation(-self.pivot); o.matrix_basis = mw
        self.stems = coll('stems'); s0 = BP / MM - self.nrm * .8; self.main_stem = flower.stem('stem', [s0, s0 - self.nrm * 14 + Vector((0, 0, -6)), Vector((6, 55, 890)), Vector((14, 95, 560)), Vector((10, 90, 90))], FM, self.stems)
        for o in self.stems.objects:       # the top of the stem goes with the bloom (its bottom's drift is hidden in the leaves)
            mw = o.matrix_world.copy(); o.parent = self.sway; o.matrix_parent_inverse = Matrix.Translation(-self.pivot); o.matrix_basis = mw
        self._neighbours(); house.shell(coll('shell')); house.ground(coll('ground')); self.pl = coll('planting'); house.planting(self.pl); rr = random.Random(2); lv = house.LIB['nettle_plant'] + house.LIB['shrub_01'][:4]
        for k in range(70): x, y = rr.uniform(-.55, .5), rr.uniform(.07, .85); house.put(self.pl, rr.choice(lv), (x, y, rr.uniform(.52, .72) + .10 * min(1, y)), rr.uniform(0, 6.28), rr.uniform(.8, 1.35), (rr.gauss(0, .15), rr.gauss(0, .15)))
        import places; places.build(self); self._light()
    def bvh(self, objs):
        V, F = [], []
        for o in objs: e = o.evaluated_get(self.dg); me = e.to_mesh(); n = len(V); mw = e.matrix_world.copy(); V += [mw @ v.co for v in me.vertices]; F += [tuple(i + n for i in p.vertices) for p in me.polygons]; e.to_mesh_clear()
        return BVHTree.FromPolygons(V, F), V, F
    def _dew(self, root, count, dewseed):
        r = random.Random(dewseed); PV, PF = self.PV, self.PF; ar = np.array([((PV[f[1]] - PV[f[0]]).cross(PV[f[2]] - PV[f[0]])).length for f in PF]); cum = np.cumsum(ar); w = Mat('water'); g = w.n('BsdfGlass', {'IOR': 1.333, 'Roughness': .02}); lp = w.n('LightPath')
        tr = w.n('BsdfTransparent', {'Color': w.ramp(w.n('LayerWeight', {'Blend': .5}).outputs['Facing'], [(0, (1, 1, 1)), (.3, (.93, .93, .93)), (.62, (.22, .20, .20))])}); water = w.done(w.n('MixShader', {0: w.math('MAXIMUM', lp.outputs['Is Shadow Ray'], lp.outputs['Is Diffuse Ray']), 1: g.outputs[0], 2: tr.outputs[0]}))
        db, pb, n_ = Build(), Build(), 0; kept = []
        while n_ < count:
            f = PF[int(np.searchsorted(cum, r.random() * cum[-1]))]; a, b, c = (PV[f[k]] for k in range(3)); n = (b - a).cross(c - a).normalized(); n = n if n.z > 0 else -n
            if n.z < .35: continue
            q = (a + b + c) / 3; h = self.pet.ray_cast(q + n * .012, -n, .02)
            if not h[0] or (h[0] - q).length > .0012: continue
            s = min(1.0, .20 * (1 - r.random()) ** -.55); ctr = h[0] / MM + n * s * .70
            if any((ctr - k).length < (s + t) * 1.05 for k, t in kept): continue        # (drops that touch would have run together)
            kept.append((ctr, s)); db.add('w', *ellipsoid(ctr, (s, s * r.uniform(.94, 1.0), s * .86), 30, 20, frame(n))); n_ += 1
        self.wet = [mesh_obj('dew', *db.parts['w'][:2], water, root)]
        for _ in range(2200):
            d = r.expovariate(1 / 6.5) + 5; a = r.uniform(0, 6.283); p = BP + self.BR @ (Vector((math.cos(a) * d, math.sin(a) * d, 40)) * MM); h = self.pet.ray_cast(p, -self.nrm, .08)
            if h[0]: pb.add('p', *ellipsoid(h[0] / MM + self.nrm * .04, (r.uniform(.045, .08),) * 3, 6, 4))
        self.wet.append(mesh_obj('pollen_spill', *pb.parts['p'][:2], self.FM['pollen'], root))
    def _neighbours(self):
        FM, sm, root = self.FM, self.stems, self.root; self.near = []
        def one(name, x, y, z, n2, op, sd, det, scale=1.0, r0=1.25, fz=500):
            c = flower.bloom(name, FM, sd, op, root, det); M = Matrix.Translation((x, y, z)) @ frame(n2, Vector((0, 1, 0))).to_4x4() @ Matrix.Scale(scale, 4); p = Vector((x, y, z)); e = p / MM; k0 = len(sm.objects)
            flower.stem('s' + name, [e, e - n2 * 25 * scale + Vector((0, 0, -20)), Vector((x * 900 + 8, y * 1000 + 38, 470)), Vector((x * 850, y * 1000 + 30, 90))], FM, sm, r0, fz); em = bpy.data.objects.new('sw_' + name, None); em.rotation_mode = 'QUATERNION'; root.objects.link(em); base = Vector((x * .9, y + .035, z - .35)); em.location = base
            for o in c.objects: mw = M @ o.matrix_world; o.parent = em; o.matrix_parent_inverse = Matrix.Translation(-base); o.matrix_basis = mw
            for o in list(sm.objects)[k0:]: mw = o.matrix_world.copy(); o.parent = em; o.matrix_parent_inverse = Matrix.Translation(-base); o.matrix_basis = mw
            self.near.append(em)
        for k, (x, y, z, nx, ny, op, sd) in enumerate(((-.135, .17, .955, -.35, -.25, .85, 5), (.17, .30, 1.0, .30, -.45, 1.0, 8), (-.30, .46, 1.07, -.1, -.5, 1.0, 9), (.045, .52, .90, .2, -.3, .7, 14), (-.52, .30, .93, -.3, -.4, .9, 17), (.36, .62, .93, .4, -.3, .9, 19), (-.18, .85, 1.12, 0, -.4, .8, 23), (-.8, 1.2, 1.0, .2, -.4, 1, 27), (.38, 1.5, .98, .3, -.4, 1, 33), (-.45, 2.1, 1.1, .3, -.3, 1, 35), (.42, 3.1, .95, .4, -.2, .9, 41))): one(f'n{k}', x, y, z, Vector((nx, ny, 1)).normalized(), op, sd, .5)
        for k, (x, y, z) in enumerate(((.085, .10, .985), (-.075, .24, 1.06), (.25, .2, .90))): one(f'b{k}', x, y, z, Vector((.2 - k * .2, -.3, 1)).normalized(), -.55, 31 + k, .4, .55, .8)
    def _light(self):
        w = rs.world_hdri('sunny_rose_garden', num('env', .6), 0, (1.0, .93, .80)); im = next(n for n in w.node_tree.nodes if n.type == 'TEX_ENVIRONMENT').image; a = np.empty(im.size[0] * im.size[1] * 4, np.float32); im.pixels.foreach_get(a); lum = a.reshape(im.size[1], im.size[0], 4)[..., :3].sum(2); ix = int(np.unravel_index(int(lum.argmax()), lum.shape)[1]); u = (ix + .5) / im.size[0]
        next(n for n in w.node_tree.nodes if n.type == 'MAPPING').inputs['Rotation'].default_value = (0, 0, math.atan2(math.sin(2 * math.pi * (u - .5)), -math.cos(2 * math.pi * (u - .5))) - math.atan2(SUN.y, SUN.x)); rs.sun(SUN, num('sun', 14), (1, .83, .62), .55)
        fog = num('fog', FOG.get(SHOT, 0))
        if fog:
            v = Mat('air'); s = v.t.nodes.new('ShaderNodeVolumeScatter'); s.inputs['Density'].default_value = fog; s.inputs['Anisotropy'].default_value = .6; s.inputs['Color'].default_value = (1, .95, .86, 1); v.t.links.new(s.outputs[0], v.out.inputs[1]); mesh_obj('air', [(x, y, z) for x in (-2.15, 3.55) for y in (-4, 20.8) for z in (.0, 4.9)], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], v.m, smooth=False, mm=False)
    def clear(self, cams, tube_=(), nave=True):
        """Take out plants that stand between a camera and its subject, in the bloom's sunlight, in the bee's way, or that hide the nave. cams: (pos, target, reach, tan)"""
        bpy.context.view_layer.update(); cache = {}; cut = 0; T = np.array([tuple(p) for p in tube_]) if len(tube_) else None; cp = Vector((-.01, -.074, 1.05))
        for e in [o for o in self.pl.objects if o.instance_collection]:
            k = e.instance_collection.name
            if k not in cache: cache[k] = np.concatenate([np.c_[v[::max(1, len(v) // 1500)], np.ones(len(v[::max(1, len(v) // 1500)]))] @ np.array(Matrix.LocRotScale(o.location, o.rotation_euler, o.scale)).T for o in e.instance_collection.objects if o.type == 'MESH' for v in [np.array([q.co for q in o.data.vertices])]])
            E = (cache[k] @ np.array(e.matrix_world).T)[:, :3]; q = E - np.array(BP); ts = q @ np.array(SUN); bad = bool(np.any((ts > .03) & (np.linalg.norm(q - ts[:, None] * np.array(SUN), axis=1) < .055)))
            if nave and not bad:
                ys = E[:, 1] - cp.y; ang = np.degrees(np.arctan2(E[:, 0] - cp.x, np.maximum(ys, 1e-3))); lim = cp.z + np.tan(np.radians(np.where(ang > 3, -13, -5))) * ys.clip(0, 3) + .05 * (ys - 3).clip(0, 20); bad = bool(np.any((ys > .55) & (ang > -9) & (ang < 15) & (E[:, 2] < 2.35) & (E[:, 2] > lim)))
            for c, t, reach, tn in cams:
                if bad: break
                l = (Vector(t) - Vector(c)).normalized(); P = E - np.array(c); d = P @ np.array(l); bad = bool(np.any((d > -.03) & (d < reach) & (np.linalg.norm(P - d[:, None] * np.array(l), axis=1) < .03 + np.maximum(d, 0) * tn)))
            if T is not None and not bad and np.any((E.min(0) - .08 < T.max(0)) & 1): bad = bool((np.linalg.norm(E[:, None, :][::2] - T[None], axis=2) < .055).any())
            if bad: bpy.data.objects.remove(e); cut += 1
        print('CUT', cut)
    def settle(self, rig, bx, by, head, pitch, lift=.1):
        """Where the bee stands: its thorax's place and turn, as low as the flower lets it, and a petal under every foot."""
        Zb = self.nrm; Xb = (self.BR @ Vector((math.cos(head), math.sin(head), 0))).normalized(); Xb = (Xb - Zb * math.tan(pitch)).normalized(); Yb = Zb.cross(Xb).normalized(); Zb = Xb.cross(Yb); R3 = Matrix((Xb, Yb, Zb)).transposed(); base = BP + self.BR @ (Vector((bx, by, 0)) * MM); need = []
        down = lambda p: self.surf.ray_cast(p + Zb * .05, -Zb, .12)[0]
        for i in range(9):
            for j in range(7):
                x, y = -13 + i * 2.6, -3 + j; p = base + R3 @ (Vector((x, y, 0)) * MM); h = down(p)
                if h: need.append((h - p).dot(Zb) / MM + 3.6 * math.sqrt(max(.05, 1 - (y / 4.4) ** 2)) + (1.6 if x < -10 else 0))
        org = base + Zb * (float(np.quantile(need, .75)) + lift) * MM; feet = {}
        for L, (_, _, _, F) in rig.legs.items():
            p = org + R3 @ (Vector((F.x, F.y, 0)) * MM); h = down(p); z = (h - p).dot(Zb) / MM if h else -7.5; feet[L] = p + Zb * max(-9.3, min(-3.6, z)) * MM
        self.org, self.R3, self.feet = org, R3, feet; return Matrix.LocRotScale(org, R3, None)

# ---- the bee's pose --------------------------------------------------------------------------------------
LEGS = [f'{l}{s}' for l in range(3) for s in (-1, 1)]
TUCK = {'0': (5.6, 3.1, -5.2), '1': (-1.2, 4.6, -7.0), '2': (-9.4, 3.7, -6.6)}
def tri(v, n): x = v.normalized(); z = (n - x * n.dot(x)).normalized(); return Matrix((x, z.cross(x), z)).transposed()
class Pose:
    def __init__(self, W): self.W = W; self.head = (0, 0, 0); self.ant = {-1: (0, 0), 1: (0, 0)}; self.fla = {-1: 0, 1: 0}; self.abd = (0, 0); self.prob = 0.0; self.man = 0.0; self.feet = {}; self.tar = {L: 0.0 for L in LEGS}; self.wind = 0.0; self.bal = 0.0; self.sweep = 2.62; self.up = .26; self.flap = 0.0; self.spread = 0.0
def body(p): return p
WORST = [0.0]
def solve(rig, P, t):
    """Pose → a world matrix for each group (not the wings)."""
    W = P.W; inv = W.inverted(); out = {'body': W}; T = lambda v: Matrix.Translation(Vector(v) * MM); piv = rig.piv; ax = rig.axis
    about = lambda n, R, par: par @ T(piv[n]) @ R.to_4x4()
    y, p, r = P.head; Rh = Matrix.Rotation(y, 3, 'Z') @ Matrix.Rotation(p, 3, 'Y') @ Matrix.Rotation(r, 3, 'X'); out['head'] = about('head', Rh, W); Hl = out['head'] @ T(-piv['head'])
    for s in (-1, 1):
        a, b = P.ant[s]; out[f'ant{s}'] = about(f'ant{s}', Matrix.Rotation(s * b, 3, 'Z') @ Matrix.Rotation(a, 3, 'Y'), Hl); Al = out[f'ant{s}'] @ T(-piv[f'ant{s}']); out[f'fla{s}'] = about(f'fla{s}', Matrix.Rotation(P.fla[s], 3, 'Y') @ Matrix.Rotation(s * P.fla[s] * .3, 3, 'Z'), Al); out[f'man{s}'] = about(f'man{s}', Matrix.Rotation(s * P.man, 3, 'X'), Hl)
    out['prob'] = about('prob', Matrix.Rotation(P.prob, 3, 'Y'), Hl); out['abd'] = about('abd', Matrix.Rotation(P.abd[0], 3, 'Y') @ Matrix.Rotation(P.abd[1], 3, 'Z'), W)
    for g, k in (('g0', 1.0), ('g1', -40 / 28), ('g2', -40 / 32), ('g3', -40 / 24)): out[g] = about(g, Matrix.Rotation(P.wind * k, 3, ax), W)
    out['bal'] = about('bal', Matrix.Rotation(P.bal, 3, ax), W)
    for L in LEGS:
        C0, K0, A0, F0 = rig.legs[L]; F = P.feet.get(L); s = int(L[1:]); F = Vector(F) if F is not None else F0; Rt = Matrix.Rotation(P.tar[L], 3, 'Y'); A_ = F + Rt @ (A0 - F0); l1, l2 = (K0 - C0).length, (A0 - K0).length; v = A_ - C0; d = v.length; WORST[0] = max(WORST[0], d - (l1 + l2)); d = min(max(d, abs(l1 - l2) + .05), l1 + l2 - .02); u = v.normalized(); A_ = C0 + u * d
        pole = Vector((0, s * .55, 1.0)) + Vector((K0.x - C0.x, 0, 0)) * .12; pole = (pole - u * pole.dot(u)).normalized(); a = (l1 * l1 - l2 * l2 + d * d) / (2 * d); Kn = C0 + u * a + pole * math.sqrt(max(0, l1 * l1 - a * a)); N0 = (A0 - C0).cross(K0 - C0); N1 = (A_ - C0).cross(Kn - C0)
        out['fem' + L] = W @ T(C0) @ (tri(Kn - C0, N1) @ tri(K0 - C0, N0).transposed()).to_4x4(); out['tib' + L] = W @ T(Kn) @ (tri(A_ - Kn, N1) @ tri(A0 - K0, N0).transposed()).to_4x4(); out['tar' + L] = W @ T(A_) @ Rt.to_4x4()
    return out
def wings(rig, P, phase):
    """P.flap 0: held at (sweep, up); 1: full strokes about the lateral, twisting at each turn."""
    out = {}; W = P.W
    for s in (-1, 1):
        for nm, dsw, dup, lag in (('fore', 0, 0, 0), ('hind', .20, -.16, .35)):
            c, q = math.sin(phase - lag), math.cos(phase - lag); sw = mixf(P.sweep + dsw, 1.62 + dsw * 1.2 + .16 * q, max(P.flap, P.spread)); el = mixf(P.up + dup, .22 + .95 * c * P.flap, max(P.flap, P.spread)); tw = P.flap * .62 * q
            span = Vector((math.cos(sw) * math.cos(el), s * math.sin(sw) * math.cos(el), math.sin(el))); lead = Vector((1, s * .35, 0)); lead = (lead - span * lead.dot(span)).normalized(); lead = lead * s; up_ = span.cross(lead)
            R = Matrix((span, lead, up_)).transposed(); R = Matrix.Rotation(-s * tw, 3, span) @ R; out[f'{nm}{s}'] = W @ Matrix.Translation(rig.piv[f'{nm}{s}'] * MM) @ R.to_4x4()
    return out

# ---- keys --------------------------------------------------------------------------------------------------
def bake(ob, times, mats=None, extra=None):
    """Linear keys straight into F-curves: mats → location and rotation; extra {data_path: values}."""
    ad = ob.animation_data_create(); act = bpy.data.actions.new(ob.name); ad.action = act; slot = act.slots.new(ob.id_type, ob.name); ad.action_slot = slot; bag = anim_utils.action_ensure_channelbag_for_slot(act, slot); tracks = []
    if mats is not None:
        loc, quat, last = [], [], None
        for m in mats:
            l, q, _ = m.decompose()
            if last is not None and q.dot(last) < 0: q.negate()
            last = q; loc.append(l); quat.append(q)
        tracks += [('location', i, [l[i] for l in loc]) for i in range(3)] + [('rotation_quaternion', i, [q[i] for q in quat]) for i in range(4)]
    tracks += [(k, 0, v) for k, v in (extra or {}).items()]
    for path, i, v in tracks:
        fc = bag.fcurves.new(path, index=i); fc.keyframe_points.add(len(times)); co = np.empty(len(times) * 2, np.float32); co[0::2] = times; co[1::2] = v; fc.keyframe_points.foreach_set('co', co)
        for kp in fc.keyframe_points: kp.interpolation = 'LINEAR'
        fc.update()

def turf(st, n=110000):
    """Blades of grass on the lawn beyond the far glass, thinning with distance"""
    r = np.random.default_rng(4); T = st.places.rays(); x, y = r.uniform(-3.6, 5.2, n), 21.15 + 9 * r.random(n) ** 1.7; gx, gy = np.meshgrid(np.arange(-3.6, 5.3, .05), np.arange(21.1, 30.3, .05), indexing='ij'); bare = np.array([[(lambda h: h is not None and h.z > -.115)(T.ray_cast(Vector((a, b, .6)), Vector((0, 0, -1)), 1)[0]) for b in gy[0]] for a in gx[:, 0]]); ok = ~bare[((x + 3.6) / .05).round().astype(int), ((y - 21.1) / .05).round().astype(int)]; x, y = x[ok], y[ok]; n = len(x)
    a, b = r.uniform(0, 2 * np.pi, n), r.uniform(0, 2 * np.pi, n); h = r.uniform(.035, .085, n) * (1 + .5 * np.sin(x * 2.3 + 1) * np.sin(y * 1.9)); w = r.uniform(.0014, .0026, n) * (1 + .12 * (y - 21)); l = h * r.uniform(.15, .8, n); O = np.c_[x, y, np.full(n, -.122)]; s = np.c_[np.cos(a), np.sin(a), a * 0] * w[:, None]; d = np.c_[np.cos(b), np.sin(b), b * 0] * l[:, None]; up = np.c_[a * 0, a * 0, h]
    V = np.stack([O - s, O + s, O + up * .6 + d * .35 + s * .7, O + up * .6 + d * .35 - s * .7, O + up + d], 1).reshape(-1, 3); i = np.arange(n) * 5; m = Mat('turf'); g = m.n('NewGeometry').outputs['Position']; c = m.mix(m.noise(g, 60), m.mix(m.noise(g, 1.5), (.035, .070, .014), (.075, .105, .026)), (.13, .13, .05)); m = m.done(m.n('MixShader', {0: .42, 1: m.n('BsdfDiffuse', {'Color': c}).outputs[0], 2: m.n('BsdfTranslucent', {'Color': c}).outputs[0]}))
    me = bpy.data.meshes.new('turf'); me.from_pydata(V.tolist(), [], np.c_[i, i + 1, i + 2, i + 3].tolist() + np.c_[i + 3, i + 2, i + 4].tolist()); me.materials.append(m); st.root.objects.link(bpy.data.objects.new('turf', me))

def sway_rot(ax, ay): return (Matrix.Rotation(ax, 4, 'X') @ Matrix.Rotation(ay, 4, 'Y'))

def run(st, rig, dur, bee, cam, nod=lambda t: (0, 0), clear_n=9, tan=None, reach=None, nave=True, fly=()):
    """bee(t, F) → Pose or None (F: the flower's sway, a world matrix); cam(t) → (pos, target, lens, aperture mm, focus point)"""
    turf(st); N = int(round(dur * FPS)); sc = st.sc; sc.frame_start, sc.frame_end = 1, N; ts = list(range(0, N + 2)); sec = lambda f: (f - 1) / FPS
    cams = []
    for k in range(clear_n):
        p, g, l, ap, fo = cam(dur * k / (clear_n - 1)); cams.append((p, g, (reach or ((Vector(fo) - Vector(p)).length + .05)), tan or 18 / l * 1.12))
    st.clear(cams + getattr(st, 'also', []), list(fly) + getattr(st, 'also_fly', []), nave)
    F = {}
    for f in ts: a, b = nod(sec(f)); a += .010 * wob(sec(f), 3, .5); b += .012 * wob(sec(f), 4, .4); F[f] = Matrix.Translation(st.pivot) @ sway_rot(a, b)
    bake(st.sway, ts, [F[f] for f in ts])
    for k, e in enumerate(st.near): l = e.location.copy(); bake(e, ts, [Matrix.Translation(l) @ sway_rot(.022 * wob(sec(f), 11 + k, .45), .026 * wob(sec(f), 31 + k, .4)) for f in ts])
    rr = random.Random(8)
    for e in st.pl.objects:                  # the leaves near the lens breathe
        if min((e.matrix_world.translation - Vector(c[0])).length for c in cams) < 2.2 and e.matrix_world.translation.y < getattr(st, 'leaf_y', 4): l, q, s = e.matrix_world.decompose(); k = rr.uniform(0, 90); e.rotation_mode = 'QUATERNION'; bake(e, ts, [Matrix.LocRotScale(l, (sway_rot(.02 * wob(sec(f), k, .5), .024 * wob(sec(f), k + 5, .45)).to_quaternion() @ q), None) for f in ts])
    if rig:
        G = {}; SUB = 16; wt, wm = [], {}
        for f in ts:
            P = bee(sec(f), F[f] @ Matrix.Translation(-st.pivot))
            for g, m in solve(rig, P, sec(f)).items(): G.setdefault(g, []).append(m)
        for i in range((N + 1) * SUB + 1):
            f = i / SUB; t = sec(f); f0 = min(int(f), N); k = f - f0; M = F[f0].lerp(F[min(f0 + 1, N + 1)], k) if k else F[f0]; P = bee(t, M @ Matrix.Translation(-st.pivot)); wt.append(f)
            if P.flap == 0 and i % SUB: wt.pop(); continue
            for g, m in wings(rig, P, 2 * math.pi * (1.62 * f + .10 * math.sin(f * .9))).items(): wm.setdefault(g, []).append(m)
        for g, m in G.items(): bake(rig.E[g], ts, m)
        for g, m in wm.items(): bake(rig.E[g], wt, m)
        for o in rig.coll.objects:
            if o.parent and o.parent.name.split('.')[-1][:4] in ('fore', 'hind'): o.cycles.motion_steps = 5
    for r2, fn in getattr(st, 'mates', ()):
        G = {}
        for f in ts:
            P = fn(sec(f))
            for g, m in {**solve(r2, P, sec(f)), **wings(r2, P, 0)}.items(): G.setdefault(g, []).append(m)
        for g, m in G.items(): bake(r2.E[g], ts, m)
    cd = bpy.data.cameras.new('cam'); co = bpy.data.objects.new('cam', cd); st.root.objects.link(co); sc.camera = co; co.rotation_mode = 'QUATERNION'; cd.clip_start = .002; cd.clip_end = 400; cd.sensor_width = 36; cd.dof.use_dof = True; cd.dof.aperture_blades = 9; cd.dof.aperture_rotation = .3; C = []; X = {'lens': [], 'dof.focus_distance': [], 'dof.aperture_fstop': []}
    for f in ts:
        t = sec(f); p, g, l, ap, fo = cam(t); p, g = Vector(p), Vector(g); d = (g - p).length; h = d * .0035; p = p + Vector((wob(t, 51, .7), wob(t, 52, .6), wob(t, 53, .8))) * h; g = g + Vector((wob(t, 61, .9), wob(t, 62, .8), wob(t, 63, 1.0))) * h * 1.2; q = (g - p).to_track_quat('-Z', 'Y'); C.append(Matrix.LocRotScale(p, q, None)); X['lens'].append(l); fd = (Vector(fo) - p).dot((g - p).normalized()); X['dof.focus_distance'].append(mixf((g - p).length, fd, S(.07, .16, fd)) if getattr(st, 'soft', False) else fd); X['dof.aperture_fstop'].append(l / (ap * num('ap', .72)))
    bake(co, ts, C); bake(cd, ts, None, X); print('LEG STRETCH over reach, mm: %.2f' % WORST[0])
    f0, f1, step = (int(pos[1]), min(N, int(pos[2])), int(pos[3]) if len(pos) > 3 else 1) if len(pos) > 2 else (1, N, 1); rs.cycles(1920, 1080, int(num('spp', 96)), noise_thr=num('nt', .02)); r = sc.render; r.resolution_percentage = int(num('scale', 100)); r.use_motion_blur = True; r.motion_blur_shutter = num('shutter', .30); r.use_persistent_data = True; r.fps = FPS; sc.cycles.seed = 0; sc.cycles.use_animated_seed = True; sc.view_settings.exposure = num('ev', EV.get(SHOT, .4)); sc.cycles.volume_bounces = 0
    out = os.path.join(rs.HERE, '..', 'renders', K.get('out', 'film'), SHOT); os.makedirs(out, exist_ok=True); print('FRAMES', N, 'BUILD %.1fs' % (time.time() - T0)); r.image_settings.file_format = 'PNG'; r.image_settings.color_depth = '16' if K.get('out', 'film') == 'film' else '8'; r.image_settings.compression = 30
    for f in range(f0, f1 + 1, step):
        fn = os.path.join(out, f'f{f:04d}.png')
        if os.path.exists(fn) and os.path.getsize(fn) > 1000: continue
        t0 = time.time(); sc.frame_set(f); [h(sec(f)) for h in getattr(st, 'each', ())]; r.filepath = fn; bpy.ops.render.render(write_still=True); print('FRAME %d %.1fs' % (f, time.time() - t0), flush=True)

# ---- what the bee does ----------------------------------------------------------------------------------
EV = {'s1': .5, 's5': .85, 'arch': .9, 'fox': .55, 'pool': .6, 'frog': .6, 'rim': .6, 'grotto': 2.5, 'web': .8, 'bench': 1.6, 'work': .5, 'hive': .8, 'log': 2.4, 'wild': .9, 'nest': .7}
def alive(P, t, k=1.0):
    """Never quite still: breathing, antennae, the odd shift of the head; and the movement in its back."""
    P.abd = (.035 * k * math.sin(t * 7.0) + .02 * wob(t, 1), .03 * wob(t, 2, .7)); P.head = (.10 * k * wob(t, 5, .9), .05 * k * wob(t, 6, 1.1), .05 * k * wob(t, 7, .8))
    for s in (-1, 1): P.ant[s] = (.30 * k * wob(t, 20 + s, 1.7), .28 * k * wob(t, 24 + s, 1.5)); P.fla[s] = .35 * k * wob(t, 28 + s, 2.1)
    P.man = .10 * max(0, wob(t, 33, 2)); clockwork(P, t, 1.0); return P
def clockwork(P, t, k):
    b = t * 5.0; n = math.floor(b); P.wind = -.12 * (n + S(.0, .35, b - n)) * k; P.bal = 1.7 * k * math.sin(math.pi * b)
def plant(P, st, F, only=None):
    inv = P.W.inverted()
    for L in LEGS:
        if only is None or L in only: P.feet[L] = (inv @ (F @ st.feet[L])) / MM
    return P
def tuck(P, t, k, L=None):
    """k: 0 as planted … 1 folded up for flight"""
    for l in LEGS:
        x, y, z = TUCK[l[0]]; s = int(l[1:]); q = Vector((x + .3 * wob(t, 70 + s, 2), s * y, z + .5 * wob(t, 72 + int(l[0]), 2))); P.feet[l] = Vector(P.feet[l]).lerp(q, k) if l in P.feet else q; P.tar[l] = mixf(0, (-.2, .55, .95)[int(l[0])], k)
    return P
def flight(p, v, bank=0.0, up=.20):
    h = Vector((v.x, v.y, v.z * .45)).normalized(); h = (h + Z * up).normalized(); M = basis(h, Z); return Matrix.LocRotScale(p, M @ Matrix.Rotation(bank, 3, 'X'), None)
def feed(P, t):
    alive(P, t, .8); P.head = (.16 * wob(t, 40, 1.3), .14 + .11 * math.sin(t * 5.2) + .06 * wob(t, 41, 2), .10 * wob(t, 42, 1.1)); P.prob = -.25 + .18 * math.sin(t * 5.2 + .8); P.abd = (.05 * math.sin(t * 8) + .05, .06 * wob(t, 43, .8)); return P

T0 = time.time()
def s1():
    st = Stage(); st_cam = lambda t: ((1.17, mixf(-1.5, .75, S(-2.0, 7.6, t)), 1.30 - .05 * t / 6), (1.02, 14, 1.50), 24, 2.2, (1.17, 3.2, 1.2)); run(st, None, 6.0, None, st_cam, tan=.5, reach=.75)
def perch(seed, bx, by, head, pitch, **k): st = Stage(seed=seed, **k); rig = bee_rig.build(st.root); W = st.settle(rig, bx, by, head, pitch); return st, rig, W
def s2():
    st, rig, W0 = perch(8, 6, 3, -2.35, .05, spin=.9, dewseed=5, dew=150); q = st.org; R = st.R3; X, Y, Zb = R.col[0], R.col[1], R.col[2]; c0 = q + Zb * 4.75 * MM
    def bee(t, F):
        P = Pose(F @ W0); k = S(.9, 2.4, t); b = t * 5.0; n = math.floor(b); kk = S(1.2, 2.6, t); P.wind = -.12 * ((n - 4) + S(0, .35, b - n)) * (1 if t > 1 else 0) * kk; P.bal = 1.7 * k * math.sin(math.pi * b); P.sweep, P.up = 2.80, .20; P.head = (0, .16, 0); P.abd = (.012 * math.sin(t * 5) * k, 0)
        for s in (-1, 1): P.ant[s] = (.55, -.1); P.fla[s] = .5
        return plant(P, st, F)
    cam = lambda t: (c0 + (Zb * .84 + X * mixf(.52, .30, S(0, 4.2, t)) - Y * mixf(.10, .42, S(0, 4.2, t))) * mixf(30, 24, S(-1, 4.2, t)) * MM, c0 - Zb * .3 * MM, 85, .75, c0 - Zb * .3 * MM); run(st, rig, 4.0, bee, cam)
def s3():
    st, rig, W0 = perch(8, 6, 3, -2.35, .05, spin=.9, dewseed=5, dew=150); R = st.R3; X, Y, Zb = R.col[0], R.col[1], R.col[2]; h = st.org + R @ Vector((5.4, 0, -.2)) * MM; side = 1 if (R @ Vector((0, 1, 0))).y < 0 else -1; L = f'0{side}'
    def bee(t, F):
        up = S(.3, 1.3, t); br = .5 * MM * math.sin(t * 2.1) * .25; P = Pose(F @ W0 @ Matrix.Translation((0, 0, br + .55 * MM * S(.5, 1.4, t))) @ Matrix.Rotation(-.05 * up, 4, 'Y')); alive(P, t, .35 + .65 * up); P.sweep, P.up = mixf(2.80, 2.62, up), mixf(.20, .26, up); g = S(1.7, 2.1, t) * (1 - S(3.7, 4.1, t)); y, p, r = P.head; P.head = (y + side * .10 * g, p + .20 * (1 - up) + .12 * g, r + side * .30 * g)
        for s in (-1, 1): a, b = P.ant[s]; P.ant[s] = (a + .75 * (1 - up) + (.35 * g if s == side else 0), b); P.fla[s] += .6 * (1 - up) + (.5 * g if s == side else 0)
        plant(P, st, F); w = t * 9.0; q = Vector((9.3 + .7 * math.sin(w), side * (2.35 + .35 * math.cos(w)), .1 + 1.9 * math.sin(w))); P.feet[L] = Vector(P.feet[L]).lerp(q, g) + Vector((.6, 0, 1.6)) * (S(1.7, 1.9, t) * (1 - S(1.9, 2.1, t)) + S(3.7, 3.9, t) * (1 - S(3.9, 4.1, t))); P.tar[L] = -1.1 * g; return P
    cam = lambda t: (h + (X * .70 + Y * side * mixf(.72, .58, S(0, 4.6, t)) + Zb * mixf(.30, .36, S(0, 4.6, t))).normalized() * mixf(50, 44, S(-1, 5, t)) * MM, h + (X * .6 - Zb * .4) * MM, 50, 1.25, h + (X * 1.2 + Y * side * 1.3) * MM); run(st, rig, 4.6, bee, cam)
def s4():
    st, rig, W0 = perch(8, 6, 3, -2.35, .05, spin=.9, dewseed=5, dew=150); R = st.R3; side = 1 if (R @ Vector((0, 1, 0))).y < 0 else -1; TL = 2.15; d = (R.col[0] * .55 + Z * .95).normalized()
    def off(t): u = max(0, t - TL); return d * (.035 * u * u + .055 * u ** 3) + Vector((0, 0, .001)) * math.sin(u * 20) * S(0, .3, u) * (1 - S(.6, 1.2, u))
    def bee(t, F):
        cr = S(1.5, 2.0, t) * (1 - S(2.05, 2.2, t)); W = F @ W0 @ Matrix.Translation((0, 0, (.5 - 1.1 * cr) * MM)); k = S(TL, TL + .9, t); W = Matrix.Translation(off(t)) @ W @ Matrix.Rotation(-.05 - .28 * k, 4, 'Y'); P = Pose(W); alive(P, t); P.spread = S(.35, 1.0, t); P.flap = S(1.05, 1.75, t) if t > 1.05 else 0.0; plant(P, st, F); return tuck(P, t, S(TL + .05, TL + .5, t)) if t > TL else P
    nod = lambda t: ((lambda u: (.085 * math.exp(-2.2 * u) * math.sin(8.5 * u), .04 * math.exp(-2 * u) * math.sin(7 * u)))(t - TL) if t > TL else (.004 * math.sin(t * 60) * S(1.2, 1.7, t), 0)); o = st.org
    cam = lambda t: (o + Vector((-.026 + .008 * t, -.092, .016 + .004 * t)), o + Vector((.003, 0, .007)) + d * min(.030, off(t).length * .8), 34, 1.7, o + d * min(.05, off(t).length)); run(st, rig, 3.5, bee, cam, nod, fly=[o + off(TL + k * .15) for k in range(1, 11)])
def s5():
    st = Stage(); rig = bee_rig.build(st.root); D = 5.0; path = lambda t: Vector((1.12 + .13 * math.sin(t * 1.35 + .4), 1.6 + 1.28 * t, 1.40 + .055 * math.sin(t * 1.9) + .012 * math.sin(t * 7)))
    def bee(t, F): v = (path(t + .02) - path(t - .02)); a = (path(t + .15) + path(t - .15) - path(t) * 2); P = Pose(flight(path(t), v, -a.x * 22, .22)); alive(P, t, .8); P.flap = 1.0; P.head = (.06 * wob(t, 5), .16, 0); return tuck(P, t, 1.0)
    cam = lambda t: (path(t) + Vector((mixf(.092, .078, S(0, D, t)), mixf(.066, -.062, S(.4, D - .3, t)), .012 + .014 * math.sin(t * .9))) + Vector((0, .01 * wob(t, 80, 1.2), .006 * wob(t, 81, 1.4))), path(t) + Vector((-.004, .006, -.002)) + Vector((.004 * wob(t, 82, 1.5), .006 * wob(t, 83, 1.1), .004 * wob(t, 84, 1.3))), 34, 1.8, path(t)); run(st, rig, D, bee, cam, clear_n=16, nave=False, reach=.24, fly=[path(D * k / 60) for k in range(61)])
STILL = dict(bx=6, by=3, head=-2.75, pitch=.05)
def still_cam(st, dist=74.0): tg = BP + (st.org - BP) * .95 + Vector((-10, 0, 15)) * MM; return tg + Vector((math.sin(-.10) * math.cos(.10), -math.cos(-.10) * math.cos(.10), math.sin(.10))) * dist * MM, tg
def s6():
    st, rig, W0 = perch(3, **STILL); o = st.org; X, Zb = st.R3.col[0], st.R3.col[2]; TD = 3.55; pts = [(1.02, 3.1, 1.52), (.70, 1.75, 1.36), (.36, .78, 1.25), (.13, .26, 1.155), tuple(o - X * .020 + Zb * .030), tuple(o - X * .003 + Zb * .009), tuple(o)]
    base_ = lambda t: catmull(pts, 1 - (1 - min(1, max(0, t / TD))) ** 1.55)
    def at(t): u = min(1, max(0, t / TD)); return base_(t) + Vector((.004 * wob(t, 90, 2.2), .004 * wob(t, 91, 2), .004 * wob(t, 92, 2.4))) * (1 - S(.75, 1, u))
    def bee(t, F):
        v = (base_(t + .05) - base_(t - .05)) if t < TD - .1 else X; g_ = (1 - (1 - min(1, t / TD)) ** 1.55) * 6; v = (v.normalized() if v.length > 1e-6 else X).lerp(X, S(2.4, 3.9, g_)); q0 = flight(at(t), v, 0, .34); k = S(TD - .75, TD - .02, t); dn = F.lerp(Matrix.Identity(4), 1 - S(TD - .05, TD + .05, t)); W = Matrix.LocRotScale(at(t), q0.to_quaternion().slerp(W0.to_quaternion(), k), None); W = dn @ W; P = Pose(W); alive(P, t, .8); P.flap = 1 - S(TD + .10, TD + .55, t); P.spread = 1 - S(TD + .35, TD + 1.15, t)
        if t > TD + .3: P.head = tuple(mixf(a, b, S(TD + .7, TD + 1.3, t)) for a, b in zip(P.head, feed(Pose(W), t).head))
        plant(P, st, F); return tuck(P, t, 1 - S(TD - .55, TD - .02, t)) if t < TD else P
    nod = lambda t: (lambda u: (-.075 * math.exp(-1.9 * u) * math.sin(8 * u) * 1.0 - .012 * S(0, .4, u), .03 * math.exp(-2 * u) * math.sin(6.5 * u)))(t - TD) if t > TD else (0, 0)
    st.also, st.also_fly = pull_back(st)
    c, g = still_cam(st); cam = lambda t: (c + Vector((-.012 * (1 - S(0, 6, t)), -.018 * (1 - S(0, 6, t)), .004 * (1 - S(0, 6, t)))), g + Vector((.012, 0, .006)) * (1 - S(1.5, 4.5, t)), 24, 1.2, BP + Vector((.006, .001, .016))); run(st, rig, 6.0, bee, cam, nod, fly=[at(TD * k / 50) for k in range(51)])
def s7():
    st, rig, W0 = perch(3, **STILL); o = st.org; R = st.R3
    def bee(t, F):
        P = Pose(F @ W0 @ Matrix.Translation((.35 * MM * math.sin(t * 2.6), 0, .15 * MM * math.sin(t * 5.2))) @ Matrix.Rotation(.03 * math.sin(t * 2.6), 4, 'Y')); feed(P, t); plant(P, st, F)
        for L, ph in (('01', 0), ('0-1', 2.2)): P.feet[L] = Vector(P.feet[L]) + Vector((.8 * math.sin(t * 6 + ph), 0, .7 * max(0, math.cos(t * 6 + ph))))
        return P
    f = o + R @ Vector((4.5, 0, 0)) * MM; cam = lambda t: (f + Vector((math.sin(mixf(-.55, -.12, S(-.5, 4.6, t))) * .9, -math.cos(mixf(-.55, -.12, S(-.5, 4.6, t))) * .9, .43)).normalized() * mixf(86, 78, S(0, 4, t)) * MM, f + Vector((.0035, 0, -.0005)), 60, 1.7, o + R @ Vector((5.6, 1.2, .3)) * MM); run(st, rig, 4.2, bee, cam)
TL8 = 2.3
def away(o): pts = [tuple(o), tuple(o + Vector((-.012, -.004, .035))), (-.02, .06, 1.17), (.10, .42, 1.27), (.48, 1.7, 1.45), (.95, 4.6, 1.58), (1.16, 7.6, 1.42), (1.16, 12.5, 1.15)]; return lambda t: catmull(pts, max(0, (t - TL8) / 6.6) ** 1.2)
def back_cam(st):
    c, g = still_cam(st); return lambda t: (lambda k: (catmull([c, c + Vector((-.02, -.12, .05)), (-.02, -.55, 1.24), (.10, -1.15, 1.42)], k), g.lerp(Vector((.62, 7, 1.52)), k ** 1.3 * .985 if k < 1 else .985), mixf(24, 23, k), mixf(1.2, 3.0, k), (BP + Vector((.006, .001, .016))).lerp(Vector((.35, 1.0, 1.1)), S(.55, 1, k))))(S(1.4, 8.0, t))
def pull_back(st):
    """What s8 clears for its longer look back, so that s6, from the same place, shows the same bed"""
    cam, at = back_cam(st), away(st.org); C = [cam(8.0 * k / 13) for k in range(14)]; return [(p, g, (Vector(fo) - Vector(p)).length + .05, .62) for p, g, l, ap, fo in C], [at(TL8 + 6.4 * k / 60) for k in range(61)]
def s8():
    st, rig, W0 = perch(3, **STILL); o = st.org; X = st.R3.col[0]; TL = TL8; at = away(o)
    def bee(t, F):
        if t <= TL: P = Pose(F @ W0); feed(P, t); P.spread = S(1.2, 1.8, t); P.flap = S(1.7, 2.2, t) if t > 1.7 else 0.0; return plant(P, st, F)
        v = at(t + .03) - at(max(TL, t - .03)); k = S(TL, TL + .8, t); W = Matrix.LocRotScale(at(t), (F @ W0).to_quaternion().slerp(flight(at(t), v, 0, .25).to_quaternion(), k), None); P = Pose(W); alive(P, t); P.flap = 1.0; P.spread = 1.0; plant(P, st, F); return tuck(P, t, S(TL + .03, TL + .45, t))
    nod = lambda t: (lambda u: (.085 * math.exp(-2 * u) * math.sin(8.2 * u), -.03 * math.exp(-2 * u) * math.sin(7 * u)))(t - TL) if t > TL else (0, 0); cam = back_cam(st); run(st, rig, 8.0, bee, cam, nod, clear_n=14, tan=.62, reach=None, fly=[at(TL + 6.4 * k / 60) for k in range(61)])
if __name__ == '__main__':
    sys.modules['film'] = sys.modules['__main__']
    if SHOT in globals(): globals()[SHOT]()
    else: import more; more.SHOTS[SHOT]()
