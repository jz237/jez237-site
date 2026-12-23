# blender: grid.py -- <in.glb> <out prefix> <height> : side and back orthographic views with a 5 cm grid, for finding joints
import bpy, sys, math, mathutils as M
a = sys.argv[sys.argv.index('--') + 1:]; bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=a[0]); S = bpy.context.scene; H = float(a[2])
me = [o for o in S.objects if o.type == 'MESH' and len(o.data.vertices) > 500][0]; bpy.context.view_layer.update(); p = [me.matrix_world @ v.co for v in me.data.vertices]; lo = [min(q[i] for q in p) for i in range(3)]; hi = [max(q[i] for q in p) for i in range(3)]; k = H / (hi[2] - lo[2])
T = M.Matrix.Diagonal((k, k, k, 1)) @ M.Matrix.Translation((-(lo[0] + hi[0]) / 2, -(lo[1] + hi[1]) / 2, -lo[2])) @ me.matrix_world; me.parent = None; me.matrix_world = M.Matrix(); me.data.transform(T); print('EXT', [round(k * (hi[i] - lo[i]), 3) for i in range(3)])
S.render.engine = 'CYCLES'; S.cycles.samples = 24; S.cycles.use_denoising = True; P = bpy.context.preferences.addons['cycles'].preferences; P.compute_device_type = 'OPTIX'; P.get_devices(); [setattr(d, 'use', d.type == 'OPTIX') for d in P.devices]; S.cycles.device = 'GPU'
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[1].default_value = 1.6; cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); S.collection.objects.link(cam); S.camera = cam; cam.data.type = 'ORTHO'; cam.data.ortho_scale = 1.0; S.render.resolution_x = S.render.resolution_y = 1000
for n, az in (('side', -math.pi / 2), ('front', 0)):
    cam.location = (math.sin(az) * 3, -math.cos(az) * 3, .45); cam.rotation_euler = (math.pi / 2, 0, az); S.render.filepath = f'{a[1]}_{n}.png'; bpy.ops.render.render(write_still=True)
