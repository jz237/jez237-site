# blender -b --python street.py -- <out> <samples>    env PH, MODE=preview|bake, ONLY=h0,h1..
# Five ordinary houses and their front yards, at night, porch lamp on. Local film axes: x across, y up, +z toward the street, front wall at z=0. Blender = (x, -z, y).
import bpy, bmesh, math, os, sys, random, json
import numpy as np
from mathutils import Vector, Matrix
A = sys.argv[sys.argv.index('--') + 1:]; OUT, SPP = A[0], int(A[1]); PH = os.environ['PH']; MODE = os.environ.get('MODE', 'preview'); H = math.pi / 2; TAU = math.tau; rnd = random.Random(2); Y = lambda z: -z; os.makedirs(OUT, exist_ok=True)
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'workshop.py')).read()
pre = src[src.index("def surface("):src.index("STAT = []")]; bri = src[src.index("def bring("):src.index("b, H = BY, math.pi / 2")]
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; col = sc.collection
pre = pre[:pre.index("BRICK = surface(")] + pre[pre.index("def boxobj("):]; exec(pre); STAT = []
def add(o): STAT.append(o); return o
exec(bri)
BRICK = surface('brick', 'red_brick_03', .62, (.60, .48, .44)); ROOF = surface('roof', 'roof_09', .55, (.50, .50, .54)); DECK = surface('deck', 'wood_floor_deck', .5, (.52, .47, .42)); CONC = surface('conc', 'concrete_wall_003', .4, (.62, .60, .56)); GRASS = surface('lawn', 'leafy_grass', .42, (.62, .74, .50))
SIDE = plain('siding', (.62, .62, .60), .55); TRIM = plain('trim', (.78, .77, .73), .42); DARK = plain('dark', (.035, .038, .042), .45); SHUT = plain('shutter', (.05, .07, .09), .5); DOORP = plain('doorpaint', (.24, .05, .035), .38); METAL = plain('metal', (.55, .55, .54), .32, 1); NIGHT = plain('nightglass', (.006, .008, .011), .05)
def glow(name, c, k):
    m = plain(name, (.02, .02, .02), .3); b = m.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value = (*c, 1); b.inputs['Emission Strength'].default_value = k; return m
LIT = glow('litglass', (1, .66, .34), 5.0); LAMP = glow('lampglass', (1, .72, .42), 40.0)
P3 = lambda x, y, z: Vector((x, -z, y))
def box(n, w, h, d, x, y, z, m, b=.006): return add(boxobj(n, w, d, h, (x, -z, y), m, b))
def mesh(name, bm, m, smooth=False):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name, me); col.objects.link(o); me.materials.append(m); [setattr(f, 'use_smooth', smooth) for f in me.polygons]; return add(o)
def beam(p, q, w, h, m, up=(0, 1, 0), b=.004): # a length of timber from p to q, film coordinates
    p, q = P3(*p), P3(*q); d = q - p; L = d.length; d.normalize(); u = P3(*up); s = d.cross(u).normalized(); u = s.cross(d); o = boxobj('beam', w, L, h, (0, 0, 0), m, b); o.data.transform(Matrix(((s.x, d.x, u.x, 0), (s.y, d.y, u.y, 0), (s.z, d.z, u.z, 0), (0, 0, 0, 1)))); o.location = (p + q) / 2; return add(o)
def pipe(pts, r, m):
    cu = bpy.data.curves.new('p', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 3; s = cu.splines.new('POLY'); s.points.add(len(pts) - 1)
    for p, q in zip(s.points, pts): p.co = (*P3(*q), 1)
    o = bpy.data.objects.new('p', cu); col.objects.link(o); bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o); q = bpy.data.objects.new('pipe', me); col.objects.link(q); me.materials.clear(); me.materials.append(m); me.uv_layers.new(name='UVMap') if not me.uv_layers else None; me.uv_layers[0].name = 'UVMap'
    for f in me.polygons: f.use_smooth = True
    return add(q)
def courses(name, o, du, dv, V, step, lift, m, clip, jog=0): # overlapping boards or shingles: clip(v) -> [(u0, u1)]
    o, du, dv = P3(*o), P3(*du).normalized(), P3(*dv).normalized(); n = du.cross(dv).normalized(); bm = bmesh.new(); uvl = bm.loops.layers.uv.new('UVMap'); k = 0; r = random.Random(7)
    while k * step < V - .01:
        v0, v1 = k * step, min((k + 1) * step, V)
        for a, b in clip((v0 + v1) / 2):
            if b - a < .02: continue
            cuts = [a]
            if jog:
                x = a + r.random() * jog
                while x < b - .05: cuts.append(x); x += jog * (.8 + .4 * r.random())
            cuts.append(b)
            for c, d in zip(cuts, cuts[1:]):
                l = lift * (1 if not jog else .75 + .5 * r.random()); g = .004 if jog and d < b else 0; q = [(c, v0, l), (d - g, v0, l), (d - g, v1, .002), (c, v1, .002)]; low = [(c, v0, 0), (d - g, v0, 0)]; vs = [bm.verts.new(o + du * u + dv * v + n * w) for u, v, w in q]; ls = [bm.verts.new(o + du * u + dv * v + n * w) for u, v, w in low]
                for f, uv in ((bm.faces.new(vs), [(u, v) for u, v, _ in q]), (bm.faces.new((ls[0], ls[1], vs[1], vs[0])), [(c, v0), (d, v0), (d, v0 + .02), (c, v0 + .02)])):
                    for lp, t in zip(f.loops, uv): lp[uvl].uv = t
        k += 1
    return mesh(name, bm, m)
def minus(rng, holes): # an interval with bites taken out
    out = [rng]
    for a, b in holes: out = [q for x, y in out for q in ((x, min(y, a)), (max(x, b), y)) if q[1] - q[0] > .01]
    return out
WN = 0
def window(face, u, y, w=1.0, h=1.45, lit=False, shut=False, bars=(1, 1)):
    """face = (origin, across, out): a sash window with its casing, sill, head and glass"""
    global WN; WN += 1; o, a, n = face; at = lambda du, dy, dn: tuple(o[i] + a[i] * (u + du) + n[i] * dn + (dy if i == 1 else 0) for i in range(3)); ax = abs(a[0]) > .5
    def bx(du, dy, dn, sw, sh, sd, m, b=.005): x, y_, z = at(du, dy, dn); box('w', sw if ax else sd, sh, sd if ax else sw, x, y_, z, m, b)
    c = .11
    for s in (-1, 1): bx(s * (w / 2 + c / 2), y + h / 2, .025, c, h + .02, .05, TRIM); bx(s * (w / 2 - .025), y + h / 2, -.02, .05, h, .06, TRIM)
    bx(0, y + h + .08, .03, w + 2 * c + .06, .16, .065, TRIM); bx(0, y + h + .175, .05, w + 2 * c + .12, .035, .11, TRIM); bx(0, y - .03, .05, w + 2 * c + .08, .055, .13, TRIM); bx(0, y - .12, .02, w + 2 * c - .04, .12, .04, TRIM)
    bx(0, y + .03, -.02, w - .1, .06, .06, TRIM); bx(0, y + h - .025, -.02, w - .1, .05, .06, TRIM); bx(0, y + h * .5, -.012, w - .1, .055, .05, TRIM)
    for i in range(bars[0]): bx(-w / 2 + w * (i + 1) / (bars[0] + 1), y + h / 2, -.022, .022, h - .1, .03, TRIM, .002)
    for i in range(bars[1]): bx(0, y + h * (.25 + .5 * i), -.022, w - .1, .022, .03, TRIM, .002)
    bm = bmesh.new(); uvl = bm.loops.layers.uv.new('UVMap'); q = [(-w / 2, y), (w / 2, y), (w / 2, y + h), (-w / 2, y + h)]; vs = [bm.verts.new(P3(*at(p, r, -.045))) for p, r in q]; f = bm.faces.new(vs)
    for lp, (p, r) in zip(f.loops, q): lp[uvl].uv = (p + 10 * WN, r - y - h / 2)
    f.normal_update()
    if f.normal.dot(P3(*n)) < 0: f.normal_flip()
    mesh('glass', bm, LIT if lit else NIGHT)
    if shut:
        for s in (-1, 1):
            bx(s * (w / 2 + c + .24), y + h / 2, .03, .42, h + .04, .035, SHUT)
            for i in range(14): bx(s * (w / 2 + c + .24), y + .10 + (h - .2) * i / 13, .052, .33, .05, .012, SHUT, .003)
    return (u - w / 2 - c * .4, u + w / 2 + c * .4, y - .1, y + h + .1)
def volume(x0, x1, z0, z1, y0, h, ridge, rh, F=(), LFT=(), R=(), B=(), gut=True, base=True, e=.137, over=.42):
    """a gabled box in clapboard. F, LFT, R: windows as (u, y, lit, shutters[, w, h, bars]) on the front, left and right walls; ('hole', a, b, y0, y1) leaves a gap"""
    cx, cz = (x0 + x1) / 2, (z0 + z1) / 2; w, d = x1 - x0, z1 - z0; faces = {'F': (((cx, 0, z1), (1, 0, 0), (0, 0, 1)), w, F, ridge == 'z'), 'B': (((cx, 0, z0), (-1, 0, 0), (0, 0, -1)), w, B, ridge == 'z'), 'L': (((x0, 0, cz), (0, 0, 1), (-1, 0, 0)), d, LFT, ridge == 'x'), 'R': (((x1, 0, cz), (0, 0, -1), (1, 0, 0)), d, R, ridge == 'x')}
    for k, (f, W, wins, gable) in faces.items():
        holes = []; wins = [(q[0], q[1] - cx, q[2] - cx, *q[3:]) if q[0] == 'hole' else (q[0] - cx, *q[1:]) for q in wins] if k == 'F' else wins
        for q in wins: holes.append(q[1:] if q[0] == 'hole' else window(f, q[0], q[1], lit=q[2], shut=q[3], **dict(zip(('w', 'h', 'bars'), q[4:]))))
        top = h + (rh if gable else 0)
        def clip(v, W=W, holes=holes, gable=gable):
            half = W / 2 if v < h or not gable else W / 2 * (1 - (v - h) / rh); return minus((-half, half), [(a, b) for a, b, c, d_ in holes if c < v + y0 < d_])
        o, a, n = f; courses('sid', (o[0], y0, o[2]), a, (0, 1, 0), top, e, .015, SIDE, clip)
        # sheathing behind the boards, so no light leaks
        bm = bmesh.new(); bm.loops.layers.uv.new('UVMap'); 
        for a_, b_, c_, d_ in cells(W, top if not gable else h, [(p, q, r - y0, s - y0) for p, q, r, s in holes]): quad(bm, [(o[0] + a[0] * u - n[0] * .012, y0 + v, o[2] + a[2] * u - n[2] * .012) for u, v in ((a_, c_), (b_, c_), (b_, d_), (a_, d_))])
        if gable: bm.faces.new([bm.verts.new(P3(o[0] + a[0] * u - n[0] * .012, y0 + v, o[2] + a[2] * u - n[2] * .012)) for u, v in ((-W / 2, h), (W / 2, h), (0, h + rh))])
        mesh('sheath', bm, SIDE)
    for x in (x0, x1):
        for z in (z0, z1): box('corner', .13, h, .13, x, y0 + h / 2, z, TRIM)
    if base: box('found', w - .04, y0 + .3, d - .04, cx, y0 / 2 - .15, cz, BRICK, 0); box('water', w + .07, .13, d + .07, cx, y0 - .02, cz, TRIM, .01)
    # roof: two slopes of shingle on a deck, fascia, gutter, downpipe, ridge cap
    run = (w if ridge == 'z' else d) / 2; L_ = (d if ridge == 'z' else w) + 2 * .32; sl = math.hypot(run, rh); s_, c_ = rh / sl, run / sl; tot = sl + over
    for sd in (-1, 1):
        ex, ey = sd * (run + over * c_), h - over * s_ + y0 + .10
        if ridge == 'z': o = (cx + ex, ey, cz + (L_ / 2 if sd > 0 else -L_ / 2)); du = (0, 0, -1 if sd > 0 else 1); dv = (-sd * c_, s_, 0)
        else: o = (cx + (-L_ / 2 if sd > 0 else L_ / 2), ey, cz + ex); du = (1 if sd > 0 else -1, 0, 0); dv = (0, s_, -sd * c_)
        courses('shin', o, du, dv, tot, .185, .016, ROOF, lambda v: [(0, L_)], .33)
        n_ = P3(*du).cross(P3(*dv)).normalized(); O = P3(*o); a, b = P3(*du), P3(*dv)
        for off, m, fl in ((-.02, ROOF, 0), (-.16, TRIM, 1)):
            bm = bmesh.new(); bm.loops.layers.uv.new('UVMap'); q = [bm.verts.new(O + a * u + b * v + n_ * off) for u, v in ((0, 0), (L_, 0), (L_, tot), (0, tot))]; bm.faces.new(q[::-1] if fl else q); mesh('deckr', bm, m)
        film = lambda p: (p.x, p.z, -p.y)
        for u in (.02, L_ - .02): beam(film(O + a * u - n_ * .09), film(O + a * u + b * tot - n_ * .09), .045, .19, TRIM, up=film(n_))
        beam(film(O + b * .01 - n_ * .09), film(O + a * L_ + b * .01 - n_ * .09), .045, .19, TRIM, up=film(n_))
        if gut:
            g = O - b * .06 - n_ * .02; p, q = film(g), film(g + a * L_); beam(p, q, .115, .095, TRIM); e_ = q if (sd > 0) == (ridge == 'z') else p; wx = cx + sd * (w / 2 + .05) if ridge == 'z' else (x1 if e_[0] > cx else x0) + (.05 if e_[0] > cx else -.05) * 0 - .06 * (1 if e_[0] > cx else -1); wz = (z1 - .10) if ridge == 'z' else cz + sd * (d / 2 + .05); pipe([(e_[0] if ridge == 'z' else wx, e_[1], wz if ridge == 'z' else e_[2]), (e_[0] if ridge == 'z' else wx, e_[1] - .12, wz if ridge == 'z' else e_[2]), (wx, y0 + h - .55, wz), (wx, .25, wz), (wx + (sd * .22 if ridge == 'z' else 0), .10, wz + (0 if ridge == 'z' else sd * .22))], .036, TRIM)
    r = y0 + h + rh + .115; beam((cx, r - .02, z0 - .29), (cx, r - .02, z1 + .29), .20, .03, ROOF) if ridge == 'z' else beam((x0 - .29, r - .02, cz), (x1 + .29, r - .02, cz), .20, .03, ROOF)
def quad(bm, pts):
    f = bm.faces.new([bm.verts.new(P3(*p)) for p in pts]); return f
def cells(W, Hh, holes):
    us = sorted({-W / 2, W / 2, *[max(-W / 2, min(W / 2, q)) for a, b, c, d in holes for q in (a, b)]}); vs = sorted({0, Hh, *[max(0, min(Hh, q)) for a, b, c, d in holes for q in (c, d)]})
    return [(a, b, c, d) for a, b in zip(us, us[1:]) for c, d in zip(vs, vs[1:]) if not any(p - 1e-5 <= a and b <= q + 1e-5 and r - 1e-5 <= c and d <= s + 1e-5 for p, q, r, s in holes)]
def door(x, y0, z, w=.95, h=2.08):
    for s in (-1, 1): box('dj', .12, h + .04, .07, x + s * (w / 2 + .06), y0 + h / 2, z + .02, TRIM)
    box('dh', w + .34, .18, .09, x, y0 + h + .11, z + .03, TRIM); box('door', w, h, .05, x, y0 + h / 2, z + .005, DOORP); 
    for s in (-1, 1):
        for y, hh in ((.42, .52), (1.02, .42)): box('pn', .33, hh, .03, x + s * .215, y0 + y, z + .028, DOORP, .012)
    global WN; WN += 1; bm = bmesh.new(); uvl = bm.loops.layers.uv.new('UVMap'); q = [(-.33, 1.35), (.33, 1.35), (.33, 1.92), (-.33, 1.92)]; f = bm.faces.new([bm.verts.new(P3(x + a, y0 + b, z + .034)) for a, b in q])
    for lp, (a, b) in zip(f.loops, q): lp[uvl].uv = (a + 10 * WN, b - 1.63)
    mesh('dglass', bm, LIT); [box('dm', .02, .57, .02, x + a, y0 + 1.635, z + .04, DOORP, .002) for a in (-.11, .11)]; box('dm', .66, .02, .02, x, y0 + 1.635, z + .04, DOORP, .002); bpy.ops.mesh.primitive_uv_sphere_add(radius=.034, segments=16, ring_count=10, location=P3(x + w / 2 - .08, y0 + 1.0, z + .07)); o = bpy.context.object; o.data.materials.append(METAL); o.data.uv_layers.active.name = 'UVMap'; add(o)
    box('sill', w + .2, .05, .22, x, y0 + .02, z + .08, CONC); box('mat', .72, .018, .45, x, y0 + .035, z + .42, DARK)
def lantern(x, y, z):
    box('lb', .10, .20, .03, x, y, z + .015, DARK); pipe([(x, y + .06, z + .02), (x, y + .09, z + .09), (x, y + .05, z + .13)], .009, DARK); box('lc', .15, .03, .15, x, y + .06, z + .13, DARK); box('lg', .085, .17, .085, x, y - .045, z + .13, LAMP, .01); [box('lf', .012, .19, .012, x + a * .055, y - .04, z + .13 + b * .055, DARK, .002) for a in (-1, 1) for b in (-1, 1)]; box('ld', .13, .02, .13, x, y - .14, z + .13, DARK)
    l = bpy.data.lights.new('p', 'POINT'); l.energy = 26; l.color = (1, .70, .40); l.shadow_soft_size = .05; o = bpy.data.objects.new('p', l); o.location = P3(x, y - .06, z + .32); col.objects.link(o); LIGHTS.append(o)
def porch(x0, x1, d, y0, h, posts, steps, rail=True, roof='shed', post=.15):
    n = int((x1 - x0) / .14)
    for i in range(n): box('plankd', (x1 - x0) / n - .006, .035, d, x0 + (i + .5) * (x1 - x0) / n, y0 - .018, d / 2, DECK, .003)
    box('pb', x1 - x0 + .04, .20, .05, (x0 + x1) / 2, y0 - .13, d, TRIM); [box('pb', .05, .20, d, x, y0 - .13, d / 2, TRIM) for x in (x0, x1)]; m = int((x1 - x0) / .16); [box('lat', .055, y0 - .24, .02, x0 + (i + .5) * (x1 - x0) / m, (y0 - .24) / 2, d - .03, TRIM, .002) for i in range(m)]; m2 = int(d / .16); [box('lat', .02, y0 - .24, .055, x, (y0 - .24) / 2, (i + .5) * d / m2, TRIM, .002) for i in range(m2) for x in (x0 + .03, x1 - .03)]; box('under', x1 - x0 - .3, .02, d - .3, (x0 + x1) / 2, y0 - .10, d / 2, DARK, 0)
    for x in posts: box('post', post, h + .02, post, x, y0 + h / 2, d - .13, TRIM, .012); box('cap', post + .09, .09, post + .09, x, y0 + h - .10, d - .13, TRIM, .01); box('foot', post + .07, .16, post + .07, x, y0 + .08, d - .13, TRIM, .008)
    box('plate', x1 - x0, .24, .16, (x0 + x1) / 2, y0 + h + .06, d - .13, TRIM); [box('plate', .14, .24, d - .1, x, y0 + h + .06, d / 2, TRIM) for x in (x0 + .08, x1 - .08)]; box('soff', x1 - x0, .03, d, (x0 + x1) / 2, y0 + h + .19, d / 2, TRIM, 0)
    if roof == 'shed':
        rise = .62; sl = math.hypot(d + .35, rise); courses('shin', (x0 - .2, y0 + h + .22, d + .35), (1, 0, 0), (0, rise / sl, -(d + .35) / sl), sl, .185, .016, ROOF, lambda v: [(0, x1 - x0 + .4)], .33); beam((x0 - .2, y0 + h + .16, d + .33), (x1 + .2, y0 + h + .16, d + .33), .05, .17, TRIM); beam((x0 - .2, y0 + h + .20, d + .41), (x1 + .2, y0 + h + .20, d + .41), .115, .09, TRIM)
        for x in (x0 - .19, x1 + .19):
            bm = bmesh.new(); bm.loops.layers.uv.new('UVMap'); q = [(x, y0 + h + .10, d + .34), (x, y0 + h + .10, 0), (x, y0 + h + .17 + rise, 0), (x, y0 + h + .17, d + .34)]; quad(bm, q if x < 0 else q[::-1]); mesh('cheek', bm, SIDE); beam((x, y0 + h + .17, d + .33), (x, y0 + h + .17 + rise, .02), .045, .15, TRIM)
    elif roof == 'gable':
        rh = 1.0; w = x1 - x0 + .5; sl = math.hypot(w / 2, rh); cx = (x0 + x1) / 2
        for s in (-1, 1): courses('shin', (cx + s * w / 2, y0 + h + .2, d + .35 if s > 0 else 0), (0, 0, -1 if s > 0 else 1), (-s * w / 2 / sl, rh / sl, 0), sl, .185, .016, ROOF, lambda v: [(0, d + .35)], .33); beam((cx + s * w / 2, y0 + h + .15, d + .33), (cx, y0 + h + rh + .15, d + .33), .05, .19, TRIM)
        bm = bmesh.new(); bm.loops.layers.uv.new('UVMap'); bm.faces.new([bm.verts.new(P3(*p)) for p in ((cx - w / 2, y0 + h + .16, d + .1), (cx + w / 2, y0 + h + .16, d + .1), (cx, y0 + h + rh + .14, d + .1))]); mesh('ped', bm, SIDE)
    sx, sw = steps
    if rail:
        ps = sorted([x0 + .08, *posts, x1 - .08])
        for a, b in zip(ps, ps[1:]):
            for u, v in minus((a, b), [(sx - sw / 2, sx + sw / 2)]):
                if v - u < .3: continue
                box('rl', v - u, .05, .075, (u + v) / 2, y0 + .90, d - .13, TRIM); box('rl', v - u, .045, .05, (u + v) / 2, y0 + .12, d - .13, TRIM); k = int((v - u) / .125); [box('bal', .034, .74, .034, u + (i + .5) * (v - u) / k, y0 + .51, d - .13, TRIM, .004) for i in range(k)]
        for x in (x0 + .08, x1 - .08):
            box('rl', .075, .05, d - .3, x, y0 + .90, d / 2, TRIM); box('rl', .05, .045, d - .3, x, y0 + .12, d / 2, TRIM); k = int((d - .3) / .125); [box('bal', .034, .74, .034, x, y0 + .51, .15 + (i + .5) * (d - .3) / k, TRIM, .004) for i in range(k)]
    k = max(2, round(y0 / .17)); [box('step', sw, .05, .31, sx, y0 - (i + 1) * y0 / k + .0, d + .15 + i * .28, DECK, .008) for i in range(k - 1)]; [box('riser', sw - .04, y0 / k, .025, sx, y0 - (i + .5) * y0 / k, d + .01 + i * .28, TRIM, .003) for i in range(k)]
    for s in (-1, 1): beam((sx + s * (sw / 2 + .03), y0 - .02, d + .02), (sx + s * (sw / 2 + .03), .06, d + .28 * k), .05, .20, TRIM); box('nwl', .09, 1.0, .09, sx + s * (sw / 2 + .03), .5, d + .28 * k, TRIM, .01); beam((sx + s * (sw / 2 + .03), y0 + .90, d - .13), (sx + s * (sw / 2 + .03), .94, d + .28 * k), .05, .06, TRIM)
def garage(x0, x1, z, y0=.12): # an up-and-over door in panels
    w = x1 - x0; cx = (x0 + x1) / 2
    for i in range(4):
        box('gd', w, .515, .05, cx, y0 + .26 + i * .525, z - .02, TRIM, .008)
        for j in range(4): box('gp', w / 4 - .16, .33, .03, x0 + (j + .5) * w / 4, y0 + .26 + i * .525, z + .012, TRIM, .016)
    for s in (-1, 1): box('gj', .13, 2.25, .08, cx + s * (w / 2 + .06), y0 + 1.1, z + .02, TRIM)
    box('gh', w + .3, .30, .09, cx, y0 + 2.30, z + .03, TRIM); box('gb', w + .1, 2.5, .04, cx, y0 + 1.2, z - .07, TRIM, 0)
def chimney(x, z, y0, y1): box('chim', .62, y1 - y0, .5, x, (y0 + y1) / 2, z, BRICK, .008); box('ccap', .74, .10, .62, x, y1 + .04, z, CONC, .012); box('pot', .2, .3, .2, x, y1 + .22, z, BRICK, .03)
def yard(path=None, drive=None, y=.0): # the plot: grass with a crown, a walk, a drive
    bm = bmesh.new(); uvl = bm.loops.layers.uv.new('UVMap'); nx, nz = 80, 70; g = {}; x0, x1, z0, z1 = -10.6, 10.6, -13.0, 9.2; r = random.Random(3); ph = [r.random() * 6 for _ in range(4)]
    for i in range(nx + 1):
        for j in range(nz + 1): x, z = x0 + (x1 - x0) * i / nx, z0 + (z1 - z0) * j / nz; e = min(1, (z1 - z) / 1.2); g[i, j] = bm.verts.new(P3(x, -.02 + e * (.05 + .035 * math.sin(x * .8 + ph[0]) * math.sin(z * .7 + ph[1]) + .015 * math.sin(x * 3 + ph[2]) * math.sin(z * 2.7 + ph[3])), z))
    for i in range(nx):
        for j in range(nz):
            f = bm.faces.new((g[i, j], g[i, j + 1], g[i + 1, j + 1], g[i + 1, j])); f.smooth = True
            for lp in f.loops: c = lp.vert.co; lp[uvl].uv = (c.x, c.y)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); o = mesh('lawn', bm, GRASS, True)
    if path is not None:
        x, za = path; n = int((9.1 - za) / .92); [box('slab', 1.12, .07, .88, x, .022, za + .46 + i * .92, CONC, .015) for i in range(n)]
    if drive: a, b, za = drive; n = 3; [box('drv', b - a, .07, (9.1 - za) / n - .02, (a + b) / 2, .026, za + (i + .5) * (9.1 - za) / n, CONC, .015) for i in range(n)]
def bin_(x, z, c=DARK): box('bin', .52, .82, .56, x, .55, z, c, .03); box('lid', .56, .06, .62, x, .98, z, c, .02); pipe([(x - .24, .98, z - .32), (x + .24, .98, z - .32)], .015, c); box('hdl', .30, .03, .03, x, 1.0, z + .33, c, .01); [pipe([(x + s * .24, .16, z - .27), (x + s * .27, .16, z - .27)], .10, DARK) for s in (-1, 1)]
def mailbox(x, z):
    box('mp', .09, 1.15, .09, x, .57, z, TRIM); box('mb', .19, .15, .46, x, 1.18, z, METAL, .02); bpy.ops.mesh.primitive_cylinder_add(radius=.095, depth=.46, vertices=28, location=P3(x, 1.255, z), rotation=(H, 0, 0)); o = bpy.context.object; o.data.materials.append(METAL); o.data.uv_layers.active.name = 'UVMap'; add(o); box('flag', .012, .16, .035, x + .11, 1.33, z - .08, DOORP, .002)
def fence(x0, x1, z, h=.95):
    n = int((x1 - x0) / .115)
    for i in range(n):
        x = x0 + (i + .5) * (x1 - x0) / n; box('pk', .075, h, .018, x, h / 2 + .06, z + .03, TRIM, .004)
    [box('fr', x1 - x0, .07, .035, (x0 + x1) / 2, y, z, TRIM, .004) for y in (.28, .78)]; [box('fp', .10, h + .12, .10, x0 + (x1 - x0) * i / 4, (h + .12) / 2, z - .03, TRIM, .01) for i in range(5)]
def bring_(n, x, y, z, rot, **k):
    c = len(STAT); bring(n, P3(x, y, z), rot, **k); return STAT[c:]

def h0(): # two storeys, gable to the street, porch right across
    yard((0, 2.9)); volume(-4.1, 4.1, -9.0, 0, .55, 5.5, 'z', 2.7, F=[(-2.35, 1.35, True, False), (2.35, 1.35, False, False), ('hole', -.6, .6, .5, 2.8), (-2.35, 4.15, False, True), (0, 4.15, True, False, .8, 1.3, (1, 1)), (2.35, 4.15, False, True), (0, 7.0, False, False, .6, .75, (1, 1))], LFT=[(-1.5, 1.35, False, False), (2.2, 1.35, True, False), (0, 4.15, False, False)], R=[(-2.2, 1.35, False, False), (1.5, 1.35, True, False), (0, 4.15, False, False)])
    door(0, .55, 0); lantern(.86, 2.25, .02); porch(-4.0, 4.0, 2.1, .55, 2.45, [-3.85, -1.05, 1.05, 3.85], (0, 1.5)); chimney(2.6, -5, 6, 9.0); mailbox(1.3, 8.6); bring_('Rockingchair_01', -2.6, .55, 1.0, .5); bring_('potted_plant_04', 1.45, .55, .35, 0); bin_(4.9, -1.4)
def h1(): # a bungalow, ridge along the street, half porch under a gable, one dormer
    yard((-1.6, 2.9), (4.0, 7.0, -3)); volume(-4.9, 3.6, -8.4, 0, .45, 2.75, 'x', 2.6, F=[(-3.9, 1.25, False, True), (1.7, 1.15, True, False, 2.0, 1.45, (2, 0)), ('hole', -2.15, -1.05, .4, 2.65)], LFT=[(1.8, 1.25, False, False), (-1.8, 1.25, True, False)], R=[(-1.8, 1.25, False, False)]); volume(-.9, 1.1, -3.7, -1.15, 3.95, 1.05, 'z', .85, F=[(.1, 4.05, True, False, .75, .85, (1, 0))], gut=False, base=False, over=.22)
    door(-1.6, .45, 0); lantern(-.85, 2.12, .02); porch(-3.0, -.2, 1.9, .45, 2.35, [-2.85, -.35], (-1.6, 1.3), roof='gable', post=.22); chimney(-3.6, -4.2, 3.2, 7.0); mailbox(-.4, 8.6); bring_('planter_box_01', 1.7, .06, .42, 0); fence(-10.2, -5.4, -.6); bring_('metal_trash_can', 4.35, .10, -.9, .3); box('step', 2.6, .1, 1.2, 5.4, .06, -2.4, CONC)
def h2(): # colonial with a garage: ridge along the street, shutters, a small portico
    yard((-1.4, 1.9), (4.75, 8.35, .1)); volume(-5.2, 2.4, -8.6, 0, .40, 5.5, 'x', 2.4, F=[(-3.7, 1.15, True, True), (.9, 1.15, True, True), ('hole', -2.0, -.8, .35, 2.6), (-3.7, 3.95, False, True), (-1.4, 3.95, False, True), (.9, 3.95, True, True)], LFT=[(-2, 1.15, False, False), (2, 1.15, False, False), (0, 3.95, True, False)], R=[(2, 3.95, False, False)]); volume(4.1 - .35, 9.35, -7.2, .10, .12, 2.75, 'z', 1.9, F=[('hole', 4.69, 8.41, 0, 2.5)], base=False); volume(2.4, 3.75, -5.6, -.9, .30, 2.4, 'x', .9, F=[], gut=False)
    door(-1.4, .40, 0); lantern(-.62, 2.1, .02); lantern(6.55, 2.72, .12); porch(-2.5, -.3, 1.3, .40, 2.45, [-2.35, -.45], (-1.4, 1.4), rail=False, roof='gable'); garage(4.75, 8.35, .12); chimney(-4.7, -4.3, 5.6, 9.2); mailbox(3.9, 8.6); bring_('potted_plant_04', -2.1, .40, .5, 1); bin_(3.1, .1); bin_(3.1, -.75, SHUT)
def h3(): # L plan: a gabled wing forward, the porch tucked in its elbow
    yard((1.2, 1.0), None); volume(-5.0, 4.6, -9.5, -2.6, .50, 2.85, 'x', 2.5, F=[(3.35, 1.3, True, False), ('hole', .4, 1.6, .45, 2.7)], R=[(-1.4, 1.3, True, False), (1.6, 1.3, False, False)], LFT=[(0, 1.3, False, False)]); volume(-5.0, -.6, -3.2, 0, .50, 2.85, 'z', 2.0, F=[(-2.8, 1.2, True, True, 1.7, 1.5, (2, 1))], LFT=[(0, 1.3, False, False)])
    global OFF; n = len(STAT); door(1.0, .50, 0); lantern(1.85, 2.2, .02); porch(-.55, 4.5, 2.2, .50, 2.35, [1.95, 4.35], (1.0, 1.4)); [setattr(o, 'location', o.location + Vector((0, 2.6, 0))) for o in STAT[n:]]; LIGHTS[-1].location.y += 2.6
    chimney(3.6, -7.2, 3.3, 7.0); mailbox(2.5, 8.6); bring_('painted_wooden_bench', 3.3, .50, -1.9, 0); fence(-10.2, -5.3, -.4); bring_('planter_box_01', -2.8, .06, .45, 0); bin_(5.3, -3.6)
def h4(): # narrow and tall, nobody up
    yard((-2.2, 2.4), (3.4, 6.2, -2)); volume(-3.5, 2.9, -10.0, 0, .55, 5.6, 'z', 3.0, F=[(1.3, 1.35, False, False, 1.5, 1.5, (2, 1)), ('hole', -1.85, -.65, .5, 2.8), (-1.55, 4.15, False, True), (1.3, 4.15, False, True), (-.3, 7.2, False, False, .55, .8, (1, 1))], LFT=[(0, 1.35, False, False), (2, 4.15, True, False)], R=[(0, 1.35, False, False), (-2, 4.15, False, False)])
    door(-1.25, .55, 0); lantern(-.42, 2.25, .02); porch(-3.4, -.1, 1.7, .55, 2.4, [-3.25, -.25], (-2.2, 1.3)); chimney(2.2, -6, 6.4, 9.6); mailbox(-1.0, 8.6); bring_('garden_hose_wall_mounted_01', 2.3, 1.0, .02, 0); bin_(3.6, -.8); fence(6.4, 10.3, -1.0)
HEDGE = plain('hedge', (.03, .07, .025), .8); PAVE = surface('pave', 'concrete_pavers', .5, (.80, .81, .82)); COLD = (.86, .94, 1)
def pane(x0, x1, y0, y1, z, lit=True): # one sheet of glass with a room behind
    global WN; WN += 1; bm = bmesh.new(); uvl = bm.loops.layers.uv.new('UVMap'); q = [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]; f = bm.faces.new([bm.verts.new(P3(a, b, z)) for a, b in q])
    for lp, (a, b) in zip(f.loops, q): lp[uvl].uv = (a - (x0 + x1) / 2 + 10 * WN, b - (y0 + y1) / 2)
    mesh('glass', bm, LIT if lit else NIGHT)
def c0(): # twelve metres of a city that works: three bays, four floors, everything lit, nobody in
    LIT.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value = (*COLD, 1); LAMP.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value = (*COLD, 1); G = 3.7; F_ = 3.05; D = 1.45
    box('pavers', 12, .12, 7.4, 0, .06, 1.9, PAVE, 0); box('back', 12, 13.4, 5, 0, 6.7, -D - 2.62, TRIM, 0)
    for k in range(4): y = G + k * F_; box('slabe', 11.985, .30, D + .30, 0, y - .15, -D / 2 + .05, TRIM, .012); box('drip', 11.985, .03, .03, 0, y - .30, .17, METAL, .004)
    box('para', 11.985, .95, .28, 0, G + 3 * F_ + .45, .06, TRIM, .012); box('cope', 11.985, .05, .36, 0, G + 3 * F_ + .95, .06, METAL, .006)
    for i in range(4):
        x = -6 + i * 4
        if i < 3:
            for k in range(3): # a balcony: fin, glass wall, rail, a chair that has never been moved
                y = G + k * F_; cx = x + 2
                pane(x + .22, x + 3.78, y + .02, y + 2.62, -D + .02); [box('mul', .05, 2.62, .08, x + q, y + 1.31, -D + .06, METAL, .006) for q in (.2, 1.4, 2.6, 3.8)]; box('hd', 3.7, .12, .10, cx, y + 2.68, -D + .06, METAL, .006); box('sl', 3.7, .05, .10, cx, y + .03, -D + .06, METAL, .004)
                box('hr', 3.72, .045, .06, cx, y + 1.05, .10, METAL, .008); box('br', 3.72, .03, .03, cx, y + .08, .10, METAL, .004); [box('bar', .014, .95, .014, x + .14 + j * .124, y + .56, .10, METAL, 0) for j in range(31)]
                box('ch', .52, .05, .52, x + 1.1, y + .42, -.62, TRIM, .02); box('chb', .52, .50, .05, x + 1.1, y + .68, -.88, TRIM, .02); [box('cl', .03, .42, .03, x + 1.1 + a * .22, y + .21, -.62 + b * .22, METAL, .003) for a in (-1, 1) for b in (-1, 1)]; box('pl', .34, .42, .34, x + 3.2, y + .21, -.45, DARK, .02); hedge(x + 3.2, y + .42, -.45, .17, .55, .17, 400)
            pane(x + .30, x + 3.70, .20, 3.18, -D - .02); [box('mul', .06, 3.2, .10, x + q, 1.72, -D + .03, METAL, .006) for q in (.27, 1.42, 2.58, 3.73)]; box('hd', 3.6, .16, .12, x + 2, 3.28, -D + .03, METAL, .006); box('dl', .025, 1.2, .05, x + 1.56, 1.35, -D + .10, METAL, .005); box('strip', 3.2, .025, .07, x + 2, G - .315, -.45, LAMP, 0); box('plt', 2.6, .46, .62, x + 2, .35, 1.75, TRIM, .02); hedge(x + 2, .58, 1.75, 1.24, .42, .25, 5200)
        for k in range(3): box('fin', .26, F_ - .3, D + .22, x + (.13 if i == 0 else -.13 if i == 3 else 0), G + k * F_ + F_ / 2 - .15, -D / 2 + .05, TRIM, .012)
        if 0 < i < 3 or i in (0, 3): box('col', .42, G - .3, .42, x + (.21 if i == 0 else -.21 if i == 3 else 0), (G - .3) / 2, -.05, TRIM, .02)
    for x in (-3, 3): box('bch', 1.7, .06, .46, x, .52, .75, TRIM, .02); [box('bl', .06, .40, .42, x + a * .7, .30, .75, METAL, .008) for a in (-1, 1)]
def hedge(cx, cy, cz, hx, hy, hz, n): # clipped leaves on a clipped shape
    bm = bmesh.new(); bm.loops.layers.uv.new('UVMap'); r = random.Random(int(cx * 91 + cy * 17 + n)); S = hx * hz * 4 + 2 * hy * (hx + hz) * 2
    for i in range(n):
        f = r.random() * S; a, b = r.uniform(-1, 1), r.uniform(-1, 1)
        if f < hx * hz * 4: p, m = (a * hx, hy * 1.0, b * hz), (0, 1, 0)
        elif f < hx * hz * 4 + 4 * hx * hy: s_ = r.choice((-1, 1)); p, m = (a * hx, (b + 1) / 2 * hy, s_ * hz), (0, 0, s_)
        else: s_ = r.choice((-1, 1)); p, m = (s_ * hx, (b + 1) / 2 * hy, a * hz), (s_, 0, 0)
        c = P3(cx + p[0], cy + p[1], cz + p[2]) + Vector((r.gauss(0, .012), r.gauss(0, .012), r.gauss(0, .012))); nn = (P3(*m) + Vector((r.gauss(0, .55), r.gauss(0, .55), r.gauss(0, .55)))).normalized(); t = nn.orthogonal().normalized(); t.rotate(Matrix.Rotation(r.random() * 6.28, 3, nn)); q = nn.cross(t); L = r.uniform(.028, .050); W = L * .55; bm.faces.new([bm.verts.new(c + t * a_ * L + q * b_ * W + nn * z_ * L * .25) for a_, b_, z_ in ((-1, 0, 0), (0, -1, 1), (1, 0, 0), (0, 1, 1))])
    box('hcore', hx * 1.9, hy * .97, hz * 1.9, cx, cy + hy / 2 - .02, cz, HEDGE, .02); mesh('leaves', bm, HEDGE)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; BG = w.node_tree.nodes['Background'].inputs; pr = bpy.context.preferences.addons['cycles'].preferences; cy = sc.cycles; sc.render.engine = 'CYCLES'; pr.compute_device_type = 'HIP'; pr.get_devices(); [setattr(d, 'use', d.type == 'HIP') for d in pr.devices]; cy.device = 'GPU'
cy.samples = SPP; cy.use_denoising = True; cy.max_bounces = 8; cy.diffuse_bounces = 5; cy.sample_clamp_indirect = 6; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
ALL = dict(h0=h0, h1=h1, h2=h2, h3=h3, h4=h4, c0=c0); ONLY = os.environ.get('ONLY', 'h0,h1,h2,h3,h4').split(','); LIGHTS = []
if MODE == 'preview':
    cd = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', cd); col.objects.link(cam); sc.camera = cam; cd.sensor_fit = 'VERTICAL'; sc.render.resolution_x, sc.render.resolution_y = 1200, 760
    for n in ONLY:
        for o in STAT + LIGHTS: bpy.data.objects.remove(o)
        STAT.clear(); LIGHTS.clear(); WN = 0; ALL[n](); print('HOUSE', n, len(STAT), sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in STAT)); 
        for k, (e, c, p, f) in dict(day=(1.0, (.55, .65, .85), (9.5, 3.2, 14.5), 40), night=(.012, (.5, .65, 1), (6, 1.7, 11.5), 46)).items(): BG[0].default_value = (*c, 1); BG[1].default_value = e; cam.location = P3(*p); cam.rotation_euler = (P3(0, 2.9 if n[0] == 'h' else 4.6, -1) - cam.location).to_track_quat('-Z', 'Y').to_euler(); cd.angle_y = math.radians(f); sc.view_settings.exposure = 0 if k == 'day' else 1.2; sc.render.filepath = os.path.join(OUT, f'{n}_{k}.png'); bpy.ops.render.render(write_still=True)
    print('DONE')
else:
    cut = src[src.index("    def join(L, name):"):src.index("    def on(l, d):")]; blob = bytearray(); man = {'mats': [], 'mesh': {}}; mats = {}; RES = 1536; cy.use_denoising = False; OUTG = {}
    for n in ONLY:
        [setattr(o, 'hide_render', True) for o in LIGHTS]; WN = 0; STAT.clear(); LIGHTS.clear(); ALL[n](); G = {n: list(STAT)}; exec('if 1:\n' + cut); o = G[n]
        for l in list(OUTG.values()): l.hide_render = True
        BG[1].default_value = 0; a = bake(o, RES, 'DI', 'lamp'); np.save(os.path.join(OUT, f'lm_{n}_lamp.npy'), a.astype(np.float32)); m0 = float(a.mean())
        [setattr(q, 'hide_render', True) for q in LIGHTS]; e = [(m, m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength']) for m in (LIT, LAMP)]; k = [q.default_value for _, q in e]; [setattr(q, 'default_value', 0) for _, q in e]; BG[0].default_value = (1, 1, 1, 1); BG[1].default_value = 1; a = bake(o, RES, 'DI', 'sky'); np.save(os.path.join(OUT, f'lm_{n}_sky.npy'), a.astype(np.float32)); [setattr(q, 'default_value', v) for (_, q), v in zip(e, k)]; OUTG[n] = o; print('BAKED', n, m0, float(a.mean()), float(np.percentile(a, 99)))
    G = OUTG; geo = src[src.index("    # geometry\n"):]; exec('if 1:\n' + geo.replace("'workshop.bin'", "'street.bin'").replace("'workshop.json'", "'street.json'"))
