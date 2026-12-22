"""A semi-double anemone: nine petals, a green heart and a ring of loaded stamens. Millimetres; the bloom faces +Z."""
import bpy, math, random
from mathutils import Vector, Matrix, noise
from lib import *

def petal_material():
    m = Mat('petal'); uv = m.n('TexCoord').outputs['UV']; sep = m.n('SeparateXYZ', {0: uv}); u, v = sep.outputs[0], sep.outputs[1]
    obj = m.coord('Object')
    # veins: a fan from the claw, from fine streaks across the blade that widen with it
    st = m.n('Mapping'); m.t.links.new(uv, st.inputs[0]); st.inputs['Scale'].default_value = (1.6, 34, 1)
    vein = m.noise(st.outputs[0], 1.0, 5, 0.6, 0.35)
    st2 = m.n('Mapping'); m.t.links.new(uv, st2.inputs[0]); st2.inputs['Scale'].default_value = (4.5, 130, 1)
    fib = m.noise(st2.outputs[0], 1.0, 3, 0.6, 0.2)
    blot = m.noise(obj, 95, 4, 0.55); cell = m.noise(obj, 5200, 2, 0.5)
    rnd = m.n('ObjectInfo').outputs['Random']
    base = m.ramp(u, [(0.0, (0.52, 0.50, 0.20)), (0.10, (0.76, 0.42, 0.42)), (0.42, (0.82, 0.47, 0.53)), (0.8, (0.85, 0.58, 0.63)), (1.0, (0.80, 0.46, 0.53))])
    deep = m.mix(m.rng(vein, 0.48, 0.70, 0, 0.55), base, (0.68, 0.24, 0.34))
    col = m.mix(m.rng(blot, 0.45, 0.75, 0, 0.35), deep, (0.93, 0.80, 0.80))
    # the last few hundredths of a millimetre at the rim go brown first
    e = m.math('ABSOLUTE', m.math('SUBTRACT', v, 0.5)); edge = m.math('MAXIMUM', m.rng(e, 0.478, 0.5, 0, 1), m.rng(u, 0.975, 1.0, 0, 1))
    col = m.mix(m.math('MULTIPLY', edge, m.rng(m.noise(obj, 420, 3), 0.5, 0.66, 0, 0.8)), col, (0.42, 0.22, 0.10))
    # a few brown flecks and a bruise or two
    sp = m.n('TexVoronoi', {'Vector': obj, 'Scale': 210}, feature='F1'); pick = m.n('SeparateXYZ', {0: sp.outputs['Color']}).outputs[0]
    fleck = m.math('MULTIPLY', m.rng(m.math('ADD', sp.outputs['Distance'], m.math('MULTIPLY', m.noise(obj, 2400, 3), .10)), .07, .13, 1, 0), m.rng(pick, .80, .82, 0, .75)); col = m.mix(fleck, col, (.36, .15, .08))
    bruise = m.rng(m.noise(obj, 52, 4, .6), .66, .76, 0, .45); col = m.mix(bruise, col, (.62, .33, .30))
    h = m.math('ADD', m.math('MULTIPLY', vein, 0.75), m.math('MULTIPLY', fib, 0.3))
    nb = m.bump(h, 0.55, 0.00016); nb = m.bump(cell, 0.28, 0.000012, nb)
    p = m.n('BsdfPrincipled', {'Base Color': col, 'Roughness': 0.52, 'Specular IOR Level': 0.35, 'Normal': nb, 'Sheen Weight': 0.18, 'Sheen Roughness': 0.4})
    tcol = m.mix(m.rng(vein, 0.42, 0.75, 0, 0.75), m.mix(0.4, col, (0.98, 0.56, 0.55)), (0.62, 0.14, 0.20))
    t = m.n('BsdfTranslucent', {'Color': tcol, 'Normal': nb})
    return m.done(m.n('MixShader', {0: 0.52, 1: p.outputs[0], 2: t.outputs[0]}))

def petal(name, L, W, th0, th1, cup, seed, mat, c, nu=110, nv=72):
    rnd = random.Random(seed); s1, s2, s3 = (rnd.uniform(0, 100) for _ in range(3)); tw = rnd.uniform(-0.12, 0.12); side = rnd.uniform(-3, 3); bites = [(rnd.uniform(-.8, .8), rnd.uniform(.02, .05), rnd.uniform(.012, .035)) for _ in range(rnd.choice((0, 1, 1, 2)))]
    V, UV, F = [], [], []
    y = z = 0.0; line = []
    for i in range(nu + 1):
        u = i / nu; th = th0 + (th1 - th0) * (u ** 1.25); line.append((y, z, th)); y += math.cos(th) * L / nu; z += math.sin(th) * L / nu
    for i in range(nu + 1):
        u = i / nu
        hw = 0.5 * W * (0.16 + 0.84 * min(1, (u / 0.62)) ** 0.85 if u < 0.62 else 1.0) * math.sqrt(max(0.0, 1 - max(0, (u - 0.55) / 0.45) ** 2.6))
        for j in range(nv + 1):
            v = j / nv * 2 - 1
            # the tip: uneven, with a shallow notch or two
            tip = 1 - 0.055 * (noise.noise((v * 1.7 + s1, 0.3, s2)) + 0.4 * noise.noise((v * 6 + s1, 4, s2))) * u ** 3 - 0.05 * math.exp(-(v / 0.12) ** 2) * u ** 6 - sum(d * math.exp(-((v - c0) / w) ** 2) for c0, w, d in bites) * u ** 10
            k = min(nu, u * nu * tip); i0 = int(k); f = k - i0; a, b = line[i0], line[min(nu, i0 + 1)]
            cy, cz, th = (a[q] + (b[q] - a[q]) * f for q in range(3))
            x = v * hw * (1 + 0.03 * noise.noise((u * 5, v * 2 + s3, 1))) + side * u * u
            up = cup * hw * (v * v) * (0.35 + 0.65 * math.sin(math.pi * min(1, u * 1.05)))          # cupped across
            up += 0.55 * math.sin(v * 7.5 + s1 + u * 1.5) * u * (1 - 0.35 * abs(v)) * 0.55          # broad pleats
            up += 1.5 * noise.noise((u * 2.2 + s2, v * 1.6, s1)) * u                                # soft buckling
            up += 1.25 * noise.noise((u * 6 + s3, math.copysign(1, v) * 3, s2)) * abs(v) ** 3 * u    # a ruffled margin
            up += tw * x * u * 1.5
            up -= 0.4 * math.exp(-(v / 0.07) ** 2) * (1 - u)                                         # keel near the claw
            V.append((x, cy - math.sin(th) * up, cz + math.cos(th) * up)); UV.append((u, j / nv))
    q = nv + 1
    for i in range(nu):
        for j in range(nv): a = i * q + j; F.append((a, a + 1, a + q + 1, a + q))
    o = mesh_obj(name, V, F, mat, c, uvs=UV)
    m = o.modifiers.new('wall', 'SOLIDIFY'); m.thickness = 0.16 * MM; m.offset = 0
    return o

def simple(name, col, rough=0.5, trans=0.0, bump=None, tcol=None, var=0.25, spec=0.4):
    m = Mat(name); P = m.coord('Object'); n = m.noise(P, 700, 4)
    c = m.mix(m.rng(n, 0.35, 0.7, 0, var * 2), col, tuple(x * 0.45 for x in col))
    nb = m.bump(m.noise(P, bump or 5000, 3), 0.5, 0.00004)
    p = m.n('BsdfPrincipled', {'Base Color': c, 'Roughness': rough, 'Normal': nb, 'Specular IOR Level': spec})
    if not trans: return m.done(p)
    t = m.n('BsdfTranslucent', {'Color': tcol or col, 'Normal': nb})
    return m.done(m.n('MixShader', {0: trans, 1: p.outputs[0], 2: t.outputs[0]}))

def materials():
    return {'petal': petal_material(), 'anther': simple('anther', (0.80, 0.42, 0.035), 0.75, 0.12, 9000), 'filament': simple('filament', (0.80, 0.72, 0.36), 0.45, 0.35),
            'heart': simple('heart', (0.30, 0.42, 0.07), 0.45, 0.1, 6000), 'stem': simple('stem', (0.17, 0.22, 0.065), 0.42, 0.0, 3000),
            'fuzz': simple('fuzz', (0.62, 0.62, 0.48), 0.5, 0.4), 'pollen': simple('pollen', (0.86, 0.52, 0.05), 0.7, 0.2)}

def bloom(name, M, seed=1, open_=1.0, parent=None, detail=1.0):
    """Returns the collection. open_: 1 fully open … 0 half shut."""
    c = coll(name, parent); r = random.Random(seed)
    n_out, n_in = 5, 4
    for ring, n, L, W, a0, a1, z0 in ((0, n_out, 37, 30, 0.50, -0.42, -0.5), (1, n_in, 32, 26, 0.95, 0.05, 0.3)):
        for i in range(n):
            ph = 2 * math.pi * (i + 0.5 * ring + r.uniform(-0.12, 0.12)) / n
            shut = (1 - open_) * 0.8
            o = petal(f'{name}_p{ring}{i}', L * r.uniform(0.93, 1.05), W * r.uniform(0.9, 1.08), a0 + shut + r.uniform(-0.1, 0.1), a1 + shut * 1.3 + r.uniform(-0.18, 0.18), r.uniform(0.12, 0.26), seed * 50 + ring * 10 + i, M['petal'], c, int(110 * detail), int(72 * detail))
            o.matrix_world = Matrix.Rotation(ph, 4, 'Z') @ Matrix.Translation((0, 1.8 * MM, (z0 + 0.12 * i) * MM))
    # the green heart
    b = Build(); N = int(230 * detail)
    b.add('heart', *ellipsoid((0, 0, 1.2), (3.3, 3.3, 3.0), 32, 16))
    for i in range(N):
        t = math.acos(1 - 0.93 * (i + 0.5) / N); p = i * 2.399963
        d = Vector((math.sin(t) * math.cos(p), math.sin(t) * math.sin(p), math.cos(t)))
        q = Vector((d.x * 3.3, d.y * 3.3, 1.2 + d.z * 3.0)); b.add('heart', *tube([q - d * 0.2, q + d * 0.35, q + d * 0.62], [0.2, 0.17, 0.05], 6))
    for i in range(int(190 * detail)):
        a = r.uniform(0, 2 * math.pi); ring = r.random(); L = r.uniform(6.5, 10.5) * (0.85 + 0.2 * ring); el = 0.62 + 0.75 * (1 - ring) + r.uniform(-0.14, 0.14)
        d = Vector((math.cos(a) * math.cos(el), math.sin(a) * math.cos(el), math.sin(el))); s = Vector((math.cos(a) * 3.1, math.sin(a) * 3.1, 0.6 + (1 - ring) * 0.9))
        bend = Vector((r.uniform(-1, 1), r.uniform(-1, 1), 1.0)) * r.uniform(0.6, 1.9)
        pts = [s + d * L * t + bend * t * t for t in (0, 0.2, 0.4, 0.6, 0.8, 1.0)]
        b.add('filament', *tube(pts, [0.15, 0.13, 0.115, 0.105, 0.1, 0.09], 6))
        ax = (Vector((r.uniform(-1, 1), r.uniform(-1, 1), r.uniform(-0.3, 0.9))) + d * 0.6).normalized(); R = frame(ax); e = pts[-1]
        l = r.uniform(0.62, 0.95)
        for sd in (-1, 1): b.add('anther', *ellipsoid(e + R @ Vector((sd * 0.21, 0, 0)), (0.25, 0.27, l), 10, 8, R))
    b.finish(name, c, M)
    # pollen dropped on the petals near the heart comes with the dew (scene.py), where the surface is known
    return c

def stem(name, pts, M, c, r0=1.25, fuzz=1400):
    P = [Vector(p) for p in pts]; path = []
    for i in range(len(P) - 1):
        a, b = P[i], P[i + 1]; ta = (P[i + 1] - P[max(0, i - 1)]) * 0.5; tb = (P[min(len(P) - 1, i + 2)] - P[i]) * 0.5
        path += bezier(a, a + ta / 3, b - tb / 3, b, 24)[: None if i == len(P) - 2 else -1]
    n = len(path); V, F = tube(path, [r0 * (1.0 + 0.35 * k / n) for k in range(n)], 16); o = mesh_obj(name, V, F, M['stem'], c)
    r = random.Random(9); S = []
    for _ in range(fuzz):
        k = min(n - 2, int((r.random() ** 1.6) * (n - 1))); T = (path[k + 1] - path[k]).normalized(); R = frame(T); a = r.uniform(0, 6.283); d = R @ Vector((math.cos(a), math.sin(a), 0))
        q = path[k].lerp(path[k + 1], r.random()) + d * r0 * 0.98; l = r.uniform(0.35, 1.0); w = Vector((r.uniform(-1, 1), r.uniform(-1, 1), r.uniform(-1, 1))) * 0.18
        S.append([q + d * l * t + w * t * t for t in (0, 0.33, 0.66, 1)])
    hairs(name + '_fuzz', S, M['fuzz'], c, 0.02, 0.004)
    return o
