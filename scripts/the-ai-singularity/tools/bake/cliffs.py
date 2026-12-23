# blender -b --python cliffs.py -- <ph dir> <out dir> name:tris ...   scanned rock to web GLB, true size, centred, base at 0
import bpy, sys, os
from mathutils import Matrix, Vector
A = sys.argv[sys.argv.index('--') + 1:]; PH, OUT = A[:2]; os.makedirs(OUT, exist_ok=True)
for a in A[2:]:
    n, t = a.split(':'); bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=f'{PH}/{n}/{n}.gltf'); ms = [o for o in bpy.data.objects if o.type == 'MESH']
    for o in ms: o.data = o.data.copy(); o.data.transform(o.matrix_world); o.parent = None; o.matrix_world = Matrix()
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in ms]; bpy.context.view_layer.objects.active = ms[0]
    if len(ms) > 1: bpy.ops.object.join()
    o = bpy.context.object; k = sum(len(p.vertices) - 2 for p in o.data.polygons)
    if k > int(t): m = o.modifiers.new('d', 'DECIMATE'); m.ratio = int(t) / k; bpy.ops.object.modifier_apply(modifier='d')
    v = [q.co for q in o.data.vertices]; lo = Vector([min(q[i] for q in v) for i in range(3)]); hi = Vector([max(q[i] for q in v) for i in range(3)]); o.data.transform(Matrix.Translation(-Vector(((lo.x + hi.x) / 2, (lo.y + hi.y) / 2, lo.z))))
    for im in bpy.data.images:
        if im.size[0] > 1024 and im.has_data or im.size[0] > 1024: s = 2048 if 'diff' in im.name.lower() or 'col' in im.name.lower() else 1024; im.scale(s, s)
    f = f'{OUT}/{n}.glb'; bpy.ops.export_scene.gltf(filepath=f, export_format='GLB', use_selection=True, export_image_format='WEBP', export_image_quality=80, export_yup=True); print('ROCK', n, [round(q, 2) for q in hi - lo], k, '->', len(o.data.polygons), os.path.getsize(f) // 1024, 'KB', len(ms))
