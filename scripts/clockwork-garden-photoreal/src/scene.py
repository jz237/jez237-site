"""The test shot.  blender -b -P scene.py -- [px] [samples] [name] [key=value …]"""
import bpy, sys, os, math, time, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from mathutils.bvhtree import BVHTree
from lib import *; import render_setup as rs, flower, bee, house
A = sys.argv[sys.argv.index('--') + 1:]; pos = [a for a in A if '=' not in a]; K = {k: float(v) for k, v in (a.split('=') for a in A if '=' in a)}
px, spp, name = int(pos[0]) if pos else 900, int(pos[1]) if len(pos) > 1 else 48, pos[2] if len(pos) > 2 else 'test'; g = K.get
t0 = time.time(); bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; root = sc.collection
# ---- the bloom
FM = flower.materials(); BP = Vector((0, 0, 1.02)); nrm = Vector((g('nx', .10), g('ny', -.42), 1)).normalized(); BR = frame(nrm, Vector((0, 1, 0))).to_4x4(); BM = Matrix.Translation(BP) @ BR @ Matrix.Rotation(g('spin', .35), 4, 'Z')
def place(col, M):
    for o in col.objects: o.matrix_world = M @ o.matrix_world
hero = flower.bloom('hero', FM, int(g('seed', 3)), 1.0, root, 1.0); place(hero, BM); bpy.context.view_layer.update()
dg = bpy.context.evaluated_depsgraph_get()
def bvh(objs):
    V, F = [], []
    for o in objs:
        e = o.evaluated_get(dg); me = e.to_mesh(); n = len(V); V += [e.matrix_world @ v.co for v in me.vertices]; F += [tuple(i + n for i in p.vertices) for p in me.polygons]; e.to_mesh_clear()
    return BVHTree.FromPolygons(V, F), V, F
surf, _, _ = bvh([o for o in hero.objects if o.type == 'MESH' and 'filament' not in o.name]); pet, PV, PF = bvh([o for o in hero.objects if '_p' in o.name])
# ---- the bee, set down on it: heading, where its thorax is, then as low as the flower lets it
hd = g('head', 2.55); at = Vector((g('bx', 9.5), g('by', 3.0), 0)) * MM; pitch = g('pitch', .20)
Zb = nrm; Xb = (BR.to_3x3() @ Vector((math.cos(hd), math.sin(hd), 0))).normalized(); Xb = (Xb - Zb * math.tan(pitch)).normalized(); Yb = Zb.cross(Xb).normalized(); Zb = Xb.cross(Yb); R3 = Matrix((Xb, Yb, Zb)).transposed(); base = BP + BR.to_3x3() @ at
def down(p):
    h = surf.ray_cast(p + Zb * .05, -Zb, .12); return h[0]
need = []
for i in range(9):
    for j in range(7):
        x, y = -13 + i * 2.6, -3 + j; p = base + R3 @ (Vector((x, y, 0)) * MM); h = down(p); 
        if h: bot = -3.6 * math.sqrt(max(.05, 1 - (y / 4.4) ** 2)) - (1.6 if x < -10 else 0); need.append((h - p).dot(Zb) / MM - bot)
lift = float(np.quantile(need, g('q', .75))) + g('lift', .1); org = base + Zb * lift * MM; BeeM = Matrix.Translation(org) @ R3.to_4x4(); print('LIFT', lift)
def cast(x, y):
    p = org + R3 @ (Vector((x, y, 0)) * MM); h = down(p); z = (h - p).dot(Zb) / MM if h else -7.5; return max(-10.5, min(-3.2, z))
bc, BMs = bee.build(root, cast); place(bc, BeeM)
# ---- dew and spilt pollen on the petals
r = random.Random(12); ar = np.array([((PV[f[1]] - PV[f[0]]).cross(PV[f[2]] - PV[f[0]])).length for f in PF]); cum = np.cumsum(ar); wat = Mat('water'); wg = wat.n('BsdfGlass', {'IOR': 1.333, 'Roughness': .035}); lp = wat.n('LightPath'); tr = wat.n('BsdfTransparent', {'Color': wat.ramp(wat.n('LayerWeight', {'Blend': .5}).outputs['Facing'], [(0, (1.0, 1.0, 1.0)), (.35, (.95, .95, .95)), (.75, (.34, .34, .34))])}); wat = wat.done(wat.n('MixShader', {0: wat.math('MAXIMUM', lp.outputs['Is Shadow Ray'], lp.outputs['Is Diffuse Ray']), 1: wg.outputs[0], 2: tr.outputs[0]}))
db, pb = Build(), Build(); nd = 0
while nd < int(g('dew', 150)):
    f = PF[int(np.searchsorted(cum, r.random() * cum[-1]))]; a, b, c_ = (PV[f[k]] for k in range(3)); n = (b - a).cross(c_ - a).normalized(); n = n if n.z > 0 else -n
    if n.z < .35: continue
    q = (a + b + c_) / 3
    h = pet.ray_cast(q + n * .012, -n, .02)
    if not h[0] or (h[0] - q).length > .0012: continue
    s = min(1.35, .24 * (1 - r.random()) ** -.62); R = frame(n); db.add('w', *ellipsoid((h[0] / MM) + n * s * .42, (s, s * r.uniform(.9, 1.0), s * .74), 28, 18, R)); nd += 1
mesh_obj('dew', *db.parts['w'][:2], wat, root)
for _ in range(2200):
    d = r.expovariate(1 / 6.5) + 5; a = r.uniform(0, 6.283); p = BP + BR.to_3x3() @ (Vector((math.cos(a) * d, math.sin(a) * d, 40)) * MM); h = pet.ray_cast(p, -nrm, .08)
    if h[0]: pb.add('p', *ellipsoid(h[0] / MM + nrm * .04, (r.uniform(.045, .08),) * 3, 6, 4))
mesh_obj('pollen_spill', *pb.parts['p'][:2], FM['pollen'], root)
# ---- its stem and its neighbours
sm = coll('stems'); s0 = BP / MM - nrm * .8; flower.stem('stem', [s0, s0 - nrm * 14 + Vector((0, 0, -6)), Vector((6, 55, 890)), Vector((14, 95, 560)), Vector((10, 90, 90))], FM, sm)
if not g('nohouse', 0):
    for k, (x, y, z, nx, ny, op, sd) in enumerate(((-.135, .17, .955, -.35, -.25, .85, 5), (.17, .30, 1.0, .30, -.45, 1.0, 8), (-.30, .46, 1.07, -.1, -.5, 1.0, 9), (.045, .52, .90, .2, -.3, .7, 14), (-.52, .30, .93, -.3, -.4, .9, 17), (.36, .62, .93, .4, -.3, .9, 19), (-.18, .85, 1.12, 0, -.4, .8, 23))):
        n2 = Vector((nx, ny, 1)).normalized(); q = flower.bloom(f'n{k}', FM, sd, op, root, .5); place(q, Matrix.Translation((x, y, z)) @ frame(n2, Vector((0, 1, 0))).to_4x4()); e = Vector((x, y, z)) / MM; flower.stem(f'ns{k}', [e, e - n2 * 25 + Vector((0, 0, -20)), Vector((x * 1000 * .9 + 10, y * 1000 + 40, 450)), Vector((x * 900, y * 1000 + 30, 90))], FM, sm, fuzz=500)
    for k, (x, y, z) in enumerate(((.085, .10, .985), (-.075, .24, 1.06), (.25, .2, .90))):       # buds
        n2 = Vector((.2 - k * .2, -.3, 1)).normalized(); q = flower.bloom(f'b{k}', FM, 31 + k, -.55, root, .4); place(q, Matrix.Translation((x, y, z)) @ frame(n2).to_4x4() @ Matrix.Scale(.55, 4)); e = Vector((x, y, z)) / MM; flower.stem(f'bs{k}', [e, e - n2 * 18 + Vector((0, 0, -14)), Vector((x * 900, y * 1000 + 30, 500)), Vector((x * 800, y * 1000 + 30, 90))], FM, sm, .8, 500)
    house.shell(coll('shell')); house.ground(coll('ground')); pl = coll('planting'); house.planting(pl)
    rr = random.Random(2); lv = house.LIB['nettle_plant'] + house.LIB['shrub_01'][:4]          # the anemones' own foliage, below and behind the bloom
    for k in range(70): x, y = rr.uniform(-.55, .5), rr.uniform(.07, .85); house.put(pl, rr.choice(lv), (x, y, rr.uniform(.52, .72) + .10 * min(1, y)), rr.uniform(0, 6.28), rr.uniform(.8, 1.35), (rr.gauss(0, .15), rr.gauss(0, .15)))
# ---- light: a low sun over the camera's left shoulder's far side, and a real garden outside the glass
sd = Vector((g('sx', -.62), g('sy', .72), g('sz', .60))).normalized(); w = rs.world_hdri('sunny_rose_garden', g('env', .9), 0, (1.0, g('wg', .93), g('wb', .80))); im = next(n for n in w.node_tree.nodes if n.type == 'TEX_ENVIRONMENT').image; a = np.empty(im.size[0] * im.size[1] * 4, np.float32); im.pixels.foreach_get(a); lum = a.reshape(im.size[1], im.size[0], 4)[..., :3].sum(2); iy, ix = np.unravel_index(int(lum.argmax()), lum.shape); u = (ix + .5) / im.size[0]; az = -2 * math.pi * (u - .5) ; print('HDRI sun elevation', (iy + .5) / im.size[1] * 180 - 90, 'peak', float(lum.max()))
# (Blender's equirectangular map: u = .5 looks along -X … rotate the picture so its sun stands where the lamp does)
hz = Vector((-math.cos(2 * math.pi * (u - .5)), math.sin(2 * math.pi * (u - .5)), 0)); want = math.atan2(sd.y, sd.x); have = math.atan2(hz.y, hz.x); next(n for n in w.node_tree.nodes if n.type == 'MAPPING').inputs['Rotation'].default_value = (0, 0, have - want)
# the bars throw shadows: nudge the sun until the bloom and the bee stand in a clear pane's light
bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); best = (-1, sd); probe = [PV[int(k)] for k in np.linspace(0, len(PV) - 1, 60)] + [org + R3 @ (Vector((x, y, 4)) * MM) for x in (-12, -6, 0, 6) for y in (-3, 3)]
iron = [o for o in bpy.data.objects if o.name.startswith('iron')]
if iron:
    it, _, _ = bvh(iron)
    for da in np.linspace(-.13, .13, 27):
        for de in (-.05, 0, .05):
            d2 = (Matrix.Rotation(float(da), 3, 'Z') @ sd + Vector((0, 0, de))).normalized(); n_ = sum(it.ray_cast(p + d2 * .06, d2, 30)[0] is None for p in probe) - abs(da) * 8
            if n_ > best[0]: best = (n_, d2)
    sd = best[1]; print('SUN clear', round(best[0], 1), 'of', len(probe), tuple(round(x, 2) for x in sd))
rs.sun(sd, g('sun', 7.0), (1, .83, .62), .55)
if g('fog', 0):
    v = Mat('air'); s = v.t.nodes.new('ShaderNodeVolumeScatter'); s.inputs['Density'].default_value = g('fog', 0); s.inputs['Anisotropy'].default_value = .55; v.t.links.new(s.outputs[0], v.out.inputs[1]); mesh_obj('air', [(x, y, z) for x in (-2.1, 3.5) for y in (.35, 20.8) for z in (.0, 4.6)], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], v.m, smooth=False, mm=False)
# ---- the camera
tg = BP + (org - BP) * g('tb', .62) + Vector((g('tx', 0), 0, g('tz', 4))) * MM; ya, pi_, D = g('yaw', -.18), g('cp', .36), g('dist', 170) * MM; cp = tg + Vector((math.sin(ya) * math.cos(pi_), -math.cos(ya) * math.cos(pi_), math.sin(pi_))) * D
eye = org + R3 @ (Vector((6.0, 0, .5)) * MM); look = (tg - cp).normalized(); foc = (eye - cp).dot(look) + g('foc', 0) * MM; rs.camera(cp, tg, g('lens', 45), g('f', 9), foc, g('roll', 0)); print('CAM dist mm', D / MM, 'focus', foc / MM)
# nothing may stand between the lens and the bloom: drop any plant with a leaf in that cone
if not g('nohouse', 0):
    bpy.context.view_layer.update(); cut = 0; cache = {}
    for e in [o for o in pl.objects if o.instance_collection]:
        if e.matrix_world.translation.y > 19: continue
        k = e.instance_collection.name
        if k not in cache: cache[k] = np.concatenate([np.c_[np.array([v.co for v in o.data.vertices]), np.ones(len(o.data.vertices))] @ np.array(o.matrix_local if o.parent else Matrix.LocRotScale(o.location, o.rotation_euler, o.scale)).T for o in e.instance_collection.objects if o.type == 'MESH'])
        P = (cache[k] @ np.array(e.matrix_world).T)[:, :3] - np.array(cp); t = P @ np.array(look); rad = np.linalg.norm(P - t[:, None] * np.array(look), axis=1)
        E = P + np.array(cp); ys_ = E[:, 1] - cp.y; ang = np.degrees(np.arctan2(E[:, 0] - cp.x, np.maximum(ys_, 1e-3)))
        q = E - np.array(BP); ts = q @ np.array(sd); rs_ = np.linalg.norm(q - ts[:, None] * np.array(sd), axis=1); sunny = np.any((ts > .03) & (rs_ < .055))
        near = (t > -.03) & (t < (BP - cp).length + g('gap', .06)); 
        corr = (ys_ > .55) & (ang > g('c0', -9)) & (ang < g('c1', 30)) & (E[:, 2] < 2.35); tall = np.any(corr & (E[:, 2] > cp.z + np.tan(np.radians(np.where(ang > g('pa', 3), g('ph', -13), g('ch', -5)))) * ys_.clip(0, 3) + .05 * (ys_ - 3).clip(0, 20)))
        if sunny or tall or np.any(near & (rad < .03 + np.maximum(t, 0) * .62)): bpy.data.objects.remove(e); cut += 1
    print('CUT', cut)
rs.cycles(px, int(px * 2 / 3), spp, exr=bool(g('exr', 0)), noise_thr=g('nt', .02)); sc.view_settings.exposure = g('ev', 0); print('BUILD %.1fs' % (time.time() - t0)); t0 = time.time()
sc.render.filepath = os.path.join(rs.HERE, '..', 'renders', name + ('.exr' if g('exr', 0) else '.png'))
if g('save', 0): bpy.ops.wm.save_as_mainfile(filepath=os.path.join(rs.HERE, '..', name + '.blend'))
sc.render.image_settings.color_depth = '16'; bpy.ops.render.render(write_still=True); print('RENDER %.1fs' % (time.time() - t0))
