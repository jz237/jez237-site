"""Stills from anywhere in the finished house.
  blender -b … -P survey.py -- build            make the stage, save it to renders/stage.blend
  blender -b renders/stage.blend … -P survey.py -- out-prefix "x,y,z tx,ty,tz lens; …" [spp] [width]"""
import bpy, sys, os, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); A = sys.argv[sys.argv.index('--') + 1:]; HERE = os.path.dirname(os.path.abspath(__file__)); F = os.path.join(HERE, '..', 'renders', 'stage.blend')
if A[0] == 'build':
    sys.argv = sys.argv[:sys.argv.index('--') + 1] + ['s1']; import film; t = time.time(); st = film.Stage(seed=3); print('STAGE %.1fs' % (time.time() - t)); bpy.ops.wm.save_as_mainfile(filepath=F, compress=False)
else:
    from mathutils import Vector
    import render_setup as rs
    sc = bpy.context.scene; rs.cycles(1920, 1080, int(A[2]) if len(A) > 2 else 24, noise_thr=.05); r = sc.render; r.resolution_percentage = int(float(A[3]) / 19.2) if len(A) > 3 else 45; r.use_persistent_data = True; sc.view_settings.exposure = .8; r.image_settings.file_format = 'PNG'
    cd = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cd); sc.collection.objects.link(co); sc.camera = co; cd.clip_start = .004; cd.clip_end = 400
    for i, q in enumerate(x for x in A[1].split(';') if x.strip()): p, t, l = q.split(); p, t = (Vector(map(float, w.split(','))) for w in (p, t)); co.location = p; co.rotation_euler = (t - p).to_track_quat('-Z', 'Y').to_euler(); cd.lens = float(l); r.filepath = f'{A[0]}{i}.png'; bpy.ops.render.render(write_still=True)
