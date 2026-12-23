# blender: dog.py -- <raw.glb> <name> <height> <tris> <colour px> <normal px> <cards> : dog body, skeleton, weights and a coat of fur cards
import bpy, sys, os, json, math, numpy as np, mathutils as M
V = M.Vector; a = sys.argv[sys.argv.index('--') + 1:]; src, name, H, tris, cpx, npx, NC = a[0], a[1], float(a[2]), int(a[3]), int(a[4]), int(a[5]), int(a[6]); OUT = os.path.join(os.environ['E8'], 'out')
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=src); S = bpy.context.scene; bpy.context.view_layer.update(); me = [o for o in S.objects if o.type == 'MESH' and len(o.data.vertices) > 500][0]; ar = None
p = [me.matrix_world @ v.co for v in me.data.vertices]; lo = [min(q[i] for q in p) for i in range(3)]; hi = [max(q[i] for q in p) for i in range(3)]; k = H / (hi[2] - lo[2]); T = M.Matrix.Diagonal((k, k, k, 1)) @ M.Matrix.Translation((-(lo[0] + hi[0]) / 2, -(lo[1] + hi[1]) / 2, -lo[2])) @ me.matrix_world; me.parent = None; me.matrix_world = M.Matrix(); me.data.transform(T)
for o in list(S.objects):
    if o is not me: bpy.data.objects.remove(o)
def sel(*o): bpy.ops.object.select_all(action='DESELECT'); [x.select_set(True) for x in o]; bpy.context.view_layer.objects.active = o[0]
mat = me.data.materials[0]; nt = mat.node_tree; bs = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
def find(sock):
    st = [l.from_node for l in sock.links]
    while st:
        n = st.pop()
        if n.type == 'TEX_IMAGE': return n.image
        st += [l.from_node for i in n.inputs for l in i.links]
C, N, R, MT = [find(bs.inputs[i]) for i in ('Base Color', 'Normal', 'Roughness', 'Metallic')]
def px(im, n):
    c = im.copy(); c.scale(n, n); b = np.empty(n * n * 4, np.float32); c.pixels.foreach_get(b); bpy.data.images.remove(c); return b.reshape(n, n, 4)
# joints in centimetres on a 60 cm figure: (forward, up, side)
s = H / .60 * .01
SIT = dict(hips=(-6, 14, 0, None), spine=(-2, 23, 0, 'hips'), chest=(4, 31, 0, 'spine'), neck=(8, 38, 0, 'chest'), head=(13, 47, 0, 'neck'), nose=(32, 45, 0, 'head'), jaw=(20, 43, 0, 'head'), earR=(16, 53, -4.5, 'head'), earR2=(19, 58, -7, 'earR'), earL=(16, 52, 5, 'head'), earL2=(17, 45, 8, 'earL'),
  tail1=(-13, 6, 0, 'hips'), tail2=(-21, 4, 0, 'tail1'), tail3=(-32, 1, 0, 'tail2'), farmL=(10, 28, 5, 'chest'), elL=(11, 17, 5, 'farmL'), pawL=(15, 2, 5, 'elL'), farmR=(10, 28, -5, 'chest'), elR=(11, 17, -5, 'farmR'), pawR=(15, 2, -5, 'elR'), hipL=(-4, 11, 8, 'hips'), footL=(5, 3, 9, 'hipL'), hipR=(-4, 11, -8, 'hips'), footR=(5, 3, -9, 'hipR'))
STAND = dict(hips=(-13, 37, 0, None), spine=(-2, 38, 0, 'hips'), chest=(14, 37, 0, 'spine'), neck=(25, 41, 0, 'chest'), head=(32, 48, 0, 'neck'), nose=(50, 45, 0, 'head'), jaw=(38, 44, 0, 'head'), earR=(34, 54, -4.5, 'head'), earR2=(36, 59, -7, 'earR'), earL=(34, 53, 5, 'head'), earL2=(35, 46, 8, 'earL'),
  tail1=(-18, 40, 0, 'hips'), tail2=(-31, 41, 0, 'tail1'), tail3=(-50, 40, 0, 'tail2'), farmL=(25, 33, 5, 'chest'), elL=(21, 22, 5, 'farmL'), wrL=(23, 7, 5, 'elL'), pawL=(26, 1, 5, 'wrL'), farmR=(25, 33, -5, 'chest'), elR=(21, 22, -5, 'farmR'), wrR=(23, 7, -5, 'elR'), pawR=(26, 1, -5, 'wrR'),
  hipL=(-13, 35, 5, 'hips'), knL=(-7, 25, 5, 'hipL'), hkL=(-21, 13, 5, 'knL'), footL=(-18, 1, 5, 'hkL'), hipR=(-13, 35, -5, 'hips'), knR=(-7, 25, -5, 'hipR'), hkR=(-21, 13, -5, 'knR'), footR=(-18, 1, -5, 'hkR'))
J = SIT if 'sit' in name else STAND; pos = {n: V((j[2] * s, -j[0] * s, j[1] * s)) for n, j in J.items()}
kids = {n: [m for m in J if J[m][3] == n] for n in J}; ends = {'nose', 'jaw', 'earR2', 'earL2', 'tail3', 'pawL', 'pawR', 'footL', 'footR'}
n0 = len(me.data.polygons); bw = {n: (pos[n], pos[(['spine'] if n == 'hips' else ['neck'] if n == 'chest' else ['nose'] if n == 'head' else kids[n])[0]] if kids[n] else pos[n] + V((0, -.012, 0))) for n in J}
co = np.array([v.co for v in me.data.vertices]); names = [n for n in J if n not in ('nose',)]; Dm = np.zeros((len(co), len(names)))
rad = {n: .05 for n in names}; rad.update(chest=.07, hips=.075, spine=.07, neck=.05, head=.06); 
for e in ('earR', 'earL', 'earR2', 'earL2'): rad[e] = .018
for e in ('jaw',): rad[e] = .016
for e in names:
    if e[:2] in ('el', 'wr', 'hk') or e[:3] == 'paw' or e[:4] == 'foot': rad[e] = .024
for i, n in enumerate(names):
    A, B = np.array(bw[n][0]), np.array(bw[n][1]); d = B - A; u = np.clip(((co - A) @ d) / (d @ d + 1e-9), 0, 1); Dm[:, i] = np.linalg.norm(co - A - u[:, None] * d, axis=1) / rad[n]
W = 1 / (Dm + .05) ** 5
e = np.array([x.vertices for x in me.data.edges]); 
for _ in range(14):  # soften the borders
    W /= W.sum(1, keepdims=True); acc = np.zeros_like(W); cnt = np.zeros(len(W)); np.add.at(acc, e[:, 0], W[e[:, 1]]); np.add.at(acc, e[:, 1], W[e[:, 0]]); np.add.at(cnt, e[:, 0], 1); np.add.at(cnt, e[:, 1], 1); W = .5 * W + .5 * acc / np.maximum(cnt, 1)[:, None]
W /= W.sum(1, keepdims=True); top = np.argsort(-W, 1)[:, :4]; tw = np.take_along_axis(W, top, 1); tw /= tw.sum(1, keepdims=True)
# coat: tufts sampled over the skin, colour from the painted fur
col = px(C, 1024) ** 1.0; uvs = np.empty(len(me.data.loops) * 2, np.float32); me.data.uv_layers.active.data.foreach_get('uv', uvs); uvs = uvs.reshape(-1, 2); ps = me.data.polygons; ctr = np.array([q.center for q in ps]); nor = np.array([q.normal for q in ps]); area = np.array([q.area for q in ps]); rng = np.random.default_rng(5)
nose, eye = np.array(pos['nose']), np.array(pos['head']) + np.array([0, -.10, .015]) * H / .6; w = area.copy(); dn = np.linalg.norm(ctr - nose, axis=1); w[dn < .035] = 0; w[(ctr[:, 2] < .012)] *= .1
pick = rng.choice(len(ps), NC, p=w / w.sum()); F = np.zeros((NC, 21), np.float32)
for i, f in enumerate(pick):
    q = ps[f]; vi = list(q.vertices); b = rng.dirichlet((1, 1, 1)); P = sum(co[vi[j]] * b[j] for j in range(3)); n = nor[f]; li = q.loop_start; t = sum(uvs[li + j] * b[j] for j in range(3)) % 1; c = col[int(t[1] * 1023), int(t[0] * 1023), :3]
    onhead = W[vi[0], names.index('head')] + W[vi[0], names.index('jaw')] > .5; fw = -P[1] - (-pos['head'][1]); leg = P[2] < .16 * H / .6 and 'stand' in name or (P[2] < .14 and abs(P[1] - pos['pawL'][1]) < .05)
    fl = np.array([.9 * P[0] / .09 * .4, 1, -.75 - .6 * max(0, 1 - P[1] / -.05) * (P[1] < 0)]) if not leg else np.array([0, .25, -1]); 
    if onhead: fl = (P - nose) / np.linalg.norm(P - nose) + np.array([0, 0, -.35 if P[2] < pos['head'][2] else .25])
    tl = P[1] > pos['tail1'][1]; 
    if tl: fl = np.array([0, 1, -.25])
    fl = fl - n * (fl @ n); fl /= np.linalg.norm(fl) + 1e-6; L = .030 if not onhead else .018; L = .019 if leg else L; L = .044 if tl else L
    if onhead and P[2] < pos['nose'][2] - .005 and fw > .05: L = .034; fl = np.array([0, .45, -1])  # beard
    if onhead and np.linalg.norm(P - eye) < .055: L = .012 if abs(P[0]) > .012 else .02
    if onhead and P[2] > pos['earL'][2] + .005: L = .014  # ears
    d = fl * 1.0 + n * rng.uniform(.04, .26) + rng.normal(0, .085, 3); d /= np.linalg.norm(d); ii, ww = np.zeros(len(names)), 0
    for j in range(3): ii += W[vi[j]] * b[j]
    o = np.argsort(-ii)[:3]; ow = ii[o] / ii[o].sum(); y = lambda v: (v[0], v[2], -v[1])
    F[i] = [*y(P), *y(n), *y(d), *c, L * rng.uniform(.6, 1.25), rng.random(), *o, *ow, W[vi[0], names.index('chest')] + W[vi[0], names.index('neck')]]
np.round(F * np.r_[[10000.] * 13, 10000, 1, 1, 1, [10000.] * 4]).clip(-32767, 32767).astype('<i2').tofile(os.path.join(OUT, name + '_fur.bin'))
arm = bpy.data.armatures.new(name + '_rig'); ar = bpy.data.objects.new(name + '_rig', arm); S.collection.objects.link(ar); sel(ar); bpy.ops.object.mode_set(mode='EDIT')
for n in names: b = arm.edit_bones.new(n); b.head = bw[n][0]; b.tail = bw[n][1] if (bw[n][1] - bw[n][0]).length > .005 else bw[n][0] + V((0, -.02, 0))
for n in names:
    if J[n][3]: arm.edit_bones[n].parent = arm.edit_bones[J[n][3]]
bpy.ops.object.mode_set(mode='OBJECT')
for i, n in enumerate(names):
    g = me.vertex_groups.new(name=n)
    for v, sl in zip(*np.where(top == i)):
        if tw[v, sl] > .02: g.add([int(v)], float(tw[v, sl]), 'REPLACE')
if n0 > tris: sel(me); m = me.modifiers.new('d', 'DECIMATE'); m.ratio = tris / n0; bpy.ops.object.modifier_apply(modifier='d')
exec(open(os.path.join(os.environ['E8'], 'pack.py')).read())
sel(ar, me); f = os.path.join(OUT, name + '.glb')
bpy.ops.export_scene.gltf(filepath=f, export_format='GLB', use_selection=True, export_image_format='WEBP', export_image_quality=74, export_animations=False, export_skins=True, export_def_bones=False, export_yup=True)
json.dump(dict(height=H, cards=NC, bones={n: [round(x, 4) for x in (pos[n].x, pos[n].z, -pos[n].y)] for n in names}, order=names), open(os.path.join(OUT, name + '.json'), 'w')); print('DONE', name, len(me.data.polygons), os.path.getsize(f))
