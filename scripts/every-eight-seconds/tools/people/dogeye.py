# blender: dogeye.py -- <name> : flat colour views of a dog's head (front and left side), 30 cm across, plus a ray cast helper for eye positions given on argv as x,z pairs
import bpy, sys, os, math, mathutils as M
E = os.environ['E8']; a = sys.argv[sys.argv.index('--') + 1:]; n = a[0]; bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=os.path.join(E, 'out', n + '.glb')); S = bpy.context.scene; me = [o for o in S.objects if o.type == 'MESH' and len(o.data.vertices) > 500][0]
if len(a) > 1:
    from mathutils.bvhtree import BVHTree
    import bmesh
    bm = bmesh.new(); bm.from_mesh(me.data); bm.transform(me.matrix_world); T = BVHTree.FromBMesh(bm)
    for q in a[1:]: x, z = map(float, q.split(',')); h = T.ray_cast(M.Vector((x, -2, z)), M.Vector((0, 1, 0))); print('HIT', x, z, [round(v, 4) for v in h[0]], [round(v, 3) for v in h[1]])
    sys.exit(0)
for m in bpy.data.materials:
    nt = m.node_tree; b = next((q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'), None)
    if b: s = b.inputs['Base Color'].links[0].from_socket; e = nt.nodes.new('ShaderNodeEmission'); nt.links.new(s, e.inputs[0]); nt.links.new(e.outputs[0], next(q for q in nt.nodes if q.type == 'OUTPUT_MATERIAL').inputs[0])
S.render.engine = 'CYCLES'; S.cycles.samples = 16; S.cycles.device = 'CPU'; S.view_settings.view_transform = 'Standard'; cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); S.collection.objects.link(cam); S.camera = cam; cam.data.type = 'ORTHO'; cam.data.ortho_scale = .30; S.render.resolution_x = S.render.resolution_y = 960; z = .455 if 'sit' in n else .46; y = -.19 if 'sit' in n else -.40
for v, loc, rot in (('front', (0, -2, z), 0), ('side', (-2, y, z), -math.pi / 2)): cam.location = loc; cam.rotation_euler = (math.pi / 2, 0, rot); S.render.filepath = os.path.join(E, 'out', f'dogeye_{n}_{v}.png'); bpy.ops.render.render(write_still=True)
