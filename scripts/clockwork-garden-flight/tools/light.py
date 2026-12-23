"""work/light/*.npy → public/light.bin.gz (grid, reflection views by roughness, colour table) and public/tex/sky.webp"""
import numpy as np, os, json, gzip
from PIL import Image
H = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); L = lambda n: np.load(os.path.join(H, 'work', 'light', n + '.npy')); B = []; J = {}; N = 0
def put(k, a, **m):
    global N; s = np.ascontiguousarray(a).tobytes(); s += b'\0' * (-len(s) % 4); J[k] = dict(o=N, n=int(a.size), t=str(a.dtype), **m); B.append(s); N += len(s)
def rgb9e5(c):
    c = np.clip(c, 0, 65408); m = np.maximum(c.max(-1), 1e-12); e = np.maximum(-16, np.floor(np.log2(m))) + 16; d = 2.0 ** (e - 24); e = np.where(np.floor(m / d + .5) >= 512, e + 1, e); d = 2.0 ** (e - 24); q = np.minimum(np.floor(c / d[..., None] + .5), 511).astype(np.uint32); return q[..., 0] | q[..., 1] << 9 | q[..., 2] << 18 | e.astype(np.uint32) << 27
# ---- the grid
nx, ny, nz = 30, 126, 31; g = (L('grid_sky') + L('grid_bounce')).reshape(-1, 3)[:nx * ny * nz * 6].reshape(nz, ny, nx, 6, 3); ok = (g.sum((3, 4)) > .004).astype(float); f = g * ok[..., None, None]; w = ok.copy()
def spread(a):
    p = np.pad(a, [(1, 1)] * 3 + [(0, 0)] * (a.ndim - 3), 'edge'); s = 0
    for ax in range(3): s = s + np.roll(p, 1, ax) + np.roll(p, -1, ax)
    return s[1:-1, 1:-1, 1:-1]
for _ in range(6): F, W = spread(f), spread(w); m = (w < .5) & (W > 0); f[m] = (F / np.maximum(W, 1e-6)[..., None, None])[m]; w[m] = 1
f = f * .55 + spread(f) / np.maximum(spread(w), 1e-6)[..., None, None] * .45; put('grid', rgb9e5(f.transpose(3, 0, 1, 2, 4)), dim=[nx, ny, nz], lo=[-2.2, -4.1, .06], step=[.2, .2, .16])
# ---- views, folded onto an octahedron, one layer per roughness
R = [.06, .16, .30, .48, .70, 1.0]; S = 128; nv = 12
def octdirs(n):
    i = (np.arange(n) - 1 + .5) / (n - 2) * 2 - 1; u, v = np.meshgrid(i, i); a = np.stack([u, v], -1)
    o = np.abs(a) > 1; b = a.copy(); b[..., 0] = np.where(o[..., 1], -a[..., 0], a[..., 0]); b[..., 1] = np.where(o[..., 1], np.sign(a[..., 1]) * 2 - a[..., 1], a[..., 1]); a = b.copy(); b[..., 1] = np.where(o[..., 0], -a[..., 1], a[..., 1]); b[..., 0] = np.where(o[..., 0], np.sign(a[..., 0]) * 2 - a[..., 0], a[..., 0]); a = b
    z = 1 - np.abs(a).sum(-1); t = np.maximum(-z, 0); d = np.stack([a[..., 0] - np.sign(a[..., 0] + 1e-12) * t, a[..., 1] - np.sign(a[..., 1] + 1e-12) * t, z], -1); return d / np.linalg.norm(d, axis=-1, keepdims=True)
def half(a): h, w = a.shape[:2]; return a.reshape(h // 2, 2, w // 2, 2, 3).mean((1, 3))
def eqdirs(h, w): ph = ((np.arange(w) + .5) / w - .5) * 2 * np.pi; th = ((np.arange(h) + .5) / h - .5) * np.pi; t, p = np.meshgrid(th, ph, indexing='ij'); return np.stack([np.sin(p) * np.cos(t), np.cos(p) * np.cos(t), np.sin(t)], -1), np.cos(t)
D = octdirs(S); out = np.zeros((nv * len(R), S, S), np.uint32)
for v in range(nv):
    src = [np.minimum(L(f'views{v}'), 12)]
    for _ in range(4): src.append(half(src[-1]))
    for r, ro in enumerate(R):
        s = src[(0, 1, 2, 2, 3, 3)[r]]; h, w = s.shape[:2]; n = S if r < 2 else 34 if r == 5 else 66; d = octdirs(n).reshape(-1, 3)
        if r == 0:      # as sharp as it comes
            u = (np.arctan2(d[:, 0], d[:, 1]) / (2 * np.pi) + .5) * w - .5; q = (np.arcsin(np.clip(d[:, 2], -1, 1)) / np.pi + .5) * h - .5; i, j = np.floor(u).astype(int), np.clip(np.floor(q).astype(int), 0, h - 2); fu, fv = (u - i)[:, None], np.clip(q - j, 0, 1)[:, None]; c = (s[j, i % w] * (1 - fu) + s[j, (i + 1) % w] * fu) * (1 - fv) + (s[j + 1, i % w] * (1 - fu) + s[j + 1, (i + 1) % w] * fu) * fv
        else:
            l, cw = eqdirs(h, w); l = l.reshape(-1, 3).astype(np.float32); cw = cw.reshape(-1).astype(np.float32); a2 = max(ro * ro, .03) ** 2; c = np.empty((len(d), 3)); sc = s.reshape(-1, 3).astype(np.float32)
            for k in range(0, len(d), 1024): nl = d[k:k + 1024].astype(np.float32) @ l.T; nh2 = (1 + nl) / 2; D_ = a2 / (nh2 * (a2 - 1) + 1) ** 2; wt = D_ * np.maximum(nl, 0) * cw; c[k:k + 1024] = wt @ sc / wt.sum(1, keepdims=True)
        c = c.reshape(n, n, 3)
        if n != S: t = (np.arange(S) - .5) / (S - 2) * (n - 2) + .5; t = np.clip(t, 0, n - 1.001); i = t.astype(int); fr = (t - i); c = c[i] * (1 - fr)[:, None, None] + c[i + 1] * fr[:, None, None]; c = c[:, i] * (1 - fr)[None, :, None] + c[:, i + 1] * fr[None, :, None]
        out[v * len(R) + r] = rgb9e5(c)
put('views', out, size=S, rough=R, at=[(-.01, -.05, 1.12), (-.75, 1.4, 1.35), (.9, .8, 1.5), (1.1, 3.5, 1.5), (1.0, -2.0, 1.5), (-.6, 8.3, .9), (1.2, 8.2, 1.5), (1.15, 12.1, 1.0), (.2, 12.2, .7), (1.6, 15.2, 1.3), (0, 15.4, 1.3), (1.0, 19.2, 1.5)])
l = L('lut'); l = l.reshape(48, 48, 48, 3).transpose(1, 0, 2, 3).astype(np.float16); put('lut', np.concatenate([l, np.ones((48, 48, 48, 1), np.float16)], 3), size=48)
s = L('sky0')[::-1]; Image.fromarray((np.sqrt(np.clip(s / 12.6, 0, 1)) * 255 + .5).astype(np.uint8)).save(os.path.join(H, 'public', 'tex', 'sky.webp'), quality=92)
j = json.dumps(J, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); p = os.path.join(H, 'public', 'light.bin.gz'); open(p, 'wb').write(gzip.compress(np.uint32(len(j)).tobytes() + j + b''.join(B), 9, mtime=0)); print('light', os.path.getsize(p) / 1e6, 'MB'); os.path.getsize(p)
