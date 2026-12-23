# blender: eyes.py -- <name> : front view of the head, 24 cm across, centred on the skull; flat colour so the eyes can be measured
import bpy, sys, os, json, math
E = os.environ['E8']; n = sys.argv[-1]; bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=os.path.join(E, 'out', n + '.glb')); S = bpy.context.scene; f = json.load(open(os.path.join(E, 'out', n + '.json'))); h = f['bones']['Head']; c = f.get('skull') or [h[0], -h[2], h[1] + .11, .09]
for m in bpy.data.materials:
    nt = m.node_tree; b = next((q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'), None)
    if not b: continue
    s = b.inputs['Base Color'].links[0].from_socket; e = nt.nodes.new('ShaderNodeEmission'); nt.links.new(s, e.inputs[0]); nt.links.new(e.outputs[0], next(q for q in nt.nodes if q.type == 'OUTPUT_MATERIAL').inputs[0])
S.render.engine = 'CYCLES'; S.cycles.samples = 16; S.cycles.device = 'CPU'; S.view_settings.view_transform = 'Standard'; cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); S.collection.objects.link(cam); S.camera = cam; cam.data.type = 'ORTHO'; cam.data.ortho_scale = .24; cam.location = (c[0], -2, c[2] - .02); cam.rotation_euler = (math.pi / 2, 0, 0); S.render.resolution_x = S.render.resolution_y = 960; S.render.filepath = os.path.join(E, 'out', 'eyes_' + n + '.png'); bpy.ops.render.render(write_still=True); print('EYE', n, c[0], c[2] - .02)
