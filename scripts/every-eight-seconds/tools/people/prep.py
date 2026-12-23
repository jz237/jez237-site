# blender: prep.py -- <raw.glb> <name> <height m> <tris> <colour px> <normal px> [hair=<style>] : raw body to game GLB + hair strands
import bpy, sys, os, json, math, random, bmesh, numpy as np, mathutils as M
from mathutils.bvhtree import BVHTree
V = M.Vector; a = sys.argv[sys.argv.index('--') + 1:]; src, name, H, tris, cpx, npx = a[0], a[1], float(a[2]), int(a[3]), int(a[4]), int(a[5]); opt = dict(x.split('=', 1) for x in a[6:]); OUT = os.path.join(os.environ['E8'], 'out')
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=src); S = bpy.context.scene
for o in list(S.objects):
    if o.type == 'MESH' and len(o.data.vertices) < 500: bpy.data.objects.remove(o)
me = [o for o in S.objects if o.type == 'MESH'][0]; ar = next((o for o in S.objects if o.type == 'ARMATURE'), None)
if ar: ar.animation_data_clear(); [setattr(b, 'matrix_basis', M.Matrix()) for b in ar.pose.bones]
bpy.context.view_layer.update()
def arr(o): n = len(o.data.vertices); c = np.empty(n * 3, np.float32); o.data.vertices.foreach_get('co', c); m = np.array(o.matrix_world); return c.reshape(-1, 3) @ m[:3, :3].T + m[:3, 3]
P = arr(me); lo, hi = P.min(0), P.max(0); k = H / (hi[2] - lo[2]); off = M.Matrix.Diagonal((k, k, k, 1)) @ M.Matrix.Translation((-(lo[0] + hi[0]) / 2, -(ar.matrix_world @ ar.data.bones['mixamorig:Hips'].head_local).y if ar else -(lo[1] + hi[1]) / 2, -lo[2]))
for o in ([ar] if ar else []) + [me]:
    w = o.matrix_world.copy(); o.parent = None; o.data.transform(off @ w); o.matrix_world = M.Matrix()
bpy.context.view_layer.update()
# tidy the skeleton: recover unnamed arms, fold every stray bone into the nearest real one
if ar:
    B = ar.data.bones; std = {'Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'headfront', 'HeadTop_End'} | {s_ + n_ for s_ in ('Left', 'Right') for n_ in ('Shoulder', 'Arm', 'ForeArm', 'Hand', 'UpLeg', 'Leg', 'Foot', 'ToeBase', 'Toe_End')}; short = lambda n: n.replace('mixamorig:', '')
    for sd in ('Left', 'Right'):
        if 'mixamorig:' + sd + 'Arm' not in B or 'mixamorig:' + sd + 'ForeArm' not in B:
            ch = []; b = B['mixamorig:' + sd + 'Hand'].parent
            while b and short(b.name) not in (sd + 'Shoulder', 'Spine2'): ch.append(b.name); b = b.parent
            print('ARM', sd, [(n, tuple(round(x, 3) for x in B[n].head_local)) for n in ch])
            if len(ch) < 2: build_arm = True
            else:
                for old, new in ((ch[-1], 'Arm'), (ch[0], 'ForeArm')):
                    if 'mixamorig:' + sd + new in me.vertex_groups: me.vertex_groups['mixamorig:' + sd + new].name = 'was_' + new
                    B[old].name = 'mixamorig:' + sd + new
    stray = {}; build_arm = any('mixamorig:' + sd + 'Arm' not in B for sd in ('Left', 'Right'))
    for b in B:
        n = short(b.name)
        if n in std or 'Hand' in n: continue
        q = b.parent
        while q and not (short(q.name) in std or 'Hand' in short(q.name)): q = q.parent
        stray[b.name] = q.name if q else 'mixamorig:Hips'
    for o_, n_ in stray.items():
        a_ = me.vertex_groups.get(o_)
        if not a_: continue
        t_ = me.vertex_groups.get(n_) or me.vertex_groups.new(name=n_); i_ = a_.index
        for v in me.data.vertices:
            for g in v.groups:
                if g.group == i_ and g.weight > 0: t_.add([v.index], g.weight, 'ADD'); break
        me.vertex_groups.remove(a_)
    if stray:
        print('STRAY', len(stray)); bpy.context.view_layer.objects.active = ar; bpy.ops.object.select_all(action='DESELECT'); ar.select_set(True); bpy.ops.object.mode_set(mode='EDIT')
        for o_ in stray:
            e = ar.data.edit_bones.get(o_)
            if e:
                for c_ in e.children: c_.parent = e.parent
                ar.data.edit_bones.remove(e)
        bpy.ops.object.mode_set(mode='OBJECT')
if ar and build_arm:  # the rigger gave no arm bones: put them in, weight the sleeve by how far along the arm it lies
    k_ = H / 1.48; J = {}; bpy.context.view_layer.objects.active = ar; ar.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); E = ar.data.edit_bones
    for sd, sx in (('Left', 1), ('Right', -1)):
        h_ = E['mixamorig:' + sd + 'Hand']; a_ = V((sx * .143 * k_, -.008, 1.112 * k_)); f_ = a_.lerp(h_.head, .485) + V((0, .006, 0)); J[sd] = [np.array(q) for q in (a_, f_, h_.head)]
        b1 = E.new('mixamorig:' + sd + 'Arm'); b1.head = a_; b1.tail = f_; b1.parent = E['mixamorig:' + sd + 'Shoulder']; b2 = E.new('mixamorig:' + sd + 'ForeArm'); b2.head = f_; b2.tail = h_.head; b2.parent = b1; h_.parent = b2
    bpy.ops.object.mode_set(mode='OBJECT'); vg = {g.index: g.name for g in me.vertex_groups}
    for sd, sx in (('Left', 1), ('Right', -1)):
        a_, f_, h_ = J[sd]; g1 = me.vertex_groups.new(name='mixamorig:' + sd + 'Arm'); g2 = me.vertex_groups.new(name='mixamorig:' + sd + 'ForeArm'); gs = me.vertex_groups['mixamorig:' + sd + 'Shoulder']; gh = me.vertex_groups['mixamorig:' + sd + 'Hand']; n_ = 0; st = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, (x - a) / (b - a))))
        for v in me.data.vertices:
            w = {vg[g.group]: g.weight for g in v.groups if g.group in vg}; mine = w.get(gs.name, 0) + w.get(gh.name, 0)
            if mine < .02: continue
            p_ = np.array(v.co); d1 = f_ - a_; u = float((p_ - a_) @ d1 / (d1 @ d1)); d2 = h_ - f_; q = float((p_ - f_) @ d2 / (d2 @ d2))
            if u < -.25 or p_[0] * sx < .04: continue
            fo = st(-.22, .22, q); ha = st(.86, 1.06, q); up = st(-.25, .22, u); gs.add([v.index], mine * (1 - up), 'REPLACE'); g1.add([v.index], mine * up * (1 - fo), 'REPLACE'); g2.add([v.index], mine * up * fo * (1 - ha), 'REPLACE'); gh.add([v.index], mine * up * fo * ha, 'REPLACE'); n_ += 1
        print('ARM built', sd, n_)
def sel(*o): bpy.ops.object.select_all(action='DESELECT'); [x.select_set(True) for x in o]; bpy.context.view_layer.objects.active = o[0]
img = lambda sock: next((l.from_node for l in sock.links), None)
mat = me.data.materials[0]; nt = mat.node_tree; bs = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
def find(sock):  # walk back to an image
    st = [l.from_node for l in sock.links]
    while st:
        n = st.pop()
        if n.type == 'TEX_IMAGE': return n.image
        st += [l.from_node for i in n.inputs for l in i.links]
C, N, R, MT = [find(bs.inputs[i]) for i in ('Base Color', 'Normal', 'Roughness', 'Metallic')]; print('IMAGES', [(i.name, tuple(i.size)) if i else None for i in (C, N, R, MT)])
def px(im, n):
    c = im.copy(); c.scale(n, n); b = np.empty(n * n * 4, np.float32); c.pixels.foreach_get(b); bpy.data.images.remove(c); return b.reshape(n, n, 4)
col = px(C, 1024); uv = np.empty(len(me.data.loops) * 2, np.float32); me.data.uv_layers.active.data.foreach_get('uv', uv); uv = uv.reshape(-1, 2)
def facecol():
    q = np.zeros((len(me.data.polygons), 3)); 
    for p in me.data.polygons: u = uv[p.loop_start:p.loop_start + p.loop_total].mean(0) % 1; q[p.index] = col[int(u[1] * 1023), int(u[0] * 1023), :3]
    return q
facts = {'height': H}
if 'hair' in opt:
    ib = {g.name: g.index for g in me.vertex_groups}; hd = ib['mixamorig:Head']; hz = ar.data.bones['mixamorig:Head'].head_local.z; neck = ar.data.bones['mixamorig:Neck'].head_local
    fc = facecol(); lum = fc @ [.3, .6, .1]; ctr = np.array([p.center for p in me.data.polygons]); nor = np.array([p.normal for p in me.data.polygons])
    top = ctr[:, 2] > hz - .02; dark = top & (lum < .22) & (fc[:, 0] >= fc[:, 2])
    pts = ctr[dark]; best = (0, None); rng = np.random.default_rng(3)
    for _ in range(4000):  # the skull as a sphere, without the bun
        q = pts[rng.integers(0, len(pts), 4)]; A = np.c_[2 * q, np.ones(4)]
        if abs(np.linalg.det(A)) < 1e-9: continue
        s = np.linalg.solve(A, (q ** 2).sum(1)); c = s[:3]; r2 = s[3] + c @ c
        if r2 <= 0 or not .07 < r2 ** .5 < .115: continue
        n = (abs(np.linalg.norm(pts - c, axis=1) - r2 ** .5) < .004).sum()
        if n > best[0]: best = (n, (c, r2 ** .5))
    c, r = best[1]; print('SKULL', c.round(4), round(r, 4), 'inliers', best[0], 'of', len(pts), 'headjoint', round(hz, 3))
    mv = 0
    for v in me.data.vertices:
        d = np.array(v.co) - c; L = np.linalg.norm(d)
        if L > r * 1.05 and (d[2] > .55 * L or (d[1] > .2 * L and d[2] > .25 * L)): v.co = V(c + d / L * r * 1.0); mv += 1
    me.data.update(); print('bun vertices pressed', mv)
    front = -1; face = (ctr[:, 1] < c[1] - .45 * r) & (ctr[:, 2] < c[2] + .42 * r); scalp = dark & ~face & (ctr[:, 2] > c[2] - 1.02 * r)
    ctr = np.array([p.center for p in me.data.polygons]); nor = np.array([p.normal for p in me.data.polygons]); area = np.array([p.area for p in me.data.polygons]); idx = np.where(scalp)[0]; print('scalp faces', len(idx), 'area', area[idx].sum())
    facts.update(skull=[*map(float, c), float(r)], neck=[*neck])
    # --- hair: strands grown from the painted scalp, tied half-up with a ribbon at the back, laid over neck, collar and shoulders
    st = dict(bob=(.17, .02, .010), long=(.36, .03, .016), mid=(.29, .03, .014), child=(.24, .025, .012), grown=(.44, .035, .018))[opt['hair']]; length, lj, wave = st
    bm = bmesh.new(); bm.from_mesh(me.data); T = BVHTree.FromBMesh(bm); random.seed(11); SEG = 14; strands = []; tie = V(c) + V((0, .92, .40)).normalized() * (r + .012); facts['tie'] = [*tie]
    pr = area[idx] / area[idx].sum(); ns = int(opt.get('n', 1900)); pick = rng.choice(idx, ns, p=pr)
    def out(p, d):  # keep p at least d outside the body
        h = T.find_nearest(p)
        if h[0] is None: return p
        s = (p - h[0]).dot(h[1]); 
        return h[0] + h[1] * d if (p - h[0]).length < .06 and s < d else p
    for f in pick:
        root = V(ctr[f]) + V((rng.normal(0, .002), rng.normal(0, .002), rng.normal(0, .002))); n = V(nor[f]).normalized(); rel = root - V(c); up = rel.normalized()
        tied = up.z > .38 or (up.y < .15 and up.z > .05 and rng.random() < .8); lay = .003 + .011 * rng.random() ** 1.5; ln = length + rng.normal(0, lj); ph, fr = rng.random() * 6.28, 5 + rng.random() * 3; line = [root.copy()]; p = root.copy()
        side = -1 if root.x < c[0] else 1; q = V((rng.normal(0, .011), 0, rng.normal(0, .006))); part = 0
        if tied:  # over the skull to the ribbon
            m = 7; e = tie + q; e.y += rng.random() * .006; u0 = up; u1 = (e - V(c)).normalized(); rr0 = (root - V(c)).length
            for i in range(1, m + 1): t = i / m; ax = u0.slerp(u1, t) if u0.angle(u1) > .01 else u1; g = V(c) + ax * (rr0 + (r + .010 - rr0) * t + (lay + .004) * math.sin(math.pi * t)); line.append(g)
            p = line[-1].copy(); d = V((q.x * 9, .55, -.5)).normalized(); part = m
        else: d = (n * .35 + V((side * .06, .25, -1))).normalized()
        step = max(.012, ln / SEG); spread = V((side * abs(rng.normal(0, .5)) * .5 + q.x * 10, rng.normal(.1, .2), 0))
        for i in range(SEG):
            t = i / SEG; d = (d + V((0, 0, -1)) * (.42 + .2 * t) + spread * (.05 if i < 7 else .02)).normalized(); w = wave * min(1, t * 2.5); pp = p + d * step; pp += V((math.cos(ph + t * fr * 1.3), math.sin(ph * 1.7 + t * fr), 0)) * w * .42; pp = out(pp, lay + .004); d = (d * .5 + (pp - p).normalized() * .5).normalized(); p = p + (pp - p).normalized() * step; p = out(p, lay + .003); line.append(p.copy())
        strands.append((line, part, rng.random(), 1 if tied else 0))
    NP = 18  # every strand resampled to the same number of points
    A = np.zeros((len(strands), NP, 3), np.float32); B = np.zeros((len(strands), 4), np.float32)
    for i, (ln, part, rnd, td) in enumerate(strands):
        L = np.array(ln); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(L, axis=0), axis=1))]; a0 = s[part] / s[-1]; t = np.linspace(0, 1, NP) * s[-1]; A[i] = np.stack([np.interp(t, s, L[:, j]) for j in range(3)], 1); B[i] = (a0 if td else .12, rnd, td, s[-1])
    A = np.stack([A[..., 0], A[..., 2], -A[..., 1]], -1); np.round(np.concatenate([A.reshape(len(A), -1), B], 1) * 10000).astype('<i2').tofile(os.path.join(OUT, name + '_hair.bin')); facts['hair'] = [len(A), NP]; bm.free()
# softer skinning round the shoulders, elbows and hips: cloth does not hinge
if ar:
    gn = {g.index: g.name for g in me.vertex_groups}; nv = len(me.data.vertices); W = np.zeros((nv, len(gn)), np.float32); ids = {g: i for i, g in enumerate(gn)}
    for v in me.data.vertices:
        for g in v.groups: W[v.index, ids[g.group]] = g.weight
    nm = [gn[g] for g in gn]; e = np.empty(len(me.data.edges) * 2, np.int64); me.data.edges.foreach_get('vertices', e); e = e.reshape(-1, 2); co = np.empty(nv * 3, np.float32); me.data.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
    # weld coincident points so seams move together
    key = np.round(co * 20000).astype(np.int64); _, rep = np.unique(key, axis=0, return_inverse=True); rep = rep.ravel(); nr = rep.max() + 1; Wr = np.zeros((nr, W.shape[1])); ct = np.bincount(rep, minlength=nr)[:, None]; np.add.at(Wr, rep, W); Wr /= ct; er = rep[e]; cr = np.zeros((nr, 3)); np.add.at(cr, rep, co); cr /= ct
    b = ar.data.bones; near = np.zeros(nr)
    for n, rad in (('LeftArm', .15), ('RightArm', .15), ('LeftForeArm', .075), ('RightForeArm', .075), ('LeftUpLeg', .12), ('RightUpLeg', .12), ('LeftLeg', .07), ('RightLeg', .07)):
        d = np.linalg.norm(cr - np.array(b['mixamorig:' + n].head_local), axis=1) / (rad * H / 1.65); near = np.maximum(near, np.clip(1.35 - d, 0, 1))
    dg = np.zeros(nr); np.add.at(dg, er[:, 0], 1); np.add.at(dg, er[:, 1], 1); near = (near * .8)[:, None]
    for _ in range(int(opt.get('soft', 26))): ac = np.zeros_like(Wr); np.add.at(ac, er[:, 0], Wr[er[:, 1]]); np.add.at(ac, er[:, 1], Wr[er[:, 0]]); Wr = Wr * (1 - near) + near * ac / np.maximum(dg, 1)[:, None]
    W = Wr[rep]; keep = np.argsort(-W, 1)[:, :4]
    for g in me.vertex_groups: g.remove(range(nv))
    for v in range(nv):
        w = W[v, keep[v]]; w = w / max(w.sum(), 1e-9)
        for j in range(4):
            if w[j] > .01: me.vertex_groups[nm[keep[v, j]]].add([v], float(w[j]), 'REPLACE')
n0 = len(me.data.polygons)
if n0 > tris: sel(me); m = me.modifiers.new('d', 'DECIMATE'); m.ratio = tris / n0; me.modifiers.move(len(me.modifiers) - 1, 0); bpy.ops.object.modifier_apply(modifier='d')
exec(open(os.path.join(os.environ['E8'], 'pack.py')).read())
sel(*([ar, me] if ar else [me])); f = os.path.join(OUT, name + '.glb')
bpy.ops.export_scene.gltf(filepath=f, export_format='GLB', use_selection=True,  export_image_format='WEBP', export_image_quality=int(opt.get('q', 80)), export_animations=False, export_skins=bool(ar), export_def_bones=False, export_yup=True, export_tangents=False, export_attributes=False)
if 'lod' in opt:
    m = me.modifiers.new('d2', 'DECIMATE'); m.ratio = int(opt['lod']) / len(me.data.polygons); me.modifiers.move(len(me.modifiers) - 1, 0); sel(me); bpy.ops.object.modifier_apply(modifier='d2'); sel(ar, me); bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, name + '_lo.glb'), export_format='GLB', use_selection=True, export_materials='PLACEHOLDER', export_texcoords=True, export_animations=False, export_skins=True, export_def_bones=False, export_yup=True, export_attributes=False)
if ar: facts['bones'] = {b.name: [round(x, 4) for x in (b.head_local.x, b.head_local.z, -b.head_local.y)] for b in ar.data.bones}
json.dump(facts, open(os.path.join(OUT, name + '.json'), 'w')); print('DONE', name, len(me.data.polygons), len(me.data.vertices), os.path.getsize(f), {k: v for k, v in facts.items() if k != 'bones'})
