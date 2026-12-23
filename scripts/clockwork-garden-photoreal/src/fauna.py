"""The living things. Every one faces +X with Z up, in metres; the way each point moves is painted on it (organic.py), so the browser and the film pose them alike."""
from organic import *
def legs(s, hips, foot, r, col, k0=1, seg=5, knee=.35, ro=.35, mat=MATTE):
    """Six or eight legs: hip, out to a knee, down to the foot; each point knows its leg and how far down it is."""
    for i, (h, f) in enumerate(zip(hips, foot)):
        h, f = Vector(h), Vector(f); m = h.lerp(f, .45) + Vector((0, 0, knee * (f - h).length)); P = [h, h.lerp(m, .5), m, m.lerp(f, .5) + Vector((0, 0, .04 * (f - h).length)), f]; V, F = tube(P, [r, r * 1.1, r * .85, r * .6, r * .4], seg); k = (k0 + i % 6) if k0 else 0; s.add(V, F, col, mat, ro, lambda v, h=h, f=f, k=k: k + .98 * min(1, (v - h).length / ((f - h).length + 1e-9)) if k else 0)
def fish(seed=1, L=.115, hue=0):
    r = random.Random(seed); s = Skin(); prof = lambda u: (.02 + .98 * math.sin(math.pi * min(1, u * .93 + .035)) ** .62) * (1 - .78 * S(.50, .93, u)); H, W = .150 * L * 1.12, .098 * L * 1.1; pal = [((.86, .24, .02), (.94, .50, .10), (.90, .82, .70)), ((.90, .86, .80), (.86, .16, .03), (.94, .90, .86)), ((.05, .045, .05), (.45, .22, .05), (.55, .40, .22))][hue]
    def fn(u, v): a = v * 6.283; q = prof(u); p = Vector((L * (.5 - u * .86), math.cos(a) * W * q, math.sin(a) * H * q)); sc = .5 + .5 * math.sin(u * 95 + (.5 if int(v * 40) % 2 else 0) * 6.28); c = lerp(pal[0], pal[1], S(-.05, .25, nz(u * 3.1 + seed, math.cos(a) * 1.4, seed))); c = lerp(c, pal[2], S(-.2, -.9, math.sin(a)) * .85); return p, lerp(c, tuple(x * .62 for x in c), .30 * sc * S(.18, .25, u) * (1 - S(.85, .95, u)))
    s.sheet(fn, 46, 30, WET, .25, WAVE, wrap=True); fin = lambda u, v: lerp(pal[0], pal[1], .3 + .5 * abs(math.sin(v * 24))) if hue != 1 else lerp((.9, .8, .7), (.86, .3, .1), u * .5)
    for sd in (-1, 1): s.sheet(lambda u, v, sd=sd: (Vector((L * (-.35 - u * (.20 + .10 * abs(v * 2 - .2))), .004 * L * nz(u * 3, v * 3) * 8 * u, sd * L * (.012 * (1 - v) * (1 - u) + u * (.0 + .25 * v)))), fin(u, v)), 9, 9, LEAF, .3, WAVE)
    s.sheet(lambda u, v: (Vector((L * (.18 - .38 * u - .05 * v), .02 * L * v * nz(u * 4, 1), H * prof(.32 + .44 * u) * .95 + L * .085 * v * math.sin(math.pi * min(1, u * .9 + .22)))), fin(v, u)), 12, 5, LEAF, .3, WAVE)
    for sd in (-1, 1):
        s.sheet(lambda u, v, sd=sd: (Vector((L * (.20 - .13 * u - .03 * v), sd * (W * .9 + L * .11 * u), -H * .45 - L * (.06 * v + .03 * u))), fin(u, v)), 6, 5, LEAF, .3, WAVE); s.sheet(lambda u, v, sd=sd: (Vector((L * (-.02 - .08 * u - .03 * v), sd * (W * .5 + L * .04 * u), -H * .85 - L * .05 * u)), fin(u, v)), 4, 3, LEAF, .3, WAVE)
        s.ball((L * .37, sd * W * .60, H * .16), (L * .017, L * .009, L * .017), lambda p, c0=Vector((L * .37, sd * W * .60 + sd * L * .009, H * .16)): (.004, .004, .004) if (p - c0).length < L * .0095 else (.72, .55, .18), 12, 8, WET, .1, WAVE)
    return s
def frog(seed=1, L=.052):
    s = Skin(); r = random.Random(seed); E = lambda c, q, rot=None: ellipsoid([x * L for x in c], [x * L for x in q], 20, 14, rot); T = lambda P, w: tube([[x * L for x in p] for p in P], [x * L for x in w], 10); rt = Euler3(0, -.42, 0); parts = [E((-.10, 0, .27), (.50, .27, .20), rt), E((.30, 0, .42), (.25, .235, .15), Euler3(0, -.12, 0)), E((-.38, 0, .17), (.17, .2, .13))]
    for sd in (-1, 1):
        parts += [E((.27, sd * .15, .545), (.085, .075, .085)), T([(-.40, sd * .12, .16), (-.16, sd * .37, .24), (.08, sd * .42, .16)], [.11, .125, .07]), T([(.08, sd * .42, .15), (-.18, sd * .46, .09), (-.42, sd * .36, .04)], [.065, .07, .04]), T([(-.42, sd * .36, .035), (-.24, sd * .46, .02), (-.02, sd * .54, .012)], [.04, .035, .028]), T([(.16, sd * .20, .30), (.20, sd * .33, .17), (.29, sd * .30, .03)], [.075, .055, .035])]
        for a in (-.5, 0, .5): parts += [T([(-.06, sd * .53, .012), (.10 + .05 * math.cos(a), sd * (.55 + .16 * a), .010)], [.020, .011]), T([(.28, sd * .30, .022), (.40, sd * (.32 + .13 * a), .010)], [.022, .013])]
    V, F = fuse(parts, L * .022, 7, .55); G0, G1, B = (.075, .16, .018), (.17, .27, .035), (.62, .60, .40)
    def col(p): x, y, z = p.x / L, abs(p.y) / L, p.z / L; k = S(.05, .22, nz(x * 5.1 + seed, y * 5.1, z * 5)); c = lerp(G0, G1, .5 + .6 * nz(x * 9, y * 9, z * 9)); c = lerp(c, (.045, .055, .018), k * .9); st = math.exp(-((y - .155 - .03 * x) / .025) ** 2) * S(.30, .36, z) * S(.38, .2, x); c = lerp(c, (.34, .38, .10), st * .8); c = lerp(c, B, S(.24, .10, z - .55 * max(0, x)) * S(.34, .2, y)); return lerp(c, (.05, .04, .02), math.exp(-((z - .40 + .1 * (x - .3)) / .012) ** 2) * S(.1, .2, x) * .7)
    s.add(V, F, col, WET, .30, lambda p: THROAT + .98 * S(.24, .36, p.x / L) * S(.42, .30, p.z / L) if p.x / L > .2 and p.z / L < .42 and abs(p.y) / L < .2 else 0)
    for sd in (-1, 1): c = Vector((.285 * L, sd * .185 * L, .565 * L)); s.ball(c, (.066 * L,) * 3, lambda p, c=c, sd=sd: (.003, .003, .003) if abs((p - c).normalized().z) < .30 and (p - c).normalized().dot(Vector((.35, sd * .93, .1)).normalized()) > .62 else (.72, .46, .06) if (p - c).normalized().dot(Vector((.35, sd * .93, .1)).normalized()) > .35 else (.10, .13, .03), 26, 18, WET, .06)
    return s
def Euler3(x, y, z): from mathutils import Euler; return Euler((x, y, z)).to_matrix()
def snail(seed=1, L=.032):
    s = Skin(); parts = [ellipsoid((.10 * L, 0, .14 * L), (.85 * L, .21 * L, .13 * L), 24, 12), ellipsoid((.88 * L, 0, .25 * L), (.27 * L, .17 * L, .17 * L), 16, 12), ellipsoid((-.62 * L, 0, .07 * L), (.42 * L, .13 * L, .06 * L), 16, 10), ellipsoid((.10 * L, 0, .035 * L), (1.02 * L, .24 * L, .055 * L), 28, 12)]; V, F = fuse(parts, L * .035, 5); col = lambda p: lerp((.30, .22, .13), (.12, .085, .05), S(-.1, .5, nz(p.x / L * 9, p.y / L * 16, p.z / L * 9)) * S(.02, .3, p.z / L)); s.add(V, F, col, WET, .18)
    for sd in (-1, 1): s.tube([(.98 * L, sd * .07 * L, .36 * L), (1.12 * L, sd * .14 * L, .60 * L), (1.20 * L, sd * .18 * L, .80 * L)], [.028 * L, .020 * L, .017 * L], (.28, .21, .14), 8, WET, .2, lambda p: HEAD + .9 * S(.36, .8, p.z / L)); s.ball((1.20 * L, sd * .18 * L, .82 * L), (.032 * L,) * 3, (.05, .04, .03), 8, 6, WET, .2, HEAD + .9); s.tube([(1.08 * L, sd * .06 * L, .22 * L), (1.24 * L, sd * .10 * L, .17 * L)], [.018 * L, .012 * L], (.25, .19, .12), 6, WET, .2)
    turns = 3.6; N = 150; m = 40; o = Vector((-.05 * L, 0, .80 * L)); Q = []
    for i in range(N + 1):
        t = i / N; g = math.exp((t - 1) * 3.4); a = -t * turns * 6.283 + 2.5; R = .40 * L * g; w = .30 * L * g; yy = (1 - g) * .26 * L - .05 * L; c = o + Vector((math.cos(a) * R, yy, math.sin(a) * R)); e = Vector((math.cos(a), 0, math.sin(a)))
        for j in range(m): b = 6.283 * j / m; p = c + (e * math.cos(b) + Vector((0, 1, 0)) * math.sin(b)) * w; band = sum(math.exp(-(((b - bb + 3.1416) % 6.2832 - 3.1416) / .15) ** 2) for bb in (.30, 1.15, 2.0, -.75)); gr = .5 + .5 * math.sin(i * 2.6); Q.append((p, lerp(lerp((.62, .42, .17), (.46, .27, .09), .5 * gr + .3 * nz(i * .3, j)), (.13, .055, .02), min(.85, band))))
    s.add([q[0] for q in Q], [(i * m + j, i * m + (j + 1) % m, (i + 1) * m + (j + 1) % m, (i + 1) * m + j) for i in range(N) for j in range(m)] + [tuple(N * m + j for j in range(m))], [q[1] for q in Q], WET, .28); return s
def ladybird(seed=1, L=.0078):
    s = Skin(); red = [(.62, .025, .008), (.72, .16, .01), (.02, .015, .015)][seed % 3]; dot = (.012, .01, .01) if seed % 3 != 2 else (.66, .04, .01); sp = [(.12, 0, .0), (.02, .32, .13), (-.18, .26, .115), (-.05, .60, .13)]
    def col(p): x, y = p.x / L, abs(p.y) / L; return dot if any(((x - a) ** 2 + (y - b) ** 2) ** .5 < q for a, b, q in ((.27, 0, .12), (.02, .20, .105), (-.24, .15, .10), (.12, .36, .09), (-.12, .38, .085))) or y < .008 else red
    s.ball((-.08 * L, 0, .17 * L), (.47 * L, .42 * L, .36 * L), col, 110, 64, WET, .12); s.V = [(x, y, z if z > .15 * L else .15 * L + (z - .15 * L) * .06) for x, y, z in s.V]; s.ball((-.06 * L, 0, .15 * L), (.43 * L, .37 * L, .07 * L), (.02, .015, .012), 20, 10); s.ball((.38 * L, 0, .19 * L), (.16 * L, .27 * L, .20 * L), lambda p: (.85, .82, .72) if abs(p.y) / L > .16 and p.z / L > .16 else (.012, .01, .01), 24, 14, WET, .15); s.ball((.52 * L, 0, .16 * L), (.10 * L, .14 * L, .11 * L), (.012, .01, .01), 14, 10, WET, .2); H = [(x * L, sd * .26 * L, .12 * L) for x in (.24, 0, -.24) for sd in (-1, 1)]; legs(s, H, [(x * L * 1.5, sd * .58 * L, 0) for x in (.24, 0, -.24) for sd in (-1, 1)], .028 * L, (.02, .015, .01), knee=.02)
    for sd in (-1, 1): s.tube([(.58 * L, sd * .07 * L, .19 * L), (.70 * L, sd * .16 * L, .22 * L)], .012 * L, (.2, .1, .04), 4)
    return s
def beetle(seed=1, L=.021):
    s = Skin(); g = lambda p: lerp(lerp((.10, .34, .06), (.30, .36, .05), S(-.3, .4, nz(p.x / L * 3, p.y / L * 3, 1))), (.42, .16, .06), .55 * S(.2, .5, abs(p.y) / L)); line = lambda p: (.03, .05, .02) if abs(p.y) < .008 * L or abs(p.x / L - .20) < .010 else (.62, .60, .42) if nz(p.x / L * 13, p.y / L * 13, 3) > .42 and p.x < .1 * L else g(p)
    s.ball((-.12 * L, 0, .19 * L), (.40 * L, .29 * L, .19 * L), line, 64, 34, METAL, .28); s.ball((.27 * L, 0, .19 * L), (.17 * L, .235 * L, .16 * L), g, 36, 20, METAL, .25); s.ball((.44 * L, 0, .15 * L), (.10 * L, .12 * L, .08 * L), (.05, .10, .03), 20, 12, METAL, .3); s.ball((-.08 * L, 0, .13 * L), (.44 * L, .26 * L, .10 * L), (.16, .09, .03), 24, 12, METAL, .35)
    legs(s, [(x * L, sd * .16 * L, .11 * L) for x in (.28, .04, -.16) for sd in (-1, 1)], [((x * 1.5 + .06) * L, sd * .50 * L, 0) for x in (.28, .04, -.30) for sd in (-1, 1)], .022 * L, (.10, .12, .04), knee=.18, mat=METAL)
    for sd in (-1, 1): s.tube([(.52 * L, sd * .06 * L, .16 * L), (.60 * L, sd * .13 * L, .18 * L), (.64 * L, sd * .17 * L, .17 * L)], [.008 * L, .007 * L, .022 * L], (.10, .06, .03), 5)
    return s
def ant(seed=1, L=.0095):
    s = Skin(); c = [(.045, .018, .010), (.020, .012, .010)][seed % 2]
    for x, q in ((-.30, (.21, .13, .13)), (-.06, (.04, .035, .06)), (.10, (.14, .06, .07)), (.33, (.115, .10, .085))): s.ball((x * L, 0, .20 * L + (.03 * L if x > .3 else 0)), [k * L for k in q], c, 14, 9, WET, .25)
    legs(s, [(x * L, sd * .05 * L, .18 * L) for x in (.17, .10, .03) for sd in (-1, 1)], [(x * L, sd * .34 * L, 0) for x in (.40, .10, -.24) for sd in (-1, 1)], .014 * L, c, knee=.32, seg=4)
    for sd in (-1, 1): s.tube([(.42 * L, sd * .04 * L, .26 * L), (.50 * L, sd * .12 * L, .34 * L), (.64 * L, sd * .16 * L, .25 * L)], .008 * L, c, 4); s.ball((.38 * L, sd * .075 * L, .25 * L), (.022 * L,) * 3, (.004, .003, .003), 6, 5, WET, .1)
    return s
def spider(seed=1, L=.013):
    s = Skin(); s.ball((-.30 * L, 0, .0), (.40 * L, .33 * L, .33 * L), lambda p: (.80, .74, .58) if (abs(p.y) < .035 * L and p.z > .1 * L) or (abs(p.x + .16 * L) < .035 * L and abs(p.y) < .19 * L and p.z > .1 * L) else lerp((.30, .15, .05), (.11, .055, .025), S(-.1, .3, nz(p.x / L * 7, abs(p.y) / L * 7, 2)) + .5 * S(.15, .3, abs(p.y) / L)), 40, 26, MATTE, .5); s.ball((.20 * L, 0, -.02 * L), (.22 * L, .17 * L, .13 * L), (.24, .13, .05), 20, 12, MATTE, .45)
    for sd in (-1, 1): s.ball((.40 * L, sd * .045 * L, .02 * L), (.022 * L,) * 3, (.005, .005, .005), 6, 5, WET, .08); s.tube([(.36 * L, sd * .06 * L, -.05 * L), (.52 * L, sd * .10 * L, -.02 * L), (.58 * L, sd * .07 * L, -.10 * L)], .024 * L, (.22, .12, .05), 5)
    for i, (a, l) in enumerate(((.55, 1.25), (1.15, 1.0), (1.85, .85), (2.55, 1.2))):
        for sd in (-1, 1):
            d = Vector((math.cos(a), sd * math.sin(a), 0)); h = Vector((.20 * L, 0, 0)) + d * .13 * L; P = [h, h + d * l * .38 * L + Vector((0, 0, .16 * L)), h + d * l * .72 * L + Vector((0, 0, .06 * L)), h + d * l * L - Vector((0, 0, .06 * L))]; V, F = tube([P[0], P[0].lerp(P[1], .5), P[1], P[1].lerp(P[2], .5), P[2], P[2].lerp(P[3], .5), P[3]], [.034 * L, .034 * L, .028 * L, .024 * L, .020 * L, .014 * L, .008 * L], 6); s.add(V, F, lambda p, h=h: lerp((.34, .20, .08), (.07, .035, .015), S(.1, .5, math.sin((p - h).length / L * 17))), MATTE, .5, lambda p, h=h, k=1 + (i + (sd > 0) * 3) % 6: k + .9 * min(1, (p - h).length / (1.2 * L)))
    return s
def dragonfly(seed=1, L=.074):
    s = Skin(); C = [((.03, .20, .42), (.02, .03, .035)), ((.52, .05, .02), (.06, .015, .01)), ((.10, .32, .08), (.02, .03, .015))][seed % 3]; seg = lambda p: C[1] if (((.05 * L - p.x) / (.072 * L)) % 1) > .82 or abs(p.y) < .004 * L else C[0]; s.tube([(L * (.04 - .72 * i / 60), 0, L * (.015 - .03 * (i / 60) ** 2)) for i in range(61)], [L * (.027 * (1 - .45 * S(0, .25, i / 60)) + .008 * S(.75, .9, i / 60)) for i in range(61)], seg, 14, WET, .25)
    s.ball((.11 * L, 0, .025 * L), (.115 * L, .062 * L, .075 * L), lambda p: C[1] if abs(math.sin(p.x / L * 34 + p.z / L * 20)) < .35 else C[0], 28, 18, WET, .28)
    for sd in (-1, 1): s.ball((.255 * L, sd * .034 * L, .04 * L), (.043 * L, .044 * L, .050 * L), lambda p: lerp((.10, .25, .22), (.22, .07, .03), S(.02, .07, p.z / L)) if seed % 3 != 1 else lerp((.30, .05, .03), (.12, .02, .02), S(.02, .07, p.z / L)), 22, 16, WET, .06)
    s.ball((.285 * L, 0, .02 * L), (.030 * L, .034 * L, .028 * L), (.40, .40, .12), 14, 10, WET, .3); legs(s, [(x * L, sd * .03 * L, -.03 * L) for x in (.19, .14, .10) for sd in (-1, 1)], [((x * 1.2 + .04) * L, sd * .09 * L, -.11 * L) for x in (.19, .14, .10) for sd in (-1, 1)], .005 * L, (.02, .02, .02), knee=.05, seg=4)
    for x0, ln, w, z in ((.135, .56, .098, .092), (.075, .54, .130, .085)):
        for sd, K in ((-1, WL), (1, WR)):
            hind = x0 < .1; prof = lambda u: (.30 + .70 * S(0, .35, u)) * math.sqrt(max(0, 1 - max(0, (u - .72) / .28) ** 2.2)) if not hind else (.45 + .55 * S(0, .2, u)) * math.sqrt(max(0, 1 - max(0, (u - .6) / .4) ** 2.2)); W = lambda u, v: Vector((L * (x0 + .02 * u + w * prof(u) * (.28 - v)), sd * L * (.045 + ln * u), L * (z + .012 * math.sin(v * 25) * (1 - u) * .4))); s.sheet(lambda u, v: (W(u, v), (.7, .75, .72)), 26, 8, FILM, .12, K); ve = (.035, .028, .02)
            for v in (0, .10, .22, .42, .64): s.tube([W(i / 26, v) for i in range(27)], [L * (.0042 if v == 0 else .0022) * (1 - .5 * i / 26) for i in range(27)], ve, 4, MATTE, .4, K)
            s.tube([W(.10, v / 12) for v in range(13)], .0014 * L, ve, 3, k=K); s.tube([W(i / 26, 1) for i in range(27)], .0014 * L, ve, 3, k=K); [s.tube([W(u / 34, a), W(u / 34 + .008, b)], .0010 * L, ve, 3, k=K) for u in range(4, 33) for a, b in (((0, .10), (.22, .42), (.64, 1)) if u % 2 else ((.10, .22), (.42, .64)))]
            s.sheet(lambda u, v: (W(.83 + .055 * u, .09 * v) + Vector((0, 0, .0012 * L)), (.05, .03, .02)), 3, 2, MATTE, .4, K)
    return s
# ---- butterflies: x forward, y out along the wing, painted by kind; the far edge about 1 from the body
def curve(Q, n=8): 
    N = len(Q); o = []
    for i in range(N):
        a, b, c, d = (Q[(i + k) % N] for k in (-1, 0, 1, 2)); o += [tuple(.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3) for k in (0, 1)) for t in (j / n for j in range(n))]
    return o
FORE = [(.13, .03), (.36, .36), (.60, .78), (.60, .98), (.42, 1.0), (.24, .82), (.02, .60), (-.05, .30), (-.03, .04)]; HIND = [(.04, .04), (.05, .36), (-.03, .66), (-.24, .78), (-.46, .68), (-.62, .44), (-.60, .22), (-.36, .05)]
LONGF = [(.12, .03), (.27, .40), (.40, .88), (.36, 1.08), (.20, 1.12), (.06, .86), (-.04, .55), (-.05, .28), (-.03, .04)]; LONGH = [(.02, .04), (.04, .34), (-.03, .62), (-.16, .70), (-.30, .56), (-.40, .34), (-.42, .18), (-.28, .05)]
TAILH = [(.04, .04), (.05, .34), (-.02, .60), (-.20, .68), (-.38, .60), (-.50, .52), (-.72, .56), (-.94, .52), (-.92, .44), (-.68, .42), (-.62, .30), (-.62, .18), (-.38, .05)]; LUNAH = [(.04, .04), (.06, .34), (-.06, .58), (-.26, .58), (-.44, .46), (-.72, .40), (-1.12, .46), (-1.50, .40), (-1.52, .30), (-1.16, .30), (-.74, .24), (-.52, .14), (-.30, .05)]; LUNAF = [(.12, .03), (.34, .36), (.50, .80), (.60, 1.08), (.44, 1.02), (.26, .80), (.06, .60), (-.03, .30), (-.03, .04)]; MOTHF = [(.13, .03), (.26, .34), (.36, .72), (.32, .92), (.10, .86), (-.10, .66), (-.22, .40), (-.14, .06)]; ANGLED = [(.13, .03), (.40, .36), (.60, .66), (.70, .80), (.48, .84), (.30, .78), (.02, .62), (-.06, .30), (-.03, .04)]; ANGLEH = [(.04, .04), (.05, .36), (-.04, .64), (-.24, .74), (-.42, .66), (-.58, .58), (-.56, .40), (-.62, .20), (-.36, .05)]
D = lambda x, y, a, b: math.hypot(x - a, y - b)
def paint(kind, x, y, hd, e, top):
    """e: 0 in the middle of the wing .. 1 at its rim"""
    n = nz(x * 9, y * 9, kind); a = math.atan2(y, x + .1); rr = math.hypot(x, y); rim = S(.78, .92, e + .05 * n); spots = S(.82, .86, e) * S(.95, .92, e) * (abs((a * 6) % 1 - .5) < .22)
    if kind == 0:       # blue morpho; underneath brown with eyes
        if top: return lerp(lerp((.012, .10, .62), (.06, .34, .92), S(.15, .6, rr) + .25 * n), (.010, .009, .013), S(.70, .86, e + .06 * n) * (1 if not hd else .8)) if not (spots and e > .84) else (.75, .78, .80)
        c = lerp((.17, .10, .05), (.30, .20, .11), .5 + .5 * math.sin(rr * 30)); m = min(D(x, y, *q) for q in (((-.18, .56), (-.36, .30)) if hd else ((.34, .60), (.18, .44)))); return (.01, .01, .01) if m < .035 else (.70, .55, .14) if m < .055 else (.03, .02, .02) if m < .072 else c
    if kind == 1:       # swallowtail
        c = lerp((.86, .72, .20), (.90, .80, .36), .5 + n); b = 0
        if not hd: b = max(S(.70, .80, e), max(math.exp(-((x * .9 + .25 * y - q) / .035) ** 2) * (S(.62, .55, y) if q < .3 else 1) for q in (.05, .24, .40, .54)) if y > .10 else 1)
        else: b = max(S(.60, .74, e) if x < -.05 else 0, S(.16, .08, y)); c = lerp(c, (.08, .22, .62), S(.55, .64, e) * S(.84, .76, e) * (x < -.1)); c = (.70, .10, .03) if D(x, y, -.52, .20) < .05 else c; b = 0 if D(x, y, -.52, .20) < .05 else b * (.45 if .60 < e < .80 and x < -.1 else 1)
        return lerp(c, (.90, .78, .30), .9) if spots else lerp(c, (.016, .013, .012), min(1, b))
    if kind == 2:       # red admiral
        c = lerp((.055, .028, .016), (.10, .055, .03), S(.4, .1, rr)); red = (.76, .11, .015)
        if not hd: b = abs(x * .75 + y * .55 - .52 + .03 * n); c = lerp(c, red, S(.075, .05, b) * S(.12, .2, y)); c = (.86, .85, .82) if min(D(x, y, *q) / w for q, w in (((.42, .74), .055), ((.50, .84), .035), ((.42, .90), .03), ((.33, .88), .028))) < 1 else c
        else: c = lerp(c, red, S(.62, .70, e) * S(.94, .88, e) * S(-.12, -.22, x)); c = (.02, .02, .02) if spots and x < -.2 and .84 < e < .90 else c
        return c if top else lerp(lerp(c, (.22, .15, .10), .55), (.06, .05, .05), S(-.1, .3, nz(x * 14, y * 14, 5)))
    if kind == 3:       # orange tip
        c = (.88, .87, .80); 
        if not hd: c = lerp(c, (.90, .33, .015), S(.52, .60, y + .25 * x)); c = lerp(c, (.05, .045, .04), S(.86, .94, e + .05 * n) * S(.62, .75, y)); c = (.05, .05, .05) if D(x, y, .30, .55) < .03 else c
        elif not top: c = lerp(c, (.22, .30, .07), S(.02, .12, nz(x * 8, y * 8, 2)))
        return lerp(c, (.20, .19, .17), S(.18, .05, rr) * .7)
    if kind == 4:       # zebra longwing
        w = ((x * .95 - y * .22 + .05) if not hd else (x * 1.0 + .10 * y + .02)); yl = (.86, .78, .28); st = min(abs(w - q) for q in ((.09, .20) if not hd else (-.08, -.27))); c = lerp((.018, .015, .015), yl, S(.030, .020, st) * (e < .93)); c = yl if not hd and D(x, y, .22, .82) < .06 else c; return (yl if hd and spots else c) if top else lerp(c, (.10, .07, .05), .35)
    if kind == 5:       # brimstone, a leaf with wings
        c = lerp((.72, .80, .20), (.80, .84, .36), .5 + n); c = lerp(c, (.42, .52, .12), .35 * (abs((a * 4.2) % 1 - .5) < .05)); return (.80, .32, .03) if D(x, y, *((-.24, .42) if hd else (.26, .50))) < .028 else c
    if kind == 6:       # luna moth
        c = lerp((.50, .74, .48), (.66, .84, .58), .5 + n); m = D(x, y, *((-.18, .30) if hd else (.26, .46))); c = (.86, .84, .60) if .024 < m < .045 else (.12, .08, .10) if m < .024 else c; return (.38, .10, .20) if not hd and x > .13 + .43 * min(1, max(0, y) / .9) ** .9 - .02 else c
    if kind == 7:       # a brown moth, bark all over
        b = .5 + .5 * math.sin(rr * 26 + 3 * n); c = lerp((.17, .11, .065), (.38, .29, .19), S(.2, .9, b) * .8 + .35 * n); c = (.05, .035, .03) if abs(rr - .52 + .06 * n) < .016 or abs(rr - .74 + .05 * n) < .012 else c; return c if not hd else lerp(c, (.62, .30, .07), S(.75, .4, e) * .8)
    return (.5, .5, .5)
KINDS = ['morpho', 'swallowtail', 'admiral', 'orangetip', 'zebra', 'brimstone', 'luna', 'moth']
def butterfly(kind=0, size=.03, seed=1):
    s = Skin(); f, h = {0: (FORE, HIND), 1: (FORE, TAILH), 2: (FORE, HIND), 3: (FORE, HIND), 4: (LONGF, LONGH), 5: (ANGLED, ANGLEH), 6: (LUNAF, LUNAH), 7: (MOTHF, HIND)}[kind]; NR = 15
    for sd, K in ((-1, WL), (1, WR)):
        for O, z, hd in ((h, -.012, 1), (f, 0, 0)):
            O = curve(O, 9); m = Vector((sum(p[0] for p in O) / len(O), sum(p[1] for p in O) / len(O))); 
            if hd and kind in (1, 6): m = Vector((-.22, .30))
            for top in (1, 0):
                V, C, F = [], [], []; N = len(O)
                for i in range(NR + 1):
                    e = (i / NR) ** .8
                    for p in O: x, y = m.x + (p[0] - m.x) * e, m.y + (p[1] - m.y) * e; a = math.atan2(y, x + .1); vein = math.exp(-(((a * 4.2 + .15) % 1 - .5) / .045) ** 2) * S(.12, .3, math.hypot(x, y)) * (1 - .3 * e); V.append(Vector((x, y * sd, z - .05 * y * y + .010 * nz(x * 4, y * 4, seed) + .004 * vein + (.0025 if top else -.0025) * (1 - e ** 4))) * size); C.append(lerp(paint(kind, x, y, hd, e, top), (.03, .02, .015), .42 * vein))
                F = [(i * N + j, i * N + (j + 1) % N, (i + 1) * N + (j + 1) % N, (i + 1) * N + j) for i in range(NR) for j in range(N)]; s.add(V, F if (sd > 0) == bool(top) else [q[::-1] for q in F], C, LEAF, .30 if kind == 0 and top else .55, K)
    fur = {6: (.88, .86, .78), 7: (.30, .22, .14), 3: (.24, .23, .20), 5: (.62, .62, .34)}.get(kind, (.045, .035, .03)); fat = 1.5 if kind in (6, 7) else 1; P = [(-.50, .004), (-.44, .026), (-.2, .042), (-.02, .036), (.06, .056), (.14, .066), (.21, .046), (.25, .046), (.30, .042), (.335, .004)]; s.tube([(x * size, 0, (.01 - .06 * max(0, -x)) * size) for x, _ in P], [w * fat * size for _, w in P], fur, 14, ro=.85)
    r = random.Random(seed)
    for i in range(260 if fat > 1 else 150): x = r.uniform(-.3, .26); a = r.uniform(0, 6.283); w = .05 * fat * size; p = Vector((x * size, math.cos(a) * w * .9, math.sin(a) * w * .9 + .005 * size)); d = Vector((-.6, math.cos(a), math.sin(a))) * size * r.uniform(.022, .05); s.tube([p, p + d], [.0032 * size, .0006 * size], lerp(fur, (.6, .5, .35), .25 * r.random()), 3, ro=.9)
    for sd in (-1, 1):
        s.ball((.29 * size, sd * .034 * size, .018 * size), (.026 * size,) * 3, (.02, .012, .01), 12, 8, WET, .1); T = [(.31, .02, .03), (.48, .09, .09), (.64, .17, .12), (.70, .19, .122)]
        if kind in (6, 7): [s.tube([(x * size, sd * y * size, z * size) for x, y, z in ((.31 + .22 * k / 14, .02 + .11 * k / 14, .03 + .02 * k / 14), (.31 + .22 * k / 14 + .035 * q, .02 + .11 * k / 14 + .05 * (1 - k / 15), .03))], .003 * size, fur, 3) for k in range(15) for q in (-1, 1)]
        else: s.tube([(x * size, sd * y * size, z * size) for x, y, z in T], [.005 * size, .004 * size, .005 * size, .012 * size], (.04, .03, .025), 5)
    legs(s, [(x * size, sd * .03 * size, -.03 * size) for x in (.18, .11, .04) for sd in (-1, 1)], [((x + .05) * size, sd * .11 * size, -.19 * size) for x in (.22, .10, -.05) for sd in (-1, 1)], .006 * size, fur, k0=0, knee=.05, seg=4); return s
def robin(seed=1, L=.135):
    """A robin: a body run together from balls, then feathered."""
    r = random.Random(seed); s = Skin(); E = lambda c, q, rot=None: ellipsoid([x * L for x in c], [x * L for x in q], 28, 18, rot); V, F = fuse([E((-.02, 0, .33), (.30, .19, .185), Euler3(0, -.42, 0)), E((.13, 0, .40), (.18, .17, .17)), E((.21, 0, .575), (.125, .112, .118)), E((-.27, 0, .21), (.13, .09, .07), Euler3(0, -.35, 0))], L * .018, 8, .5); hd = lambda p: HEAD + .98 * S(.42, .54, p.z / L + .35 * (p.x / L - .1)) if p.z / L > .40 and p.x > 0 else 0
    def col(p): x, y, z = p.x / L, abs(p.y) / L, p.z / L; w = .03 * nz(x * 9, y * 9, z * 9); back = (.145, .105, .058); fr = S(.02, .09, x + .35 * (z - .33) * (1 if z < .52 else .6) - (.03 if z < .52 else .10) + w) * S(.17, .24, z + .3 * x) * S(.665, .635, z + w); c = lerp(back, (.50, .135, .03), fr); bel = S(.30, .22, z - .2 * x + w) * (1 - fr); c = lerp(c, (.66, .62, .54), bel); g = math.exp(-((fr - .45) / .22) ** 2) * S(.3, .4, z); return lerp(c, (.30, .32, .33), g * .7)
    s.add(V, F, col, MATTE, .85, hd); T = BVHTree.FromPolygons(V, F); me = V; cen = Vector((.0, 0, .36 * L)); quills = []
    for k in range(6200):
        z = 1 - 2 * (k + .5) / 6200; a = k * 2.399963; d = Vector((math.sqrt(1 - z * z) * math.cos(a), math.sqrt(1 - z * z) * math.sin(a), z)); o = Vector((r.choice((-.12, .0, .08, .19)) * L, 0, .0)); o.z = {-.12: .28, .0: .34, .08: .39, .19: .56}[round(o.x / L, 2)] * L; h, n, _, _ = T.ray_cast(o, d)
        if not h: continue
        if n.dot(d) < 0: n = -n
        head = h.z / L > .50; back = (Vector((-1, 0, -.55 if not head else -.15)) - n * Vector((-1, 0, -.55 if not head else -.15)).dot(n)).normalized(); back = (back + n.cross(back) * r.gauss(0, .12)).normalized(); l = L * (.026 if head else .055) * r.uniform(.8, 1.2); c = tuple(q * r.uniform(.82, 1.18) for q in col(h)); w = l * .62; K = hd(h); e = Vector((.255 * L, .096 * L * (1 if h.y > 0 else -1), .598 * L))
        if (h - e).length < .027 * L: continue
        sideways = n.cross(back); fc = lambda u, v: (h + n * L * (.003 + .010 * math.sin(u * 2.2)) + back * l * u + sideways * w * (v - .5) * math.sin(math.pi * min(1, .18 + u * .85)) - n * (abs(v - .5) ** 2) * w * .5, lerp(c, tuple(q * .62 for q in c), .55 * math.exp(-((v - .5) / .12) ** 2) + .35 * S(.8, 1, u))); s.sheet(fc, 3, 2, LEAF, .85, K)
    for sd in (-1, 1):      # the folded wing: three rows, each lying over the next; and the tail
        for row, (n, l0, l1, z0) in enumerate(((7, .52, .36, .28), (7, .30, .22, .33), (8, .16, .13, .375))):
            for k in range(n): u0 = k / n; b = Vector((.13 - .19 * u0 - .02 * row, sd * (.212 - .030 * u0 + .012 * row - .004 * k), z0 + .055 * (1 - u0) - .012 * row + .012 * k)) * L; d = Vector((-1, -sd * .16, -.36 + .05 * u0)).normalized(); l = (l0 + (l1 - l0) * u0) * L; n_ = Vector((0, sd, .25)).normalized(); sw = d.cross(n_).normalized(); cc = lerp((.115, .085, .05), (.17, .125, .07), r.random()); s.sheet(lambda u, v: (b + d * l * u + sw * l * .115 * (v * 2 - 1) * math.sqrt(max(0, 1 - u ** 5)) * (.55 + .45 * S(0, .3, u)) * (1.0 + .6 * (row > 0)) - n_ * L * .02 * u * u, lerp(cc, (.26, .19, .10), .8 * S(.72, .95, v)) if abs(v - .5) > .04 else (.05, .035, .02)), 10, 8, MATTE, .7, 0)
    for k in range(9): a = (k - 4) * .045; b = Vector((-.33, .012 * (k - 4), .205 + .004 * (4 - abs(k - 4)))) * L; d = Vector((-1, a, -.30)).normalized(); s.sheet(lambda u, v: (b + d * L * .42 * u + Vector((0, 1, 0)) * L * .026 * (v * 2 - 1) * math.sqrt(max(0, 1 - u ** 7)) * (.6 + .4 * S(0, .2, u)), lerp((.12, .085, .05), (.06, .04, .025), S(.35, .0, abs(v - .5)))), 9, 4, MATTE, .7)
    Hk = HEAD + .98; s.lathe([(0, .024), (.022, .021), (.055, .010), (.082, .0012)], (0, 0, 0), (1, 0, 0), (.055, .042, .03), 14, WET, .35, Hk, Matrix.Translation(Vector((.318, 0, .578)) * L) @ Matrix.Rotation(.10, 4, 'Y') @ Matrix.Scale(L, 4))
    for sd in (-1, 1):
        s.ball((.257 * L, sd * .096 * L, .600 * L), (.023 * L, .018 * L, .023 * L), (.006, .004, .003), 18, 12, WET, .04, Hk); hip = Vector((.02, sd * .07, .20)) * L; kn = Vector((-.035, sd * .075, .115)) * L; ft = Vector((.03, sd * .075, .010)) * L; s.tube([hip, kn, ft], [.022 * L, .0085 * L, .0075 * L], (.12, .07, .045), 7, ro=.5)
        for a in (-.5, 0, .5, 3.14): s.tube([ft, ft + Vector((math.cos(a) * .06, math.sin(a) * .06, .004)) * L, ft + Vector((math.cos(a) * .10, math.sin(a) * .10, -.012)) * L], [.007 * L, .006 * L, .003 * L], (.12, .07, .045), 5, ro=.5)
    return s
def robin_wings(seed=1, L=.135):
    """A robin's wings held open, for the moments it is in the air: drawn over the folded ones, turning about the shoulder."""
    r = random.Random(seed); s = Skin()
    for sd, code in ((-1, 7), (1, 8)):
        for row, (n, l0, l1, back, z) in enumerate(((15, .34, .62, .0, 0), (13, .22, .30, .02, .008), (12, .13, .16, .03, .015))):
            for k in range(n):
                u = k / (n - 1); b = Vector((.10 - .10 * u * u - back, sd * (.05 + .62 * u ** .9), z)) * L; a = (.10 + 1.25 * u ** 1.6) * (1 if row == 0 else .8); d = Vector((-math.cos(a), sd * math.sin(a), 0)); l = (l0 + (l1 - l0) * math.sin(min(1, u * 1.15) * 1.57)) * L * r.uniform(.96, 1.04); sw = Vector((-d.y, d.x, 0)); c0 = lerp((.13, .095, .055), (.20, .145, .08), r.random()); w = L * (.052 if row == 0 else .048)
                s.sheet(lambda u_, v: (b + d * l * u_ + sw * w * (v * 2 - 1) * math.sqrt(max(0, 1 - u_ ** 6)) * (.5 + .5 * S(0, .25, u_)) + Vector((0, 0, L * (.03 * math.sin(u_ * 3) * (1 - abs(v - .5)) + .002 * k / n))), lerp(c0, (.30, .22, .12), .7 * S(.75, .96, v)) if abs(v - .5) > .05 else (.05, .035, .02)), 9, 5, LEAF, .75, code)
    return s
def nest(seed=1, R=.068, det=1.0):
    r = random.Random(seed); s = Skin()
    for k in range(int(1700 * det)):
        a = r.uniform(0, 6.283); q = r.random(); ring = R * (.62 + .42 * math.sin(q * 3.14)); z = (-.42 + .95 * q) * R * .95; l = r.uniform(.5, 1.5); P = []; w = r.uniform(.00022, .00062); c = r.choice(((.26, .17, .08), (.36, .26, .13), (.16, .10, .05), (.42, .34, .18), (.10, .13, .04))); ti = r.uniform(-.35, .35); o = r.uniform(-.10, .10) * R
        for i in range(6): b = a + (i / 5 - .5) * l; P.append((math.cos(b) * (ring + o + .05 * R * nz(b * 3, k)), math.sin(b) * (ring + o), z + ti * (i / 5 - .5) * R * .6 + .06 * R * nz(k, b * 2)))
        s.tube(P, w, c, 3, ro=.85)
    s.lathe([(-.24 * R, .02 * R), (-.22 * R, .42 * R), (-.02 * R, .64 * R), (.34 * R, .78 * R)], (0, 0, 0), (0, 0, 1), lambda p: lerp((.10, .07, .035), (.22, .16, .08), .5 + .5 * nz(p.x * 300, p.y * 300, p.z * 300)), 40, ro=.95)
    for k in range(5): a = k * 1.2566 + .3; q = .30 * R if k < 4 else 0; s.ball((math.cos(a) * q, math.sin(a) * q, -.02 * R + (.12 * R if k == 4 else 0)), (.0125, .0098, .0098), lambda p, k=k: (.20, .09, .05) if nz(p.x * 520, p.y * 520, p.z * 520 + k) > .34 else (.52, .74, .76), 26, 18, MATTE, .32, rot=Euler3(0, .2, a + .9))
    return s
