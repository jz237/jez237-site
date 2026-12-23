"""The plants no scan was to be had of. Each returns (Skin, spots): spots are where a bee can stand, [dict(p, n, x, to?, sp)], in the plant's own frame."""
from organic import *
G = lambda a, b, k: lerp(a, b, k)
Z = Vector((0, 0, 1)); FINE = True        # smooth-edged bells for the film's close views; the flight's stage turns this off, or its far plants lose their leaves to the bells
def leafcol(a, b, vein=(.16, .22, .07), n=9, seed=0):
    def f(u, s): v = math.exp(-(s / .045) ** 2) * .8 + .45 * max(0, 1 - abs(((u * n + abs(s) * n * .55) % 1) - .5) / .07) * (1 - abs(s)); return lerp(lerp(a, b, .5 + .5 * nz(u * 5 + seed, s * 3, seed)), vein, min(.7, v))
    return f
OVAL = lambda u: .5 * math.sin(math.pi * min(1, u ** .8)) ** .8
LANCE = lambda u: .5 * math.sin(math.pi * u ** .62) ** 1.05
def foxglove(seed=1, h=1.08, det=1.0, hue=0):
    r = random.Random(seed); s = Skin(); spots = []; A = [((.56, .13, .36), (.72, .36, .54)), ((.80, .72, .60), (.85, .80, .68)), ((.62, .22, .28), (.80, .52, .46))][hue]; lean = Vector((r.uniform(-.05, .05), r.uniform(-.05, .05), 0)); ax = lambda t: Vector((0, 0, t * h)) + lean * t * t
    s.tube([ax(k / 24) for k in range(25)], [.0058 * (1 - .72 * k / 24) + .0008 for k in range(25)], (.13, .19, .055), 8 if det > .5 else 5, ro=.55); nl = 9
    for k in range(nl): a = k * 2.4; L = r.uniform(.20, .30); s.sheet(blade(L, L * .46, OVAL, .75, -.55, .25, .10, seed + k, leafcol((.085, .15, .04), (.12, .19, .06), n=7, seed=k), .06), int(12 * det) + 3, int(8 * det) + 2, ro=.7, M=Matrix.Translation(ax(.02 + .012 * k)) @ Matrix.Rotation(a, 4, 'Z'))
    for k in range(7): a = k * 2.4 + 1; t = .12 + k * .038; L = .16 - .013 * k; s.sheet(blade(L, L * .36, LANCE, .9, -.2, .3, .08, seed + k + 20, leafcol((.09, .16, .04), (.12, .20, .06), n=8, seed=k), .05), int(9 * det) + 2, int(6 * det) + 2, ro=.7, M=Matrix.Translation(ax(t)) @ Matrix.Rotation(a, 4, 'Z'))
    n = 27
    for k in range(n):
        t = .40 + .52 * (k / n) ** .92; f = 1 - .52 * max(0, (k - 9) / (n - 9)) ** 1.3; a = -math.pi / 2 + (((k * 1.9) % 3.0) - 1.5) * .82 + r.uniform(-.1, .1); dn = -.62 + .55 * (k / n); d = Vector((math.cos(a), math.sin(a), dn)).normalized(); b = ax(t) + Vector((math.cos(a), math.sin(a), 0)) * .010; L = .064 * f; Rm = .0205 * f; e1 = d.cross(Z).normalized(); e2 = e1.cross(d); bud = k > n - 6; op = 1 if not bud else .4
        rad = lambda u: Rm * op * (.30 + .10 * S(0, .10, u) + .60 * S(.10, .74, u) ** .9 + (.14 * S(.88, 1, u) if not bud else -.5 * S(.8, 1, u)))
        def shell(off, inner):
            def fn(u, v):
                th = 2 * math.pi * v; c, q = math.cos(th), math.sin(th); low = .5 * (math.sqrt(q * q + .02) - q); lobes = .055 * (math.sqrt(math.sin(2.5 * th + .6) ** 2 + .05) - .22) * S(.80, 1, u); p = b + d * (u * L * (1 + .20 * low * u * u + lobes)) + (e1 * c + e2 * q) * (rad(u) - off) + e2 * -.10 * L * u * u * low
                if not inner: col = lerp(A[1], A[0], S(.08, .55, u) * (.75 + .25 * nz(u * 6, c * 2 + k, q * 2)))
                else:
                    col = lerp((.88, .74, .80), A[1], .45 + .3 * u); w = Vector((u * 11, (th / 2 / math.pi) * 17 + .5 * (int(u * 11) % 2), 0)); g = Vector((math.floor(w.x) + .5, math.floor(w.y) + .5, 0)); m = (w - g).length
                    if low > .22 and .25 < u < .97: col = lerp(col, (.95, .90, .92), .8 * S(.52, .36, m)); col = lerp(col, (.20, .012, .07), S(.33, .22, m))
                return p, col
            return fn
        s.sheet(shell(0, 0), int((24 if FINE else 18) * det) + 3, int((80 if FINE else 46) * det) + 4, ro=.95, wrap=True)
        if not bud and det > .3: s.sheet(shell(.0007, 1), int(26 * det) + 2, int((80 if FINE else 60) * det) + 4, ro=.9, wrap=True)
        for j in range(5 if det > .5 else 3): q = j * 2 * math.pi / 5; s.sheet(blade(.014 * f, .010 * f, LANCE, .5, .1, .3, 0, j, lambda u, v: (.12, .20, .05)), 3, 2, M=Matrix.Translation(b - d * .002) @ (Matrix((e1, e2, d)).transposed().to_4x4() @ Matrix.Rotation(q, 4, 'Z') @ Matrix.Rotation(.9, 4, 'X')))
        if det > .5 and not bud:
            for sg in (-1, 1): s.tube([b + e2 * rad(.2) * .6 + e1 * sg * .002, b + d * L * .5 + e2 * rad(.5) * .78 + e1 * sg * .003, b + d * L * .74 + e2 * rad(.72) * .68 + e1 * sg * .003], .0006, (.86, .82, .70), 6 if FINE else 4); s.ball(b + d * L * .74 + e2 * rad(.72) * .68 + e1 * sg * .003, (.0021, .0014, .0012), (.80, .58, .18), *((16, 10) if FINE else (6, 4)))
        if not bud and k < 17:
            low = lambda u: b + d * (u * L * (1 + .20 * u * u)) - e2 * (rad(u) + .10 * L * u * u - .0007); m = (low(1.0) - low(.4)).normalized(); up = (e2 - m * e2.dot(m)).normalized(); spots.append(dict(p=low(.90), n=up, x=-m, to=low(.60), sp='foxglove'))
    for k in range(9): t = .93 + .07 * k / 9; a = k * 2.4; s.ball(ax(t) + Vector((math.cos(a), math.sin(a), 0)) * .006, (.0035, .0035, .006 - .0003 * k), (.22, .28, .08), 6, 5)
    return s, spots
def sunflower(seed=2, h=1.85, det=1.0, face=(-.30, -.80, .42)):
    r = random.Random(seed); s = Skin(); f = Vector(face).normalized(); top = Vector((.02, -.02, h)); P = bezier((0, 0, 0), (.02, .03, h * .5), (.0, .05, h * .98), top - f * .035, 30); s.tube(P, [.0125 - .004 * k / 30 for k in range(31)], lambda v: lerp((.13, .20, .05), (.20, .24, .08), .5 + .5 * nz(v.x * 60, v.y * 60, v.z * 9)), 12 if det > .5 else 6, ro=.7)
    for k in range(9):
        t = .20 + k * .078; p = P[int(t * 30)]; a = k * 2.4 + seed; L = .26 - .012 * k; q = Matrix.Translation(p) @ Matrix.Rotation(a, 4, 'Z'); s.tube([q @ Vector((0, 0, 0)), q @ Vector((0, .05, .035)), q @ Vector((0, .10, .045))], [.004, .003, .0025], (.16, .22, .06), 6)
        heart = lambda u: .5 * min(1, (u / .16)) ** .5 * (1 - u) ** .62 * 1.22; s.sheet(blade(L, L * .86, heart, .35, -.95, .12, .07, seed * 9 + k, leafcol((.075, .14, .028), (.115, .19, .045), (.22, .27, .10), 7, k), .05), int(16 * det) + 3, int(12 * det) + 3, ro=.72, M=q @ Matrix.Translation((0, .10, .045)))
    R = frame(f, Vector((0, 0, 1))); H = Matrix.Translation(top) @ R.to_4x4(); D = .066; dome = lambda q: .012 * (1 - (q / D) ** 2) - .004 * math.exp(-(q / .02) ** 2)
    s.lathe([(-.030, .006), (-.026, .030), (-.014, .064), (-.004, .072), (.0, D + .002)], (0, 0, 0), (0, 0, 1), (.10, .17, .04), 40, M=H)
    for ring, n, L in ((0, 21, .080), (1, 21, .072), (2, 17, .062)):
        for k in range(n):
            a = 2 * math.pi * (k + .5 * ring + r.uniform(-.2, .2)) / n; col = lambda u, v, w=r.uniform(-.08, .08): lerp(lerp((.80, .33, .012), (.90, .55 + w, .025), S(.0, .45, u)), (.72, .34, .01), .35 * math.exp(-(((v * 3) % 1 - .5) / .16) ** 2)); s.sheet(blade(L * r.uniform(.9, 1.1), .023 * r.uniform(.9, 1.12), LANCE, .55 - .18 * ring + r.uniform(-.15, .15), -.28 + r.uniform(-.35, .4), .35, .10, seed + k + ring * 31, col, .04, r.uniform(-.006, .006)), int(9 * det) + 3, int(5 * det) + 2, ro=.5, M=H @ Matrix.Rotation(a, 4, 'Z') @ Matrix.Translation((0, D - .004 - .004 * ring, .002 + .002 * ring)))
    for k in range(26): a = k * 2.4; s.sheet(blade(.040, .015, LANCE, .15, .9, .3, .05, k, lambda u, v: (.10, .18, .045)), 5, 3, ro=.7, M=H @ Matrix.Rotation(a, 4, 'Z') @ Matrix.Translation((0, .058, -.010)))
    N = int(900 * det) + 60; s.lathe([(dome(D * k / 10) - .001, D * k / 10 + 1e-5) for k in range(11)], (0, 0, 0), (0, 0, 1), (.16, .075, .018), 40, M=H)
    for k in range(N):
        q = D * math.sqrt((k + .5) / N) * .995; a = k * 2.399963; u = q / D; g = S(.30, .52, u); bloom_ = S(.45, .62, u) * (1 - S(.90, .98, u)); c = lerp((.17, .20, .05), lerp((.12, .045, .014), (.34, .15, .02), r.random() * .6), g); w = .00235 / math.sqrt(det); o = Vector((math.cos(a) * q, math.sin(a) * q, dome(q))); hgt = .0026 + .0042 * bloom_ * r.uniform(.6, 1.1)
        V, F = tube([o, o + Vector((0, 0, hgt * .7)), o + Vector((0, 0, hgt))], [w * .62, w * .55, w * .15], 5 if det > .5 else 4, False); s.add(V, F, c, ro=.75, M=H)
        if bloom_ > .3 and r.random() < .8: s.ball(o + Vector((0, 0, hgt + .0008)), (.0012 / math.sqrt(det),) * 2 + (.0015,), (.86, .52, .06), 5, 3, ro=.8, M=H)
    n3 = lambda q: H.to_3x3() @ Vector((0, 0, 1)); spots = []
    for a in (.4, 2.5, 4.6): p = lambda q, a=a: H @ Vector((math.cos(a) * q, math.sin(a) * q, dome(q) + .004)); spots.append(dict(p=p(.050), n=n3(0), x=(p(.0) - p(.05)), to=p(.018), sp='sunflower'))
    return s, spots
def wisteria(seed=3, L=.34, det=1.0):
    """A hanging raceme, from the origin down."""
    r = random.Random(seed); s = Skin(); s.tube([(0, 0, 0), (.004, .002, -L * .5), (0, 0, -L)], [.002, .0016, .0006], (.20, .22, .09), 5); n = int(L * 400); wh = seed % 3 == 0
    for k in range(n):
        t = (k + .5) / n; z = -L * (.04 + .95 * t); a = k * 2.4 + r.uniform(-.2, .2); o = 1 - S(.55, 1, t); out = .010 + .017 * o; q = Vector((math.cos(a), math.sin(a), 0)); b = Vector((0, 0, z)) + q * out; sz = .0135 * (.38 + .62 * o) * r.uniform(.9, 1.1); s.tube([(0, 0, z + .004), tuple(b)], .0005, (.24, .18, .20), 3); M = Matrix.Translation(b) @ frame(q + Vector((0, 0, -.25)), Z).to_4x4(); dk = (.34, .15, .56) if not wh else (.80, .78, .80); pl = (.64, .47, .78) if not wh else (.88, .87, .84); pl = lerp(dk, pl, .35 + .65 * o)
        if o > .22:       # the banner thrown back, the keel below it
            bcol = lambda u, v: lerp(pl, (.86, .82, .35), .85 * math.exp(-((u - .22) / .10) ** 2 - (v / .3) ** 2)); s.sheet(blade(sz * 1.35, sz * 1.5, OVAL, 1.0, 1.9, -.35, .08, k, bcol), int(4 * det) + 2, int(4 * det) + 2, M=M @ Matrix.Translation((0, .001, 0)))
        s.sheet(blade(sz * 1.15, sz * .95, OVAL, .35, .9, 1.3, 0, k, lambda u, v: lerp(dk, pl, .25)), int(3 * det) + 2, int(3 * det) + 2, M=M @ Matrix.Rotation(math.pi, 4, 'Z') @ Matrix.Translation((0, -.003, .001)))
    spots = []
    for t, a in ((.30, 0), (.52, 2.4)): q = Vector((math.cos(a), math.sin(a), 0)); spots.append(dict(p=Vector((0, 0, -L * t)) + q * .032, n=q, x=Vector((0, 0, 1)), sp='wisteria', cling=1))
    return s, spots
def pinnate(seed=1, L=.24, n=7, det=1.0):
    r = random.Random(seed); s = Skin(); P = bezier((0, 0, 0), (0, L * .4, .05), (0, L * .8, .0), (0, L, -.07), 12); s.tube(P, .0011, (.20, .26, .08), 4)
    for k in range(n):
        for sd in (-1, 1): p = P[2 + int(9 * k / n)]; s.sheet(blade(L * .30 * (1 - .05 * k), L * .115, LANCE, .15, -.45, .3, .06, seed + k, leafcol((.10, .19, .035), (.16, .27, .06), n=5, seed=k)), int(5 * det) + 2, int(2 * det) + 2, M=Matrix.Translation(p) @ Matrix.Rotation(-sd * r.uniform(1.0, 1.25), 4, 'Z') @ Matrix.Rotation(r.uniform(-.3, .2), 4, 'X'))
    s.sheet(blade(L * .3, L * .12, LANCE, -.4, -.9, .3, .06, seed, leafcol((.10, .19, .035), (.16, .27, .06), n=5)), int(5 * det) + 2, int(2 * det) + 2, M=Matrix.Translation(P[-1])); return s, []
def poppy(seed=4, h=.62, det=1.0):
    r = random.Random(seed); s = Skin(); f = Vector((r.uniform(-.25, .25), -.35, 1)).normalized(); top = Vector((r.uniform(-.05, .05), r.uniform(-.05, .05), h)); s.tube(bezier((0, 0, 0), (.01, .02, h * .5), (top.x, top.y + .03, h * .85), top, 18), .0019, (.17, .23, .08), 6)
    for k in range(7):       # ferny, grey-green leaves
        L = r.uniform(.12, .2); M = Matrix.Rotation(k * 2.4, 4, 'Z') @ Matrix.Translation((0, 0, .02 + .02 * k)); prof = lambda u, k=k: .5 * math.sin(math.pi * u ** .7) * (.35 + .65 * abs(math.sin(u * 21 + k))); s.sheet(blade(L, L * .36, prof, .95, -.3, .15, .12, k, leafcol((.12, .19, .075), (.16, .23, .10), n=6, seed=k)), int(20 * det) + 4, 4, ro=.7, M=M)
    H = Matrix.Translation(top) @ frame(f, Vector((0, 1, 0))).to_4x4(); red = [((.72, .045, .018), (.86, .14, .05)), ((.82, .30, .22), (.90, .48, .36)), ((.80, .20, .02), (.90, .38, .05))][seed % 3]
    for k in range(4): L = (.050, .046)[k % 2]; col = lambda u, v, k=k: lerp(lerp(red[0], red[1], S(.2, 1, u) * (.6 + .4 * nz(u * 3, v * 14, k))), (.018, .008, .014), S(.34, .22, u + .10 * abs(v))); s.sheet(blade(L, L * 1.55, lambda u: .5 * (.22 + .78 * S(0, .55, u)) * math.sqrt(max(0, 1 - max(0, (u - .6) / .4) ** 2.4)), .85 + .12 * (k % 2), .22, .28, .11, seed * 7 + k, col), int(22 * det) + 4, int(20 * det) + 4, ro=.45, M=H @ Matrix.Rotation(k * math.pi / 2 + .1, 4, 'Z') @ Matrix.Translation((0, .002, .0006 * k)))
    s.lathe([(0, .0035), (.004, .0062), (.009, .0068), (.0105, .0074), (.0112, .0005)], (0, 0, 0), (0, 0, 1), (.18, .24, .09), 16, M=H); [s.tube([H @ Vector((0, 0, .0114)), H @ Vector((math.cos(a) * .0066, math.sin(a) * .0066, .0109))], .0005, (.05, .02, .04), 3) for a in [k * math.pi / 5 for k in range(10)]]
    for k in range(int(110 * det)): a = k * 2.4; q = r.uniform(.009, .017); z = r.uniform(.004, .010); p = Vector((math.cos(a) * q, math.sin(a) * q, z)); s.tube([H @ Vector((math.cos(a) * .005, math.sin(a) * .005, .001)), H @ p], .00022, (.05, .02, .05), 3); s.ball(p, (.0008, .0008, .0013), (.055, .035, .06), 5, 3, M=H)
    c3 = H.to_3x3(); spots = [dict(p=H @ Vector((math.cos(a) * .025, math.sin(a) * .025, .012)), n=c3 @ Vector((-math.cos(a) * .35, -math.sin(a) * .35, 1)), x=c3 @ Vector((-math.cos(a), -math.sin(a), 0)), sp='poppy') for a in (0, 1.57, 3.14, 4.71)]; return s, [dict(any=spots, sp='poppy')]
def lavender(seed=5, n=58, h=.52, det=1.0):
    r = random.Random(seed); s = Skin(); spots = []
    for k in range(int(n * 2.2)): a = r.uniform(0, 6.283); q = r.uniform(0, .07); L = r.uniform(.05, .09); s.sheet(blade(L, .005, LANCE, r.uniform(.7, 1.3), r.uniform(.2, .8), .4, 0, k, lambda u, v: (.20, .25, .15)), 4, 2, ro=.8, M=Matrix.Translation((math.cos(a) * q, math.sin(a) * q, r.uniform(.0, .16))) @ Matrix.Rotation(r.uniform(0, 6.28), 4, 'Z'))
    for k in range(n):
        a = k * 2.4; q = .085 * math.sqrt(k / n); out = q * 2.1; H = h * r.uniform(.82, 1.08); P = bezier((math.cos(a) * q * .5, math.sin(a) * q * .5, 0), (math.cos(a) * q * .7, math.sin(a) * q * .7, H * .4), (math.cos(a) * out, math.sin(a) * out, H * .7), (math.cos(a) * out * 1.25, math.sin(a) * out * 1.25, H), 10); s.tube(P, .0009, (.20, .26, .13), 4); A, B = P[7], P[10]; d = (B - A).normalized(); L = r.uniform(.045, .062); x = d.orthogonal().normalized(); y = d.cross(x); W = 8
        for i in range(W):
            t = i / W; c = B + d * (t * L - .01); m = 6
            for j in range(m): b = 2 * math.pi * (j + .5 * (i % 2)) / m; e = x * math.cos(b) + y * math.sin(b); w = .0052 * (1 - .45 * t); s.ball(c + e * w * .8, (.0021, .0021, .0044 * (1 - .3 * t)), lerp((.20, .13, .42), (.34, .24, .62), r.random()), 5, 4, ro=.75, rot=frame(d + e * .7)); (r.random() < .45 * det) and s.sheet(blade(.0052, .0062, OVAL, .2, -.5, 0, .1, i * j, lambda u, v: (.46, .33, .78)), 2, 2, M=Matrix.Translation(c + e * w * 1.5) @ frame(d + e, x).to_4x4())
        if k in (n - 1, n - 4, n - 8): e = Vector((math.cos(a), math.sin(a), 0)); e = (e - d * e.dot(d)).normalized(); spots.append(dict(p=B + d * .018 + e * .009, n=e, x=d, sp='lavender', cling=1))
    return s, spots
def lily(seed=6, det=1.0, hue=0):
    """The flower, afloat at the origin."""
    r = random.Random(seed); s = Skin(); A = [((.86, .50, .60), (.92, .80, .82)), ((.90, .86, .70), (.93, .92, .88))][hue]
    for ring, n, L, up in ((0, 8, .064, .30), (1, 8, .060, .62), (2, 7, .052, .92), (3, 6, .042, 1.18)):
        for k in range(n): a = 2 * math.pi * (k + .5 * (ring % 2)) / n + r.uniform(-.06, .06); col = lambda u, v, k=k: lerp(lerp((.90, .84, .62), A[0], S(0, .3, u)), A[1], S(.35, .95, u) * .8 + .2 * nz(u * 4, v * 9, k)); s.sheet(blade(L * r.uniform(.95, 1.05), L * .42, LANCE, up + .2, up - .18, .45, .04, seed + k + ring * 9, col), int(12 * det) + 3, int(8 * det) + 2, ro=.42, M=Matrix.Rotation(a, 4, 'Z') @ Matrix.Translation((0, .006, .004 + .002 * ring)))
    for k in range(int(70 * det)): a = k * 2.4; f = math.sqrt(k / 70 / det); q = .0015 + .0048 * f; z = .014 + .009 * f; s.sheet(blade(z, .0026, LANCE, 1.50 - .34 * f, 1.75, .4, 0, k, lambda u, v: lerp((.88, .66, .10), (.90, .48, .03), u)), 4, 2, M=Matrix.Rotation(a, 4, 'Z') @ Matrix.Translation((0, q, .0088)))
    s.lathe([(-.34, .0030), (-.20, .0030), (-.11, .0030), (-.055, .0030), (-.012, .0034), (-.005, .0058), (.001, .0080), (.0085, .0072), (.0098, .0040), (.0100, .0001)], (0, 0, 0), (0, 0, 1), lambda p: lerp(lerp((.20, .26, .07), (.045, .060, .022), S(-.002, -.10, p.z)), (.85, .62, .10), S(.002, .0075, p.z)), 24); [s.sheet(blade(.056, .021, LANCE, .30, .10, .45, .04, seed + 90 + k, lambda u, v: lerp((.22, .30, .09), (.52, .40, .20), S(.3, 1, u))), 12, 6, ro=.45, M=Matrix.Rotation(math.pi / 2 * k + .4, 4, 'Z') @ Matrix.Translation((0, .005, .0012))) for k in range(4)]; return s, [dict(any=[dict(p=Vector((math.cos(a) * .016, math.sin(a) * .016, .028)), n=Vector((0, 0, 1)), x=Vector((-math.cos(a), -math.sin(a), 0)), sp='lily') for a in [k * math.pi / 3 for k in range(6)]], sp='lily')]
def pad(seed=7, R=.13, det=1.0):
    r = random.Random(seed); s = Skin(); red = r.random() * .5; nu, nv = int(16 * det) + 4, int(64 * det) + 12
    def fn(u, v): th = .16 + (2 * math.pi - .32) * v; q = R * u * (1 + .025 * math.sin(th * 5 + seed)); rib = math.exp(-((((v * 19) % 1) - .5) / .07) ** 2) * S(.05, .3, u) * (1 - S(.8, 1, u)); z = .0016 * nz(math.cos(th) * u * 4, math.sin(th) * u * 4, seed) + .004 * S(.82, 1, u) * (.5 + .5 * nz(th * 1.2, seed)) + .0006 * rib; c = lerp((.075, .15, .028), (.13, .22, .05), .5 + .5 * nz(math.cos(th) * u * 7, math.sin(th) * u * 7, seed)); c = lerp(c, (.17, .25, .08), .6 * rib); c = lerp(c, (.26, .09, .05), red * S(.75, 1, u) + .5 * S(.965, 1, u)); return Vector((math.cos(th) * q, math.sin(th) * q, z + .0015)), c
    s.sheet(fn, nu, nv, LEAF, .92); return s, [dict(any=[dict(p=Vector((math.cos(a) * R * .3, math.sin(a) * R * .3, .004)), n=Vector((0, 0, 1)), x=Vector((math.cos(a + 1), math.sin(a + 1), 0)), sp='rest') for a in [k * math.pi / 3 + .4 for k in range(6)]], sp='rest', what='pad')]
def orchid(seed=8, det=1.0):
    r = random.Random(seed); s = Skin(); spots = []; P = bezier((0, 0, .02), (.0, .05, .30), (.05, -.05, .52), (.10, -.30, .46), 24); s.tube(P, [.0032 - .0016 * k / 24 for k in range(25)], (.16, .20, .07), 7); W = seed % 2
    for k in range(5): L = r.uniform(.16, .23); s.sheet(blade(L, .062, OVAL, .55, -.5, .35, .02, k, leafcol((.06, .12, .025), (.09, .16, .04), (.07, .13, .03), 2)), int(12 * det) + 3, int(6 * det) + 2, WET, .3, M=Matrix.Rotation(k * math.pi + (k % 3) * .5, 4, 'Z') @ Matrix.Translation((0, .006, .015 + .006 * k)))
    A = ((.86, .80, .84), (.70, .16, .44)) if not W else ((.72, .22, .50), (.55, .05, .28))
    for k in range(7):
        i = 10 + k * 2; b = P[min(24, i)]; sd = 1 if k % 2 else -1; f = Vector((sd * .45 - .1, -.85, .12)).normalized(); c = b + Vector((sd * .022, -.012, -.016)); s.tube([b, (b + c) / 2 + Vector((0, 0, .006)), c - f * .003], .0013, (.30, .30, .16), 5); R = frame(f, Vector((0, 0, 1))); M = Matrix.Translation(c) @ R.to_4x4(); sz = 1 - .045 * k
        def pc(u, v): ve = math.exp(-((((v * 3.5 + u * .4) % 1) - .5) / .13) ** 2) * S(.05, .3, u) * (1 - S(.6, 1, u)); return lerp(lerp(A[0], A[1], .30 * S(.45, 0, u)), A[1], .45 * ve)
        for a, L, w in ((0, .038, .023), (2.15, .037, .022), (-2.15, .037, .022)): s.sheet(blade(L * sz, w * sz, OVAL, .05, -.12, .2, .03, k, pc), int(8 * det) + 3, int(8 * det) + 2, M=M @ Matrix.Rotation(a, 4, 'Z') @ Matrix.Translation((0, .002, 0)))
        for a in (1.25, -1.25): s.sheet(blade(.040 * sz, .046 * sz, lambda u: .5 * (.25 + .75 * S(0, .5, u)) * math.sqrt(max(0, 1 - max(0, (u - .5) / .5) ** 2.2)), .10, -.10, .12, .04, k + 5, pc), int(12 * det) + 3, int(14 * det) + 2, M=M @ Matrix.Rotation(a, 4, 'Z') @ Matrix.Translation((0, .002, .0016)))
        lip = lambda u, v: lerp(lerp((.88, .62, .12), (.62, .05, .22), S(.12, .45, u)), (.85, .45, .60), .5 * S(.8, 1, u)); s.sheet(blade(.024 * sz, .020 * sz, lambda u: .5 * (.45 + .75 * math.exp(-((u - .42) / .2) ** 2)) * (1 - .6 * S(.7, 1, u)), .95, .15, .8, .03, k, lip), int(10 * det) + 3, int(8 * det) + 2, ro=.35, M=M @ Matrix.Rotation(math.pi, 4, 'Z') @ Matrix.Translation((0, .002, .002)))
        s.tube([M @ Vector((0, -.001, .001)), M @ Vector((0, .002, .009)), M @ Vector((0, .0005, .014))], [.0026, .0030, .0022], A[0], 8); spots.append(dict(p=M @ Vector((0, -.018 * sz, .016)), n=R @ Vector((0, .75, .66)), x=R @ Vector((0, .66, -.75)), sp='orchid'))
    return s, spots
def mushrooms(seed=9, kind=0, n=7, det=1.0):
    r = random.Random(seed); s = Skin(); spots = []
    for k in range(n):
        a = k * 2.4; q = .022 * math.sqrt(k) * (1.5 if kind else 1); h = r.uniform(.035, .075) * (.75 if kind else 1) * (1 - .05 * k); R = r.uniform(.011, .017) if not kind else r.uniform(.020, .036); f = Vector((math.cos(a) * .22 * q / .05, math.sin(a) * .22 * q / .05, 1)).normalized(); b = Vector((math.cos(a) * q, math.sin(a) * q, 0)); t = b + Vector((f.x * h * .5, f.y * h * .5, h)); st = (.55, .50, .42) if kind else (.42, .36, .30); s.tube(bezier(b, b + Vector((0, 0, h * .4)), t - f * h * .3, t, 8), [(.0042 if kind else .0016) * (1.3 - .5 * i / 8) for i in range(9)], st, int(8 * det) + 4, ro=.6); M = Matrix.Translation(t) @ frame(f).to_4x4() @ Matrix.Rotation(a, 4, 'Z')
        H = R * (.62 if kind else 1.15); top = lambda u, H=H, R=R: (R * math.sin(u * math.pi / 2) ** (.9 if kind else 1.15), H * (math.cos(u * math.pi / 2) ** (.8 if kind else 1.3)) - .1 * R * u ** 6); base = [((.34, .15, .05), (.52, .30, .13)), ((.30, .22, .15), (.50, .42, .32))][0 if kind else 1]
        def cap(u, v): x, z = top(u); w = 1 + .04 * nz(math.cos(v * 6.283) * 2, math.sin(v * 6.283) * 2, seed + k); stri = .25 * S(.4, 1, u) * abs(math.sin(v * 6.283 * 14)) if not kind else 0; return Vector((math.cos(v * 6.283) * x * w, math.sin(v * 6.283) * x * w, z)), lerp(lerp(base[0], base[1], S(.1, .95, u) + .3 * nz(u * 5, math.sin(v * 6.283) * 4, k)), (.16, .12, .09), stri)
        s.sheet(cap, int(9 * det) + 3, int(24 * det) + 6, WET if kind else LEAF, .32 if kind else .5, M=M, wrap=True); x1, z1 = top(1); gn = int(44 * det) + 8
        def gill(u, v): x = x1 * (.985 - .82 * u); j = round(v * gn); return Vector((math.cos(v * 6.283) * x, math.sin(v * 6.283) * x, z1 + (.0004 if j % 2 else .0030) * (.4 + 1.6 * math.sin(math.pi * u)) + .10 * H * u)), (lerp((.60, .50, .38), (.42, .33, .23), u) if j % 2 else (.16, .11, .07))
        s.sheet(gill, 4, gn, MATTE, .7, M=M, wrap=True); kind and k < 2 and spots.append(dict(p=M @ Vector((0, 0, H + .001)), n=f, x=Vector((math.cos(a), math.sin(a), 0)), sp='rest', what='mushroom'))
    return s, spots
def banana(seed=10, h=1.5, det=1.0):
    r = random.Random(seed); s = Skin(); s.tube(bezier((0, 0, 0), (.0, .0, h * .4), (.02, .02, h * .8), (.0, .0, h), 16), [.062 - .026 * k / 16 for k in range(17)], lambda v: lerp((.17, .22, .07), (.24, .15, .07), S(.45, .75, .5 + .5 * nz(v.x * 9, v.y * 9, v.z * 5))), int(12 * det) + 5, ro=.45)
    for k in range(8):
        L = r.uniform(.85, 1.25) * (1 if k < 6 else .7); a = k * 2.4 + seed; up = 1.25 - .10 * k if k < 6 else 1.4; B = blade(L, .30 * L ** .5, lambda u: .5 * min(1, (u / .10)) ** .6 * (1 - S(.62, 1.02, u)) ** .7, up, up - r.uniform(1.4, 2.1), 0, 0, k); M = Matrix.Translation((0, 0, h * (.80 + .03 * k))) @ Matrix.Rotation(a, 4, 'Z') @ Matrix.Translation((0, .02, 0)); mid = [B(.0 + i / 20, .5)[0] for i in range(21)]; s.tube([M @ q for q in mid], [.011 * (1 - i / 21) + .0015 for i in range(21)], (.24, .30, .09), 6, WET, .35)
        for sd in (-1, 1):
            u0 = .03
            while u0 < .985:
                w = r.uniform(.05, .17); u1 = min(1, u0 + w); dr = r.uniform(.15, .75) * (1 if r.random() < .7 else 1.7); g = .003
                def strip(u, v, u0=u0, u1=u1, dr=dr, sd=sd): uu = u0 + g + (u1 - u0 - 2 * g) * u; p, _ = B(uu, .5 + sd * v * .5); d = v * v * dr * .16 * L ** .5; p = p + Vector((0, 0, -d + .02 * v)); p.x *= 1 - .25 * dr * v; f = .5 + .5 * math.sin((uu * 90 + v * 4) * 2); c = lerp((.09, .18, .025), (.16, .28, .05), .4 + .35 * nz(uu * 6, v * 2, k) + .22 * f); return p, lerp(c, (.30, .20, .07), S(.93, 1, v) * .8)
                s.sheet(strip, max(2, int(w * 40 * det)), int(6 * det) + 2, ro=.38, M=M); u0 = u1
    return s, []
def lemon_tree(seed=11, h=1.35, det=1.0):
    r = random.Random(seed); s = Skin(); tips = []; bark = lambda v: lerp((.20, .16, .11), (.11, .10, .06), .5 + .5 * nz(v.x * 60, v.y * 60, v.z * 14))
    def branch(p, d, L, w, lv):
        q = p + d * L; m = p.lerp(q, .5) + Vector((r.gauss(0, .04), r.gauss(0, .04), .02)) * L * 2; P = bezier(p, p + d * L * .3, m, q, 7); s.tube(P, [w * (1 - .35 * i / 7) for i in range(8)], bark if lv < 2 else (.13, .19, .06), 7 if lv < 2 else 4)
        if lv == 3: tips.append((P, d)); return
        for k in range(3 if lv else 5): a = r.uniform(0, 6.28); e = (d * .75 + Vector((math.cos(a), math.sin(a), .25)) * (.75 if lv else .9)).normalized(); branch(q if k < 2 else P[5], e, L * r.uniform(.55, .75), w * .58, lv + 1)
    branch(Vector((0, 0, 0)), Vector((.03, .02, 1)).normalized(), h * .42, .017, 0)
    for P, d in tips:
        for k in range(11): p = P[1 + k % 7]; a = r.uniform(0, 6.28); L = r.uniform(.055, .085); s.sheet(blade(L, L * .46, OVAL, .2, -.35, .35, .03, k, leafcol((.055, .12, .018), (.10, .18, .03), (.15, .22, .06), 5, k)), int(5 * det) + 2, int(4 * det) + 2, WET if k % 3 == 0 else LEAF, .32, M=Matrix.Translation(p) @ frame(Vector((r.gauss(0, .4), r.gauss(0, .4), 1)).normalized(), Vector((math.cos(a), math.sin(a), 0))).to_4x4())
    return s, [P[-1] for P, _ in tips[::6]]
def cactus(seed=12, kind=0, det=1.0):
    r = random.Random(seed); s = Skin(); green = ((.085, .15, .05), (.15, .22, .09)); nr = 13 if kind == 0 else 8
    def body(R, H, M, dome=1.0):
        rr = lambda t: R * (min(1, (t / .12)) ** .4) * math.sqrt(max(1e-4, 1 - max(0, (t - (1 - R * dome / H)) / (R * dome / H)) ** 2)); nu, nv = int(20 * det) + 6, nr * (6 if det > .5 else 4)
        def fn(t, v): c = math.cos(v * 6.283 * nr); q = rr(t) * (1 + .13 * c); return Vector((math.cos(v * 6.283) * q, math.sin(v * 6.283) * q, t * H)), lerp(green[0], green[1], S(-.6, 1, c) * .8 + .2 * nz(t * 6, v * 20, seed))
        s.sheet(fn, nu, nv, MATTE, .55, M=M, wrap=True); rows = max(4, int(H / (.016 if kind == 0 else .020)))
        for i in range(nr):
            for j in range(rows):
                t = (j + .6) / rows; q = rr(t) * 1.135; a = 2 * math.pi * i / nr; p = Vector((math.cos(a) * q, math.sin(a) * q, t * H)); o = Vector((math.cos(a), math.sin(a), .25 if t < .8 else 1)).normalized(); s.ball(p, (.0016,) * 3, (.62, .55, .40), 5, 3, M=M)
                for b in range(7 if det > .5 else 3): e = (o + Vector((r.gauss(0, .55), r.gauss(0, .55), r.gauss(0, .55)))).normalized(); l = r.uniform(.007, .014); V, F = tube([p, p + e * l], [.00035, .00005], 3, False); s.add(V, F, (.72, .56, .30) if b else (.42, .15, .08), ro=.5, M=M)
    if kind == 0: body(.052, .085, Matrix.Identity(4))
    else: body(.026, .21, Matrix.Identity(4)); body(.017, .09, Matrix.Translation((.030, 0, .07)) @ Matrix.Rotation(.45, 4, 'Y')); body(.015, .07, Matrix.Translation((-.026, .01, .10)) @ Matrix.Rotation(-.5, 4, 'Y'))
    if kind == 0:
        for k in range(3): a = k * 2.1; [s.sheet(blade(.017, .006, LANCE, 1.1, .3, .2, 0, j, lambda u, v: lerp((.86, .30, .50), (.90, .62, .72), u)), 4, 2, M=Matrix.Translation((math.cos(a) * .02, math.sin(a) * .02, .082)) @ Matrix.Rotation(j * .57, 4, 'Z')) for j in range(11)]; s.ball((math.cos(a) * .02, math.sin(a) * .02, .086), (.003, .003, .003), (.85, .62, .12), 6, 4)
    return s, []
IVY = [(0, .02), (.16, -.10), (.50, -.06), (.62, .16), (.40, .34), (.44, .62), (.20, .62), (0, 1.0)]
def ivy_leaf(s, M, L, seed, det, dry=0):
    pts = IVY + [(-x, y) for x, y in IVY[-2:0:-1]]; n = len(pts); rings = 3 if det > .5 else 1; V = [Vector((0, .16 * L, .0))]; C = []; F = []; tone = nz(seed * 1.7, 3.1); a, b = ((.035, .085, .02), (.075, .15, .035)) if not dry else ((.24, .13, .05), (.34, .20, .08)); a = lerp(a, b, .5 + .5 * tone); C.append(lerp(a, (.26, .33, .15), .8))
    for k in range(1, rings + 1):
        for j in range(n): x, y = pts[j]; q = k / rings; x, y = x * q, .16 + (y - .16) * q; tip = j in (0, 3, 5, 7, 9, 11); V.append(Vector((x * L, y * L, L * (.10 * abs(x) - .16 * max(0, y - .3) ** 2 * (1 + tone) + .03 * nz(x * 4 + seed, y * 4, seed))))); C.append(lerp(lerp(a, b, q * .6), (.24, .31, .13), .62 * (1 - q * .55) if tip else 0))
    for j in range(n): F.append((0, 1 + j, 1 + (j + 1) % n))
    for k in range(rings - 1):
        for j in range(n): p, q = 1 + k * n + j, 1 + k * n + (j + 1) % n; F.append((p, p + n, q + n, q))
    s.add(V, F, C, LEAF, .42, M=M)
def ivy(seed=13, kind='wall', size=.8, det=1.0, dry=0):
    """wall: spread over the XZ plane facing -Y, growing up from the origin; hang: strands down from the origin; floor: over the ground"""
    r = random.Random(seed); s = Skin(); n = {'wall': 9, 'hang': 6, 'floor': 8}[kind]
    for k in range(n):
        p = Vector((r.uniform(-.3, .3) * size, 0, 0)) if kind == 'wall' else Vector((r.uniform(-.12, .12), r.uniform(-.06, .06), 0)); d = Vector((r.uniform(-.6, .6), 0, 1)) if kind == 'wall' else Vector((0, 0, -1)) if kind == 'hang' else Vector((math.cos(k * .8), math.sin(k * .8), 0)); L = size * r.uniform(.6, 1.05); m = int(L / .035); P = [p.copy()]
        for i in range(m):
            if kind == 'wall': d = (d + Vector((r.gauss(0, .28), 0, .04))).normalized(); p = p + d * .035; p.y = -.006 - .012 * abs(nz(i * .3, k)); 
            elif kind == 'hang': p = p + Vector((r.gauss(0, .005), r.gauss(0, .005), -.035))
            else: d = (d + Vector((r.gauss(0, .3), r.gauss(0, .3), 0))).normalized(); p = p + d * .035; p.z = .008 + .012 * abs(nz(i * .4, k))
            P.append(p.copy())
        s.tube(P, [.0022 * (1 - .7 * i / m) for i in range(m + 1)], (.16, .13, .07), 4)
        for i in range(1, m + 1):
            for sd in ((-1, 1) if r.random() < .75 else (r.choice((-1, 1)),)):
                l = r.uniform(.032, .062) * (1 - .35 * i / m); o = Vector((0, -1, 0)) if kind == 'wall' else Vector((math.cos(i * 2.4 + sd), math.sin(i * 2.4 + sd), .35)) if kind == 'hang' else Vector((0, 0, 1)); o = (o + Vector((r.gauss(0, .32), r.gauss(0, .32), r.gauss(0, .32)))).normalized(); g = Vector((sd * .8, 0, -.35)) if kind == 'wall' else Vector((o.x, o.y, -.8)) if kind == 'hang' else Vector((r.gauss(0, 1), r.gauss(0, 1), 0)); q = P[i] + o * r.uniform(.012, .03) + g.normalized() * .012; s.tube([P[i], q], .0006, (.20, .20, .09), 3); ivy_leaf(s, Matrix.Translation(q) @ frame(o, g).to_4x4() @ (Matrix.Rotation(math.pi / 2, 4, 'Z') if 0 else Matrix.Identity(4)), l, seed * 31 + k * 7 + i, det, dry)
    return s, []
def fallen(seed=14, R=.45, n=46, det=1.0):
    r = random.Random(seed); s = Skin(); C = [((.30, .15, .045), (.42, .24, .07)), ((.20, .10, .045), (.30, .17, .08)), ((.46, .28, .05), (.52, .38, .10)), ((.16, .11, .06), (.24, .17, .10))]
    for k in range(n):
        a, q = r.uniform(0, 6.283), R * math.sqrt(r.random()); L = r.uniform(.05, .11); c = r.choice(C); M = Matrix.Translation((math.cos(a) * q, math.sin(a) * q, r.uniform(.004, .022))) @ frame(Vector((r.gauss(0, .22), r.gauss(0, .22), 1)).normalized(), Vector((math.cos(k), math.sin(k), 0))).to_4x4()
        if k % 5 == 0: ivy_leaf(s, M, L * .8, k, det, 1); continue
        s.sheet(blade(L, L * r.uniform(.4, .62), OVAL, r.uniform(-.2, .7), r.uniform(-1.2, .6), r.uniform(-.5, .9), .16, seed + k, leafcol(c[0], c[1], lerp(c[0], (.08, .05, .02), .6), 6, k), .04), int(8 * det) + 2, int(5 * det) + 2, ro=.75, M=M)
    return s, []
