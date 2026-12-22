"""Helpers: meshes in millimetres (stored in metres), node materials, instanced hair."""
import bpy, bmesh, math, random
import numpy as np
from mathutils import Vector, Matrix, Quaternion, noise

MM = 0.001

def coll(name, parent=None, link=True):
    c = bpy.data.collections.new(name)
    if link: (parent or bpy.context.scene.collection).children.link(c)
    return c

def mesh_obj(name, verts, faces, mat=None, c=None, smooth=True, uvs=None, mm=True):
    k = MM if mm else 1.0
    me = bpy.data.meshes.new(name)
    me.from_pydata([(x * k, y * k, z * k) for x, y, z in verts], [], faces)
    if uvs is not None:
        layer = me.uv_layers.new(name='UVMap')
        li = np.empty(len(me.loops), dtype=np.int32); me.loops.foreach_get('vertex_index', li)
        layer.data.foreach_set('uv', np.asarray(uvs, dtype=np.float32)[li].ravel())
    if smooth: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    me.update()
    o = bpy.data.objects.new(name, me)
    if mat: me.materials.append(mat)
    (c or bpy.context.scene.collection).objects.link(o)
    return o

class Build:
    """Collects many small parts into one mesh per material."""
    def __init__(self): self.parts = {}
    def add(self, mat, verts, faces, smooth=True):
        V, F, S = self.parts.setdefault(mat, ([], [], []))
        n = len(V); V.extend(verts); F.extend([tuple(i + n for i in f) for f in faces]); S.extend([smooth] * len(faces))
    def finish(self, name, c, mats, bevel=None):
        out = []
        for k, (V, F, S) in self.parts.items():
            o = mesh_obj(f'{name}_{k}', V, F, mats[k], c, smooth=False)
            o.data.polygons.foreach_set('use_smooth', S)
            if bevel and k in bevel:
                m = o.modifiers.new('bevel', 'BEVEL'); m.width = bevel[k] * MM; m.segments = 2; m.limit_method = 'ANGLE'; m.angle_limit = math.radians(40)
                m.harden_normals = False
            out.append(o)
        return out

def frame(axis, up=Vector((0, 0, 1))):
    z = Vector(axis).normalized()
    if abs(z.dot(up)) > 0.98: up = Vector((1, 0, 0))
    x = up.cross(z).normalized(); y = z.cross(x)
    return Matrix((x, y, z)).transposed()

def ellipsoid(center, radii, nu=32, nv=20, rot=None):
    V, F = [], []
    c = Vector(center)
    for j in range(nv + 1):
        t = math.pi * j / nv
        for i in range(nu):
            a = 2 * math.pi * i / nu
            p = Vector((radii[0] * math.sin(t) * math.cos(a), radii[1] * math.sin(t) * math.sin(a), radii[2] * math.cos(t)))
            if rot: p = rot @ p
            V.append(tuple(p + c))
    for j in range(nv):
        for i in range(nu):
            a, b = j * nu + i, j * nu + (i + 1) % nu
            F.append((a, a + nu, b + nu, b))
    return V, F

def tube(points, radii, seg=12, cap=True):
    """A tube through points with a radius at each (parallel-transported frame)."""
    P = [Vector(p) for p in points]; n = len(P)
    if not hasattr(radii, '__len__'): radii = [radii] * n
    V, F = [], []
    T = [(P[min(n - 1, i + 1)] - P[max(0, i - 1)]).normalized() for i in range(n)]
    M = frame(T[0]); x = M.col[0].copy()
    for i in range(n):
        if i: x = (x - T[i] * x.dot(T[i])).normalized()
        y = T[i].cross(x)
        for k in range(seg):
            a = 2 * math.pi * k / seg
            V.append(tuple(P[i] + (x * math.cos(a) + y * math.sin(a)) * radii[i]))
    for i in range(n - 1):
        for k in range(seg):
            a, b = i * seg + k, i * seg + (k + 1) % seg
            F.append((a, b, b + seg, a + seg))
    if cap: F.append(tuple(range(seg))[::-1]); F.append(tuple((n - 1) * seg + k for k in range(seg)))
    return V, F

def lathe(profile, origin, axis, seg=64, scale_y=1.0):
    """profile: [(distance along axis, radius)]"""
    M = frame(axis); o = Vector(origin); V, F = [], []
    for d, r in profile:
        for k in range(seg):
            a = 2 * math.pi * k / seg
            V.append(tuple(o + M @ Vector((r * math.cos(a) * scale_y, r * math.sin(a), d))))
    for i in range(len(profile) - 1):
        for k in range(seg):
            a, b = i * seg + k, i * seg + (k + 1) % seg
            F.append((a, b, b + seg, a + seg))
    return V, F

def screw(center, normal, r=0.28, h=0.14):
    """A slotted cheese-head screw: two half discs with the slot between them, on a dark base."""
    M = frame(normal, Vector((0.3, 0.8, 0.5))); c = Vector(center); V, F = [], []
    ang = random.random() * math.pi; g = r * 0.13
    for s in (1, -1):
        pts = []
        a0 = math.asin(g / r)
        for k in range(13):
            a = a0 + (math.pi - 2 * a0) * k / 12
            pts.append((r * math.cos(a), r * math.sin(a) * s))
        n = len(V); m = len(pts)
        for z, q in ((-h, 1), (h * 0.75, 1), (h, 0.86)):
            for x, y in pts:
                yy = s * g + (y - s * g) * q; xx = x * q
                p = Vector((xx * math.cos(ang) - yy * math.sin(ang), xx * math.sin(ang) + yy * math.cos(ang), z))
                V.append(tuple(c + M @ p))
        for j in range(2):
            for k in range(m):
                a, b = n + j * m + k, n + j * m + (k + 1) % m
                f = (a, b, b + m, a + m); F.append(f if s > 0 else f[::-1])
        top = tuple(n + 2 * m + k for k in range(m)); F.append(top if s > 0 else top[::-1])
    return V, F

def gear(center, normal, r, teeth, t, spokes=5, bore=0.18, phase=0.0):
    """A spoked watch wheel. Rings of quads: teeth, rim, spokes and hub."""
    M = frame(normal); c = Vector(center); V, F = [], []
    def P(x, y, z): V.append(tuple(c + M @ Vector((x, y, z)))); return len(V) - 1
    def prism(poly):
        a = [P(x, y, t / 2) for x, y in poly]; b = [P(x, y, -t / 2) for x, y in poly]; n = len(poly)
        F.append(tuple(a)); F.append(tuple(b[::-1]))
        for i in range(n): F.append((a[i], b[i], b[(i + 1) % n], a[(i + 1) % n]))
    pol = lambda rr, a: (rr * math.cos(a + phase), rr * math.sin(a + phase))
    ro, rr, ri, hub = r, r * 0.9, r * 0.78, r * 0.26
    for k in range(teeth):
        a = 2 * math.pi * k / teeth; w = math.pi / teeth
        prism([pol(rr * 0.985, a - w * 0.62), pol(ro * 0.96, a - w * 0.42), pol(ro, a - w * 0.2), pol(ro, a + w * 0.2), pol(ro * 0.96, a + w * 0.42), pol(rr * 0.985, a + w * 0.62)])
    n = 72
    for k in range(n):
        a, b = 2 * math.pi * k / n, 2 * math.pi * (k + 1) / n
        prism([pol(ri, a), pol(rr, a), pol(rr, b), pol(ri, b)]); prism([pol(r * bore, a), pol(hub, a), pol(hub, b), pol(r * bore, b)])
    for k in range(spokes):
        a = 2 * math.pi * k / spokes; w = r * 0.055
        d = (math.cos(a + phase), math.sin(a + phase)); q = (-d[1], d[0])
        prism([(d[0] * hub * 0.95 - q[0] * w, d[1] * hub * 0.95 - q[1] * w), (d[0] * ri * 1.02 - q[0] * w * 0.8, d[1] * ri * 1.02 - q[1] * w * 0.8),
               (d[0] * ri * 1.02 + q[0] * w * 0.8, d[1] * ri * 1.02 + q[1] * w * 0.8), (d[0] * hub * 0.95 + q[0] * w, d[1] * hub * 0.95 + q[1] * w)])
    return V, F

def bezier(a, b, c, d, n):
    a, b, c, d = map(Vector, (a, b, c, d)); out = []
    for i in range(n + 1):
        t = i / n; s = 1 - t
        out.append(a * s ** 3 + b * 3 * s * s * t + c * 3 * s * t * t + d * t ** 3)
    return out

def hairs(name, strands, mat, c, r0=0.015, r1=0.002):
    """strands: list of equal-length point lists, in mm."""
    A = np.asarray(strands, dtype=np.float32) * MM; n, k, _ = A.shape
    cu = bpy.data.hair_curves.new(name); cu.add_curves([k] * n)
    cu.attributes['position'].data.foreach_set('vector', A.ravel()) if 'position' in cu.attributes else cu.position_data.foreach_set('vector', A.ravel())
    rad = cu.attributes.get('radius') or cu.attributes.new('radius', 'FLOAT', 'POINT')
    t = np.linspace(0, 1, k); rng = np.random.default_rng(3)
    rr = (r0 + (r1 - r0) * t ** 1.3)[None, :] * rng.uniform(0.7, 1.2, (n, 1))
    rad.data.foreach_set('value', (rr * MM).astype(np.float32).ravel())
    cu.materials.append(mat)
    o = bpy.data.objects.new(name, cu); c.objects.link(o)
    return o

# ---- materials ----------------------------------------------------------------------------
class Mat:
    """Tiny node-graph builder: m.n(type, **settings), inputs by name, sockets or values."""
    def __init__(self, name):
        self.m = bpy.data.materials.new(name)
        if self.m.node_tree is None: self.m.use_nodes = True
        self.t = self.m.node_tree; self.t.nodes.clear()
        self.out = self.t.nodes.new('ShaderNodeOutputMaterial')
    def n(self, kind, inputs=None, **attrs):
        nd = self.t.nodes.new('ShaderNode' + kind)
        for k, v in attrs.items(): setattr(nd, k, v)
        for k, v in (inputs or {}).items(): self.set(nd, k, v)
        return nd
    def set(self, nd, k, v):
        s = nd.inputs[k]
        if isinstance(v, bpy.types.NodeSocket): self.t.links.new(v, s)
        elif isinstance(v, (tuple, list)) and len(v) == 3 and s.type == 'RGBA': s.default_value = (*v, 1)
        else: s.default_value = v
    def math(self, op, a, b=0.0, c=None, clamp=False):
        nd = self.n('Math', operation=op, use_clamp=clamp); self.set(nd, 0, a); self.set(nd, 1, b)
        if c is not None: self.set(nd, 2, c)
        return nd.outputs[0]
    def mix(self, f, a, b, mode='MIX'):
        nd = self.n('Mix', data_type='RGBA', blend_type=mode)
        self.set(nd, 0, f); self.set(nd, 6, a); self.set(nd, 7, b); return nd.outputs[2]
    def ramp(self, f, stops):
        nd = self.n('ValToRGB'); self.set(nd, 0, f); e = nd.color_ramp.elements
        while len(e) < len(stops): e.new(0.5)
        for i, (p, col) in enumerate(stops): e[i].position = p; e[i].color = (*col, 1) if len(col) == 3 else col
        return nd.outputs[0]
    def rng(self, v, a, b, c, d, smooth=False):
        nd = self.n('MapRange', interpolation_type='SMOOTHSTEP' if smooth else 'LINEAR'); 
        for i, x in enumerate((v, a, b, c, d)): self.set(nd, i, x)
        return nd.outputs[0]
    def coord(self, kind='Object', scale=(1, 1, 1)):
        tc = self.n('TexCoord'); mp = self.n('Mapping'); self.t.links.new(tc.outputs[kind], mp.inputs[0]); mp.inputs['Scale'].default_value = scale
        return mp.outputs[0]
    def noise(self, vec, scale, detail=4, rough=0.55, dist=0.0):
        return self.n('TexNoise', {'Vector': vec, 'Scale': scale, 'Detail': detail, 'Roughness': rough, 'Distortion': dist}).outputs[0]
    def bump(self, h, strength=0.3, dist=0.0001, normal=None):
        nd = self.n('Bump', {'Height': h, 'Strength': strength, 'Distance': dist})
        if normal is not None: self.set(nd, 'Normal', normal)
        return nd.outputs[0]
    def done(self, sh, vol=None):
        self.t.links.new(sh.outputs[0] if hasattr(sh, 'outputs') else sh, self.out.inputs[0]); return self.m

def aged_metal(name, bright, dark, rough=(0.2, 0.5), wear=0.5, engraved=0.0, coat=0.0, scale=1.0):
    """Handled metal: tarnish in patches and in the corners, bright where edges have rubbed, hairline scratches, a finger's grease."""
    m = Mat(name); P = m.coord('Object')
    big = m.noise(P, 260 * scale, 6, 0.62); fine = m.noise(P, 1900 * scale, 5, 0.6)
    geo = m.n('NewGeometry'); pt = geo.outputs['Pointiness']
    ao = m.n('AmbientOcclusion', {'Distance': 0.0009}, samples=6).outputs['AO']
    cav = m.math('SUBTRACT', 1.0, m.rng(ao, 0.25, 0.95, 0, 1))
    tar = m.math('ADD', m.rng(big, 0.42, 0.68, 0, wear), m.math('MULTIPLY', cav, 0.85), clamp=True)
    tar = m.math('SUBTRACT', tar, m.rng(pt, 0.53, 0.6, 0, 0.8), clamp=True)
    tar = m.math('MULTIPLY', tar, m.rng(fine, 0.2, 0.65, 0.65, 1.0))
    col = m.mix(tar, bright, dark)
    scr = m.noise(m.coord('Object', (1, 14, 3)), 2600 * scale, 3, 0.7)
    r = m.math('ADD', m.rng(big, 0.3, 0.75, *rough), m.math('MULTIPLY', m.math('SUBTRACT', fine, 0.5), 0.22))
    r = m.math('ADD', r, m.math('MULTIPLY', cav, 0.2), clamp=True)
    nb = m.bump(scr, 0.12, 0.00001); nb = m.bump(fine, 0.12, 0.00002, nb)
    b = m.n('BsdfPrincipled', {'Base Color': col, 'Metallic': 1.0, 'Roughness': r, 'Normal': nb, 'Coat Weight': coat, 'Coat Roughness': 0.12})
    return m.done(b)
