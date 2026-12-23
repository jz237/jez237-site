# blender -b --python workshop.py -- <out dir> <samples>     env: PH=<poly haven dir> ENGINE=<engine.blend> MODE=preview|bake SHOT=a|b|c
# The place the engines are built in. Blender (x, y, z) = film (x, -z, y), metres. One lamp over the bench; the Light at the open end.
import bpy, math, os, sys, random
from mathutils import Vector, Matrix
A = sys.argv[sys.argv.index('--') + 1:]; OUT, SPP = A[0], int(A[1]); PH = os.environ['PH']; MODE = os.environ.get('MODE', 'preview'); os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; col = sc.collection; rnd = random.Random(5); TAU = math.tau
BX, BY = -3.05, .94; Y = lambda z: -z # film z to blender y

def surface(name, tex, scale, tint=(1, 1, 1), rough=1.0, bump=1.0, box=True):
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree.nodes; l = m.node_tree.links; b = n['Principled BSDF']; uv = n.new('ShaderNodeUVMap'); uv.uv_map = 'UVMap'; mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (scale, scale, scale); l.new(uv.outputs[0], mp.inputs['Vector'])
    def im(k, c): t = n.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(f'{PH}/{tex}/{k}.jpg', check_existing=True); t.image.colorspace_settings.name = c; l.new(mp.outputs[0], t.inputs[0]); return t
    d = im('diff', 'sRGB'); mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs['Factor'].default_value = 1; mx.inputs['B'].default_value = (*tint, 1); l.new(d.outputs[0], mx.inputs['A']); l.new(mx.outputs['Result'], b.inputs['Base Color'])
    a = im('arm', 'Non-Color'); s = n.new('ShaderNodeSeparateColor'); l.new(a.outputs[0], s.inputs[0]); r = n.new('ShaderNodeMath'); r.operation = 'MULTIPLY'; r.inputs[1].default_value = rough; r.use_clamp = True; l.new(s.outputs['Green'], r.inputs[0]); l.new(r.outputs[0], b.inputs['Roughness'])
    q = im('nor', 'Non-Color'); nm = n.new('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value = bump; nm.uv_map = 'UVMap'; l.new(q.outputs[0], nm.inputs['Color']); l.new(nm.outputs[0], b.inputs['Normal']); return m
def plain(name, c, r, metal=0, **k):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = r; b.inputs['Metallic'].default_value = metal
    for q, v in k.items(): b.inputs[q.replace('_', ' ')].default_value = v
    return m
BRICK = surface('brick', 'painted_worn_brick', .55, (.62, .66, .60)); PLASTER = surface('plaster', 'worn_plaster_wall', .5, (.60, .58, .52)); FLOOR = surface('floor', 'concrete_floor_worn_001', .42, (.50, .48, .45), .8); TOP = surface('top', 'wood_table_worn', .95, (.78, .66, .55), .82); PLY = surface('ply', 'plywood', .8, (.42, .30, .20)); RUST = surface('rust', 'rusty_metal_02', .9, (.55, .5, .45)); STEELD = plain('hook', (.45, .45, .46), .35, 1)

def boxobj(name, w, d, h, at, mat, bevel=.004, uvs=1.0):
    """Box with world-size UVs and rounded edges. at = centre."""
    bpy.ops.mesh.primitive_cube_add(size=1); o = bpy.context.object; o.name = name; o.data.transform(Matrix.Diagonal((w, d, h, 1))); o.location = at
    if bevel: b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 2; b.harden_normals = True; bpy.ops.object.modifier_apply(modifier='b')
    uv = o.data.uv_layers.active or o.data.uv_layers.new(); uv.name = 'UVMap'; j = rnd.random() * 3
    for p in o.data.polygons:
        n = p.normal; p.use_smooth = True
        for li in p.loop_indices:
            c = o.data.vertices[o.data.loops[li].vertex_index].co + o.location; a = (c.y, c.z) if abs(n.x) > .6 else (c.x, c.y) if abs(n.z) > .6 else (c.x, c.z)
            if name.startswith('plank') and abs(n.z) > .6: a = (c.y, c.x)
            uv.data[li].uv = (a[0] * uvs + j, a[1] * uvs + j * .7)
    o.data.materials.append(mat); return o
STAT = []
def add(o): STAT.append(o); return o
L = 15.0
add(boxobj('floor', 9.4, L, .1, (.4, 0, -.05), FLOOR, 0)); add(boxobj('wallL', .3, L, 3.8, (-3.80, 0, 1.9), BRICK, 0)); add(boxobj('wallR', .3, L, 3.8, (4.75, 0, 1.9), PLASTER, 0)); add(boxobj('ceil', 9.4, L, .12, (.4, 0, 3.78), PLY, 0))
for y in (-L / 2, L / 2): add(boxobj('pierL', 1.5, .3, 3.8, (-3.0, y, 1.9), BRICK, .01)); add(boxobj('pierR', .9, .3, 3.8, (4.3, y, 1.9), BRICK, .01)); add(boxobj('lintel', 6.4, .3, .6, (.8, y, 3.42), PLY, .01))
for i in range(8): add(boxobj('plankj', 8.8, .10, .24, (.4, -6.6 + i * 1.9, 3.60), PLY, .006))
# the bench: three thick boards, a front rail, heavy legs, a lower shelf
yc = Y(-.42)
for i, (x, w) in enumerate(((-3.475, .305), (-3.165, .305), (-2.850, .315))): add(boxobj('plank' + str(i), w, 3.56, .062, (x, yc, BY - .031), TOP, .005))
add(boxobj('rail', .045, 3.54, .15, (-2.715, yc, BY - .140), TOP, .006)); add(boxobj('back', .025, 3.56, .10, (-3.625, yc, BY + .05), TOP, .004))
for z in (-2.05, -.42, 1.22):
    for x in (-2.78, -3.55): add(boxobj('leg', .095, .095, BY - .06, (x, Y(z), (BY - .06) / 2), PLY, .006))
    add(boxobj('cross', .68, .07, .08, (-3.165, Y(z), .24), PLY, .005))
add(boxobj('plank9', .74, 3.40, .032, (-3.165, yc, .30), PLY, .004))
for i in range(9): add(boxobj('plankd' + str(i), 1.26, .088, .022, (-2.98, Y(1.47 + i * .104), .089), PLY, .003))
for x in (-3.52, -2.98, -2.44): add(boxobj('runner', .05, .93, .078, (x, Y(1.886), .039), PLY, .003))
# tool board over the bench, and one long shelf
add(boxobj('board', .022, 3.30, .74, (-3.632, Y(-.35), 1.86), PLY, .003)); add(boxobj('plankshelf', .24, 3.50, .034, (-3.53, Y(-.40), 2.32), TOP, .004))
for z in (-1.95, -.9, .15, 1.2): add(boxobj('brk', .20, .022, .16, (-3.55, Y(z), 2.225), RUST, .003))

def bring(name, at, rot=0., tilt=(0, 0), size=None, hang=False, tris=26000, flat=False):
    """A scan, at its true size, resting on `at` (or hung on the board with its back to the wall)."""
    p = f'{PH}/{name}/{name}.gltf'
    if not os.path.exists(p): print('MISSING', name); return None
    old = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=p); new = [o for o in bpy.data.objects if o not in old]; ms = [o for o in new if o.type == 'MESH']
    for o in ms: o.data = o.data.copy(); o.data.transform(o.matrix_world); o.parent = None; o.matrix_world = Matrix()
    for o in new:
        if o.type != 'MESH': bpy.data.objects.remove(o)
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in ms]; bpy.context.view_layer.objects.active = ms[0]
    if len(ms) > 1: bpy.ops.object.join()
    o = bpy.context.object; o.name = name; me = o.data; me.uv_layers[0].name = 'UVMap'
    while len(me.uv_layers) > 1: me.uv_layers.remove(me.uv_layers[-1])
    n = sum(len(q.vertices) - 2 for q in me.polygons)
    if n > tris: d = o.modifiers.new('d', 'DECIMATE'); d.ratio = tris / n; bpy.ops.object.modifier_apply(modifier='d')
    if flat: # lay a hand tool down on its side
        v = [q.co for q in me.vertices]; d = [max(q[i] for q in v) - min(q[i] for q in v) for i in range(3)]; o_ = sorted(range(3), key=lambda i: d[i]); M = Matrix(((0, 0, 0), (0, 0, 0), (0, 0, 0))); M[2][o_[0]] = 1; M[0][o_[1]] = 1; M[1][o_[2]] = 1
        if M.determinant() < 0: M[0][o_[1]] = -1
        me.transform(M.to_4x4())
    me.transform(Matrix.Rotation(rot, 4, 'Z') @ Matrix.Rotation(tilt[1], 4, 'Y') @ Matrix.Rotation(tilt[0], 4, 'X')); v = [q.co for q in me.vertices]; lo = Vector([min(q[i] for q in v) for i in range(3)]); hi = Vector([max(q[i] for q in v) for i in range(3)]); d = hi - lo; k = size / max(d) if size else 1
    me.transform(Matrix.Translation(at) @ Matrix.Scale(k, 4) @ Matrix.Translation(-Vector((lo.x if hang else (lo.x + hi.x) / 2, (lo.y + hi.y) / 2, (lo.z + hi.z) / 2 if hang else lo.z)))); print('PUT', name, [round(q * k, 3) for q in d], n); return add(o)
b, H = BY, math.pi / 2
# what has been put down on the bench, and why it is there: the vice at the far end, the tools in use near the work
bring('bench_vice_01', (-2.93, Y(-2.02), b), 1.3); bring('vintage_hand_drill', (-3.30, Y(-1.62), b), .5, (0, 0), flat=True); bring('brass_blowtorch', (-3.44, Y(-1.95), b), 2.0); bring('small_oil_can_01', (-3.47, Y(-1.40), b), .6); bring('oil_tin', (-3.50, Y(1.26), b), .3); bring('can_rusted', (-3.44, Y(1.10), b), 1.)
bring('cross_pein_hammer', (-2.86, Y(-1.60), b), .4, flat=True); bring('adjustable_wrench', (-2.90, Y(-1.42), b), 1.2, flat=True); bring('screwdrivers_02', (-2.80, Y(1.22), b), .2); bring('measuring_tape_01', (-2.98, Y(1.27), b), .8)
bring('desk_lamp_arm_01', (-3.52, Y(-1.10), b), 1.0)
# the board
for n, z, h, r, t in (('handsaw_wood', -1.55, 1.93, 0, 0), ('hand_plane_no4', .98, 2.337, 0, 0), ('combination_wrench', -.95, 1.83, 0, 0), ('wooden_hammer_01', -.62, 1.86, 0, 0), ('tongue_groove_pliers', -.32, 1.84, 0, 0), ('flathead_screwdriver', -.08, 1.86, 0, 0), ('pliers', .16, 1.85, 0, 0), ('adjustable_wrench', .42, 1.84, 0, 0), ('cross_pein_hammer', .72, 1.85, 0, 0)):
    if n == 'hand_plane_no4': bring(n, (-3.52, Y(z), h), H); continue
    p = bring(n, (-3.618, Y(z), h), 0, (0, 0), None, True)
    if p: # stand it up: longest side vertical, thinnest side to the wall
        me = p.data; v = [q.co for q in me.vertices]; lo = [min(q[i] for q in v) for i in range(3)]; hi = [max(q[i] for q in v) for i in range(3)]; d = [hi[i] - lo[i] for i in range(3)]; c = Vector([(lo[i] + hi[i]) / 2 for i in range(3)]); o_ = sorted(range(3), key=lambda i: d[i]); M = Matrix(((0, 0, 0), (0, 0, 0), (0, 0, 0))); M[0][o_[0]] = 1; M[1][o_[1]] = 1; M[2][o_[2]] = 1
        if M.determinant() < 0: M[1][o_[1]] = -1
        me.transform(Matrix.Translation((-3.618 + d[o_[0]] / 2, Y(z), h)) @ M.to_4x4() @ Matrix.Translation(-c)); add(boxobj('hook', .035, .006, .006, (-3.60, Y(z), h + d[o_[2]] / 2 - .02), STEELD, .001))
# the shelf
for n, z, r in (('jug_01', -1.9, .4), ('vintage_oil_lamp', -1.5, 1.), ('russian_food_cans_01', -1.05, 1.5), ('book_encyclopedia_set_01', -.40, H), ('vintage_radio_transceiver', .25, H)): bring(n, (-3.52, Y(z), 2.337), r)
# under the bench, on the floor, and across the room
bring('metal_toolbox', (-3.15, Y(.45), .316), H); bring('wooden_crate_02', (-3.15, Y(-.42), .316), .06, size=.74); bring('cardboard_box_01', (-3.15, Y(-1.4), .316), .1); bring('wooden_crate_01', (-3.12, Y(-1.5), 0), .3) if 0 else None
bring('metal_tool_chest', (-3.28, Y(2.75), 0), H); bring('old_drill_press', (-3.10, Y(-3.05), 0), H); bring('wooden_stool_01', (-2.05, Y(2.75), 0), .4); bring('steel_frame_shelves_01', (-3.30, Y(4.6), 0), H, size=2.1); bring('metal_jerrycan', (-3.2, Y(-4.2), 0), .7); bring('drawer_cabinet', (-3.30, Y(-5.2), 0), H)
for n, z, h, r in (('cardboard_box_01', 4.3, .62, .1), ('oil_tin', 4.85, .62, .4), ('can_rusted', 4.2, 1.22, .2), ('metal_toolbox', 4.7, 1.22, H)): bring(n, (-3.28, Y(z), h), r)
bring('painted_wooden_shelves', (4.35, Y(-1.), 0), -H); bring('wooden_crate_01', (4.1, Y(1.2), 0), .2); bring('metal_jerrycan', (4.2, Y(2.3), 0), 2.2)
bring('hanging_industrial_lamp', (-2.92, Y(.30), 2.30), 0)
print('STATIC', len(STAT), sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in STAT))

# ---------- light
def area(name, at, to, sx, sy, power, c):
    q = bpy.data.lights.new(name, 'AREA'); q.shape = 'RECTANGLE'; q.size = sx; q.size_y = sy; q.energy = power; q.color = c; o = bpy.data.objects.new(name, q); o.location = at; o.rotation_euler = (Vector(to) - Vector(at)).to_track_quat('-Z', 'Z').to_euler(); col.objects.link(o); return o
LAMP = bpy.data.lights.new('lamp', 'SPOT'); LAMP.energy = 125; LAMP.color = (1, .69, .40); LAMP.shadow_soft_size = .055; LAMP.spot_size = 2.35; LAMP.spot_blend = .35; lo = bpy.data.objects.new('lamp', LAMP); lo.location = (-2.92, Y(.30), 2.27); col.objects.link(lo)
DOOR = area('door', (.8, Y(7.9), 1.7), (-.6, Y(0), 1.3), 5.6, 3.0, 420, (1, .74, .46))
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.0, .0, .0, 1)
pr = bpy.context.preferences.addons['cycles'].preferences; cy = sc.cycles; sc.render.engine = 'CYCLES'
for t in ('OPTIX', 'HIP'):
    try:
        pr.compute_device_type = t; pr.get_devices()
        if any(d.type == t for d in pr.devices):
            for d in pr.devices: d.use = d.type == t
            cy.device = 'GPU'; print('DEVICE', t); break
    except Exception as e: print('no', t)
cy.samples = SPP; cy.use_denoising = True; cy.max_bounces = 12; cy.diffuse_bounces = 6; cy.transmission_bounces = 10; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; cy.sample_clamp_indirect = 8
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'workshop.blend'))

if MODE == 'preview':
    DUR = lambda k: 12 / 2 ** k; ST = lambda k: 24 - 24 / 2 ** k; Z = lambda k: 1.30 - (ST(k) + DUR(k) * .47) * .10
    with bpy.data.libraries.load(os.environ['ENGINE']) as (a, c): c.objects = [n for n in a.objects if n.startswith('part')]
    base = [o for o in c.objects if o]
    for k in range(int(os.environ.get('N', 6))):
        S = DUR(k) * .06; M = Matrix.Translation((BX, Y(Z(k)), BY + .012 * S)) @ Matrix.Rotation(H, 4, 'Z') @ Matrix.Scale(S, 4)
        for o in base: q = bpy.data.objects.new(o.name, o.data); col.objects.link(q); q.matrix_world = M @ Matrix.Translation(o.location)
    CAMS = {'a': ((-1.286, Y(.808), 1.718), (BX, Y(.736), BY + .432), 40), 'b': ((-1.50, Y(.55), 1.50), (BX, Y(.42), BY + .36), 40), 'c': ((-1.12, Y(-.42), 1.62), (BX, Y(.06), BY + .13), 50), 'd': ((-.2, Y(-1.6), 1.6), (-3.2, Y(1.0), 1.3), 55)}
    cd = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', cd); col.objects.link(cam); sc.camera = cam; cd.sensor_fit = 'VERTICAL'; cd.clip_start = .01; sc.render.resolution_x, sc.render.resolution_y = 1920, 1080
    DOOR.data.energy *= float(os.environ.get('DOOR', 1))
    for s in os.environ.get('SHOT', 'a'):
        p, t, f = CAMS[s]; cam.location = p; cam.rotation_euler = (Vector(t) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); cd.angle_y = math.radians(f); sc.render.filepath = os.path.join(OUT, f'ws_{s}.png'); bpy.ops.render.render(write_still=True)
    print('DONE')

if MODE == 'bake':
    # ---------- everything that never moves becomes two meshes: the bench and what is near it, and the rest of the room
    import numpy as np, json
    def near(o):
        v = [o.matrix_world @ Vector(c) for c in o.bound_box]; c = sum(v, Vector()) / 8; return c.x < -2.4 and -1.75 < c.y < 2.45 and .82 < c.z < 2.6 and o.name not in ('wallL', 'floor')
    # the stretch of wall behind the bench gets its own quad, so that it can have its own share of the map
    G = {'bench': [o for o in STAT if near(o)], 'room': [o for o in STAT if not near(o)]}; RES = {'bench': 2048, 'room': 2048}; blob = bytearray(); man = {'mats': [], 'mesh': {}}; mats = {}
    def join(L, name):
        bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in L]; bpy.context.view_layer.objects.active = L[0]; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); bpy.ops.object.join(); o = bpy.context.object; o.name = name; return o
    for g, L in G.items():
        o = join(L, g); lm = o.data.uv_layers.new(name='LM'); o.data.uv_layers.active = lm
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=.0, area_weight=.2); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(rotate=True, margin_method='FRACTION', margin=.0012); bpy.ops.object.mode_set(mode='OBJECT'); G[g] = o
        print('GROUP', g, len(o.data.polygons), len(o.data.materials))
    def bake(o, res, kind, name):
        im = bpy.data.images.new(name, res, res, float_buffer=True, alpha=False); im.colorspace_settings.name = 'Non-Color'
        for m in o.data.materials:
            n = m.node_tree.nodes; t = n.get('BK') or n.new('ShaderNodeTexImage'); t.name = 'BK'; t.image = im; n.active = t
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; o.data.uv_layers.active = o.data.uv_layers['LM']; b = sc.render.bake; b.use_pass_color = False; b.use_pass_direct = 'D' in kind; b.use_pass_indirect = 'I' in kind; b.margin = 6; b.use_clear = True
        bpy.ops.object.bake(type='DIFFUSE'); a = np.empty(res * res * 4, np.float32); im.pixels.foreach_get(a); bpy.data.images.remove(im); return a.reshape(res, res, 4)[::-1, :, :3]
    def on(l, d): lo.hide_render = not l; DOOR.hide_render = not d
    cy.use_denoising = False
    for g, o in G.items():
        for name, k, l, d in (('lampD', 'D', 1, 0), ('lampI', 'I', 1, 0), ('door', 'DI', 0, 1)):
            on(l, d); a = bake(o, RES[g], k, name); np.save(os.path.join(OUT, f'lm_{g}_{name}.npy'), a.astype(np.float32)); print('BAKED', g, name, float(a.mean()), float(np.percentile(a, 99.5)))
    # the workshop as the brass sees it, from over the middle of the bench
    cy.use_denoising = True; cy.samples = max(SPP, 512); cd = bpy.data.cameras.new('p'); cam = bpy.data.objects.new('p', cd); col.objects.link(cam); sc.camera = cam; cd.type = 'PANO'
    try: cd.panorama_type = 'EQUIRECTANGULAR'
    except Exception: cd.cycles.panorama_type = 'EQUIRECTANGULAR'
    lo.visible_camera = False; cam.location = (BX + .06, Y(.42), BY + .30); cam.rotation_euler = (H, 0, 0); sc.render.resolution_x, sc.render.resolution_y = 2048, 1024; sc.render.image_settings.file_format = 'OPEN_EXR'; sc.render.image_settings.color_depth = '32'; sc.view_settings.view_transform = 'Raw'; sc.view_settings.look = 'None'
    for name, l, d in (('lamp', 1, 0), ('door', 0, 1)): on(l, d); sc.render.filepath = os.path.join(OUT, f'probe_{name}.exr'); bpy.ops.render.render(write_still=True); im = bpy.data.images.load(sc.render.filepath); im.colorspace_settings.name = 'Non-Color'; a = np.empty(2048 * 1024 * 4, np.float32); im.pixels.foreach_get(a); np.save(os.path.join(OUT, f'probe_{name}.npy'), a.reshape(1024, 2048, 4)[::-1, :, :3]); print('PROBE', name, float(a.mean()))
    # geometry
    for g, o in G.items():
        me = o.data; me.calc_loop_triangles(); cn = me.corner_normals; uv, lm = me.uv_layers['UVMap'].data, me.uv_layers['LM'].data; by = {}
        for t in me.loop_triangles: by.setdefault(t.material_index, []).extend(t.loops)
        P_, N_, U_, L_, I_, grp, key = [], [], [], [], [], [], {}
        for mi, loops in sorted(by.items()):
            m = me.materials[mi]; st = len(I_)
            for li in loops:
                vi = me.loops[li].vertex_index; nn = cn[li].vector; a, b_ = uv[li].uv, lm[li].uv; k = (vi, round(a.x, 4), round(a.y, 4), round(b_.x, 5), round(b_.y, 5), round(nn.x, 1), round(nn.y, 1), round(nn.z, 1))
                if k not in key: c = me.vertices[vi].co; key[k] = len(P_); P_.append((c.x, c.z, -c.y)); N_.append((nn.x, nn.z, -nn.y)); U_.append((a.x, a.y)); L_.append((b_.x, b_.y))
                I_.append(key[k])
            grp.append((m.name, st, len(I_) - st)); mats[m.name] = m
        ent = {'n': len(P_), 'i': len(I_), 'groups': grp, 'off': []}
        for arr in (np.array(P_, np.float32), np.concatenate([np.round(np.array(N_) * 127), np.zeros((len(N_), 1))], 1).astype(np.int8), np.array(U_, np.float32), np.round(np.clip(np.array(L_), 0, 1) * 65535).astype(np.uint16), np.array(I_, np.uint32)): ent['off'].append(len(blob)); blob += arr.tobytes(); blob += b'\0' * (-len(blob) % 4)
        man['mesh'][g] = ent; print('GEO', g, len(P_), len(I_) // 3)
    # which picture each surface uses
    def tex(m, sock):
        b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); q = [b.inputs[sock]]; seen = 0
        while q and seen < 40:
            i = q.pop(0); seen += 1
            for l in i.links:
                if l.from_node.type == 'TEX_IMAGE' and l.from_node.name != 'BK': return bpy.path.abspath(l.from_node.image.filepath)
                q += list(l.from_node.inputs)
    for n, m in mats.items():
        b = next(q for q in m.node_tree.nodes if q.type == 'BSDF_PRINCIPLED'); mp = next((q for q in m.node_tree.nodes if q.type == 'MAPPING'), None); mx = next((q for q in m.node_tree.nodes if q.type == 'MIX' and q.blend_type == 'MULTIPLY'), None); mr = next((q for q in m.node_tree.nodes if q.type == 'MATH' and q.operation == 'MULTIPLY'), None)
        man['mats'].append(dict(name=n, d=tex(m, 'Base Color'), r=tex(m, 'Roughness'), n=tex(m, 'Normal'), col=list(b.inputs['Base Color'].default_value)[:3], rough=b.inputs['Roughness'].default_value, metal=b.inputs['Metallic'].default_value, scale=mp.inputs['Scale'].default_value[0] if mp else 1, tint=list(mx.inputs['B'].default_value)[:3] if mx else [1, 1, 1], rk=mr.inputs[1].default_value if mr else 1, metalTex=bool(b.inputs['Metallic'].links)))
    open(os.path.join(OUT, 'workshop.bin'), 'wb').write(blob); json.dump(man, open(os.path.join(OUT, 'workshop.json'), 'w')); print('DONE', len(blob))
