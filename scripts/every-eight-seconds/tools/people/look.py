# blender: look.py -- <in.glb> <out prefix> : neutral-lit front / left / back / face / hands renders and mesh facts
import bpy, sys, math, mathutils as M
a = sys.argv[sys.argv.index('--') + 1:]; src, out = a[:2]; bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=src)
S = bpy.context.scene; ms = [o for o in S.objects if o.type == 'MESH' and len(o.data.vertices) > 500]
for o in S.objects:
    if o.type == 'MESH' and o not in ms: o.hide_render = True
bpy.context.view_layer.update(); pts = [o.matrix_world @ v.co for o in ms for v in list(o.data.vertices)[::17]]
lo = M.Vector([min(p[i] for p in pts) for i in range(3)]); hi = M.Vector([max(p[i] for p in pts) for i in range(3)]); h = hi.z - lo.z; c = (lo + hi) / 2
print('MESH', src.split('\\')[-1], [(o.name, len(o.data.vertices), len(o.data.polygons), [m.name for m in o.data.materials], [g.name for g in o.vertex_groups][:80]) for o in ms], 'lo', tuple(round(x, 3) for x in lo), 'hi', tuple(round(x, 3) for x in hi), [(i.name, tuple(i.size)) for i in bpy.data.images])
for ar in [o for o in S.objects if o.type == 'ARMATURE']: print('RIG', ar.name, ar.scale[:], [(b.name, tuple(round(x, 3) for x in (ar.matrix_world @ b.head_local))) for b in ar.data.bones])
S.render.engine = 'CYCLES'; S.cycles.samples = 48; S.cycles.use_denoising = True
P = bpy.context.preferences.addons['cycles'].preferences; P.compute_device_type = 'OPTIX'; P.get_devices(); [setattr(d, 'use', d.type == 'OPTIX') for d in P.devices]; S.cycles.device = 'GPU'
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.5, .55, .62, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .55
sun = bpy.data.objects.new('s', bpy.data.lights.new('s', 'SUN')); sun.data.energy = 2.2; sun.data.angle = .4; S.collection.objects.link(sun)
cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); S.collection.objects.link(cam); S.camera = cam; cam.data.type = 'ORTHO'; S.view_settings.view_transform = 'AgX'
def shot(n, az, z, span, W=620, H=900, x=0.0):  # az 0 = front (-Y)
    d = M.Vector((math.sin(az), -math.cos(az), 0)); r = M.Vector((math.cos(az), math.sin(az), 0)); cam.location = M.Vector((c.x, c.y, lo.z + h * z)) + d * h * 3 + r * x * h; cam.rotation_euler = (math.pi / 2, 0, az); cam.data.ortho_scale = h * span; sun.rotation_euler = (math.radians(50), 0, az + .7)
    S.render.resolution_x = W; S.render.resolution_y = H; S.render.filepath = f'{out}_{n}.png'; bpy.ops.render.render(write_still=True)
shot('front', 0, .5, 1.08); shot('left', math.pi / 2, .5, 1.08); shot('back', math.pi, .5, 1.08); shot('face', .35, .9, .24, 620, 620); shot('neck', math.pi + .3, .84, .36, 620, 620); shot('legs', math.pi, .16, .4, 620, 620)
