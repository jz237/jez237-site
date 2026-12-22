"""The watchmaker's bee: about 26 mm, aged brass and blued steel over a bristled body, a balance under crystal in its back. +X forward, +Z up, mm."""
import bpy, math, random
from mathutils import Vector, Matrix, noise
from lib import *

def eye_material():
    m = Mat('eye'); P = m.coord('Object')
    vor = m.n('TexVoronoi', {'Vector': P, 'Scale': 4300}, feature='DISTANCE_TO_EDGE'); hexd = vor.outputs[0]
    f1 = m.n('TexVoronoi', {'Vector': P, 'Scale': 4300}, feature='F1').outputs['Distance']
    nb = m.bump(m.math('SUBTRACT', 1.0, f1), 0.55, 0.00006)
    band = m.noise(m.coord('Object', (1, 1, 2.2)), 420, 3)
    col = m.mix(m.rng(band, 0.4, 0.66, 0, 1), (0.012, 0.007, 0.005), (0.085, 0.022, 0.008)); col = m.mix(m.rng(hexd, 0.0, 0.05, 0.75, 0), col, (0.002, 0.002, 0.002))
    return m.done(m.n('BsdfPrincipled', {'Base Color': col, 'Roughness': 0.13, 'Normal': nb, 'Coat Weight': 1.0, 'Coat Roughness': 0.03, 'IOR': 1.56}))

def wing_material():
    m = Mat('wing'); P = m.coord('Object')
    lw = m.n('LayerWeight', {'Blend': 0.32}); fr = lw.outputs['Fresnel']
    n = m.noise(P, 210, 3, 0.5, 0.6); wr = m.noise(P, 900, 4, 0.6)
    nb = m.bump(wr, 0.5, 0.00008); m.set(lw, 'Normal', nb)
    film = m.ramp(m.math('FRACT', m.math('ADD', m.math('MULTIPLY', n, 2.6), m.math('MULTIPLY', lw.outputs['Facing'], 0.9))),
                  [(0.0, (1.0, 0.78, 0.45)), (0.2, (0.95, 0.5, 0.62)), (0.42, (0.5, 0.6, 1.0)), (0.62, (0.45, 0.95, 0.8)), (0.82, (0.9, 0.98, 0.5)), (1.0, (1.0, 0.78, 0.45))])
    g = m.n('BsdfGlossy', {'Color': m.mix(0.62, (1, 1, 1), film), 'Roughness': 0.09, 'Normal': nb})
    tint = m.mix(m.rng(n, 0.35, 0.7, 0, 1), (0.93, 0.90, 0.82), (0.80, 0.71, 0.55)); t = m.n('BsdfTransparent', {'Color': tint})
    d = m.n('BsdfTranslucent', {'Color': (0.8, 0.72, 0.55)})
    a = m.n('MixShader', {0: 0.07, 1: t.outputs[0], 2: d.outputs[0]})
    return m.done(m.n('MixShader', {0: m.math('ADD', m.math('MULTIPLY', fr, 0.85), 0.05, clamp=True), 1: a.outputs[0], 2: g.outputs[0]}))

def hair_material(name, root, tip):
    m = Mat(name); hi = m.n('HairInfo'); r = hi.outputs['Random']
    c = m.mix(hi.outputs['Intercept'], root, tip); c = m.mix(m.math('MULTIPLY', r, 0.55), c, tuple(x * 0.35 for x in tip))
    p = m.n('BsdfPrincipled', {'Base Color': c, 'Roughness': 0.38, 'Specular IOR Level': 0.6}); t = m.n('BsdfTranslucent', {'Color': c})
    return m.done(m.n('MixShader', {0: 0.35, 1: p.outputs[0], 2: t.outputs[0]}))

def materials():
    g = Mat('crystal'); gl = g.n('BsdfGlass', {'Roughness': 0.018, 'IOR': 1.45}); tr = g.n('BsdfTransparent'); lp = g.n('LightPath')
    ruby = Mat('ruby'); rb = ruby.n('BsdfPrincipled', {'Base Color': (0.62, 0.008, 0.045), 'Roughness': 0.06, 'Transmission Weight': 0.75, 'IOR': 1.76})
    return {'brass': aged_metal('brass', (0.83, 0.56, 0.22), (0.13, 0.066, 0.025), (0.17, 0.42), 0.75), 'brass2': aged_metal('brass2', (0.70, 0.42, 0.15), (0.075, 0.036, 0.014), (0.28, 0.55), 1.0),
            'steel': aged_metal('steel', (0.46, 0.46, 0.45), (0.07, 0.055, 0.045), (0.16, 0.38), 0.6), 'blued': aged_metal('blued', (0.036, 0.044, 0.075), (0.022, 0.015, 0.013), (0.16, 0.36), 0.6, coat=0.4),
            'dark': aged_metal('dark', (0.055, 0.046, 0.040), (0.016, 0.011, 0.008), (0.3, 0.55), 0.6), 'gold': aged_metal('gold', (0.95, 0.67, 0.30), (0.4, 0.21, 0.07), (0.12, 0.26), 0.3),
            'eye': eye_material(), 'wing': wing_material(), 'ruby': ruby.done(rb),
            'crystal': g.done(g.n('MixShader', {0: g.math('MAXIMUM', lp.outputs['Is Shadow Ray'], lp.outputs['Is Diffuse Ray']), 1: gl.outputs[0], 2: tr.outputs[0]})),
            'hair_gold': hair_material('hair_gold', (0.16, 0.085, 0.02), (0.72, 0.44, 0.12)), 'hair_dark': hair_material('hair_dark', (0.012, 0.009, 0.007), (0.05, 0.034, 0.022))}

# forewing: outline (x along the span, y across: leading edge positive), and its veins
FW = [(0, .12), (.12, .26), (.3, .34), (.5, .40), (.7, .44), (.86, .42), (.96, .30), (1.0, .12), (.985, -.10), (.90, -.32), (.76, -.47), (.60, -.52), (.45, -.47), (.32, -.36), (.18, -.22), (.06, -.10)]
FV = [([(0, .06), (.15, .2), (.35, .29), (.55, .345), (.70, .37)], 1.5), ([(.02, .0), (.2, .1), (.42, .17), (.58, .16)], 1.2), ([(.58, .355), (.60, .25), (.58, .16), (.60, .02), (.56, -.10)], .8), ([(.70, .37), (.82, .28), (.90, .12), (.93, .0)], .9),
      ([(.60, .02), (.74, .06), (.86, .0), (.975, -.12)], .75), ([(.02, -.02), (.2, -.06), (.38, -.12), (.56, -.10)], 1.1), ([(.56, -.10), (.70, -.16), (.80, -.28), (.86, -.375)], .75), ([(.42, .17), (.40, .02), (.38, -.12)], .8), ([(.38, -.12), (.44, -.26), (.55, -.38), (.60, -.51)], .75),
      ([(.74, .06), (.72, -.05), (.70, -.16)], .65), ([(.05, -.06), (.18, -.15), (.33, -.24), (.47, -.47)], .8), ([(.60, .25), (.72, .27), (.82, .28)], .7), ([(.80, -.28), (.90, -.2), (.975, -.12)], .5), ([(.86, .0), (.84, -.14), (.80, -.28)], .55)]
HW = [(0, .10), (.2, .22), (.45, .28), (.7, .27), (.88, .19), (1.0, .02), (.93, -.18), (.76, -.36), (.55, -.44), (.36, -.40), (.18, -.26), (.05, -.1)]
HV = [([(0, .04), (.25, .15), (.5, .2), (.72, .19)], 1.3), ([(.01, 0), (.25, -.02), (.5, -.03), (.72, -.08), (.94, -.15)], 1.0), ([(.5, .2), (.52, .08), (.5, -.03)], .8), ([(.25, -.02), (.38, -.16), (.5, -.3), (.56, -.43)], .8), ([(.72, .19), (.74, .06), (.72, -.08)], .7), ([(.72, .19), (.86, .14), (.98, .05)], .8), ([(.5, -.03), (.62, -.2), (.76, -.35)], .7)]

def spline(pts, closed=False, n=8):
    P = [Vector((*p, 0)) if len(p) == 2 else Vector(p) for p in pts]; N = len(P); out = []
    for i in range(N if closed else N - 1):
        g = (lambda k: P[k % N]) if closed else (lambda k: P[max(0, min(N - 1, k))])
        a, b, c, d = g(i - 1), g(i), g(i + 1), g(i + 2)
        for k in range(n):
            t = k / n; out.append(0.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    if not closed: out.append(P[-1])
    return out

def wing(name, outline, veins, span, chord, root, M, mats, c, seed):
    """M: rotation taking (span, chord, up) to the body. The blade is corrugated and slightly cambered."""
    def lift(p):
        x, y = p.x, p.y
        return Vector((x * span, y * chord, 0.55 * math.sin(x * 2.2) * 0.9 - 0.9 * y * y * chord * 0.25 + 0.20 * noise.noise((x * 5 + seed, y * 6, 0)) + 0.10 * math.sin(y * 26) * (1 - x)))
    ed = spline(outline, True, 10); from mathutils.geometry import delaunay_2d_cdt
    pts = [Vector((p.x, p.y)) for p in ed]; n = len(pts); xs = 46; ys = 34
    for i in range(1, xs):
        for j in range(ys):
            pts.append(Vector((i / xs + 0.004 * ((j % 2) - .5), -.56 + j / ys * 1.04)))
    V, _, F, *_ = delaunay_2d_cdt(pts, [(i, (i + 1) % n) for i in range(n)], [list(range(n))], 1, 1e-5)
    R = M; o = Vector(root)
    mesh_obj(name + '_blade', [tuple(o + R @ lift(Vector((p.x, p.y, 0)))) for p in V], F, mats['wing'], c)
    b = Build(); q = [o + R @ lift(p) for p in ed]; b.add('brass2', *tube(q + [q[0]], 0.055, 8))
    lead = [o + R @ lift(p) for p in ed[: int(n * 0.36)]]; b.add('brass2', *tube(lead, [0.15 - 0.09 * k / len(lead) for k in range(len(lead))], 8))
    for v, w in veins:
        s = [o + R @ lift(p) for p in spline(v)]; b.add('brass2', *tube(s, [0.062 * w * (1 - 0.35 * k / len(s)) for k in range(len(s))], 8))
        b.add('brass2', *ellipsoid(s[-1], (0.08 * w + 0.02,) * 3, 8, 6))
    return b.finish(name, c, mats)

def build(parent, foot_cast=None):
    """foot_cast(x, y) → z of the surface under a foot, in the bee's own millimetres (None: a flat floor at -6.6)."""
    random.seed(7); mats = materials(); c = coll('bee', parent); b = Build()
    X = Vector((1, 0, 0)); body = (4.7, 4.25, 4.05)
    # ---- thorax: a dark shell, bristled, with a brass saddle and the movement under crystal
    b.add('dark', *ellipsoid((0, 0, 0), body, 64, 40))
    top = Vector((-0.15, 0, 0)); axis = Vector((-0.06, 0, 1)).normalized(); wz = 4.72; ctr = top + axis * wz; R = frame(axis, X)
    b.add('brass', *lathe([(-1.9, 2.70), (-0.75, 2.95), (-0.2, 2.95), (-0.02, 2.88), (0.05, 2.72), (0.05, 2.52), (-0.08, 2.42), (-0.55, 2.38), (-0.6, 0.02)], ctr, axis, 96))
    for k in range(6):
        a = k * math.pi / 3 + 0.3; b.add('blued', *screw(ctr + R @ Vector((2.72 * math.cos(a), 2.72 * math.sin(a), 0.03)), axis, 0.155, 0.07))
    at = lambda x, y, z: ctr + R @ Vector((x, y, z))
    b.add('brass2', *lathe([(0, 2.37), (0.02, 0.02)], ctr - axis * 0.58, axis, 64))
    b.add('gold', *gear(at(-0.75, 0.62, -0.40), axis, 1.22, 40, 0.11, 5)); b.add('gold', *gear(at(0.98, 0.98, -0.34), axis, 0.80, 28, 0.10, 4, phase=.1))
    b.add('steel', *gear(at(0.86, -0.72, -0.40), axis, 0.96, 32, 0.10, 5, phase=.4)); b.add('brass', *gear(at(-0.80, -1.22, -0.30), axis, 0.72, 24, 0.10, 4, phase=.2))
    # the balance and its hairspring
    b.add('gold', *lathe([(-.05, .98), (.05, .98), (.05, 1.12), (-.05, 1.12), (-.05, .98)], at(.05, 0, -0.12), axis, 72)); b.add('gold', *tube([at(-.93, -.45, -0.12), at(1.03, .45, -0.12)], .055, 8))
    b.add('blued', *tube([at(.05 + math.cos(t * .28) * (.14 + t * .0062), math.sin(t * .28) * (.14 + t * .0062), -0.03) for t in range(110)], .013, 6))
    for p in ((-.75, .62), (.98, .98), (.86, -.72), (-.8, -1.22), (.05, 0)):
        b.add('ruby', *lathe([(0, .17), (.05, .17), (.09, .11), (.07, .05), (.06, .0)], at(*p, -0.29 if p != (.05, 0) else 0.0), axis, 24)); b.add('gold', *lathe([(0, .25), (.06, .25), (.08, .2), (.05, .17)], at(*p, -0.30 if p != (.05, 0) else -0.01), axis, 28))
    b.add('brass', *tube(bezier(at(-2.2, 0.9, -0.2), at(-1.2, .5, -0.02), at(-.6, .1, .02), at(.05, 0, .02), 12), [.24 - .008 * k for k in range(13)], 10)); b.add('blued', *screw(at(-1.75, .72, -0.02), axis, .17, .07))
    dome = [(0.02 + 0.62 * math.cos(t) ** 1.0, 2.46 * math.sin(t)) for t in [math.pi / 2 * k / 16 for k in range(17)]]; dome[0] = (dome[0][0], 0.0005)
    V, F = lathe(dome, ctr, axis, 72); V2, F2 = lathe([(d * 0.86 - 0.03, max(0.0005, r * 0.955)) for d, r in dome], ctr, axis, 72); b.add('crystal', V, [f[::-1] for f in F]); b.add('crystal', V2, F2)
    # ---- neck, head, eyes
    b.add('steel', *lathe([(0, 1.9), (.35, 1.75), (.36, 1.5), (.75, 1.45), (.76, 1.7), (1.1, 1.62), (1.12, 1.2), (1.6, 1.15)], (3.9, 0, -0.35), (1, 0, -0.12), 48))
    H = Vector((6.95, 0, -0.85)); hr = Matrix.Rotation(0.30, 3, 'Y')
    b.add('brass2', *ellipsoid(H, (1.75, 2.75, 2.55), 56, 36, hr))
    for s in (-1, 1):
        ec = H + Vector((0.18, s * 2.02, 0.28)); er = Matrix.Rotation(0.30, 3, 'Y') @ Matrix.Rotation(s * -0.28, 3, 'X') @ Matrix.Rotation(s * 0.25, 3, 'Z')
        b.add('eye', *ellipsoid(ec, (1.36, 0.98, 2.02), 72, 48, er))
        ring = [ec + er @ Vector((1.40 * math.cos(a), -s * 0.10, 2.06 * math.sin(a))) for a in [2 * math.pi * k / 72 for k in range(73)]]; b.add('brass', *tube(ring, 0.13, 10, False))
        for k in range(7):
            a = 2 * math.pi * k / 7 + .4; b.add('steel', *ellipsoid(ec + er @ Vector((1.52 * math.cos(a), -s * 0.16, 2.18 * math.sin(a))), (.085,) * 3, 10, 8))
        # antenna: scape, pedicel, a jointed flagellum
        r0 = H + Vector((1.35, s * 0.62, 0.95)); el = r0 + Vector((1.5, s * 1.55, 2.5)); b.add('brass', *ellipsoid(r0, (.38,) * 3, 16, 12)); b.add('brass', *tube([r0, r0.lerp(el, .5) + Vector((.1, 0, .05)), el], [.17, .15, .19], 12)); b.add('steel', *ellipsoid(el, (.24,) * 3, 14, 10))
        fl = bezier(el, el + Vector((1.2, s * .5, .55)), el + Vector((2.8, s * 1.0, -.2)), el + Vector((3.9, s * 1.35, -1.7)), 11)
        for k in range(11):
            d = (fl[k + 1] - fl[k]); b.add('dark' if k % 2 else 'brass2', *tube([fl[k] + d * .06, fl[k] + d * .5, fl[k] + d * .94], [.135, .165, .14], 10)); b.add('steel', *tube([fl[k], fl[k + 1]], .08, 8))
        # mandibles
        b.add('steel', *tube(bezier(H + Vector((1.0, s * .95, -1.7)), H + Vector((1.7, s * 1.05, -2.3)), H + Vector((1.9, s * .6, -2.7)), H + Vector((1.75, s * .12, -2.95)), 10), [.32, .32, .31, .30, .28, .26, .23, .20, .16, .11, .05], 10))
    for k, z in enumerate((1.85, 1.45)):
        for s in (-1, 1): b.add('eye', *ellipsoid(H + Vector((0.95 - .1 * k, s * .42 * (1 - k) , z + .15)), (.22,) * 3, 14, 10))
    b.add('brass', *lathe([(0, 1.15), (.14, 1.12), (.2, .95), (.21, .02)], H + Vector((1.42, 0, -.45)), Vector((1, 0, -.32)), 40)); b.add('blued', *screw(H + Vector((1.62, 0, -.52)), Vector((1, 0, -.32)), .26, .1))
    pr = bezier(H + Vector((1.2, 0, -2.0)), H + Vector((1.9, 0, -3.0)), H + Vector((1.9, 0, -4.0)), H + Vector((1.5, .1, -5.0)), 12); b.add('brass', *tube(pr, [.24 - .013 * k for k in range(13)], 10))
    # ---- waist and abdomen: six overlapping bands, alternately brass and blued steel, screwed at the edge
    path = bezier((-3.9, 0, -0.2), (-7.0, 0, .35), (-11.5, 0, -.7), (-15.4, 0, -3.3), 60); n = len(path) - 1
    def rad(t): return 4.15 * (max(0.0, math.sin(math.pi * min(1, .13 + t * .87)) ** .62)) * (1 - .10 * t)
    bands = [(.03, .20), (.18, .37), (.35, .54), (.52, .70), (.68, .84), (.82, 1.0)]
    for bi, (a, z) in enumerate(bands):
        prof = []; N = 14; mat = 'brass' if bi % 2 == 0 else 'blued'; V, F = [], []; seg = 80
        rows = [(a, -.32)] + [(a + (z - a) * k / N, .02 * bi * 0 + (.0 if k < N else .0)) for k in range(N + 1)] + [(z + .001, -.09), (z - .004, -.30)]
        for t, off in rows:
            t = min(max(t, 0), 1); f = t * n; i = min(n - 1, int(f)); p = path[i].lerp(path[i + 1], f - i); T = (path[min(n, i + 1)] - path[max(0, i - 1)]).normalized(); Rm = frame(T, Vector((0, 0, 1)))
            lip = .13 * max(0, 1 - abs(t - z) / .022) ; swell = .17 * ((t - a) / (z - a)); r = max(.02, rad(t) + off + swell + lip)
            for k in range(seg):
                g = 2 * math.pi * k / seg; V.append(tuple(p + Rm @ Vector((r * 1.03 * math.cos(g), r * .94 * math.sin(g), 0))))
        for i in range(len(rows) - 1):
            for k in range(seg): q, w = i * seg + k, i * seg + (k + 1) % seg; F.append((q, w, w + seg, q + seg))
        b.add(mat, V, F)
        if bi < 5:
            t = z - (z - a) * .30; f = t * n; i = min(n - 1, int(f)); p = path[i].lerp(path[i + 1], f - i); T = (path[i + 1] - path[i]).normalized(); Rm = frame(T, Vector((0, 0, 1))); r = rad(t) + .17 * .7
            for k in range(12):
                g = 2 * math.pi * (k + .5) / 12; d = Rm @ Vector((1.03 * math.cos(g), .94 * math.sin(g), 0)); b.add('blued' if mat == 'brass' else 'brass', *screw(p + d * r, d, .19, .075))
    b.add('steel', *tube([path[-1] + Vector((.4, 0, .25)), path[-1] + Vector((-.5, 0, -.45)), path[-1] + Vector((-1.35, 0, -1.25))], [.34, .2, .02], 12))
    b.add('steel', *lathe([(0, 1.3), (1.4, 1.1), (1.5, 1.6)], (-3.7, 0, -.1), (-1, 0, .05), 40))
    # ---- legs
    feet = []
    for li, (hx, fx, fy, kx, kz, ty) in enumerate(((2.4, 8.2, 5.4, 4.9, 1.2, 1.0), (0.1, 0.9, 9.2, 0.7, 2.0, 1.1), (-2.2, -7.6, 8.0, -4.6, 2.6, 1.35))):
        for s in (-1, 1):
            f2 = Vector((fx + random.uniform(-.6, .6), s * (fy + random.uniform(-.5, .5)), 0)); f2.z = foot_cast(f2.x, f2.y) if foot_cast else -6.6
            hip = Vector((hx, s * 2.7, -2.6)); cox = hip + Vector((.15 * (1 - li), s * .95, -.75)); knee = Vector((kx, s * (4.9 + .5 * li), kz - 1.2)); d = f2 - knee
            ank = knee + d * .60 + Vector((0, s * .75, .55)); tw = ty
            b.add('brass', *ellipsoid(hip, (.85, .85, .85), 20, 14)); b.add('brass2', *tube([hip, cox], [.62, .55], 14)); b.add('steel', *ellipsoid(cox, (.58,) * 3, 18, 12))
            q = bezier(cox, cox.lerp(knee, .33) + Vector((0, s * .25, .35)), cox.lerp(knee, .66) + Vector((0, s * .25, .35)), knee, 10); b.add('brass', *tube(q, [.42, .5, .54, .55, .53, .5, .46, .42, .38, .35, .34], 14))
            pin = Vector((1, 0, 0)).cross(d).cross(d).normalized(); side = d.cross(Vector((0, 0, 1))).normalized()
            b.add('steel', *tube([knee - side * .52, knee + side * .52], .33, 18)); b.add('blued', *screw(knee + side * .53, side, .25, .06)); b.add('blued', *screw(knee - side * .53, -side, .25, .06))
            q = bezier(knee, knee.lerp(ank, .3) + Vector((0, s * .3, .1)), knee.lerp(ank, .7) + Vector((0, s * .25, .1)), ank, 10); w = [.27, .30, .33, .37, .41, .45, .48, .50, .50, .45, .30]; b.add('blued' if li == 2 else 'dark', *tube(q, [x * tw * .92 for x in w], 14))
            for off in (.25, .8): pp = q[int(off * 10)]; dd = (q[-1] - q[0]).normalized(); b.add('brass', *lathe([(-.13, w[int(off * 10)] * tw), (-.1, w[int(off * 10)] * tw + .09), (.1, w[int(off * 10)] * tw + .09), (.13, w[int(off * 10)] * tw)], pp, dd, 24))
            b.add('steel', *ellipsoid(ank, (.30,) * 3, 14, 10))
            ts = bezier(ank, ank.lerp(f2, .35) + Vector((0, 0, .15)), ank.lerp(f2, .7) + Vector((0, 0, .25)), f2 + Vector((0, 0, .16)), 5)
            for k in range(5): dd = ts[k + 1] - ts[k]; b.add('brass2', *tube([ts[k] + dd * .08, ts[k] + dd * .55, ts[k] + dd * .95], [.15, .20, .17], 10)); b.add('steel', *ellipsoid(ts[k + 1], (.12,) * 3, 10, 8))
            fw = Vector((f2.x - ank.x, f2.y - ank.y, 0)).normalized(); rt = Vector((-fw.y, fw.x, 0))
            for e in (-1, 1): b.add('steel', *tube(bezier(ts[-1], ts[-1] + fw * .25 + rt * e * .16 + Vector((0, 0, .1)), ts[-1] + fw * .5 + rt * e * .26, ts[-1] + fw * .55 + rt * e * .24 - Vector((0, 0, .24)), 6), [.085, .08, .07, .06, .045, .03, .012], 8))
            feet.append((knee, ank, s, li))
    # shoulder plates: riveted brass either side, under the wings
    for s in (-1, 1):
        V, F = [], []; nu, nv = 26, 18
        for i in range(nu + 1):
            for j in range(nv + 1):
                x = -2.7 + 5.2 * i / nu; z = -.55 + 2.75 * j / nv; q = 1 - (x / 4.95) ** 2 - (z / 4.3) ** 2; V.append((x, s * 4.52 * math.sqrt(max(.02, q)), z))
        F = [(i * (nv + 1) + j, (i + 1) * (nv + 1) + j, (i + 1) * (nv + 1) + j + 1, i * (nv + 1) + j + 1) for i in range(nu) for j in range(nv)]; b.add('brass', V, F if s < 0 else [f[::-1] for f in F])
        E = [i * (nv + 1) for i in range(nu + 1)] + [nu * (nv + 1) + j for j in range(1, nv + 1)] + [i * (nv + 1) + nv for i in range(nu - 1, -1, -1)] + [j for j in range(nv - 1, -1, -1)]; b.add('brass2', *tube([V[k] for k in E], .11, 8, False))
        for i, j in ((2, 2), (nu - 2, 2), (2, nv - 2), (nu - 2, nv - 2), (nu // 2, 2)):
            p = Vector(V[i * (nv + 1) + j]); b.add('blued', *screw(p, Vector((p.x / 24, p.y / 20, p.z / 18)), .2, .08))
    # wing roots
    for s in (-1, 1):
        b.add('brass', *ellipsoid((.7, s * 3.25, 2.25), (.62, .5, .5), 20, 14)); b.add('brass', *ellipsoid((-.75, s * 3.35, 2.0), (.5, .42, .42), 18, 12)); b.add('blued', *screw((.75, s * 3.72, 2.42), (0, s, .4), .22, .1))
    b.finish('bee', c, mats, bevel={'gold': .012, 'brass': .02, 'steel': .015})
    for s in (-1, 1):
        for nm, ol, vn, sp, ch, root, sweep, up, tilt in (('fore', FW, FV, 15.2, 5.6 , (.6, s * 3.5, 2.45), 2.42, .42, .30), ('hind', HW, HV, 10.6, 4.4, (-.9, s * 3.55, 2.1), 2.62, .24, .22)):
            jitter = 0.05 * s
            span = Vector((math.cos(sweep + jitter), s * math.sin(sweep + jitter), math.tan(up))).normalized(); lead = (Vector((1, s * .35, .0)) - span * Vector((1, s * .35, 0)).dot(span)).normalized(); up_ = span.cross(lead) * (1 if s > 0 else -1)
            up_ = up_ if up_.z > 0 else -up_
            wing(f'wing_{nm}_{s}', ol, vn, sp, ch, root, Matrix((span, lead, up_)).transposed(), mats, c, s * 3 + len(nm))
    # ---- bristles: a ruff round the thorax, thin on the crown, longer at the waist; short dark ones on the face, the legs and between the bands
    r = random.Random(4); G, D = [], []
    while len(G) < 15000:
        z = r.uniform(-1, 1); a = r.uniform(0, 2 * math.pi); q = math.sqrt(1 - z * z); d = Vector((q * math.cos(a), q * math.sin(a), z)); p = Vector((d.x * body[0], d.y * body[1], d.z * body[2]))
        if (p - axis * p.dot(axis)).length < 2.72 and p.z > 0: continue
        if p.x > 4.35 or p.x < -4.4 : continue
        nn = Vector((d.x / body[0], d.y / body[1], d.z / body[2])).normalized(); cl = noise.noise_vector(p * .85) * .55 + noise.noise_vector(p * 3.1) * .25; L = r.uniform(.6, 1.35) * (1.2 if p.x < -2 or p.x > 2.6 else .9)
        if abs(p.y) > 2.6 and -2.9 < p.x < 2.7 and -.6 < p.z < 2.3: continue        # (the shoulder plates are bare)
        back = Vector((-.45, 0, -.10))
        S = [p * .985 + (nn * t + (cl + back) * t * t * .75) * L for t in (0, .25, .5, .75, 1)]
        (D if (abs(p.y) < 5 and -.9 < p.x < .9 and p.z < 1.7 and r.random() < .75) or r.random() < .08 else G).append(S)
    for bi, (a, z) in enumerate(bands[:4]):      # a fringe under each band's lip
        for _ in range(1500):
            t = z - .004; f = t * n; i = min(n - 1, int(f)); p = path[i].lerp(path[i + 1], f - i); T = (path[i + 1] - path[i]).normalized(); Rm = frame(T, Vector((0, 0, 1))); g = r.uniform(0, 6.283); d = Rm @ Vector((1.03 * math.cos(g), .94 * math.sin(g), 0)); q = p + d * (rad(t) + .10); L = r.uniform(.5, 1.05)
            w = Vector((r.uniform(-1, 1), r.uniform(-1, 1), r.uniform(-1, 1))) * .22; (G if bi % 2 == 0 else D).append([q + (T * t2 + d * (.55 * t2 - .4 * t2 * t2) + w * t2 * t2) * L for t2 in (0, .25, .5, .75, 1)])
    for _ in range(2600):                          # the face
        z = r.uniform(-1, 1); a = r.uniform(0, 6.283); q = math.sqrt(1 - z * z); d = Vector((q * math.cos(a), q * math.sin(a), z)); p = hr @ Vector((d.x * 1.75, d.y * 2.75, d.z * 2.55))
        if abs(p.y) > 1.75 or p.x < -1.0: continue
        L = r.uniform(.35, .95); w = noise.noise_vector(p * 2) * .5; (G if r.random() < .8 else D).append([H + p + (d * t + w * t * t) * L for t in (0, .25, .5, .75, 1)])
    for knee, ank, s, li in feet:
        ax = (ank - knee).normalized(); Rm = frame(ax)
        for _ in range(330 if li == 2 else 170):
            t = r.uniform(.15, .97); g = r.uniform(0, 6.283); d = Rm @ Vector((math.cos(g), math.sin(g), 0)); p = knee.lerp(ank, t) + Vector((0, s * .3, .1)) * math.sin(math.pi * t) + d * .3; L = r.uniform(.45, 1.0) * (1.35 if li == 2 else .8)
            D.append([p + (d * u * .75 + ax * u * .6) * L for u in (0, .25, .5, .75, 1)])
    hairs('bristle_gold', G, mats['hair_gold'], c, .021, .004); hairs('bristle_dark', D, mats['hair_dark'], c, .021, .004)
    return c, mats
