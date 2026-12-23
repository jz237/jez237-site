# blender -b --python hospital.py -- <out> <samples>    env PH, MODE=preview|bake
# A small county hospital on the mountain road, and the one room that is awake. Film (x, y, z) = Blender (x, z, -y), origin on the ground under the window.
import bpy, bmesh, math, os, sys, random, json
import numpy as np
from mathutils import Vector, Matrix
A = sys.argv[sys.argv.index('--') + 1:]; OUT, SPP = A[0], int(A[1]); PH = os.environ['PH']; MODE = os.environ.get('MODE', 'preview'); H = math.pi / 2; rnd = random.Random(2)
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'workshop.py')).read()
pre = src[src.index("def surface("):src.index("STAT = []")]; bri = src[src.index("def bring("):src.index("b, H = BY, math.pi / 2")]
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; col = sc.collection; TAU = math.tau; Y = lambda z: -z
pre = pre[:pre.index("BRICK = surface(")] + pre[pre.index("def boxobj("):]; exec(pre); STAT = []
def add(o): STAT.append(o); return o
exec(bri)
BRICK = surface('brick', 'red_brick_03', .62, (.62, .50, .46)); PL = surface('plaster', 'painted_plaster_wall', .45, (.86, .84, .74)); LOW = surface('lower', 'painted_plaster_wall', .45, (.36, .50, .46)); FL = surface('lino', 'smooth_concrete_floor', .35, (.50, .56, .50), .55); CONC = surface('conc', 'concrete_wall_003', .4, (.62, .60, .56)); ROOF = surface('roof', 'rusty_metal_02', .4, (.30, .30, .32))
WHITE = plain('white', (.80, .79, .74), .38); STEEL = plain('steel', (.62, .62, .62), .28, 1); DARK = plain('dark', (.05, .06, .065), .45); BLUE = plain('blueH', (.010, .045, .30), .35); SHEET = plain('sheet', (.80, .82, .84), .85); BLANK = plain('blanket', (.30, .44, .50), .95); PILL = plain('pillow', (.88, .88, .86), .9); GLASS = plain('nightglass', (.006, .008, .011), .05, 0); PAPER = plain('paper', (.82, .80, .74), .8); WOODD = plain('door', (.24, .13, .065), .42)
W_, WH, WY = 2.5, 1.55, 1.18; L = 11.0
# ---------- outside. A wall is brick courses round real openings, with lintels, sills, frames set back in the reveal
def wall(name, axis, at, span, h, holes, t=.30, mat=BRICK):
    us = sorted({-span / 2, span / 2, *[q for c, y, w, hh in holes for q in (c - w / 2, c + w / 2)]}); vs = sorted({0, h, *[q for c, y, w, hh in holes for q in (y, y + hh)]})
    for a, b in zip(us, us[1:]):
        run = None
        for c, d in zip(vs, vs[1:]):
            open_ = any(a >= cc - w / 2 - 1e-6 and b <= cc + w / 2 + 1e-6 and c >= y - 1e-6 and d <= y + hh + 1e-6 for cc, y, w, hh in holes)
            if open_:
                if run: emit(name, axis, at, a, b, *run, t, mat); run = None
            else: run = (run[0], d) if run else (c, d)
        if run: emit(name, axis, at, a, b, *run, t, mat)
def emit(name, axis, at, a, b, c, d, t, mat):
    if axis == 'x': add(boxobj(name, t, b - a, d - c, (at[0] + t / 2, at[1] - (a + b) / 2, (c + d) / 2), mat, 0))
    else: add(boxobj(name, b - a, t, d - c, (at[0] + (a + b) / 2, at[1], (c + d) / 2), mat, 0))
def window(x, y, z, w, h, axis='x', lit=False, bars=1): # sash window in its reveal; film z
    def bx(du, dv, dw, sw, sh, sd, m, b=.004): add(boxobj('fr', *((sd, sw, sh) if axis == 'x' else (sw, sd, sh)), ((x + dw, Y(z + du), y + dv) if axis == 'x' else (x + du, Y(z + dw), y + dv)), m, b))
    f = .06
    for s in (-1, 1): bx(s * (w / 2 - f / 2), h / 2, .12, f, h, .07, WHITE)
    bx(0, f / 2, .12, w, f, .07, WHITE); bx(0, h - f / 2, .12, w, f, .07, WHITE); [bx(-w / 2 + w * (i + 1) / (bars + 1), h / 2, .125, .045, h, .055, WHITE) for i in range(bars)]
    bx(0, -.045, .02, w + .22, .09, .30, CONC, .008); bx(0, h + .10, .10, w + .30, .20, .26, CONC, .006)
    if not lit: bx(0, h * .5, .12, w, .05, .06, WHITE); bx(0, h / 2, .145, w - .04, h - .04, .01, GLASS, 0)
front = [(0, WY, W_, WH), (-4.1, WY, 1.15, 1.5), (4.55, WY, 1.15, 1.5), (2.75, 0, 1.25, 2.25), (-4.1, 4.35, 1.15, 1.5), (-1.4, 4.35, 1.15, 1.5), (1.4, 4.35, 1.15, 1.5), (4.1, 4.35, 1.15, 1.5)]
wall('bricks', 'x', (0, 0, 0), L, 7.0, front); window(0, WY, 0, W_, WH, lit=True, bars=0)
for c, y, w, h in front[1:]:
    if y: window(0, y, c, w, h)
side = [(q, y, 1.15, 1.5) for q in (-2.7, 0, 2.7) for y in (WY, 4.35)]
for s in (-1, 1):
    wall('bricks', 'y', (4.75, Y(s * (L / 2 - .15)), 0), 9.2, 7.0, side)
    for c, y, w, h in side: window(4.75 + c, y, s * (L / 2 + .0), w, h, 'y') if s > 0 else window(4.75 + c, y, s * L / 2, w, h, 'y')
wall('bricks', 'x', (9.2, 0, 0), L, 7.0, [])
add(boxobj('plinth', .10, L + .1, .42, (-.03, 0, .21), CONC, .01)); add(boxobj('band', .10, L + .1, .16, (-.02, 0, 3.72), CONC, .01)); add(boxobj('cornice', .30, L + .5, .22, (-.05, 0, 7.02), CONC, .02)); add(boxobj('roofp', 9.9, L + .5, .10, (4.65, 0, 7.16), ROOF, .01)); add(boxobj('para', .20, L + .5, .55, (-.06, 0, 7.4), BRICK, .01)); add(boxobj('cope', .30, L + .6, .09, (-.06, 0, 7.72), CONC, .01)); [add(boxobj('stack', .8, .8, 1.5, (5.5, Y(z), 7.8), BRICK, .01)) for z in (-3, 2.4)]
def pipe(pts, r, m):
    cu = bpy.data.curves.new('p', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 5; s = cu.splines.new('POLY'); s.points.add(len(pts) - 1)
    for p, q in zip(s.points, pts): p.co = (*q, 1)
    o = bpy.data.objects.new('p', cu); col.objects.link(o); bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o); q = bpy.data.objects.new('pipe', me); col.objects.link(q); me.materials.clear(); me.materials.append(m); me.uv_layers.new(name='UVMap') if not me.uv_layers else None; me.uv_layers[0].name = 'UVMap'
    for f in me.polygons: f.use_smooth = True
    return add(q)
pipe([(-.09, Y(-2.6), 6.9), (-.09, Y(-2.6), .3), (-.22, Y(-2.6), .12)], .045, DARK); [add(boxobj('clip', .05, .13, .035, (-.06, Y(-2.6), h), DARK, .003)) for h in (1.2, 2.8, 4.4, 6.0)]
# the door, its step, canopy and lamp; the sign by the road
add(boxobj('door', .06, 1.12, 2.12, (.16, Y(2.75), 1.08), WOODD, .006)); [add(boxobj('panel', .03, .40, .72, (.125, Y(2.75 + s * .26), z), WOODD, .012)) for s in (-1, 1) for z in (.55, 1.55)]; add(boxobj('step', 1.5, 2.2, .14, (-.75, Y(2.75), .07), CONC, .015)); add(boxobj('step2', .5, 2.6, .07, (-1.7, Y(2.75), .035), CONC, .012)); add(boxobj('canopy', 1.35, 2.1, .12, (-.62, Y(2.75), 2.72), WHITE, .01)); [pipe([(-1.2, Y(2.75 + s * .95), 2.66), (-.02, Y(2.75 + s * .95), 3.35)], .014, DARK) for s in (-1, 1)]
add(boxobj('signb', .07, 1.05, 1.05, (-4.3, Y(-5.4), 2.45), BLUE, .012)); [add(boxobj('signH', .085, .15, .72, (-4.3, Y(-5.4 + s * .235), 2.45), WHITE, .004)) for s in (-1, 1)]; add(boxobj('signH', .085, .42, .15, (-4.3, Y(-5.4), 2.45), WHITE, .004)); [pipe([(-4.3, Y(-5.4 + s * .42), 0), (-4.3, Y(-5.4 + s * .42), 2.0)], .032, DARK) for s in (-1, 1)]
# ---------- the room: 4.3 deep, 5.6 wide
R0, R1, Z0, Z1, RH = .30, 4.6, -2.85, 2.75, 2.75
def panel(n, w, d, h, at, m): return add(boxobj(n, w, d, h, at, m, 0))
panel('floor', R1 - R0, Z1 - Z0, .04, ((R0 + R1) / 2, Y((Z0 + Z1) / 2), .02), FL); panel('ceil', R1 - R0, Z1 - Z0, .06, ((R0 + R1) / 2, Y((Z0 + Z1) / 2), RH + .03), PL)
for m, a, b in ((LOW, 0, 1.05), (PL, 1.05, RH)):
    panel('wb', .06, Z1 - Z0, b - a, (R1 + .03, Y((Z0 + Z1) / 2), (a + b) / 2), m)
    for z in (Z0, Z1): panel('ws', R1 - R0, .06, b - a, ((R0 + R1) / 2, Y(z), (a + b) / 2), m)
add(boxobj('rail', .035, Z1 - Z0, .09, (R1 - .01, Y((Z0 + Z1) / 2), 1.05), WHITE, .006)); add(boxobj('skirt', .02, Z1 - Z0, .12, (R1 - .01, Y((Z0 + Z1) / 2), .10), WHITE, .004)); add(boxobj('board', .28, W_ + .1, .035, (.42, 0, WY - .02), WHITE, .008))
# door to the corridor, ajar, light behind it
add(boxobj('rdoor', .05, .95, 2.08, (R1 - .06, Y(-2.0), 1.06), WHITE, .006)); add(boxobj('jamb', .06, 1.12, .07, (R1 - .02, Y(-2.0), 2.16), WHITE, .004))
# the bed: head at the left as we look in
BZ, BX_ = -.55, 2.28
def tube(pts, r=.016, m=None): return pipe([(x, Y(z), y) for x, y, z in pts], r, m or STEEL)
for x in (BX_ - .46, BX_ + .46): tube([(x, .52, BZ - 1.0), (x, .52, BZ + 1.06)], .022); tube([(x, .06, BZ - .92), (x, 1.12, BZ - 1.0)], .018); tube([(x, .06, BZ + 1.0), (x, .92, BZ + 1.06)], .018)
for z, h in ((BZ - 1.0, 1.12), (BZ + 1.06, .92)): tube([(BX_ - .46, h, z), (BX_ + .46, h, z)], .018); add(boxobj('end', .84, .018, .34, (BX_, Y(z), h - .24), WHITE, .008))
for x in (BX_ - .5,): tube([(x, .84, BZ + .10), (x, .84, BZ + .85)], .012); [tube([(x, .54, BZ + q), (x, .84, BZ + q)], .008) for q in (.10, .35, .60, .85)]
for x in (-.44, .44):
    for z in (-.9, 1.0): bpy.ops.mesh.primitive_torus_add(major_radius=.05, minor_radius=.016, location=(BX_ + x, Y(BZ + z), .066), rotation=(0, H, 0)); o = bpy.context.object; o.data.materials.append(DARK); o.data.uv_layers.active.name = 'UVMap'; add(o)
def soft(name, w, d, h, at, m, rot=0, puff=.5, seed=0): # cushions and mattresses: a box that has been slept on
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.subdivide_edges(bm, edges=bm.edges, cuts=22, use_grid_fill=True); r = random.Random(seed); ph = [r.random() * 6 for _ in range(6)]
    for v in bm.verts:
        x, y, z = v.co * 2; ed = max(abs(x), abs(y)); k = 1 - puff * max(0, ed - .55) ** 2 * 2.2; v.co = Vector((x * w / 2 * (1 - .04 * abs(z) * puff), y * d / 2 * (1 - .04 * abs(z) * puff), z * h / 2 * k + .012 * puff * (math.sin(x * 7 + ph[0]) * math.sin(y * 5 + ph[1]) + .6 * math.sin(x * 13 + y * 9 + ph[2]))))
    uv = bm.loops.layers.uv.new('UVMap'); [setattr(l[uv], 'uv', (l.vert.co.x + .5, l.vert.co.y + .5)) for f in bm.faces for l in f.loops]; bm.transform(Matrix.Translation(at) @ Matrix.Rotation(rot, 4, 'X')); me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name, me); col.objects.link(o); me.materials.append(m); [setattr(f, 'use_smooth', True) for f in me.polygons]; return add(o)
soft('matt', .90, 1.30, .17, (BX_, Y(BZ + .38), .625), SHEET, 0, .35, 1); soft('mattb', .90, .84, .16, (BX_, Y(BZ - .60), .84), SHEET, -.88, .35, 2); soft('pillow', .62, .42, .17, (BX_ + .02, Y(BZ - .71), 1.10), PILL, -1.0, .9, 3)
# blanket over her legs, falling at the side, with folds
bm = bmesh.new(); nx, nz = 90, 90; vs = {}; uvl = bm.loops.layers.uv.new('UVMap')
for i in range(nx + 1):
    for j in range(nz + 1):
        u, v = i / nx * 2 - 1, j / nz; z = BZ - .22 + v * 1.26; s = u * .78; leg = lambda c: math.exp(-((u * .78 - c) / .115) ** 2); top = .735 + (.135 * (leg(-.10) + leg(.10)) * (1 - .55 * v) + .055 * math.exp(-((v - .93) / .06) ** 2) * (leg(-.1) + leg(.1)) * 1.5) * min(1, v * 6 + .3); fold = .010 * math.sin(v * 17 + u * 4 + 1.3 * math.sin(u * 5)) + .006 * math.sin(v * 41 + u * 11)
        if abs(s) < .46: x, y = s, top + fold
        else: dr = abs(s) - .46; x = math.copysign(.465 + .02 * min(dr * 8, 1) + .016 * math.sin(v * 26 + 2) * min(dr * 5, 1), s); y = top - dr * (.98) + fold
        vs[i, j] = bm.verts.new((BX_ + x, Y(z), y))
for i in range(nx):
    for j in range(nz):
        f = bm.faces.new((vs[i, j], vs[i + 1, j], vs[i + 1, j + 1], vs[i, j + 1])); f.smooth = True
        for l, (a, b) in zip(f.loops, ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))): l[uvl].uv = (a / nx, b / nz)
bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new('blanket'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('blanket', me); col.objects.link(o); me.materials.append(BLANK); add(o)
# what is in the room
bring('painted_wooden_nightstand', (3.55, Y(-1.55), .04), -H, size=.68); bring('GreenChair_01', (3.75, Y(1.55), .04), -H + .5); bring('ceramic_vase_01', (3.52, Y(-1.42), .72), .3, size=.24); bring('book_encyclopedia_set_01', (3.6, Y(-1.75), .72), .2, size=.20)
for x in range(0): pass
tube([(3.0, .07, -1.95), (3.0, 1.95, -1.95)], .011); tube([(2.86, 1.93, -1.95), (3.14, 1.93, -1.95)], .008); [tube([(3.0, .07, -1.95), (3.0 + math.cos(a) * .24, .045, -1.95 + math.sin(a) * .24)], .010) for a in [k * TAU / 5 for k in range(5)]]; soft('bag', .11, .05, .20, (2.88, Y(-1.95), 1.80), SHEET, 0, .9, 7); tube([(2.88, 1.70, -1.95), (2.86, 1.3, -1.86), (2.72, 1.08, -1.5), (2.52, 1.0, -1.0)], .0028, SHEET)
add(boxobj('head', .10, 1.7, .22, (R1 - .05, Y(-.2), 1.62), WHITE, .01)); [add(boxobj('sock', .02, .09, .09, (R1 - .105, Y(-.2 + q), 1.62), DARK, .003)) for q in (-.5, -.34, .3, .46)]
for z, y, w, h in ((.95, 1.75, .42, .32), (1.55, 1.80, .30, .40)): add(boxobj('frame', .025, w + .05, h + .05, (R1 - .015, Y(z), y), WOODD, .004)); add(boxobj('pic', .012, w, h, (R1 - .032, Y(z), y), PAPER, 0))
# curtains, drawn back
CUR = plain('curtain', (.62, .55, .38), .95)
for s in (-1, 1):
    bm = bmesh.new(); uvl = bm.loops.layers.uv.new('UVMap'); n, k = 110, 30; q = {}
    for i in range(n + 1):
        for j in range(k + 1): u, v = i / n, j / k; q[i, j] = bm.verts.new((.40 + .045 * math.sin(u * 46 + .6 * math.sin(v * 3)) * (.6 + .4 * v), Y(s * (W_ / 2 + .10 - u * (.36 + .05 * math.sin(v * 3)))), 2.62 - v * 1.75))
    for i in range(n):
        for j in range(k):
            f = bm.faces.new((q[i, j], q[i + 1, j], q[i + 1, j + 1], q[i, j + 1])); f.smooth = True
            for l, (a, b) in zip(f.loops, ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))): l[uvl].uv = (a / n, b / k)
    me = bpy.data.meshes.new('curtain'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('curtain', me); col.objects.link(o); me.materials.append(CUR); add(o)
tube([(.40, 2.63, -1.7), (.40, 2.63, 1.7)], .012)
print('STATIC', len(STAT), sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in STAT))
# ---------- light: a lamp over the bed head, a bedside lamp, the corridor through the glass of the door; outside, one lamp over the entrance
def area(at, to, sx, sy, p, c): q = bpy.data.lights.new('a', 'AREA'); q.shape = 'RECTANGLE'; q.size, q.size_y, q.energy, q.color = sx, sy, p, c; o = bpy.data.objects.new('a', q); o.location = at; o.rotation_euler = (Vector(to) - Vector(at)).to_track_quat('-Z', 'Y').to_euler(); col.objects.link(o)
area((R1 - .12, Y(-.2), 1.78), (2.6, Y(-.2), 2.7), 1.5, .10, 34, (1, .80, .56)); area((2.4, Y(.2), RH - .02), (2.4, Y(.2), 0), 1.3, .5, 16, (1, .84, .64)); area((R1 - .10, Y(-2.0), 1.5), (2.2, Y(-1.0), .8), .5, 1.2, 5, (1, .88, .70))
pl = bpy.data.lights.new('p', 'POINT'); pl.energy = 9; pl.color = (1, .70, .40); pl.shadow_soft_size = .07; o = bpy.data.objects.new('p', pl); o.location = (3.5, Y(-1.78), 1.12); col.objects.link(o); pe = bpy.data.lights.new('p', 'POINT'); pe.energy = 16; pe.color = (1, .72, .44); pe.shadow_soft_size = .06; o = bpy.data.objects.new('p', pe); o.location = (-.55, Y(2.75), 2.55); col.objects.link(o)
bpy.ops.mesh.primitive_plane_add(size=26, location=(-6, 0, 0)); GR = bpy.context.object; GR.data.materials.append(plain('ground', (.12, .095, .07), .95))
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.0, .0, .0, 1); pr = bpy.context.preferences.addons['cycles'].preferences; cy = sc.cycles; sc.render.engine = 'CYCLES'; pr.compute_device_type = 'HIP'; pr.get_devices(); [setattr(d, 'use', d.type == 'HIP') for d in pr.devices]; cy.device = 'GPU'
cy.samples = SPP; cy.use_denoising = True; cy.max_bounces = 12; cy.diffuse_bounces = 7; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; cy.sample_clamp_indirect = 8; bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'hospital.blend'))
for i in range(7): add(boxobj('slab', .78, 1.18, .06, (-2.45 - i * .82, Y(2.75 + .05 * math.sin(i * 2)), .012), CONC, .012))
if MODE == 'preview':
    cd = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', cd); col.objects.link(cam); sc.camera = cam; cd.sensor_fit = 'VERTICAL'; sc.render.resolution_x, sc.render.resolution_y = 1600, 900
    for n, p, t, f in (('room', (-2.3, Y(-.1), 1.95), (2.2, Y(0), 1.35), 30), ('out', (-9, Y(-7.5), 3.4), (1, Y(-.5), 3.0), 42)): cam.location = p; cam.rotation_euler = (Vector(t) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); cd.angle_y = math.radians(f); w.node_tree.nodes['Background'].inputs[0].default_value = (.012, .018, .030, 1) if n == 'out' else (0, 0, 0, 1); sc.view_settings.exposure = .6 if n == 'out' else 0; sc.render.filepath = os.path.join(OUT, f'hos_{n}.png'); bpy.ops.render.render(write_still=True)
    print('DONE')
else:
    cut = src[src.index("    def join(L, name):"):src.index("    def on(l, d):")]; G0 = {'in': [o for o in STAT if sum((o.matrix_world @ Vector(c)).x for c in o.bound_box) / 8 > .20 and o.name.split('.')[0] not in ('bricks', 'roofp', 'stack', 'fr') and max((o.matrix_world @ Vector(c)).z for c in o.bound_box) < 3.0]}; G0['out'] = [o for o in STAT if o not in G0['in']] + [GR]; G = G0; RES = {'in': 2048, 'out': 1024}; blob = bytearray(); man = {'mats': [], 'mesh': {}}; mats = {}
    class _L: hide_render = False
    lo = DOOR = _L(); exec('if 1:\n' + cut); cy.use_denoising = False
    for g, o in G.items(): a = bake(o, RES[g], 'DI', 'all'); np.save(os.path.join(OUT, f'lm_{g}.npy'), a.astype(np.float32)); print('BAKED', g, float(a.mean()), float(np.percentile(a, 99.5)))
    cy.use_denoising = True; cy.samples = 512; cd = bpy.data.cameras.new('p'); cam = bpy.data.objects.new('p', cd); col.objects.link(cam); sc.camera = cam; cd.type = 'PANO'
    try: cd.panorama_type = 'EQUIRECTANGULAR'
    except Exception: cd.cycles.panorama_type = 'EQUIRECTANGULAR'
    cam.location = (1.9, Y(.35), 1.5); cam.rotation_euler = (H, 0, 0); sc.render.resolution_x, sc.render.resolution_y = 1024, 512; sc.render.image_settings.file_format = 'OPEN_EXR'; sc.render.image_settings.color_depth = '32'; sc.view_settings.view_transform = 'Raw'; sc.view_settings.look = 'None'; sc.render.filepath = os.path.join(OUT, 'probe_ward.exr'); bpy.ops.render.render(write_still=True); im = bpy.data.images.load(sc.render.filepath); im.colorspace_settings.name = 'Non-Color'; a = np.empty(1024 * 512 * 4, np.float32); im.pixels.foreach_get(a); np.save(os.path.join(OUT, 'probe_ward.npy'), a.reshape(512, 1024, 4)[::-1, :, :3])
    geo = src[src.index("    # geometry\n"):]; exec('if 1:\n' + geo.replace("'workshop.bin'", "'hospital.bin'").replace("'workshop.json'", "'hospital.json'"))
