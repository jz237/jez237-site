# blender -b --python engine.py -- <out dir> [samples]
# The engine on the bench, modeled part by part. Same 19 parts, same origins and same order as src/garage.js parts(),
# so the assembly, the spinning and the arms keep working. Blender x = film x, z = up, -y = toward the camera.
import bpy, bmesh, math, sys, os
from mathutils import Vector, Matrix
A = sys.argv[sys.argv.index('--') + 1:]; OUT = A[0]; SPP = int(A[1]) if len(A) > 1 else 256
os.makedirs(OUT, exist_ok=True); TAU = math.tau; Q = float(os.environ.get('Q', 1)); SG = lambda n, lo=12: n if n < 9 else max(lo, int(n * Q))
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; col = sc.collection

# ---------- materials: worn, handled, polished where hands and rags go
def metal(name, base, dark, rough=(.14, .42), brushed=0.0, tint=(.30, .12, .05)):
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree.nodes; l = m.node_tree.links; b = n['Principled BSDF']
    b.inputs['Metallic'].default_value = 1
    tc = n.new('ShaderNodeTexCoord'); geo = n.new('ShaderNodeNewGeometry')
    big = n.new('ShaderNodeTexNoise'); big.inputs['Scale'].default_value = 5; big.inputs['Detail'].default_value = 8; big.inputs['Roughness'].default_value = .62
    fine = n.new('ShaderNodeTexNoise'); fine.inputs['Scale'].default_value = 70; fine.inputs['Detail'].default_value = 6
    mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1, 1, 60) if brushed else (1, 1, 1)
    scr = n.new('ShaderNodeTexNoise'); scr.inputs['Scale'].default_value = 9 if brushed else 240; scr.inputs['Detail'].default_value = 4
    for q in (big, fine): l.new(tc.outputs['Object'], q.inputs['Vector'])
    l.new(tc.outputs['Object'], mp.inputs['Vector']); l.new(mp.outputs['Vector'], scr.inputs['Vector'])
    ao = n.new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value = .035; ao.samples = 12
    inv = n.new('ShaderNodeMath'); inv.operation = 'SUBTRACT'; inv.inputs[0].default_value = 1; l.new(ao.outputs['AO'], inv.inputs[1])
    # tarnish gathers in corners, and in clouds over the open faces
    cl = n.new('ShaderNodeMapRange'); cl.inputs['From Min'].default_value = .47; cl.inputs['From Max'].default_value = .74; l.new(big.outputs['Fac'], cl.inputs['Value'])
    add = n.new('ShaderNodeMath'); add.operation = 'MULTIPLY_ADD'; add.inputs[1].default_value = 1.7; add.use_clamp = True; l.new(inv.outputs[0], add.inputs[0]); l.new(cl.outputs[0], add.inputs[2])
    mix = n.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.inputs['A'].default_value = (*base, 1); mix.inputs['B'].default_value = (*dark, 1); l.new(add.outputs[0], mix.inputs['Factor'])
    # bright worn edges
    bv = n.new('ShaderNodeBevel'); bv.samples = 6; bv.inputs['Radius'].default_value = .004
    dt = n.new('ShaderNodeVectorMath'); dt.operation = 'DOT_PRODUCT'; l.new(bv.outputs['Normal'], dt.inputs[0]); l.new(geo.outputs['Normal'], dt.inputs[1])
    ed = n.new('ShaderNodeMapRange'); ed.inputs['From Min'].default_value = .995; ed.inputs['From Max'].default_value = .90; l.new(dt.outputs['Value'], ed.inputs['Value'])
    mx2 = n.new('ShaderNodeMix'); mx2.data_type = 'RGBA'; mx2.inputs['B'].default_value = (min(base[0] * 1.08, 1), min(base[1] * 1.12, 1), min(base[2] * 1.25, 1), 1); l.new(mix.outputs['Result'], mx2.inputs['A']); l.new(ed.outputs[0], mx2.inputs['Factor']); l.new(mx2.outputs['Result'], b.inputs['Base Color'])
    rr = n.new('ShaderNodeMapRange'); rr.inputs['To Min'].default_value = rough[0]; rr.inputs['To Max'].default_value = rough[1]; l.new(add.outputs[0], rr.inputs['Value'])
    r2 = n.new('ShaderNodeMath'); r2.operation = 'MULTIPLY_ADD'; r2.inputs[1].default_value = .16; l.new(fine.outputs['Fac'], r2.inputs[0]); l.new(rr.outputs[0], r2.inputs[2]); l.new(r2.outputs[0], b.inputs['Roughness'])
    bm = n.new('ShaderNodeBump'); bm.inputs['Strength'].default_value = .10 if brushed else .05; bm.inputs['Distance'].default_value = .002; l.new(scr.outputs['Fac'], bm.inputs['Height']); l.new(bv.outputs['Normal'], bm.inputs['Normal']); l.new(bm.outputs['Normal'], b.inputs['Normal']); return m
BRASS = metal('brass', (.86, .58, .23), (.20, .105, .040)); STEEL = metal('steel', (.60, .60, .60), (.13, .115, .10), (.16, .44), 1); COPPER = metal('copper', (.88, .40, .23), (.17, .070, .045))
def simple(name, **k):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    for q, v in k.items(): b.inputs[q.replace('_', ' ')].default_value = v
    return m
GLASS = simple('glass', Base_Color=(.97, .985, .98, 1), Roughness=.015, Transmission_Weight=1.0, IOR=1.47)
CORE = simple('core', Base_Color=(.9, .7, .4, 1), Emission_Color=(1, .60, .26, 1), Emission_Strength=3.2)
def walnut():
    m = simple('walnut', Roughness=.34, Coat_Weight=.55, Coat_Roughness=.10); n = m.node_tree.nodes; l = m.node_tree.links; b = n['Principled BSDF']
    tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (2.2, 17, 6); w = n.new('ShaderNodeTexNoise'); w.inputs['Scale'].default_value = 2.6; w.inputs['Detail'].default_value = 10; w.inputs['Distortion'].default_value = 1.2
    r = n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .34; r.color_ramp.elements[0].color = (.018, .007, .003, 1); r.color_ramp.elements[1].position = .70; r.color_ramp.elements[1].color = (.155, .062, .024, 1)
    l.new(tc.outputs['Object'], mp.inputs['Vector']); l.new(mp.outputs['Vector'], w.inputs['Vector']); l.new(w.outputs['Fac'], r.inputs['Fac']); l.new(r.outputs['Color'], b.inputs['Base Color']); bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .12; bp.inputs['Distance'].default_value = .002; l.new(w.outputs['Fac'], bp.inputs['Height']); l.new(bp.outputs['Normal'], b.inputs['Normal']); return m
WALNUT = walnut(); RUBY = simple('ruby', Base_Color=(.55, .010, .035, 1), Roughness=.05, Transmission_Weight=.6, IOR=1.76, Coat_Weight=1.0); BLACK = simple('enamel', Base_Color=(.012, .012, .014, 1), Roughness=.22, Coat_Weight=.5)

# ---------- geometry helpers. Every hard edge gets a real rounded bevel.
def obj(name, bm, mat, bevel=.0022, seg=3, smooth=True, angle=.52):
    seg = seg if Q > .6 else 1
    me = bpy.data.meshes.new(name); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name, me); col.objects.link(o); me.materials.append(mat)
    for p in me.polygons: p.use_smooth = smooth
    if bevel: b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = seg; b.limit_method = 'ANGLE'; b.angle_limit = angle; b.harden_normals = True
    return o
def lathe(name, prof, mat, seg=128, bevel=.0022, M=None):
    bm = bmesh.new(); v = [bm.verts.new((r, 0, z)) for r, z in prof]; e = [bm.edges.new(q) for q in zip(v, v[1:])]
    bmesh.ops.spin(bm, geom=v + e, cent=(0, 0, 0), axis=(0, 0, 1), angle=TAU, steps=SG(seg), use_merge=True); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    if M: bm.transform(M)
    return obj(name, bm, mat, bevel)
def cyl(name, r, h, mat, at=(0, 0, 0), axis='z', seg=48, bevel=.0018, r2=None):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=SG(seg, 10), radius1=r, radius2=r if r2 is None else r2, depth=h); R = {'z': Matrix(), 'x': Matrix.Rotation(math.pi / 2, 4, 'Y'), 'y': Matrix.Rotation(math.pi / 2, 4, 'X')}[axis]; bm.transform(Matrix.Translation(at) @ R); return obj(name, bm, mat, bevel)
def torus(name, R, r, mat, M=Matrix(), a=160, b=24):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=SG(a, 24), minor_segments=SG(b, 6)); o = bpy.context.object; o.name = name; o.data.transform(M); o.data.materials.append(mat)
    for p in o.data.polygons: p.use_smooth = True
    return o
def screw(at, r, h=.010, axis='z', a=0., mat=None):
    """Cheese-head screw with a slot that was really cut, and a washer under it."""
    bm = bmesh.new(); n = SG(40, 12) // 2 * 2; w = r * .17; d = h * .45; rim = [(math.cos(i / n * TAU) * r, math.sin(i / n * TAU) * r) for i in range(n)]
    top = [[], []]
    for s in (-1, 1): # two half-heads either side of the slot
        pts = [(s * w, -math.sqrt(r * r - w * w))] + sorted([p for p in rim if p[0] * s > w * 1.05], key=lambda p: p[1]) + [(s * w, math.sqrt(r * r - w * w))]
        lo = [bm.verts.new((x, y, h - d)) for x, y in pts]; hi = [bm.verts.new((x, y, h)) for x, y in pts]; bm.faces.new(hi); [bm.faces.new((lo[i], lo[i + 1], hi[i + 1], hi[i])) for i in range(len(pts) - 1)]; bm.faces.new((lo[-1], lo[0], hi[0], hi[-1]))
    bmesh.ops.create_cone(bm, cap_ends=True, segments=n, radius1=r, radius2=r, depth=h - d, matrix=Matrix.Translation((0, 0, (h - d) / 2))); bmesh.ops.create_cone(bm, cap_ends=True, segments=n, radius1=r * 1.45, radius2=r * 1.45, depth=h * .22, matrix=Matrix.Translation((0, 0, h * .08)))
    R = {'z': Matrix(), '-y': Matrix.Rotation(math.pi / 2, 4, 'X'), 'x': Matrix.Rotation(math.pi / 2, 4, 'Y'), '-x': Matrix.Rotation(-math.pi / 2, 4, 'Y')}[axis]; bm.transform(Matrix.Translation(at) @ R @ Matrix.Rotation(a, 4, 'Z')); return obj('screw', bm, mat or STEEL, r * .07, 2)
def outline(name, loops, t, mat, bevel=.0016, M=Matrix()):
    """Flat plate cut from sheet: outer loop first, then holes."""
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = t / 2 - bevel; cu.bevel_depth = bevel; cu.bevel_resolution = 2
    for L in loops:
        s = cu.splines.new('POLY'); s.points.add(len(L) - 1); s.use_cyclic_u = True
        for p, q in zip(s.points, L): p.co = (q[0], q[1], 0, 1)
    o = bpy.data.objects.new(name, cu); col.objects.link(o); bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o); me.transform(M); p = bpy.data.objects.new(name, me); col.objects.link(p); me.materials.clear(); me.materials.append(mat)
    for f in me.polygons: f.use_smooth = True
    me.set_sharp_from_angle(angle=.6); return p
circ = lambda r, x=0, y=0, n=64, a0=0, a1=TAU: [(x + math.cos(a0 + (a1 - a0) * i / n) * r, y + math.sin(a0 + (a1 - a0) * i / n) * r) for i in range(n)]
def gear(name, r, t, teeth, mat, spokes=5, M=Matrix()):
    """Rounded cycloid-style teeth, tapered crossed spokes, a collet and a blued steel arbor."""
    out = []; p = TAU / teeth; D = 1 - 2.25 / (teeth / 2 + 1); K = lambda R: D + (R - .885) / .115 * (1 - D)
    for i in range(teeth):
        for q, R in ((-.30, .885), (-.22, .89), (-.185, .93), (-.165, .965), (-.11, .990), (-.04, 1.), (.04, 1.), (.11, .990), (.165, .965), (.185, .93), (.22, .89), (.30, .885)): out.append((math.cos((i + q * .92) * p) * r * K(R), math.sin((i + q * .92) * p) * r * K(R)))
    holes = []; ri, ro = r * .27, r * .745
    for i in range(spokes):
        a, b = (i + .5) / spokes * TAU, (i + 1.5) / spokes * TAU; wi, wo = r * .062 / ri, r * .045 / ro; n = 26
        holes.append([(math.cos(a + wo + (b - a - 2 * wo) * j / n) * ro, math.sin(a + wo + (b - a - 2 * wo) * j / n) * ro) for j in range(n + 1)] + [(math.cos(b - wi - (b - a - 2 * wi) * j / n) * ri, math.sin(b - wi - (b - a - 2 * wi) * j / n) * ri) for j in range(n + 1)])
    g = [outline(name, [out] + holes + [circ(r * .05, n=24)], t, mat, r * .008)]
    g += [lathe('collet', [(r * .05, -t * .9), (r * .15, -t * .9), (r * .165, -t * .7), (r * .165, t * .7), (r * .13, t * 1.05), (r * .05, t * 1.05)], mat, 48, r * .008), cyl('arbor', r * .049, t * 4.2, STEEL, seg=32), lathe('cap', [(0, t * 2.4), (r * .035, t * 2.32), (r * .049, t * 2.1), (r * .049, t * 1.9), (0, t * 1.9)], STEEL, 32, 0)]
    g += [screw((math.cos(k * TAU / 3) * r * .108, math.sin(k * TAU / 3) * r * .108, t * 1.0), r * .022, t * .35, a=k) for k in range(3)]
    for o in g: o.data.transform(M)
    return g
def tube(name, pts, r, mat, res=24):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 8 if Q > .6 else 2; cu.resolution_u = SG(res, 8); s = cu.splines.new('NURBS'); s.points.add(len(pts) - 1); s.use_endpoint_u = True; s.order_u = 4
    for p, q in zip(s.points, pts): p.co = (*q, 1)
    cu.use_fill_caps = True; o = bpy.data.objects.new(name, cu); col.objects.link(o); bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o); p = bpy.data.objects.new(name, me); col.objects.link(p); me.materials.clear(); me.materials.append(mat)
    for f in me.polygons: f.use_smooth = True
    return p
def knurl(name, r, h, mat, at=(0, 0, 0), n=56):
    bm = bmesh.new(); L = []
    for z, k in ((0, .94), (.10, 1), (.90, 1), (1, .94)): L.append([bm.verts.new((math.cos(i / (2 * n) * TAU) * r * k * (1 if i % 2 else .945), math.sin(i / (2 * n) * TAU) * r * k * (1 if i % 2 else .945), z * h)) for i in range(2 * n)])
    for a, b in zip(L, L[1:]): [bm.faces.new((a[i], a[(i + 1) % (2 * n)], b[(i + 1) % (2 * n)], b[i])) for i in range(2 * n)]
    bm.faces.new(L[0][::-1]); bm.faces.new(L[-1]); bm.transform(Matrix.Translation(at)); return obj(name, bm, mat, .0005, 2, False)

def bracket(foot, head, r):
    f, h = Vector(foot), Vector(head); d = (h - f).normalized(); up_ = Vector((0, 0, 1)); mid = f + (h - f) * .45 + up_ * .030; g = [tube('arm', [f, f + up_ * .022, mid, h - d * .004], r, BLACK, 18)]
    g += [lathe('foot', [(0, -.004), (.036, -.004), (.038, 0), (.038, .008), (.030, .012), (.018, .014), (0, .014)], BLACK, 48, .0012, Matrix.Translation(f)), *[screw((f.x + math.cos(k * TAU / 3 + .5) * .027, f.y + math.sin(k * TAU / 3 + .5) * .027, f.z + .008), .0052, .006, a=k * 1.7) for k in range(3)]]
    side = Vector((-d.y, d.x, 0)).normalized(); bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=40, v_segments=24, radius=.0195); bm.transform(Matrix.Translation(h)); g.append(obj('socket', bm, STEEL, 0)); return g
def bx0(w, d, h, at, mat, b=.002): bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bm.transform(Matrix.Translation(at) @ Matrix.Diagonal((w, d, h, 1))); return obj('bx', bm, mat, b)
def stud(x, y, z): return lathe('stud', [(0, 0), (.0135, 0), (.0135, .004), (.0072, .008), (.0066, .012), (.0066, .027), (.0125, .031), (.0138, .036), (.0120, .042), (.0060, .046), (0, .047)], STEEL, 40, .0004, Matrix.Translation((x, y, z)))
# ---------- the nineteen parts
RX0 = Matrix.Rotation(math.pi / 2, 4, 'X')
PA = [math.radians(q) for q in (20, 160, 200, 340)]
P = []
def part(at, objs): P.append((at, objs))
g = [lathe('base', [(0, 0), (.462, 0), (.478, .006), (.486, .016), (.486, .024), (.474, .030), (.470, .036), (.474, .042), (.462, .054), (.452, .058), (0, .058)], WALNUT, 160, .002), lathe('foot', [(.40, -.012), (.43, -.012), (.436, -.006), (.436, .001), (.40, .001)], BLACK, 120)]
g += [screw((math.cos(i / 10 * TAU + .1) * .433, math.sin(i / 10 * TAU + .1) * .433, .058), .0115, .009, a=i * 1.9) for i in range(10)]; part((0, 0, 0), g)
g = [lathe('ring', [(.20, 0), (.400, 0), (.406, .005), (.406, .013), (.400, .018), (.400, .024), (.394, .030), (.364, .034), (.360, .040), (.360, .046), (.354, .052), (.304, .052), (.298, .047), (.296, .036), (.20, .034)], BRASS, 180, .0012)]
g += [cyl('tick', .0011 if i % 5 else .0017, .016 if i % 5 else .024, BLACK, (math.cos(i / 60 * TAU) * .380, math.sin(i / 60 * TAU) * .380, .0325), 'x', 8, 0) for i in range(0)]
for i in range(60): # engraved minute track, filled with black wax
    a = i / 60 * TAU; L = .010 if i % 5 else .018; bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bm.transform(Matrix.Rotation(a, 4, 'Z') @ Matrix.Translation((.380, 0, .0325)) @ Matrix.Rotation(-.13, 4, 'Y') @ Matrix.Diagonal((L, .0014 if i % 5 else .0022, .0012, 1))); g.append(obj('tick', bm, BLACK, 0))
g += [screw((math.cos(i / 6 * TAU + .3) * .329, math.sin(i / 6 * TAU + .3) * .329, .052), .0095, .008, a=i * 2.3) for i in range(6)]
g += [stud(0, q * .377, .030) for q in (-1, 1)]
part((0, 0, .058), g)
for i in range(4):
    a = PA[i]; part((math.cos(a) * .325, -math.sin(a) * .325, .105), [lathe('pillar', [(0, 0), (.036, 0), (.038, .004), (.038, .012), (.034, .017), (.026, .020), (.021, .030), (.026, .040), (.027, .046), (.021, .056), (.0165, .075), (.0150, .20), (.0150, .36), (.0170, .470), (.021, .490), (.027, .500), (.027, .506), (.020, .514), (.026, .524), (.036, .533), (.038, .539), (.038, .550), (.034, .556), (0, .556)], BRASS, 72, .0008)])
g = [lathe('jar', [(.0, 0), (.165, 0), (.200, .016), (.2145, .050), (.2150, .20), (.2130, .40), (.2050, .440), (.185, .470), (.150, .490), (.136, .500), (.139, .508), (.133, .514), (.127, .508), (.128, .494), (.146, .480), (.178, .461), (.197, .434), (.2050, .397), (.2070, .20), (.2065, .052), (.194, .024), (.163, .009), (0, .009)], GLASS, 160, 0)]; g += [lathe('gasket', [(.176, -.004), (.224, -.004), (.228, .002), (.228, .016), (.2165, .020), (.206, .008), (.176, .002)], BLACK, 140, .001), lathe('seat', [(.226, -.010), (.250, -.010), (.253, -.006), (.253, .010), (.246, .016), (.236, .017), (.2285, .010), (.226, .004)], BRASS, 140, .0008), lathe('neck', [(.126, .497), (.150, .497), (.154, .503), (.154, .528), (.147, .533), (.126, .533)], BRASS, 120, .0008), stud(0, .1400, .533), stud(0, -.1400, .533)]; part((0, 0, .105), g)
bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=64, v_segments=40, radius=.062); g = [obj('filament', bm, CORE, 0)]
for k in range(3): g.append(torus('gimbal', .104 + k * .011, .0036, [BRASS, STEEL, COPPER][k], Matrix.Rotation([.0, 1.05, 2.1][k], 4, 'X') @ Matrix.Rotation([0, .5, 1.1][k], 4, 'Y')))
g += [cyl('stem', .0085, .20, COPPER, (0, 0, -.175)), lathe('cup', [(0, -.090), (.020, -.088), (.040, -.068), (.050, -.046), (.046, -.045), (.036, -.062), (.018, -.078), (0, -.080)], BRASS, 64, 0)]
for k in range(5): g.append(torus('coil', .016, .0040, COPPER, Matrix.Translation((0, 0, -.250 + k * .0082)), 48, 12))
for a_ in (0, math.pi): g += [cyl('pin', .0032, .040, STEEL, (math.cos(a_) * .122, 0, 0), 'x', 20, .0004)]
g += [cyl('hang', .0060, .150, BRASS, (0, 0, .200), seg=32), lathe('yoke', [(.128, -.004), (.136, -.004), (.137, 0), (.136, .004), (.128, .004)], BRASS, 120, .0006, RX0), lathe('boss', [(0, .128), (.012, .128), (.015, .134), (.015, .148), (.009, .154), (0, .154)], BRASS, 40, .0006)]
part((0, 0, .36), g)
g = []
for z in (0, .19):
    g.append(lathe('band', [(.2165, -.013), (.2300, -.013), (.2345, -.008), (.2345, .008), (.2300, .013), (.2165, .013)], BRASS, 160, .0015, Matrix.Translation((0, 0, z)))); g += [screw((math.cos(k * TAU / 8 + .2) * .2340, math.sin(k * TAU / 8 + .2) * .2340, z), .0052, .005, a=k) for k in range(0)]
    for k in range(8): a = k / 8 * TAU + .39; s = screw((0, 0, 0), .0058, .006, 'x', k * 1.3); s.data.transform(Matrix.Rotation(a, 4, 'Z') @ Matrix.Translation((.2340, 0, z))); g.append(s)
for k in range(4): a = k / 4 * TAU + .78; bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bm.transform(Matrix.Rotation(a, 4, 'Z') @ Matrix.Translation((.2255, 0, .095)) @ Matrix.Diagonal((.006, .020, .180, 1))); g.append(obj('strap', bm, BRASS, .0015))
def jewel(x, z, y=-.346):
    M = Matrix.Translation((x, y, z - .225)) @ Matrix.Rotation(math.pi / 2, 4, 'X'); q = [lathe('chaton', [(.0055, -.004), (.017, -.004), (.017, .004), (.0145, .0055), (.0110, .0040), (.0055, .0032)], BRASS, 48, .0005), lathe('jewel', [(.0050, -.002), (.0108, -.002), (.0108, .0032), (.0075, .0044), (.0050, .0030)], RUBY, 40, 0)]
    for o in q: o.data.transform(M)
    return q
def hull(pts, r, n=18):
    c = [(x + math.cos(k / n * TAU) * r, z + math.sin(k / n * TAU) * r) for x, z in pts for k in range(n)]; c = sorted(set(c)); lo = []; up = []
    for L, it in ((lo, c), (up, c[::-1])):
        for p in it:
            while len(L) > 1 and (L[-1][0] - L[-2][0]) * (p[1] - L[-2][1]) - (L[-1][1] - L[-2][1]) * (p[0] - L[-2][0]) <= 0: L.pop()
            L.append(p)
    return lo[:-1] + up[:-1]
PM = Matrix.Translation((0, -.346, -.225)) @ RX0
g.append(outline('cock', [hull([(-.2321, .4027), (0, .300), (.2034, .3863), (0, .415)], .030), circ(.0170, -.2321, .4027), circ(.0170, 0, .300), circ(.0170, .2034, .3863), circ(.036, 0, .372, 48), circ(.026, .092, .362, 40), circ(.026, -.108, .374, 40)], .010, BRASS, .0012, PM))
for x, z in ((-.2321, .4027), (0, .300), (.2034, .3863)): g += jewel(x, z)
for x, z0, z1 in ((-.128, .10, .352), (.128, .10, .356)): g += [lathe('post', [(0, 0), (.020, 0), (.022, .004), (.022, .012), (.013, .018), (.0105, .030), (.0105, z1 - z0 - .012), (.014, z1 - z0 - .006), (.014, z1 - z0 + .010), (0, z1 - z0 + .010)], STEEL, 48, .0006, Matrix.Translation((x, -.330, z0 - .225))), screw((x, -.352, z1 - .222), .0075, .006, '-y', x * 9)]
# flywheel standard: a cast A-frame with a split bearing
FY = -.160
for sx in (-.062,):
    X = -.425 - sx; bm = bmesh.new(); z0, z1 = .108 - .225, .4027 - .225; prof = [(-.058, z0), (.058, z0), (.050, z0 + .016), (.020, z1 - .020), (-.020, z1 - .020), (-.050, z0 + .016)]
    a = [bm.verts.new((X - .010, FY + y, z)) for y, z in prof]; b_ = [bm.verts.new((X + .010, FY + y, z)) for y, z in prof]; bm.faces.new(a); bm.faces.new(b_[::-1]); [bm.faces.new((a[k], a[(k + 1) % 6], b_[(k + 1) % 6], b_[k])) for k in range(6)]; g.append(obj('frame', bm, BLACK, .004, 4))
    g += [lathe('bearing', [(.0095, -.020), (.024, -.020), (.027, -.016), (.027, .016), (.024, .020), (.0095, .020)], BRASS, 64, .0008, Matrix.Translation((X, FY, z1)) @ Matrix.Rotation(math.pi / 2, 4, 'Y')), *[screw((X, FY + y, z1 + .018), .0055, .012, 'z', y * 40) for y in (-.018, .018)], lathe('oiler', [(0, 0), (.006, 0), (.006, .010), (.009, .014), (.009, .026), (.007, .030), (0, .031)], BRASS, 32, .0004, Matrix.Translation((X, FY, z1 + .024))), *[screw((X, FY + y, z0 + .015), .0065, .006, 'x', y * 40) for y in ()]]
for q in (-1, 1): g += [bx0(.034, .030, .012, (0, q * .240, .197), BRASS), stud(0, q * .243, .203)]
part((0, 0, .225), g)
RX = Matrix.Rotation(math.pi / 2, 4, 'X')
def bevel(name, r, t, teeth, mat, M):
    g = [lathe(name, [(0, 0), (r * .80, 0), (r * .86, t * .10), (r * .52, t), (0, t)], mat, 64, r * .02)]
    for i in range(teeth):
        a = i / teeth * TAU; bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
        for v in bm.verts: k = v.co.z + .5; v.co = Vector(((r * (.90 - .36 * k)) + v.co.x * r * .16, v.co.y * r * (.19 - .07 * k), k * t * .94 + t * .02))
        bm.transform(Matrix.Rotation(a, 4, 'Z')); g.append(obj('tooth', bm, mat, r * .012, 2))
    for o in g: o.data.transform(M)
    return g
def mesh(xa, za, na, xb, zb, nb):
    th = math.atan2(zb - za, xb - xa); f = (th / (TAU / na)) % 1; return Matrix.Rotation(th + math.pi + (f + .5) * TAU / nb, 4, 'Z')
g = gear('great', .155, .017, 64, BRASS, 5, RX); part((0, -.385, .300), g)
part((.2034, -.385, .3863), gear('pinion', .0752, .018, 30, STEEL, 4, RX @ mesh(0, .300, 64, .2034, .3863, 30)))
g = gear('third', .1081, .016, 44, BRASS, 5, RX @ mesh(0, .300, 64, -.2321, .4027, 44)); g += [cyl('arbor', .0062, .215, STEEL, (0, .115, 0), 'y', 32, .0004), *bevel('bevA', .036, .026, 18, STEEL, Matrix.Translation((0, .189, 0)) @ Matrix.Rotation(-math.pi / 2, 4, 'X'))]; part((-.2321, -.385, .4027), g)
g = [lathe('lid', [(.0, 0), (.300, 0), (.358, .003), (.366, .008), (.367, .015), (.362, .021), (.350, .024), (.342, .025), (.338, .029), (.326, .031), (.236, .034), (.230, .042), (.220, .048), (.150, .060), (.118, .078), (.110, .088), (.096, .094), (.066, .100), (.056, .112), (.048, .122), (0, .125)], BRASS, 180, .0010)]
g += [screw((math.cos(i / 8 * TAU + .39) * .300, math.sin(i / 8 * TAU + .39) * .300, .031), .0095, .009, a=i * 1.3) for i in range(8)]
g += [lathe('acorn', [(.0, .038), (.022, .038), (.022, .064), (.018, .068), (.020, .076), (.016, .088), (.007, .096), (0, .098)], BRASS, 40, .0006, Matrix.Translation((math.cos(PA[i]) * .325, -math.sin(PA[i]) * .325, -.012))) for i in range(4)]
for q in (-1, 1): g += bracket((.300, q * .150, .034), (.40, q * .20, .045), .0120)
g += [stud(0, q * .312, .031) for q in (-1, 1)]
part((0, 0, .655), g)
RY = Matrix.Rotation(math.pi / 2, 4, 'Y')
g = [lathe('rim', [(.150, -.017), (.172, -.021), (.188, -.021), (.192, -.016), (.192, -.006), (.184, 0), (.192, .006), (.192, .016), (.188, .021), (.172, .021), (.150, .017)], STEEL, 160, .0010, RY), lathe('hub', [(0, -.046), (.020, -.046), (.034, -.034), (.038, -.018), (.038, .018), (.034, .034), (.020, .046), (0, .046)], BRASS, 64, .0010, RY)]
for i in range(6): # curved, tapered, cast spokes
    a = i / 6 * TAU; c = lambda r, da: (0, math.sin(a + da) * r, math.cos(a + da) * r); g.append(tube('spoke', [c(.028, 0), c(.060, .05), c(.100, .13), c(.130, .10), c(.158, .02)], .0080, STEEL, 16))
g += [cyl('shaft', .0092, .200, STEEL, (.080, 0, 0), 'x', 40, .0004), *bevel('bevB', .036, .026, 18, BRASS, Matrix.Translation((.157, 0, 0)) @ Matrix.Rotation(math.pi / 2, 4, 'Y')), lathe('nut', [(0, -.062), (.013, -.060), (.016, -.056), (.016, -.046), (0, -.046)], STEEL, 6, .0008, RY)]
part((-.425, -.160, .4027), g)
for s in (-1, 1):
    part((s * .115, 0, .80), [cyl('barrel', .039, .15, COPPER, seg=72), *[torus('fin', .0405, .0032, COPPER, Matrix.Translation((0, 0, -.055 + k * .0122)), 72, 10) for k in range(10)], lathe('top', [(0, .078), (.044, .078), (.0465, .083), (.0465, .092), (.040, .098), (.018, .102), (.018, .112), (.0135, .114), (0, .114)], BRASS, 64, .0008), lathe('bot', [(0, -.092), (.0465, -.092), (.0465, -.080), (.042, -.076), (0, -.076)], BRASS, 64, .0010), cyl('rod', .0092, .12, STEEL, (0, 0, .145)), lathe('knob', [(0, .188), (.010, .190), (.012, .196), (.019, .204), (.0215, .214), (.018, .226), (.009, .232), (0, .233)], BRASS, 48, 0)])
part((.09, -.03, .665), [tube('pipe', [(0, 0, 0), (.02, -.02, .08), (.06, -.10, .13), (.13, -.18, .12), (.19, -.26, .02), (.20, -.30, -.10), (.16, -.30, -.21), (.13, -.29, -.28)], .0105, COPPER, 30), lathe('union', [(.0095, -.006), (.018, -.006), (.018, .010), (.014, .014), (.0095, .014)], BRASS, 6, .0008), lathe('union2', [(.0095, 0), (.019, 0), (.019, .018), (.0095, .018)], BRASS, 6, .0008, Matrix.Translation((.13, -.29, -.285)))])
bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=24, radius=.034); bm.transform(Matrix.Translation((0, 0, .030)))
part((0, 0, .80), [knurl('collar', .056, .030, BRASS, (0, 0, -.025)), obj('pilot', bm, CORE, 0), torus('lip', .046, .005, BRASS, Matrix.Translation((0, 0, .008)), 80, 16)])
bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bm.transform(Matrix.Diagonal((.20, .007, .060, 1))); bm2 = bmesh.new(); bmesh.ops.create_cube(bm2, size=1); bm2.transform(Matrix.Translation((0, -.0035, 0)) @ Matrix.Diagonal((.184, .0015, .044, 1)))
part((0, -.478, .085), [obj('plate', bm, BRASS, .002), obj('field', bm2, BLACK, .0004), *[screw((x, -.0035, z), .0040, .004, '-y', x * 60) for x in (-.092, .092) for z in (-.022, .022)]])

# ---------- the arms: five pieces. z runs along the limb, x is the hinge. Lengths .66 and .60, as the film's joints expect.
ARM = []
YZ = Matrix(((0, 0, 1, 0), (1, 0, 0, 0), (0, 1, 0, 0), (0, 0, 0, 1))) # a plate drawn flat, stood on edge with its face along the hinge
def limb(L, r0, r1, n, t, x, mat):
    out = circ(r0, 0, 0, 28, math.pi, TAU) + circ(r1, 0, L, 28, 0, math.pi); hs = [circ(r0 * .42, 0, 0, 28), circ(r1 * .42, 0, L, 28)]
    for i in range(n): k = (i + 1) / (n + 1); hs.append(circ((r0 + (r1 - r0) * k) * .56, 0, L * k, 36))
    return outline('limb', [out] + hs, t, mat, .0011, Matrix.Translation((x, 0, 0)) @ YZ)
def hinge(r, w, mat, cap=BRASS):
    g = [cyl('axle', r * .40, w, STEEL, axis='x', seg=40, bevel=.0006)]
    for q in (-1, 1): g += [lathe('cap', [(0, 0), (r * .78, 0), (r * .84, r * .06), (r * .84, r * .26), (r * .74, r * .34), (r * .40, r * .36), (r * .36, r * .30), (0, r * .30)], cap, 56, r * .02, Matrix.Translation((q * w * .5, 0, 0)) @ Matrix.Rotation(q * math.pi / 2, 4, 'Y')), *[screw((q * (w * .5 + r * .335), math.cos(k * TAU / 4 + .4) * r * .56, math.sin(k * TAU / 4 + .4) * r * .56), r * .105, r * .10, 'x' if q > 0 else '-x', k) for k in range(4)]]
    return g
ARM.append([limb(.66, .034, .026, 5, .0075, q * .0175, BRASS) for q in (-1, 1)] + [cyl('spacer', .0052, .036, STEEL, (0, y, .66 * k), 'x', 24, .0004) for k, y in ((.25, .013), (.25, -.013), (.42, .012), (.42, -.012), (.58, .011), (.58, -.011), (.75, .010), (.75, -.010))] + [cyl('rod', .0046, .56, STEEL, (0, .0, .33), 'z', 20, .0002), cyl('cable', .0021, .60, COPPER, (.027, .018, .33), 'z', 12, 0), cyl('cable', .0021, .60, COPPER, (.027, -.018, .33), 'z', 12, 0)])
ARM.append([limb(.60, .0235, .0155, 5, .013, 0, BRASS), cyl('rod', .0038, .50, STEEL, (.0125, 0, .29), 'z', 20, .0002), cyl('rod', .0038, .50, STEEL, (-.0125, 0, .29), 'z', 20, .0002)] + [cyl('clip', .0062, .012, COPPER, (q * .0125, 0, .60 * k), 'z', 24, .0008) for q in (-1, 1) for k in (.08, .5, .88)])
ARM.append(hinge(.046, .062, BRASS) + [lathe('drum', [(.020, -.012), (.036, -.012), (.040, -.008), (.034, -.003), (.034, .003), (.040, .008), (.036, .012), (.020, .012)], STEEL, 80, .0006, Matrix.Rotation(math.pi / 2, 4, 'Y'))])
ARM.append(hinge(.034, .050, BRASS) + [lathe('pulley', [(.012, -.0065), (.026, -.0065), (.028, -.004), (.024, 0), (.028, .004), (.026, .0065), (.012, .0065)], STEEL, 72, .0004, Matrix.Translation((.0185, 0, 0)) @ Matrix.Rotation(math.pi / 2, 4, 'Y'))])
t = [knurl('grip', .0125, .020, STEEL, (0, 0, .010), 28), lathe('collet', [(0, -.004), (.0085, -.004), (.0105, .002), (.0105, .010), (.013, .012), (.013, .030), (.0165, .036), (.0165, .043), (.012, .047), (0, .047)], BRASS, 56, .0004)]
for i in range(3):
    M = Matrix.Rotation(i / 3 * TAU, 4, 'Z'); h_ = cyl('hinge', .0038, .012, BRASS, (.0125, 0, .040), 'y', 24, .0005); h_.data.transform(M); t.append(h_)
FT = Matrix.Translation((-.0125, 0, -.040)); fing = [tube('finger', [(.0125, 0, .040), (.0205, 0, .054), (.0200, 0, .076), (.0100, 0, .092), (.0066, 0, .1000)], .0024, STEEL, 14), tube('finger2', [(.0125, 0, .040), (.0160, 0, .058), (.0150, 0, .076), (.0085, 0, .092)], .0011, COPPER, 10), cyl('pad', .0032, .010, BLACK, (.0060, 0, .1000), 'z', 16, .0005)]
for q in fing: q.data.transform(FT)
bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=24, v_segments=14, radius=.0045); bm.transform(Matrix.Translation((0, 0, .049))); t.append(obj('eye', bm, CORE, 0)); ARM.append(t); ARM.append(fing)

def bx(w, d, h, at, mat, b=.004): bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bm.transform(Matrix.Translation(at) @ Matrix.Diagonal((w, d, h, 1))); return obj('bx', bm, mat, b)
X0, X1, Y0, Y1 = -1.58, -.515, -.70, .72; cx, cy = (X0 + X1) / 2, (Y0 + Y1) / 2; tr = [bx(X1 - X0, Y1 - Y0, .020, (cx, cy, .010), WALNUT)]
tr += [bx(X1 - X0, .014, .040, (cx, y, .020), BRASS, .003) for y in (Y0, Y1)] + [bx(.014, Y1 - Y0, .040, (x, cy, .020), BRASS, .003) for x in (X0, X1)]
for x, w in ((-1.45, .062), (-1.21, .050)): # forks that hold a disc on its edge
    for y in (-.21, .21): tr += [bx(.018, .030, .150, (x + q * (w / 2 + .009), y, .090), BRASS, .004) for q in (-1, 1)]
tr += [cyl('spigot', .024, .050, BRASS, (-.93, 0, .045), seg=32), cyl('cup', .060, .022, BRASS, (-.80, -.0 + .50, .031), seg=48)]; ARM.append(tr)

# ---------- join each part, put its origin where the film expects it
eng = []; arm = []
for i, (at, L) in enumerate(P + [((0, 0, 0), q) for q in ARM]):
    bpy.ops.object.select_all(action='DESELECT'); dg = bpy.context.evaluated_depsgraph_get()
    for o in L:
        if o.modifiers: me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data = me
        o.select_set(True)
    bpy.context.view_layer.objects.active = L[0]; bpy.ops.object.join(); o = bpy.context.object; o.name = f'part{i:02d}' if i < len(P) else f'arm{i - len(P)}'; o.location = at; (eng if i < len(P) else arm).append(o)
print('PARTS', len(eng), 'TRIS', sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in eng))
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'engine%s.blend' % ('' if Q > .6 else '_lo')))

# ---------- for the browser: occlusion, worn edges and hollows go into the vertices; which metal it is goes with them
if os.environ.get('EXPORT'):
    IDS = {'brass': 0, 'steel': 1, 'copper': 2, 'walnut': 3, 'enamel': 4, 'glass': 5, 'core': 6, 'ruby': 7}
    from mathutils.bvhtree import BVHTree
    import random, struct, json
    import numpy as np
    dg = bpy.context.evaluated_depsgraph_get()
    for SET, STEM in ((eng, 'engine'), (arm, 'arm')):
        V = []; F = []; own = []
        for i, o in enumerate(SET):
            if STEM == 'arm': o.location = (i * 3, 0, 0)
            k = len(V); V += [o.matrix_world @ v.co for v in o.data.vertices]
            for p in o.data.polygons:
                if IDS[o.data.materials[p.material_index].name] in (5, 6): continue
                F.append([k + q for q in p.vertices]); own.append(i)
        if STEM == 'engine': k = len(V); V += [Vector((x, y, -.012)) for x, y in ((-3, -3), (3, -3), (3, 3), (-3, 3))]; F.append([k, k + 1, k + 2, k + 3])
        bpy.context.view_layer.update(); V = [q for q in V] if STEM == 'engine' else [o.matrix_world @ v.co for o in SET for v in o.data.vertices]; tree = BVHTree.FromPolygons(V, F, all_triangles=False)
        rnd = random.Random(3); N_ = int(os.environ.get('RAYS', 48)); dirs = []
        for q in range(N_): u_ = (q + .5) / N_; ph = q * 2.399963; r_ = math.sqrt(u_); dirs.append((r_ * math.cos(ph), r_ * math.sin(ph), math.sqrt(1 - u_)))
        blob = bytearray(); man = []
        for i, o in enumerate(SET):
            me = o.data; me.calc_loop_triangles(); cn = me.corner_normals; key = {}; pos = []; nor = []; col_ = []; idx = []; cache = {}
            for t in me.loop_triangles:
                m_ = IDS[me.materials[t.material_index].name]
                for li, vi in zip(t.loops, t.vertices):
                    nn = cn[li].vector; kk = (vi, round(nn.x, 2), round(nn.y, 2), round(nn.z, 2), m_)
                    if kk not in key:
                        c = me.vertices[vi].co; w_ = o.matrix_world @ c; n_ = nn.normalized(); T = n_.orthogonal().normalized(); B = n_.cross(T); hit = 0; near = 0
                        if m_ not in (5, 6):
                            a_ = rnd.random() * TAU; ca, sa = math.cos(a_), math.sin(a_)
                            for dx, dy, dz in dirs:
                                d = T * (dx * ca - dy * sa) + B * (dx * sa + dy * ca) + n_ * dz; h = tree.ray_cast(w_ + n_ * .0009, d, .55)
                                if h[0]: hit += 1 - h[3] / .55 * .7; near += h[3] < .022
                        key[kk] = len(pos); pos.append((c.x, c.z, -c.y)); nor.append((n_.x, n_.z, -n_.y)); col_.append((1 - hit / N_, near / N_, m_))
                    idx.append(key[kk])
            P_ = np.array(pos, np.float32); M_ = np.array(nor, np.float32); C_ = np.array(col_, np.float32); I_ = np.array(idx, np.uint32)
            # edge wear: how sharply the surface turns away around each vertex
            E_ = np.zeros(len(P_), np.float32); T_ = I_.reshape(-1, 3)
            for a_, b_ in ((0, 1), (1, 2), (2, 0)):
                A_, B_ = T_[:, a_], T_[:, b_]; d = P_[B_] - P_[A_]; L_ = np.linalg.norm(d, axis=1) + 1e-6; cv = np.einsum('ij,ij->i', M_[B_] - M_[A_], d) / (L_ * L_); np.maximum.at(E_, A_, cv); np.maximum.at(E_, B_, cv)
            E_ = np.clip((E_ - 60) / 500, 0, 1); q = np.stack([np.clip(C_[:, 0], 0, 1) * 255, E_ * 255, np.clip(C_[:, 1] * 1.6, 0, 1) * 255, C_[:, 2] * 32], 1).astype(np.uint8); n8 = np.concatenate([np.round(M_ * 127).astype(np.int8), np.zeros((len(M_), 1), np.int8)], 1)
            lo, hi = P_.min(0), P_.max(0); p16 = np.zeros((len(P_), 4), np.uint16); p16[:, :3] = np.round((P_ - lo) / np.maximum(hi - lo, 1e-6) * 65535); ent = dict(n=len(P_), i=len(I_), lo=lo.tolist(), hi=hi.tolist(), at=[o.location.x, o.location.z, -o.location.y], off=[]); ity = np.uint32 if len(P_) > 65535 else np.uint16; ent['u32'] = ity is np.uint32
            for arr in (p16, n8, q, I_.astype(ity)):
                while len(blob) % 4: blob.append(0)
                ent['off'].append(len(blob)); blob += arr.tobytes()
            man.append(ent); print('EXP', i, len(P_), len(I_) // 3)
        open(os.path.join(OUT, STEM + '%s.bin' % ('' if Q > .6 else '_lo')), 'wb').write(blob); json.dump(man, open(os.path.join(OUT, STEM + '%s.json' % ('' if Q > .6 else '_lo')), 'w')); print('EXPORTED', len(blob))
for o in arm: bpy.data.objects.remove(o)
if Q < .6: print('DONE'); sys.exit()
# ---------- the target picture: a real workshop's light on it
ENV = os.environ.get('HDRI')
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']
if ENV: t = w.node_tree.nodes.new('ShaderNodeTexEnvironment'); t.image = bpy.data.images.load(ENV); w.node_tree.links.new(t.outputs['Color'], bg.inputs['Color']); bg.inputs['Strength'].default_value = .22
else: bg.inputs['Color'].default_value = (.03, .028, .026, 1)
bpy.ops.mesh.primitive_plane_add(size=8); fl = bpy.context.object; fl.location.z = -.012
bm_ = os.environ.get('BENCH')
fm = simple('bench', Roughness=.5, Base_Color=(.12, .07, .04, 1)); fl.data.materials.append(fm)
if bm_:
    n = fm.node_tree.nodes; l = fm.node_tree.links; b = n['Principled BSDF']; tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.55, .55, .55); l.new(tc.outputs['Object'], mp.inputs['Vector'])
    for k, s, c in (('diff', 'Base Color', 'sRGB'), ('arm', 'Roughness', 'Non-Color'), ('nor', 'Normal', 'Non-Color')):
        t = n.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(f'{bm_}_{k}.webp'); t.image.colorspace_settings.name = c; l.new(mp.outputs['Vector'], t.inputs['Vector'])
        if k == 'nor': q = n.new('ShaderNodeNormalMap'); l.new(t.outputs['Color'], q.inputs['Color']); l.new(q.outputs['Normal'], b.inputs[s])
        elif k == 'arm': q = n.new('ShaderNodeSeparateColor'); l.new(t.outputs['Color'], q.inputs['Color']); l.new(q.outputs['Green'], b.inputs[s])
        else: l.new(t.outputs['Color'], b.inputs[s])
def area(at, to, size, power, c): L = bpy.data.lights.new('a', 'AREA'); L.size = size; L.energy = power; L.color = c; o = bpy.data.objects.new('a', L); o.location = at; o.rotation_euler = (Vector(to) - Vector(at)).to_track_quat('-Z', 'Y').to_euler(); col.objects.link(o)
area((-.5, -.7, 2.4), (0, 0, .4), .42, 46, (1, .72, .44)); area((3.4, .8, 1.5), (0, 0, .4), 2.2, 34, (1, .80, .58)); area((-2.6, 1.8, 1.6), (0, 0, .4), 1.6, 9, (.62, .76, 1))
cd = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', cd); col.objects.link(cam); sc.camera = cam; cam.location = (-1.02, -2.85, 1.20); cam.rotation_euler = (Vector((-.02, -.02, .47)) - cam.location).to_track_quat('-Z', 'Y').to_euler(); cd.lens = 47; cd.dof.use_dof = True; cd.dof.focus_distance = (Vector((0, -.35, .40)) - cam.location).length; cd.dof.aperture_fstop = 11
sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.samples = SPP; cy.use_denoising = True; cy.max_bounces = 14; cy.transmission_bounces = 12; cy.glossy_bounces = 8; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
sc.render.resolution_x, sc.render.resolution_y = 1920, 1080
pr = bpy.context.preferences.addons['cycles'].preferences
for t in ('OPTIX', 'HIP'):
    try:
        pr.compute_device_type = t; pr.get_devices()
        if any(d.type == t for d in pr.devices):
            for d in pr.devices: d.use = d.type == t
            cy.device = 'GPU'; print('DEVICE', t, [d.name for d in pr.devices if d.use]); break
    except Exception as e: print('no', t, e)
sc.render.filepath = os.path.join(OUT, 'engine_target.png'); bpy.ops.render.render(write_still=True); print('DONE')
