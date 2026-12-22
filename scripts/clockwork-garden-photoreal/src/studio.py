"""Look-dev: the bee or the bloom alone under a soft window light.  blender -b -P studio.py -- bee|flower [yaw] [px] [samples]"""
import bpy, sys, os, math, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *; import render_setup as rs
a = sys.argv[sys.argv.index('--') + 1:]; what = a[0]; yaw = float(a[1]) if len(a) > 1 else .7; px = int(a[2]) if len(a) > 2 else 1100; spp = int(a[3]) if len(a) > 3 else 96; pitch = float(a[4]) if len(a) > 4 else .42; dist = float(a[5]) if len(a) > 5 else 0
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; t0 = time.time()
rs.world_hdri('abandoned_greenhouse', 1.0, 0.4)
if what == 'bee':
    import bee; bee.build(sc.collection); tgt = Vector((-.003, 0, -.0005)); D = dist or .075
    mesh_obj('floor', [(-300, -300, -6.75), (300, -300, -6.75), (300, 300, -6.75), (-300, 300, -6.75)], [(0, 1, 2, 3)], Mat('fl').done(Mat('x').n('BsdfDiffuse')) if False else None)
else:
    import flower; M = flower.materials(); flower.bloom('bloom', M, 3); tgt = Vector((0, 0, .004)); D = dist or .16
rs.sun((-.55, .75, .62), 4.0, (1, .86, .68), 1.2)
rs.camera(tgt + Vector((math.cos(yaw) * math.cos(pitch), -math.sin(yaw) * math.cos(pitch), math.sin(pitch))) * D, tgt, 60, 16, D)
rs.cycles(px, int(px * .75), spp); print('BUILD %.1fs' % (time.time() - t0)); t0 = time.time()
sc.render.filepath = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'renders', f'studio_{what}_{int(yaw*100)}.png'); bpy.ops.render.render(write_still=True); print('RENDER %.1fs' % (time.time() - t0))
