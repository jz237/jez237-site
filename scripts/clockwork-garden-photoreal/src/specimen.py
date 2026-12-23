"""Models on a plain table, for checking: -- out.png lens "module.fn(args)@x,y[,scale]; …" camx,camy,camz tx,ty,tz [spp]"""
import bpy, sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from organic import *; import render_setup as rs, flora
try: import fauna
except ImportError: pass
a = sys.argv[sys.argv.index('--') + 1:]; bpy.ops.wm.read_factory_settings(use_empty=True); c = bpy.context.scene.collection; v = lambda s: tuple(map(float, s.split(',')))
for q in a[2].split(';'):
    e, at = q.rsplit('@', 1); at = v(at); s = eval(e.strip()); s = s[0] if isinstance(s, tuple) else s; print(e.strip(), 'points', len(s.V), 'faces', len(s.F)); s.obj('o', c, Matrix.Translation((at[0], at[1], at[3] if len(at) > 3 else 0)) @ Matrix.Scale(at[2] if len(at) > 2 else 1, 4))
g = Mat('g'); bpy.ops.mesh.primitive_plane_add(size=40); bpy.context.object.data.materials.append(g.done(g.n('BsdfDiffuse', {'Color': (.10, .095, .085)}))); rs.world_hdri('sunny_rose_garden', .7); rs.camera(v(a[3]), v(a[4]), float(a[1]), 16, 1); sc = bpy.context.scene; sc.camera.data.dof.use_dof = False; rs.cycles(1600, 900, int(a[5]) if len(a) > 5 else 40); sc.view_settings.exposure = .3; sc.render.filepath = os.path.abspath(a[0]); bpy.ops.render.render(write_still=True)
