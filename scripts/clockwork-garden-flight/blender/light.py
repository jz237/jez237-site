"""The slow light, worked out ahead by Cycles from work/stage.blend.   -- grid | views | sky | lut   → work/light/"""
import bpy, sys, os, math, time, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); FILM = os.path.join(HERE, '..', '..', 'clockwork-garden-photoreal', 'src'); OUT = os.path.join(HERE, '..', 'work', 'light'); sys.path.insert(0, FILM); os.makedirs(OUT, exist_ok=True); what = sys.argv[sys.argv.index('--') + 1]; T0 = time.time()
import render_setup as rs
GRID = dict(lo=(-2.2, -4.1, .06), step=(.2, .2, .16), n=(30, 126, 31))
def save_img(im, f): a = np.empty(im.size[0] * im.size[1] * 4, np.float32); im.pixels.foreach_get(a); a = a.reshape(im.size[1], im.size[0], 4)[..., :3]; np.save(os.path.join(OUT, f), a.astype(np.float32)); return a
if what == 'lut':
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; n = 48; g = np.arange(n) / (n - 1); lin = 2 ** (g * 16.5 - 10) - 2 ** -10; a = np.ones((n, n * n, 4), np.float32); a[..., 0] = np.tile(lin, n)[None]; a[..., 1] = lin[:, None]; a[..., 2] = np.repeat(lin, n)[None]
    im = bpy.data.images.new('l', n * n, n, float_buffer=True); im.colorspace_settings.name = 'Linear Rec.709'; im.pixels.foreach_set(a.ravel()); sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_depth = '16'; sc.render.image_settings.compression = 0; f = os.path.join(OUT, 'lut.png'); im.save_render(f, scene=sc)
    q = bpy.data.images.load(f); q.colorspace_settings.name = 'Non-Color'; r = save_img(q, 'lut.npy'); k = lambda v: int(round((math.log2(v + 2 ** -10) + 10) / 16.5 * 47)); print('LUT', r.shape, [r[k(v), k(v) * 48 + k(v)].round(3).tolist() for v in (0, .02, .18, 1, 8)]); sys.exit()
bpy.ops.wm.open_mainfile(filepath=os.path.join(HERE, '..', 'work', 'stage.blend')); sc = bpy.context.scene; rs.cycles(512, 256, 128, noise_thr=.01); sun = bpy.data.objects['sun']
for o in bpy.data.objects:
    if o.name.startswith(('dew', 'pollen_spill', 'air')): o.hide_render = True
env = next(n for n in sc.world.node_tree.nodes if n.type == 'TEX_ENVIRONMENT'); w, h = env.image.size; a = np.empty(w * h * 4, np.float32); env.image.pixels.foreach_get(a); a = a.reshape(h, w, 4); a[..., :3] *= np.minimum(1, (1e9 if what == 'grid' else 20) / np.maximum(a[..., :3].max(2, keepdims=True), 1e-6))     # (its small sun would only make fireflies in the views)
im = bpy.data.images.new('env', w, h, float_buffer=True); im.colorspace_settings.name = env.image.colorspace_settings.name; im.pixels.foreach_set(a.ravel()); im.update(); im.pack(); env.image = im; bg = next(n for n in sc.world.node_tree.nodes if n.type == 'BACKGROUND')
if what == 'grid':
    nx, ny, nz = GRID['n']; P = np.stack(np.meshgrid(*[GRID['lo'][i] + GRID['step'][i] * np.arange(GRID['n'][i]) for i in range(3)], indexing='ij'), -1).transpose(2, 1, 0, 3).reshape(-1, 3); N = np.array([(1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)], float); X = np.array([(0, 1, 0), (0, 0, 1), (0, 0, 1), (1, 0, 0), (1, 0, 0), (0, 1, 0)], float); Y = np.cross(N, X); r = .001; F = len(P) * 6
    c = (P[:, None] + N[None] * r).reshape(-1, 3); x = np.tile(X, (len(P), 1)) * r; y = np.tile(Y, (len(P), 1)) * r; V = np.stack([c - x - y, c + x - y, c + x + y, c - x + y], 1).reshape(-1, 3); W = 1024; H = math.ceil(F / W); i = np.arange(F); u0, v0 = i % W, i // W
    me = bpy.data.meshes.new('probes'); me.vertices.add(F * 4); me.vertices.foreach_set('co', V.ravel().astype(np.float32)); me.loops.add(F * 4); me.loops.foreach_set('vertex_index', np.arange(F * 4, dtype=np.int32)); me.polygons.add(F); me.polygons.foreach_set('loop_start', np.arange(F, dtype=np.int32) * 4); me.update(calc_edges=True)
    uv = me.uv_layers.new(name='u'); q = np.stack([np.stack([u0 + a_, v0 + b_], 1) / np.array([W, H]) for a_, b_ in ((0, 0), (1, 0), (1, 1), (0, 1))], 1).astype(np.float32); uv.data.foreach_set('uv', q.ravel())
    ob = bpy.data.objects.new('probes', me); sc.collection.objects.link(ob); m = bpy.data.materials.new('white'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); d = t.nodes.new('ShaderNodeBsdfDiffuse'); d.inputs[0].default_value = (1, 1, 1, 1); o_ = t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(d.outputs[0], o_.inputs[0]); tx = t.nodes.new('ShaderNodeTexImage'); me.materials.append(m)
    for k in ('diffuse', 'glossy', 'transmission', 'volume_scatter', 'shadow'): setattr(ob, 'visible_' + k, False)
    for o in bpy.context.selected_objects: o.select_set(False)
    ob.select_set(True); bpy.context.view_layer.objects.active = ob; sc.cycles.use_adaptive_sampling = False; sc.cycles.use_denoising = False; sc.cycles.samples = 768; sc.render.bake.margin = 0; sc.render.bake.use_clear = True; tot = 0
    for nm, on, st, pf in (('sky', False, None, {'DIRECT', 'INDIRECT'}), ('bounce', True, 0.0, {'INDIRECT'})):
        im2 = bpy.data.images.new(nm, W, H, float_buffer=True, alpha=False); im2.colorspace_settings.name = 'Linear Rec.709'; tx.image = im2; t.nodes.active = tx; sun.hide_render = not on
        if st is not None: bg.inputs[1].default_value = st
        t1 = time.time(); bpy.ops.object.bake(type='DIFFUSE', pass_filter=pf, margin=0); e = save_img(im2, f'grid_{nm}.npy'); print('BAKE', nm, W, H, '%.1fs' % (time.time() - t1), e.mean((0, 1)), flush=True)
else:
    cd = bpy.data.cameras.new('pano'); cd.type = 'PANO'; cd.panorama_type = 'EQUIRECTANGULAR'; cd.clip_start = .001; co = bpy.data.objects.new('pano', cd); sc.collection.objects.link(co); sc.camera = co; co.rotation_euler = (math.pi / 2, 0, 0); sc.render.image_settings.file_format = 'OPEN_EXR'; sc.render.image_settings.color_depth = '32'
    if what == 'sky':
        for o in list(sc.objects): 
            if o is not co: o.hide_render = True
        P = [(0, 0, 1)]; sc.render.resolution_x, sc.render.resolution_y = 2048, 1024; sc.cycles.samples = 16; sc.cycles.use_denoising = False
    else: P = [(-.01, -.05, 1.12), (-.75, 1.4, 1.35), (.9, .8, 1.5), (1.1, 3.5, 1.5), (1.0, -2.0, 1.5), (-.6, 8.3, .9), (1.2, 8.2, 1.5), (1.15, 12.1, 1.0), (.2, 12.2, .7), (1.6, 15.2, 1.3), (0, 15.4, 1.3), (1.0, 19.2, 1.5)]
    for i, p in enumerate(P):
        co.location = p; f = os.path.join(OUT, f'{what}{i}.exr'); sc.render.filepath = f; bpy.ops.render.render(write_still=True); q = bpy.data.images.load(f); r = save_img(q, f'{what}{i}.npy'); j = np.unravel_index(r.sum(2).argmax(), r.shape[:2]); print('VIEW', what, i, '%.1fs' % (time.time() - T0), r.mean((0, 1)), 'max', r.max(), 'bright at u,v', (j[1] + .5) / r.shape[1], (j[0] + .5) / r.shape[0], flush=True)
