# blender -b --python cabin.py -- <out> <samples>    env MODE=preview|bake
# The inside of our car. Film axes, origin on the road under the car's middle: x to the passenger, y up, -z forward. Blender = (x, -z, y).
# Light is worked out three ways and kept apart: the sky through the glass (r), the dials (g), the phone (b).
import bpy, bmesh, math, os, sys, random, json
import numpy as np
from mathutils import Vector, Matrix
A = sys.argv[sys.argv.index('--') + 1:]; OUT, SPP = A[0], int(A[1]); PH = os.environ.get('PH', ''); MODE = os.environ.get('MODE', 'preview'); H = math.pi / 2; TAU = math.tau; rnd = random.Random(2); Y = lambda z: -z; os.makedirs(OUT, exist_ok=True); HERE = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(HERE, 'workshop.py')).read(); st = open(os.path.join(HERE, 'street.py')).read()
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; col = sc.collection; STAT = []
def add(o): STAT.append(o); return o
exec(src[src.index("def plain("):src.index("BRICK = surface(")]); exec(src[src.index("def boxobj("):src.index("STAT = []")]); exec(st[st.index("P3 = lambda"):st.index("def courses(")])
K = dict(vinyl=((.05, .045, .04), .5), cloth=((.12, .11, .10), .92), chrome=((.7, .7, .7), .18), plastic=((.03, .03, .032), .45), brushed=((.5, .49, .47), .35), carpet=((.035, .033, .032), .98), beige=((.46, .42, .34), .55), glassy=((.008, .008, .009), .08), wrap=((.04, .034, .03), .42), thread=((.36, .31, .22), .85), print=((.7, .68, .6), .7), paper=((.75, .72, .66), .85), rubber=((.02, .02, .02), .8), keyc=((.16, .15, .14), .6))
M = {k: plain(k, c, r, 1 if k in ('chrome', 'brushed') else 0) for k, (c, r) in K.items()}
def grid(name, nu, nv, f, m, wrap=False, flip=False): # a surface from a rule: f(u, v) -> film point
    bm = bmesh.new(); uvl = bm.loops.layers.uv.new('UVMap'); g = [[bm.verts.new(P3(*f(i / nu, j / nv))) for j in range(nv + 1)] for i in range(nu if wrap else nu + 1)]
    for i in range(nu):
        for j in range(nv):
            a, b = g[i], g[(i + 1) % len(g)]; q = [a[j], b[j], b[j + 1], a[j + 1]]; uv = [(i / nu, j / nv), ((i + 1) / nu, j / nv), ((i + 1) / nu, (j + 1) / nv), (i / nu, (j + 1) / nv)]
            if flip: q, uv = q[::-1], uv[::-1]
            try: fc = bm.faces.new(q)
            except ValueError: continue
            for lp, t in zip(fc.loops, uv): lp[uvl].uv = t
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6); return mesh(name, bm, M[m], True)
def lathe(name, prof, at, axis, m, n=40): # prof: (radius, height along axis)
    a = P3(*axis).normalized(); t = a.orthogonal().normalized(); b = a.cross(t); O = P3(*at); film = lambda p: (p.x, p.z, -p.y); return grid(name, n, len(prof) - 1, lambda u, v: film(O + a * prof[round(v * (len(prof) - 1))][1] + (t * math.cos(u * TAU) + b * math.sin(u * TAU)) * prof[round(v * (len(prof) - 1))][0]), m)
def torus(R, r, at, axis, m, n=96, k=16, sq=1.0):
    a = P3(*axis).normalized(); t = a.orthogonal().normalized(); b = a.cross(t); O = P3(*at); film = lambda p: (p.x, p.z, -p.y)
    def f(u, v): d = t * math.cos(u * TAU) + b * math.sin(u * TAU); return film(O + d * (R + r * math.cos(v * TAU)) + a * (r * sq * math.sin(v * TAU)))
    return grid('torus', n, k, f, m, True)
def bx(w, h, d, x, y, z, m, b=.004, rx=0, ry=0): # rounded block, turned about its own centre
    o = box('b', w, h, d, 0, 0, 0, M[m], b); o.data.transform(Matrix.Rotation(rx, 4, 'X') @ Matrix.Rotation(ry, 4, 'Z')); o.location = P3(x, y, z); return o
def tube(pts, r, m, sm=6): # smooth line through points
    P = [Vector(p) for p in pts]; out = []
    for i in range(len(P) - 1):
        p0, p1, p2, p3 = P[max(i - 1, 0)], P[i], P[i + 1], P[min(i + 2, len(P) - 1)]
        for k in range(sm): t = k / sm; out.append(.5 * ((2 * p1) + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3))
    out.append(P[-1]); return pipe([tuple(p) for p in out], r, M[m])
def stitches(pts, gap=.0062, L=.0036, r=.00042):
    acc = 0
    for p, q in zip(pts, pts[1:]):
        p, q = Vector(p), Vector(q); d = (q - p).length
        if d < 1e-6: continue
        while acc < d: a = p.lerp(q, acc / d); b = p.lerp(q, min(1, (acc + L) / d)); beam(tuple(a), tuple(b), r * 2, r * 1.6, M['thread'], b=0); acc += gap
        acc -= d
def cushion(w, h, d, at, rx, pl=0, m='cloth', puff=.03, side='z'): # upholstery: rounded, channelled, piped. front faces -z when side='z', up when 'y'
    ca, sa = math.cos(rx), math.sin(rx)
    def f(s):
        def g(u, v):
            x, y = (u * 2 - 1), (v * 2 - 1); k = lambda t: math.copysign(1 - (1 - abs(t)) ** 1.0, t); ex = max(0, abs(x) - .80) / .20; ey = max(0, abs(y) - .84) / .16; e = min(1, math.hypot(ex, ey)); dep = d / 2 * math.sqrt(max(0, 1 - e * e)) + puff * (1 - x * x) * (1 - y * y) * .6
            if pl and abs(x) < .62 and abs(y) < .80 and s < 0: q = (x / .62 + 1) / 2 * pl; dep += .009 * (abs(math.sin(q * math.pi)) ** .6 - .7) * min(1, (.62 - abs(x)) * 14) * min(1, (.80 - abs(y)) * 14)
            r = .045; X = x * w / 2 * (1 - .02 * e); Y_ = y * h / 2 * (1 - .02 * e); Z = s * dep; return (at[0] + X, at[1] + Y_ * ca - Z * sa, at[2] + Y_ * sa + Z * ca) if side == 'z' else (at[0] + X, at[1] - Z * ca + Y_ * sa, at[2] + Y_ * ca + Z * sa)
        return g
    for s in (-1, 1): grid('cush', 72, 48, f(s), m, flip=s > 0)
    e = []; g = f(-1)
    for i in range(81): t = i / 80 * TAU; c, s_ = math.cos(t), math.sin(t); n = 5; r_ = 1 / (abs(c) ** n + abs(s_) ** n) ** (1 / n); u, v = r_ * c, r_ * s_; X, Y_ = u * w / 2 * .985, v * h / 2 * .985; e.append((at[0] + X, at[1] + Y_ * ca, at[2] + Y_ * sa) if side == 'z' else (at[0] + X, at[1] + Y_ * sa, at[2] + Y_ * ca))
    pipe(e, .0042, M['vinyl'])
GR = {}
def group(name, f): n = len(STAT); f(); GR[name] = STAT[n:]
def cat(P, n=8):
    P = [Vector(p) for p in P]; o = []
    for i in range(len(P) - 1):
        a, b, c, d = P[max(i - 1, 0)], P[i], P[i + 1], P[min(i + 2, len(P) - 1)]
        for k in range(n): t = k / n; o.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return o + [P[-1]]
PR = cat([(-.99, .885), (-.90, .912), (-.78, .925), (-.64, .928), (-.54, .925), (-.485, .916), (-.462, .900), (-.455, .878), (-.468, .862), (-.500, .850), (-.505, .80), (-.500, .73), (-.488, .70), (-.470, .685), (-.468, .60), (-.52, .42), (-.60, .30)], 9)
def dash_(x, q): # the pad, with a hood swelling over the dials
    z, y = q; b = math.exp(-((x + .37) / .20) ** 4); e = (abs(x) / .8) ** 6; hood = b * math.exp(-((z + .50) / .115) ** 2) * (1 if y > .85 else 0); return (x, y + hood * .060 - e * .02 - .012 * x * x, z + (b * .035 * math.exp(-((z + .47) / .06) ** 2) if .84 < y < .93 else 0) + x * x * .055)
def cabin():
    grid('dash', 200, len(PR) - 1, lambda u, v: dash_(-.80 + 1.6 * u, PR[round(v * (len(PR) - 1))]), 'vinyl', flip=True)
    k = min(range(len(PR)), key=lambda i: abs(PR[i].x + .497) + (0 if PR[i].y > .9 else 9)); line = [dash_(-.77 + 1.54 * i / 300, PR[k]) for i in range(301)]; line2 = [(x, y + .0012, z) for x, y, z in line]; stitches(line2); [stitches([(x, y + .0008, z - .011) for x, y, z in line2])]
    tube([dash_(-.79 + 1.58 * i / 40, (-.4615, .8885)) for i in range(41)], .0024, 'chrome', 1)
    # facia: a strip of brushed metal, vents, a radio, a heater, a glovebox that has been slammed for years
    fz = lambda x: -.4975 + x * x * .055
    grid('strip', 60, 6, lambda u, v: ((x := -.185 + .925 * u), .770 + .058 * v, fz(x) + .006 + .002 * math.sin(v * math.pi)), 'brushed'); [tube([(-.185 + .925 * i / 20, y, fz(-.185 + .925 * i / 20) + .007) for i in range(21)], .0016, 'chrome', 1) for y in (.7695, .8285)]
    def vent(x, y, w, h, zz=None):
        z = (fz(x) if zz is None else zz) + .010; bx(w + .014, h + .014, .016, x, y, z, 'plastic', .005); bx(w, h, .010, x, y, z + .006, 'rubber', .002)
        for i in range(5): bx(w - .004, .0022, .016, x, y - h / 2 + h * (i + .5) / 5, z + .012, 'plastic', .0008, rx=.5)
        for q in (-.25, .25): bx(.0022, h - .004, .010, x + w * q, y, z + .009, 'plastic', .0006)
        bx(.010, .006, .010, x, y, z + .022, 'chrome', .002)
    vent(-.66, .795, .105, .046); vent(.67, .795, .105, .046); vent(-.045, .800, .10, .044); vent(.075, .800, .10, .044)
    rz = fz(0) + .008; bx(.200, .058, .018, .015, .7285, rz, 'plastic', .004); bx(.118, .026, .006, .015, .7365, rz + .009, 'glassy', .002); [bx(.0185, .0085, .010, .015 - .046 + i * .023, .7125, rz + .011, 'chrome', .002) for i in range(5)]
    for x in (-.066, .096): lathe('knob', [(0, .021), (.0085, .021), (.0105, .019), (.0112, .004), (.0135, .003), (.0135, 0)], (x, .727, rz + .009), (0, 0, 1), 'chrome'); [beam((x + math.cos(a) * .0108, .727 + math.sin(a) * .0108, rz + .013), (x + math.cos(a) * .0104, .727 + math.sin(a) * .0104, rz + .027), .0012, .0012, M['plastic'], b=0) for a in [q * TAU / 20 for q in range(20)]]
    [bx(.0012, .007 if i % 5 else .012, .001, .015 - .050 + i * .005, .741, rz + .0123, 'print', 0) for i in range(21)]; bx(.0016, .022, .0012, .031, .7365, rz + .0126, 'thread', 0)
    hz = -.4705; bx(.200, .034, .014, .015, .672, hz, 'plastic', .004); [bx(.150, .0024, .006, .015, y, hz + .006, 'rubber', .0008) for y in (.678, .665)]; [bx(.013, .009, .016, x, y, hz + .013, 'chrome', .003) for x, y in ((-.02, .678), (.052, .665))]
    def gb(u, v): x = .245 + .43 * u; return (x, .610 + .135 * v, -.474 + x * x * .028 + .012 - .016 * (v - .2) ** 2)
    grid('glove', 30, 10, gb, 'vinyl'); ed = [gb(u, v) for u, v in [(i / 20, 0) for i in range(21)] + [(1, i / 6) for i in range(7)] + [(1 - i / 20, 1) for i in range(21)] + [(0, 1 - i / 6) for i in range(7)]]; pipe(ed, .0030, M['rubber']); stitches([(x, y - .006, z + .0012) for x, y, z in [gb(i / 60, .965) for i in range(61)]]); bx(.050, .012, .010, .46, .728, -.452, 'chrome', .003)
    lathe('lighter', [(0, .012), (.008, .012), (.0095, .010), (.0095, 0)], (.155, .7285, rz + .004), (0, 0, 1), 'chrome'); lathe('hazard', [(0, .010), (.007, .010), (.008, .008), (.008, 0)], (-.125, .7285, rz + .004), (0, 0, 1), 'plastic')
    # the dials sit in turned cups under the hood
    c, s = math.cos(-.44), math.sin(-.44); D = lambda x, y, z: (-.37 + x, .786 + y * c - z * s, -.462 + y * s + z * c); ax = (0, -s, c)
    for x, r in ((0, .0635), (-.115, .0315), (.115, .0315)): lathe('cup', [(r - .001, -.004), (r + .0005, .000), (r + .002, .011), (r + .0045, .0135), (r + .0070, .0125), (r + .0085, .006), (r + .0085, -.02)], D(x, 0 if x == 0 else -.004, 0), ax, 'plastic', 72); torus(r + .0035, .0014, D(x, 0 if x == 0 else -.004, .0135), ax, 'chrome', 80, 8)
    grid('panel', 60, 16, lambda u, v: D(-.168 + .336 * u, -.082 + .150 * v, -.006 - .02 * (abs(u * 2 - 1) ** 4)), 'plastic'); [lathe('tell', [(0, .003), (.0035, .0025), (.0042, 0)], D(x, -.060, -.004), ax, 'glassy', 18) for x in (-.05, -.025, .025, .05)]
    # column, stalks, key
    lathe('column', [(.030, 0), (.034, .02), (.036, .10), (.040, .20), (.046, .30)], (-.37, .8375, -.241), (0, -.36, -.93), 'plastic', 40)
    for s_, m in ((-1, 'plastic'), (1, 'plastic')): tube([(-.37 + s_ * .03, .818, -.292), (-.37 + s_ * .085, .824, -.285), (-.37 + s_ * .150, .832, -.272)], .0046, m); bx(.030, .015, .012, -.37 + s_ * .160, .834, -.270, 'plastic', .005)
    lathe('ign', [(.013, 0), (.013, .008), (.010, .010), (0, .010)], (-.325, .776, -.318), (.55, -.1, .8), 'chrome', 24); bx(.004, .022, .020, -.314, .772, -.300, 'chrome', .001, ry=.5); torus(.012, .0008, (-.310, .752, -.294), (1, 0, .4), 'chrome', 30, 6); bx(.020, .036, .006, -.308, .722, -.292, 'wrap', .003, ry=-.4); bx(.0035, .034, .0012, -.313, .724, -.284, 'chrome', .0004, rx=.2)
    # pillars, rails, header, roof lining, visors, lamp
    for s_ in (-1, 1):
        tube([(s_ * .795, .86, -1.02), (s_ * .765, 1.02, -.78), (s_ * .705, 1.24, -.42), (s_ * .655, 1.385, -.14), (s_ * .650, 1.43, .1)], .034, 'cloth'); tube([(s_ * .770, .87, -.985), (s_ * .738, 1.02, -.755), (s_ * .678, 1.24, -.400), (s_ * .632, 1.375, -.130)], .0050, 'rubber'); tube([(s_ * .70, 1.375, -.18), (s_ * .705, 1.395, .3), (s_ * .70, 1.39, .9), (s_ * .66, 1.33, 1.35)], .030, 'cloth'); tube([(s_ * .795, .9, .52), (s_ * .755, 1.15, .55), (s_ * .70, 1.39, .56)], .036, 'cloth'); tube([(s_ * .70, .93, 1.62), (s_ * .66, 1.12, 1.52), (s_ * .60, 1.36, 1.32)], .05, 'cloth')
        tube([(s_ * .80, .902, -1.0), (s_ * .812, .910, -.4), (s_ * .812, .914, .5), (s_ * .80, .918, 1.5)], .024, 'vinyl'); tube([(s_ * .787, .918, -.95), (s_ * .797, .926, -.4), (s_ * .797, .930, .5)], .0045, 'rubber')
        # visor
        o = bx(.44, .150, .020, s_ * .37, 1.402, -.085, 'cloth', .009, rx=1.34); tube([(s_ * .37 - .20, 1.392, -.158), (s_ * .37 + .20, 1.392, -.158)], .0032, 'vinyl'); tube([(s_ * .60, 1.402, -.155), (s_ * .60, 1.392, -.02)], .005, 'plastic')
        # door: carpet below, a cloth panel, an armrest you can lean on, a crank, a lever, a pocket
        dx = lambda y: s_ * (.822 - .020 * math.exp(-((y - .72) / .08) ** 2)); grid('door', 40, 30, lambda u, v: (dx(.13 + .79 * v), .13 + .79 * v, -1.02 + 1.62 * u), 'vinyl', flip=s_ < 0); grid('quarter', 20, 12, lambda u, v: (s_ * .822, .13 + .80 * v, .58 + 1.26 * u), 'vinyl', flip=s_ < 0)
        def ins(u, v): z = -.52 + .98 * u; y = .775 + .105 * v; return (dx(y) - s_ * (.006 + .004 * abs(math.sin(u * 19 * math.pi)) ** .5) * min(1, 20 * min(u, 1 - u, v, 1 - v) + .2), y, z)
        grid('insert', 200, 14, ins, 'cloth', flip=s_ < 0); tube([(dx(.775) - s_ * .006, .773, -.53 + i * .05) for i in range(21)], .0022, 'chrome', 1); tube([(dx(.88) - s_ * .004, .882, -.53 + i * .05) for i in range(21)], .0022, 'chrome', 1)
        o = grid('arm', 48, 24, lambda u, v: (s_ * (.785 + .040 * math.cos(v * TAU)) - s_ * .012, .700 + .034 * math.sin(v * TAU) * (1 - .25 * abs(2 * u - 1) ** 6) + .02 * u, -.30 + .56 * u), 'vinyl', flip=s_ < 0); stitches([(s_ * .775, .7347 + .02 * i / 40, -.28 + .52 * i / 40) for i in range(41)])
        lathe('crank', [(0, .016), (.020, .015), (.023, .010), (.024, 0)], (dx(.62) - s_ * .002, .625, -.18), (-s_, 0, 0), 'chrome', 30); beam((dx(.62) - s_ * .014, .625, -.18), (dx(.62) - s_ * .022, .650, -.105), .016, .007, M['chrome'], b=.003); lathe('ckn', [(0, .030), (.009, .029), (.011, .020), (.008, .003), (.008, 0)], (dx(.62) - s_ * .022, .650, -.105), (-s_, 0, 0), 'plastic', 24)
        bx(.010, .030, .095, dx(.80) - s_ * .012, .848, -.44, 'chrome', .004); bx(.014, .012, .070, dx(.80) - s_ * .022, .848, -.435, 'chrome', .004); [lathe('spk', [(0, .001), (.0026, .001)], (dx(.45) - s_ * .001, .44 + r_ * math.sin(a), -.42 + r_ * math.cos(a)), (-s_, 0, 0), 'rubber', 6) for r_ in (.0, .012, .024, .036, .048, .060) for a in ([q * TAU / max(1, round(r_ / .012) * 6) for q in range(max(1, round(r_ / .012) * 6))])]; torus(.070, .0035, (dx(.45) - s_ * .002, .44, -.42), (1, 0, 0), 'plastic', 60, 8)
        # belt, on its pillar, and the buckle end
        beam((s_ * .700, 1.16, .565), (s_ * .690, .62, .640), .046, .0014, M['rubber'], up=(-s_, 0, 0), b=0); bx(.030, .040, .012, s_ * .712, 1.165, .560, 'plastic', .004)
        # seats
        cushion(.50, .60, .13, (s_ * .37, .70, .74), .20, 7); cushion(.27, .17, .10, (s_ * .37, 1.075, .835), .16, 0); [tube([(s_ * .37 + q, .97, .795), (s_ * .37 + q, 1.03, .815)], .006, 'chrome') for q in (-.06, .06)]; cushion(.52, .50, .15, (s_ * .37, .43, .42), .10, 7, side='y')
        bx(.030, .06, .02, s_ * .10, .50, .60, 'plastic', .005); bx(.018, .016, .022, s_ * .10, .534, .60, 'print', .003)
    tube([(-.70, 1.375, -.175), (-.35, 1.415, -.19), (0, 1.425, -.195), (.35, 1.415, -.19), (.70, 1.375, -.175)], .024, 'cloth'); tube([(-.62, 1.36, 1.34), (0, 1.40, 1.34), (.62, 1.36, 1.34)], .035, 'cloth'); tube([(-.75, .925, 1.62), (0, .935, 1.66), (.75, .925, 1.62)], .03, 'vinyl')
    grid('roof', 60, 60, lambda u, v: ((x := (u * 2 - 1) * .71), 1.435 - .05 * abs(u * 2 - 1) ** 2.6 - .02 * abs(v * 2 - 1) ** 4 - .0035 * math.exp(-((v * 5) % 1 - .5) ** 2 * 900), -.23 + 1.62 * v), 'cloth', flip=True); bx(.10, .016, .06, 0, 1.424, .10, 'plastic', .005); bx(.080, .012, .044, 0, 1.415, .10, 'print', .005)
    cushion(1.30, .52, .16, (0, .68, 1.52), .20, 14); cushion(1.30, .44, .16, (0, .44, 1.20), .06, 14, side='y'); bx(1.4, .02, .4, 0, .905, 1.62, 'vinyl', .006); bx(.17, .012, .07, .38, .921, 1.60, 'plastic', .005)
    # tunnel, lever, handbrake, a cup of coffee going cold
    grid('tunnel', 40, 40, lambda u, v: ((t := (u * 2 - 1)) * .125, .16 + .235 * (1 - abs(t) ** 4), -.52 + 1.30 * v), 'carpet', flip=True); bx(.150, .030, .46, 0, .405, .10, 'vinyl', .010); lathe('boot', [(.052, 0), (.046, .02), (.040, .028), (.042, .036), (.031, .050), (.033, .058), (.016, .085)], (0, .418, -.03), (0, 1, -.10), 'wrap', 40); tube([(0, .49, -.036), (0, .580, -.050)], .0052, 'chrome'); lathe('gk', [(.006, 0), (.017, .010), (.0225, .026), (.020, .042), (.010, .050), (0, .051)], (0, .570, -.049), (0, 1, -.12), 'wrap', 36)
    tube([(.045, .43, .30), (.045, .475, .12), (.045, .482, .07)], .0085, 'chrome'); tube([(.045, .462, .17), (.045, .482, .075)], .0125, 'vinyl'); lathe('cupr', [(.040, .012), (.043, .014), (.045, .010), (.045, 0)], (-.012, .418, .175), (0, 1, 0), 'plastic', 40); lathe('cup', [(.0, .002), (.029, 0), (.0375, .100), (.0385, .101)], (-.012, .400, .175), (0, 1, 0), 'paper', 48); lathe('lid', [(.0395, .098), (.040, .104), (.037, .106), (.036, .114), (.034, .116), (.032, .112), (0, .111)], (-.012, .400, .175), (0, 1, 0), 'plastic', 48); lathe('sleeve', [(.0325, .030), (.0372, .078)], (-.012, .4005, .175), (0, 1, 0), 'thread', 48)
    grid('floor', 4, 4, lambda u, v: (-.84 + 1.68 * u, .14, -1.03 + 2.9 * v), 'carpet', flip=True); grid('wall', 4, 4, lambda u, v: (-.84 + 1.68 * u, .13 + .78 * v, -1.0), 'carpet'); grid('back', 4, 4, lambda u, v: (-.84 + 1.68 * u, .13 + .79 * v, 1.82), 'carpet', flip=True)
    for i, x in enumerate((-.52, -.40, -.22)): bx(.055, .075 if i else .060, .012, x, .30, -.70, 'rubber', .004, rx=-.5)
    # a parking stub on the dash, forgotten
    o = grid('stub', 8, 3, lambda u, v: (.30 + .085 * u + .012 * v, .9235 + .006 * (u - .4) ** 2 * 4, -.70 + .042 * v - .02 * u), 'paper', flip=True)
def wheel(): # its own space: the hub at the origin, facing +z
    grid('rim', 150, 24, lambda u, v: ((R := .186 + (r := .0150 * (1 + .055 * math.cos(3 * v * TAU + 1) + .02 * math.sin(u * TAU * 26))) * math.cos(v * TAU)) * math.cos(u * TAU), R * math.sin(u * TAU), r * 1.12 * math.sin(v * TAU)), 'wrap', True)
    for i in range(150): a = i / 150 * TAU; r = .1708; beam((r * math.cos(a), r * math.sin(a), -.0028), (r * math.cos(a + .018), r * math.sin(a + .018), .0028), .0009, .0008, M['thread'], up=(math.cos(a), math.sin(a), 0), b=0)
    pipe([(.1712 * math.cos(i / 90 * TAU), .1712 * math.sin(i / 90 * TAU), 0) for i in range(91)], .0007, M['rubber'])
    for a in (-.35, math.pi + .35, -math.pi / 2):
        c, s = math.cos(a), math.sin(a); p = lambda r, w, z: (c * r - s * w, s * r + c * w, z)
        for w0, w1 in ((-.017, -.0095), (.017, .0095)): beam(p(.046, w0, -.010), p(.174, w1, -.001), .0068, .0052, M['brushed'], up=(0, 0, 1), b=.0016)
        for r in (.070, .098, .126): w = .017 - .0075 * (r - .046) / .128; beam(p(r, -w, -.010 + .009 * (r - .046) / .128), p(r, w, -.010 + .009 * (r - .046) / .128), .005, .0036, M['brushed'], up=(0, 0, 1), b=.0012)
        o = bx(.030, .026, .012, *p(.176, 0, -.001), 'brushed', .004); o.data.transform(Matrix.Rotation(-a, 4, 'Y')) if False else None
    lathe('hub', [(.056, -.040), (.056, -.014), (.054, -.008), (.050, -.005)], (0, 0, 0), (0, 0, 1), 'plastic', 64); lathe('pad', [(.050, -.006), (.0495, .002), (.046, .007), (.036, .0105), (.020, .0125), (0, .0130)], (0, 0, 0), (0, 0, 1), 'wrap', 64); torus(.0505, .0022, (0, 0, -.004), (0, 0, 1), 'chrome', 90, 10); torus(.017, .0012, (0, 0, .0123), (0, 0, 1), 'chrome', 48, 8); stitches([(.043 * math.cos(i / 60 * TAU), .043 * math.sin(i / 60 * TAU), .0090) for i in range(61)], .0050, .003)
def mirror():
    W_, H_ = .285, .078
    def se(t, k): n = 5.5; c, s = math.cos(t), math.sin(t); r = 1 / (abs(c) ** n + abs(s) ** n) ** (1 / n); return r * c * (W_ / 2 + k), r * s * (H_ / 2 + k)
    pr = [(.0002, .0126), (.0022, .0145), (.0052, .0140), (.0066, .010), (.0062, .000), (.000, -.012), (-.014, -.020), (-.030, -.0235)]; grid('shell', 120, len(pr) - 1, lambda u, v: (*se(u * TAU, pr[round(v * (len(pr) - 1))][0]), pr[round(v * (len(pr) - 1))][1]), 'plastic', True); grid('cap', 60, 12, lambda u, v: ((x := se(u * TAU, -.030)[0]) * v, se(u * TAU, -.030)[1] * v, -.0235 - .002 * (1 - v * v)), 'plastic', True)
    lathe('ball', [(0, .012), (.008, .010), (.0125, .003), (.013, -.004), (.010, -.010)], (0, .002, -.030), (0, .35, -1), 'chrome', 28); tube([(0, .004, -.034), (0, .030, -.052), (0, .068, -.062)], .0068, 'chrome'); bx(.036, .012, .050, 0, .072, -.062, 'plastic', .005); bx(.030, .010, .012, 0, -.0415, .002, 'plastic', .004)
def phone(): # slab at the origin facing +z, and what holds it up
    bx(.0755, .1515, .0082, 0, 0, 0, 'glassy', .0036); grid('frame', 120, 6, lambda u, v: ((c := math.cos(u * TAU), s := math.sin(u * TAU), r := 1 / (abs(c) ** 9 + abs(s) ** 9) ** (1 / 9)) and (r * c * (.0378 + .0004 * math.sin(v * math.pi)), r * s * (.0758 + .0004 * math.sin(v * math.pi)), -.0042 + .0084 * v)), 'brushed', True)
    [bx(.0022, h, .0035, .0386, y, 0, 'chrome', .0006) for y, h in ((.030, .024), (.055, .010))]; bx(.060, .080, .010, 0, -.004, -.0115, 'plastic', .005)
    for s in (-1, 1): bx(.008, .052, .026, s * .0432, -.004, -.002, 'plastic', .0035); bx(.012, .052, .005, s * .0385, -.004, .0078, 'rubber', .002); bx(.030, .014, .008, s * .026, -.004, -.013, 'plastic', .003)
    bx(.044, .010, .024, 0, -.0815, -.001, 'plastic', .003); lathe('ball', [(.0, .014), (.009, .012), (.013, .004), (.013, -.002)], (0, -.010, -.020), (0, -.3, -1), 'plastic', 28); tube([(0, -.014, -.026), (0, -.040, -.036), (0, -.066, -.022)], .0072, 'plastic'); lathe('base', [(.0, .012), (.012, .012), (.024, .007), (.031, .002), (.032, 0)], (0, -.0765, -.022), (.1, 1, .33), 'plastic', 40); torus(.026, .0016, (0, -.0715, -.0205), (.1, 1, .33), 'chrome', 50, 8)
def pc(): # on the seat: a case, a tube, a keyboard, a lead
    bx(.40, .105, .36, 0, .056, 0, 'beige', .008); [bx(.150, .004, .003, .105, .080 - i * .0, -.1805, 'rubber', .001) for i in (0,)]; bx(.155, .040, .004, .105, .073, -.1800, 'keyc', .002); bx(.130, .0035, .004, .105, .080, -.1822, 'rubber', .001); bx(.030, .007, .006, .155, .066, -.1825, 'beige', .002); [bx(.12, .0035, .003, -.105, .030 + i * .009, -.1803, 'rubber', .0008) for i in range(7)]; bx(.040, .012, .003, -.150, .097 - .004, -.1808, 'chrome', .001); bx(.006, .006, .003, .035, .075, -.1808, 'print', .001)
    def mon(u, v): # a tapering shell
        t = u * TAU; n = 6; c, s = math.cos(t), math.sin(t); r = 1 / (abs(c) ** n + abs(s) ** n) ** (1 / n); k = [1.0, 1.0, .995, .93, .80, .70][round(v * 5)]; z = [-.140, -.128, -.02, .06, .13, .165][round(v * 5)]; return (r * c * .168 * k, .262 + r * s * .138 * k + (1 - k) * .02, z)
    grid('mon', 96, 5, mon, 'beige', True); grid('monb', 48, 4, lambda u, v: ((p := mon(u, 1))[0] * v, .268 + (p[1] - .268) * v, .165), 'beige', True); grid('bezel', 96, 5, lambda u, v: ((q := [1., .975, .90, .86, .845, .83][round(v * 5)]) and (mon(u, 0)[0] * q, .262 + (mon(u, 0)[1] - .262) * (q if q > .95 else q - .02), [-.140, -.146, -.1455, -.141, -.134, -.130][round(v * 5)])), 'beige', True, flip=True)
    grid('tube', 30, 24, lambda u, v: (-.142 + .284 * u, .150 + .226 * v, -.1330 - .010 * (1 - (2 * u - 1) ** 2) * (1 - (2 * v - 1) ** 2)), 'glassy', flip=True); lathe('foot', [(.075, 0), (.085, .004), (.09, .014)], (0, .109, 0), (0, 1, 0), 'beige', 48); [lathe('kn', [(0, .008), (.006, .008), (.007, 0)], (x, .139, -.146), (0, 0, -1), 'keyc', 20) for x in (.085, .108)]; [bx(.150 - i * .004, .0035, .004, 0, .396, -.02 + i * .016, 'rubber', .001) for i in range(8)]
    def kb(x, y, z, w=.0165, d=.0155): bx(w, .0085, d, x, y, z, 'keyc', .0024, rx=-.10)
    bx(.415, .024, .158, 0, .014, -.300, 'beige', .006, rx=-.09); bx(.385, .006, .118, 0, .0265, -.302, 'rubber', .002, rx=-.09)
    for r in range(5):
        z = -.350 + r * .0205; y = .0335 - (r - 2) * .0019 * -1; n = 14
        if r == 0: kb(-.02, y, z, .125); [kb(q, y, z, .020) for q in (-.150, -.118, .070, .098)]
        else: [kb(-.178 + .0055 * (r % 3) + i * .0192, y, z) for i in range(n)]
        [kb(.112 + i * .0192, y, z) for i in range(4)] if r else [kb(.140, y, z, .036), kb(.169, y, z)]
    P = [(.10 + .06 * math.cos(a) * (1 + .1 * math.sin(a * 3)), .012 + .004 * math.sin(a * 5), -.205 + .02 * math.sin(a)) for a in [q / 60 * TAU * 1.4 for q in range(61)]]; pipe([(-.05, .02, -.225), (-.02, .012, -.212), *P], .0032, M['keyc'])
group('cabin', cabin); group('wheel', wheel); group('mirror', mirror); group('phone', phone); group('pc', pc); print('CABIN', {k: sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in v) for k, v in GR.items()})
# where the loose pieces sit when the light is worked out
def place(k, at, rot): X = Matrix.Translation(P3(*at)) @ rot; [setattr(o, 'matrix_world', X @ o.matrix_world) for o in GR[k]]
bpy.context.view_layer.update(); RX = lambda a: Matrix.Rotation(a, 4, 'X'); RZ = lambda a: Matrix.Rotation(a, 4, 'Z'); POS = {'wheel': ((-.37, .845, -.225), RX(-.42)), 'mirror': ((0, 1.355, -.33), RZ(-.38)), 'phone': ((.02, 1.014, -.53), RX(-.32) @ RZ(-.22)), 'pc': ((.37, .512, .545), RZ(.10) @ Matrix.Scale(.90, 4))}; [place(k, *v) for k, v in POS.items()]; bpy.context.view_layer.update()
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; BG = w.node_tree.nodes['Background'].inputs; pr = bpy.context.preferences.addons['cycles'].preferences; cy = sc.cycles; sc.render.engine = 'CYCLES'; pr.compute_device_type = 'HIP'; pr.get_devices(); [setattr(d, 'use', d.type == 'HIP') for d in pr.devices]; cy.device = 'GPU'
cy.samples = SPP; cy.use_denoising = True; cy.max_bounces = 10; cy.diffuse_bounces = 8; cy.sample_clamp_indirect = 8; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
def area(at, to, sx, sy, p, c, sh='RECTANGLE'): q = bpy.data.lights.new('a', 'AREA'); q.shape = sh; q.size = sx; q.size_y = sy; q.energy, q.color = p, c; o = bpy.data.objects.new('a', q); o.location = P3(*at); o.rotation_euler = (P3(*to) - P3(*at)).to_track_quat('-Z', 'Y').to_euler(); col.objects.link(o); return o
c, s = math.cos(-.44), math.sin(-.44); D = lambda x, y, z: (-.37 + x, .786 + y * c - z * s, -.462 + y * s + z * c); warm = (1, .62, .30)
DL = [area(D(x, 0, .006), D(x, 0, 1), r * 1.9, r * 1.9, e, warm, 'DISK') for x, r, e in ((0, .060, .16), (-.115, .029, .04), (.115, .029, .04))] + [area((.015, .7365, -.482), (.015, .7365, 1), .11, .022, .02, warm)]; q = P3(.02, 1.014, -.53); n_ = (RX(-.32) @ RZ(-.22)) @ P3(0, 0, 1); film = lambda p: (p.x, p.z, -p.y); PL = [area(film(q + n_ * .0062), film(q + n_), .068, .142, .30, (.72, .86, 1))]
def only(sky, dials, ph): BG[0].default_value = (1, 1, 1, 1); BG[1].default_value = sky; [setattr(o, 'hide_render', not dials) for o in DL]; [setattr(o, 'hide_render', not ph) for o in PL]
if MODE == 'preview':
    cd = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', cd); col.objects.link(cam); sc.camera = cam; cd.sensor_fit = 'VERTICAL'; cd.clip_start = .01; sc.render.resolution_x, sc.render.resolution_y = 1400, 800
    for n, p, t, f, lay, ev in (('drive', (-.37, 1.17, .34), (-.30, .93, -.6), 60, (.35, 1, 0), 1.0), ('night', (-.37, 1.17, .34), (-.30, .93, -.6), 60, (.006, 1, 1), 2.4), ('dials', (-.37, .905, -.17), (-.37, .79, -.46), 40, (.03, 1, 0), 2.0), ('pass', (-.30, 1.25, .30), (.34, .62, .45), 56, (.35, 1, 0), 1.0), ('mirror', (-.33, 1.19, .28), (0, 1.35, -.33), 24, (.35, 1, 0), 1.0), ('phone', (-.20, 1.10, .0), (.02, .95, -.53), 26, (.35, 1, 0), 1.0)):
        only(*lay); cam.location = P3(*p); cam.rotation_euler = (P3(*t) - cam.location).to_track_quat('-Z', 'Y').to_euler(); cd.angle_y = math.radians(f); sc.view_settings.exposure = ev; sc.render.filepath = os.path.join(OUT, f'cab_{n}.png'); bpy.ops.render.render(write_still=True)
    print('DONE')
else:
    cut = src[src.index("    def join(L, name):"):src.index("    def on(l, d):")]; blob = bytearray(); man = {'mats': [], 'mesh': {}}; mats = {}; RES = dict(cabin=2048, wheel=1024, mirror=512, phone=512, pc=1024); cy.use_denoising = False; G = {k: list(v) for k, v in GR.items()}; exec('if 1:\n' + cut); pcs = G['pc']; ca = np.array
    for g, o in G.items():
        pcs.hide_render = g != 'pc'; L = []
        for lay in ((1, 0, 0), (0, 1, 0), (0, 0, 1)): only(*lay); a = bake(o, RES[g], 'DI', 'x'); L.append(a.max(-1) if lay[0] == 0 else a.mean(-1))
        a = np.stack(L, -1).astype(np.float32); np.save(os.path.join(OUT, f'lm_{g}.npy'), a); print('BAKED', g, a.mean((0, 1)).tolist(), np.percentile(a, 99.8, axis=(0, 1)).tolist())
    # geometry goes back to its own space
    for k, (at, rot) in POS.items(): G[k].data.transform((Matrix.Translation(P3(*at)) @ rot).inverted())
    geo = src[src.index("    # geometry\n"):]; exec('if 1:\n' + geo.replace("'workshop.bin'", "'cabin.bin'").replace("'workshop.json'", "'cabin.json'"))
