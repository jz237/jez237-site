"""Four petals' colour and relief, as the film's material draws them → work/tex/petal_c.npy (2 x 2 atlas; alpha: relief)"""
import bpy, sys, os, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', '..', 'clockwork-garden-photoreal', 'src'))
import flower, render_setup as rs; from lib import *
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; m = flower.petal_material(); t = m.node_tree; p = next(n for n in t.nodes if n.type == 'BSDF_PRINCIPLED'); out = next(n for n in t.nodes if n.type == 'OUTPUT_MATERIAL'); em = t.nodes.new('ShaderNodeEmission'); t.links.new(em.outputs[0], out.inputs[0]); cs = p.inputs['Base Color'].links[0].from_socket
b = p.inputs['Normal'].links[0].from_node.inputs['Normal'].links[0].from_node.inputs['Height'].links[0].from_socket; tx = t.nodes.new('ShaderNodeTexImage'); rs.cycles(64, 64, 16); sc.cycles.use_denoising = False; N = 768; A = np.zeros((N * 2, N * 2, 4), np.float32)
for i in range(4):
    o = flower.petal(f'p{i}', 24, 19, .2, .5, .2, 11 + i * 7, m, sc.collection, 60, 40); o.modifiers.clear(); [x.select_set(False) for x in bpy.context.selected_objects]; o.select_set(True); bpy.context.view_layer.objects.active = o
    for k, s in enumerate((cs, b)):
        im = bpy.data.images.new(f'i{i}{k}', N, N, float_buffer=True); im.colorspace_settings.name = 'Linear Rec.709'; tx.image = im; t.nodes.active = tx; t.links.new(s, em.inputs[0]); bpy.ops.object.bake(type='EMIT', margin=8); a = np.empty(N * N * 4, np.float32); im.pixels.foreach_get(a); a = a.reshape(N, N, 4); Y, X = (i // 2) * N, (i % 2) * N
        if k == 0: c = np.clip(a[..., :3], 0, 1); A[Y:Y + N, X:X + N, :3] = np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055)
        else: A[Y:Y + N, X:X + N, 3] = a[..., 0]
    bpy.data.objects.remove(o)
print('PETALS', A.mean((0, 1)), A[..., 3].min(), A[..., 3].max()); A[..., 3] = np.clip((A[..., 3] - .1) / .8, 0, 1); np.save(os.path.join(HERE, '..', 'work', 'tex', 'petal_c.npy'), (A * 255 + .5).astype(np.uint8)[::-1])
