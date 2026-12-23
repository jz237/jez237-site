# blender -b --python dog.py -- <in.glb> <out.glb> <shoulder-to-ground height of the back, m>: a dog facing +z, paws on the ground
import bpy, sys, numpy as np
from mathutils import Matrix, Vector
A = sys.argv[sys.argv.index('--') + 1:]; bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=A[0]); o = [q for q in bpy.data.objects if q.type == 'MESH'][0]; o.data.transform(o.matrix_world); o.parent = None; o.matrix_world = Matrix(); P = np.array([v.co for v in o.data.vertices]); lo, hi = P.min(0), P.max(0); print('BOX', (hi - lo).round(3))
ax = 0 if hi[0] - lo[0] > hi[1] - lo[1] else 1; L = P[:, ax]; top = lambda a, b: P[(L > lo[ax] + (hi[ax] - lo[ax]) * a) & (L < lo[ax] + (hi[ax] - lo[ax]) * b)][:, 2].max(); e0, e1 = top(0, .22), top(.78, 1); head = 1 if e1 > e0 else -1; back = top(.42, .58); k = float(A[2]) / (back - lo[2]); print('AXIS', ax, 'HEAD', head, 'ENDS', e0, e1, 'BACK', back)
# blender -y is film +z
ang = {(1, -1): 0, (1, 1): np.pi, (0, 1): -np.pi / 2, (0, -1): np.pi / 2}[(ax, head)]; c = (lo + hi) / 2; o.data.transform(Matrix.Rotation(ang, 4, 'Z') @ Matrix.Scale(k, 4) @ Matrix.Translation((-c[0], -c[1], -lo[2]))); P = np.array([v.co for v in o.data.vertices]); print('OUT', P.min(0).round(3), P.max(0).round(3)); lg = P[P[:, 2] < .05]; print('PAWS y', np.percentile(lg[:, 1], [5, 25, 50, 75, 95]).round(3))
for im in bpy.data.images:
    if im.size[0] > 1024: im.scale(1024, 1024)
bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.export_scene.gltf(filepath=A[1], export_format='GLB', use_selection=True, export_image_format='WEBP', export_image_quality=82, export_yup=True)
