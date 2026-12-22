"""The bee for the browser: parts by joint, colour and roughness worked out per vertex from the film's own metals, bristles as strands.  → public/bee.bin.gz"""
import bpy, sys, os, json, math, time, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); FILM = os.path.join(HERE, '..', '..', 'clockwork-garden-photoreal', 'src'); sys.path[:0] = [FILM, HERE]
from pack import *; from lib import *; import lib, bee_rig, render_setup as rs
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; T0 = time.time(); strands = []; kinds = {'hair_gold': 0, 'hair_dark': 1}
real = bee_rig.hairs; bee_rig.hairs = lambda name, S, mat, c, a, b: (strands.append((name.split('_')[1], mat.name.split('.0')[0], np.array(S, np.float32))), real(name, S[:1], mat, c, a, b))[1]
rig = bee_rig.build(sc.collection); G = list(rig.piv)
for g in G: rig.E[g].location = rig.piv[g] * MM
bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); rs.cycles(64, 64, 24); sc.cycles.use_denoising = False; sc.cycles.use_adaptive_sampling = False
METAL = ['brass', 'brass2', 'steel', 'blued', 'dark', 'gold']; OTHER = ['eye', 'ruby', 'crystal', 'wing']; by = {}; objs = [o for o in rig.coll.objects if o.type == 'MESH']; baked = []
for o in objs:                 # what the renderer sees, made plain, so that vertices are vertices
    e = o.evaluated_get(dg); me = bpy.data.meshes.new_from_object(e); q = bpy.data.objects.new('q_' + o.name, me); sc.collection.objects.link(q); q.matrix_world = o.matrix_world.copy(); o.hide_render = True; baked.append((o, q))
for m in bpy.data.materials:   # each metal's colour and roughness, sent straight out as light
    if m.name.split('.0')[0] not in METAL: continue
    t = m.node_tree; p = next(n for n in t.nodes if n.type == 'BSDF_PRINCIPLED'); em = t.nodes.new('ShaderNodeEmission'); em.name = 'EM'; cb = t.nodes.new('ShaderNodeCombineColor'); cb.name = 'CB'; t.links.new(p.inputs['Roughness'].links[0].from_socket, cb.inputs[0]); t.links.new(em.outputs[0], next(n for n in t.nodes if n.type == 'OUTPUT_MATERIAL').inputs[0]); m['col'] = p.inputs['Base Color'].links[0].from_node.name
sc.render.bake.target = 'VERTEX_COLORS'
def bake(kind):
    for m in bpy.data.materials:
        if 'col' in m: t = m.node_tree; em = t.nodes['EM']; p = next(n for n in t.nodes if n.type == 'BSDF_PRINCIPLED'); t.links.new(p.inputs['Base Color'].links[0].from_socket if kind == 'c' else t.nodes['CB'].outputs[0], em.inputs[0])
    for o, q in baked:
        if o.data.materials[0].name.split('.0')[0] not in METAL: continue
        a = q.data.color_attributes.new(kind, 'FLOAT_COLOR', 'POINT'); q.data.color_attributes.active_color = a; [x.select_set(False) for x in bpy.context.selected_objects]; q.select_set(True); bpy.context.view_layer.objects.active = q; bpy.ops.object.bake(type='EMIT')
bake('c'); bake('r'); print('BAKED %.0fs' % (time.time() - T0), flush=True)
for o, q in baked:
    mat = o.data.materials[0].name.split('.0')[0]; g = o.parent.name.split('.', 1)[1]; me = q.data; me.calc_loop_triangles(); nl = len(me.loops); vi = np.empty(nl, np.int32); me.loops.foreach_get('vertex_index', vi); co = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', co); nr = np.empty(nl * 3, np.float32); me.corner_normals.foreach_get('vector', nr); tri = np.empty(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get('loops', tri); nr = nr.reshape(-1, 3); co = co.reshape(-1, 3)
    cr = np.ones((len(co), 4), np.float32)
    if mat in METAL:
        for k, w in (('c', slice(0, 3)), ('r', slice(3, 4))): b = np.empty(len(co) * 4, np.float32); me.color_attributes[k].data.foreach_get('color', b); b = b.reshape(-1, 4); cr[:, w] = b[:, :3] if k == 'c' else b[:, :1]
    key = np.c_[vi, np.round(nr * 50)]; _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); inv = inv.reshape(-1); v = vi[first]; d = dict(p=co[v] / MM, n=nr[first], uv=np.zeros((len(v), 2), np.float32), idx=inv[tri].astype(np.uint32), c=cr[v]); d['g'] = np.full(len(v), G.index(g)); d['w'] = co[v] / MM + np.array(rig.piv[g]); by.setdefault(mat, []).append(d)
K = Pack(); K.index.update(bones=G, piv=[list(rig.piv[g]) for g in G], axis=list(rig.axis), legs={k: [list(q) for q in v] for k, v in rig.legs.items()}); allm = join([dict(p=d['w'], n=d['n'], idx=d['idx']) for m, L in by.items() if m not in ('wing', 'crystal') for d in L]); tree = bvh(allm['p'], allm['idx'])
for m, L in by.items():
    d = join(L); ao = occlusion(d['w'], d['n'], tree, 7.0, 28, m == 'wing', .02) if m != 'crystal' else np.ones(len(d['p']), np.float32); d['uv'] = np.stack([ao, d['g'].astype(np.float32)], 1); d['c'][:, :3] = np.sqrt(np.clip(d['c'][:, :3], 0, 1)); d['p'] = d['p'].astype(np.float32); d['n'] = d['n'].astype(np.float32); K.mesh(m, d, mat=m); print(m, len(d['p']), len(d['idx']) // 3, 'rough', d['c'][:, 3].mean().round(3), 'col', (d['c'][:, :3] ** 2).mean(0).round(3), flush=True)
P, A = [], []                  # strands: five points each, and joint, kind, chance
rg = np.random.default_rng(3)
for g, kind, S in strands: P.append(S); A.append(np.stack([np.full(len(S), G.index(g)), np.full(len(S), kinds[kind]), rg.integers(0, 255, len(S)), np.zeros(len(S))], 1))
P = np.concatenate(P); A = np.concatenate(A).astype(np.uint8); o = rg.permutation(len(P)); K.index['hair'] = dict(n=len(P), p=K.put(P[o].astype(np.float32)), a=K.put(A[o])); print('strands', len(P)); K.save(os.path.join(HERE, '..', 'public', 'bee.bin.gz')); print('DONE %.0fs' % (time.time() - T0))
