"""A quick look at the saved stage: -- out.png px,py,pz tx,ty,tz lens spp [scale]"""
import bpy, sys, os
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', '..', 'clockwork-garden-photoreal', 'src')); import render_setup as rs
a = sys.argv[sys.argv.index('--') + 1:]; bpy.ops.wm.open_mainfile(filepath=os.path.join(HERE, '..', 'work', 'stage.blend')); v = lambda s: tuple(map(float, s.split(',')))
rs.camera(v(a[1]), v(a[2]), float(a[3]), 16, 2.0); bpy.context.scene.camera.data.dof.use_dof = False; rs.cycles(1920, 1080, int(a[4])); sc = bpy.context.scene; sc.render.resolution_percentage = int(a[5]) if len(a) > 5 else 50; sc.view_settings.exposure = .4; sc.render.filepath = os.path.abspath(a[0]); bpy.ops.render.render(write_still=True)
