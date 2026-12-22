"""Shared by the exporters: evaluated meshes as arrays, ray-cast shading per vertex, and one binary file with a JSON index."""
import bpy, math, json, os, gzip
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

def arrays(o, dg=None, mat=None, smooth=None):
    """One evaluated object → dict(p, n, uv, idx) welded; mat: a 4x4 to apply."""
    dg = dg or bpy.context.evaluated_depsgraph_get(); e = o.evaluated_get(dg); me = e.to_mesh(); me.calc_loop_triangles(); nl = len(me.loops)
    vi = np.empty(nl, np.int32); me.loops.foreach_get('vertex_index', vi); co = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
    nr = np.empty(nl * 3, np.float32); me.corner_normals.foreach_get('vector', nr); nr = nr.reshape(-1, 3); tri = np.empty(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get('loops', tri)
    uv = np.zeros((nl, 2), np.float32)
    if me.uv_layers.active: a = np.empty(nl * 2, np.float32); me.uv_layers.active.data.foreach_get('uv', a); uv = a.reshape(-1, 2)
    p = co[vi]; e.to_mesh_clear()
    key = np.c_[vi.astype(np.float64), np.round(nr * 60), np.round(uv * 4096)]; _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); inv = inv.reshape(-1)
    p, nr, uv = p[first], nr[first], uv[first]; idx = inv[tri]
    if mat is not None: M = np.array(mat); p = p @ M[:3, :3].T + M[:3, 3]; nr = nr @ np.linalg.inv(M[:3, :3]); nr /= np.linalg.norm(nr, axis=1, keepdims=True) + 1e-12
    t = idx.reshape(-1, 3); ar = np.linalg.norm(np.cross(p[t[:, 1]] - p[t[:, 0]], p[t[:, 2]] - p[t[:, 0]]), axis=1); t = t[ar > 0]
    return dict(p=p.astype(np.float32), n=nr.astype(np.float32), uv=uv.astype(np.float32), idx=t.reshape(-1).astype(np.uint32))
def join(L):
    n = 0; I = []
    for a in L: I.append(a['idx'] + n); n += len(a['p'])
    ks = [k for k in L[0] if k != 'idx']; r = {k: np.concatenate([a[k] for a in L]) for k in ks}; r['idx'] = np.concatenate(I).astype(np.uint32); return r
def dirs(n):
    i = np.arange(n) + .5; z = 1 - i / n; ph = i * 2.399963; q = np.sqrt(1 - z * z); return np.stack([q * np.cos(ph), q * np.sin(ph), z], 1)      # uniform over the hemisphere
def occlusion(p, n, bvh, dist, rays=24, two=False, eps=None):
    """Fraction of a (cosine-weighted) hemisphere left open within dist; two: the mean of both sides."""
    D = dirs(rays); W = D[:, 2] / D[:, 2].sum(); out = np.empty(len(p), np.float32); eps = eps or dist * .004; rc = bvh.ray_cast
    a = np.where(np.abs(n[:, 2:3]) < .9, np.array([[0, 0, 1.]]), np.array([[1., 0, 0]])); x = np.cross(a, n); x /= np.linalg.norm(x, axis=1, keepdims=True) + 1e-9; y = np.cross(n, x)
    for sgn in ((1, -1) if two else (1,)):
        O = p + n * eps * sgn; R = x[:, None] * D[None, :, 0:1] + y[:, None] * D[None, :, 1:2] + n[:, None] * D[None, :, 2:3] * sgn
        for i in range(len(p)):
            s = 0.0; o = O[i].tolist(); r = R[i].tolist()
            for k in range(rays):
                h = rc(o, r[k], dist)
                if h[3] is None: s += W[k]
                else: s += W[k] * (h[3] / dist) ** 2 * .6
            out[i] = s if sgn == 1 else (out[i] + s) * .5
    return out
def bvh(p, idx): return BVHTree.FromPolygons(p.tolist(), idx.reshape(-1, 3).tolist())

class Pack:
    def __init__(self): self.b = []; self.n = 0; self.index = {'mesh': {}}
    def put(self, a):
        a = np.ascontiguousarray(a); s = a.tobytes(); pad = -self.n % 4; self.b.append(b'\0' * pad); self.n += pad; o = self.n; self.b.append(s); self.n += len(s); return dict(o=o, n=int(a.size), t=str(a.dtype))
    def packed(self, a, planes=None, **m):
        """Whole numbers, column by column: each as its difference from the one before, low bytes then high bytes, which gzip shrinks far better. Read back by src/gl.js."""
        a = np.ascontiguousarray(a); a = a.reshape(len(a), -1); w = a.itemsize; u = a.view({1: np.uint8, 2: np.uint16, 4: np.uint32}[w]).reshape(a.shape); planes = planes or w; out = []
        for k in range(u.shape[1]): d = np.diff(u[:, k], prepend=u.dtype.type(0)); b = d.view(np.uint8).reshape(-1, w); out += [b[:, j].tobytes() for j in range(planes)]
        r = self.put(np.frombuffer(b''.join(out), np.uint8)); r.update(n=int(a.size), t=str(a.dtype), k=u.shape[1], b=planes, **m); return r
    def places(self, p):
        """Points as steps between the lowest and highest: 16 bits for small things, 24 for ones as long as the house."""
        lo = p.min(0).astype(np.float64); hi = p.max(0).astype(np.float64); big = float((hi - lo).max()) > .4; top = 0xffffff if big else 0xffff; st = np.maximum(hi - lo, 1e-9) / top; q = np.round((p - lo) / st).astype(np.uint32 if big else np.uint16)
        return self.packed(q, 3 if big else 2, lo=lo.tolist(), st=st.tolist())
    def mesh(self, name, m, **meta):
        c = m.get('c'); n = np.clip(np.round(m['n'] * 127), -127, 127).astype(np.int8); n = np.c_[n, np.zeros(len(n), np.int8)]; e = dict(nv=len(m['p']), ni=len(m['idx']), p=self.places(m['p']), nr=self.packed(n), uv=self.packed(m['uv'].astype(np.float16)), i=self.packed(m['idx'] if len(m['p']) > 65535 else m['idx'].astype(np.uint16)), lo=m['p'].min(0).tolist(), hi=m['p'].max(0).tolist(), **meta)
        if c is not None: e['c'] = self.packed((np.clip(c, 0, 1) * 255 + .5).astype(np.uint8))
        self.index['mesh'][name] = e; return e
    def save(self, path):
        j = json.dumps(self.index, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); raw = np.uint32(len(j)).tobytes() + j + b''.join(self.b); open(path, 'wb').write(gzip.compress(raw, 9, mtime=0)); print('PACK', os.path.basename(path), '%.1f MB raw %.1f MB gz' % (len(raw) / 1e6, os.path.getsize(path) / 1e6))
