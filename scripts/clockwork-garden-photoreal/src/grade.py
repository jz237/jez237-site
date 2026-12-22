"""The darkroom: bloom, a gentle curve, vignette, a trace of fringing, grain.  blender -b -P grade.py -- in.png out.jpg"""
import bpy, sys, os, numpy as np
a = [os.path.abspath(x) for x in sys.argv[sys.argv.index('--') + 1:]]; bpy.ops.wm.read_factory_settings(use_empty=True); im = bpy.data.images.load(a[0]); im.colorspace_settings.name = 'Non-Color'
w, h = im.size; p = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(p); p = p.reshape(h, w, 4)[..., :3]
def blur(x, s):
    k = int(s * 3) | 1; t = np.arange(-k, k + 1); g = np.exp(-t * t / (2 * s * s)); g /= g.sum(); n = x.shape[0] + 2 * k, x.shape[1] + 2 * k; y = np.pad(x, ((k, k), (k, k), (0, 0)), 'edge')
    fy = np.fft.rfft(g, n[0]); y = np.fft.irfft(np.fft.rfft(y, axis=0) * fy[:, None, None], n[0], axis=0); fx = np.fft.rfft(g, n[1]); y = np.fft.irfft(np.fft.rfft(y, axis=1) * fx[None, :, None], n[1], axis=1); return y[2 * k:, 2 * k:].astype(np.float32)
q = 4; hh, ww = h // q * q, w // q * q; lin = p ** 2.2; small = lin[:hh, :ww].reshape(hh // q, q, ww // q, q, 3).mean((1, 3)); L = small.max(2, keepdims=True); hot = small * np.clip((L - .55) / .45, 0, 1)
glow = sum(k * blur(hot, s * w / 3000 / q) for k, s in ((.20, 10), (.12, 40), (.10, 130)))
yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); u, v = np.clip(xx / q - .5, 0, ww // q - 1.001), np.clip(yy / q - .5, 0, hh // q - 1.001); i, j = u.astype(int), v.astype(int); fu, fv = (u - i)[..., None], (v - j)[..., None]
lin = lin + (glow[j, i] * (1 - fu) + glow[j, i + 1] * fu) * (1 - fv) + (glow[j + 1, i] * (1 - fu) + glow[j + 1, i + 1] * fu) * fv
r2 = ((xx / w - .5) * 2) ** 2 + ((yy / h - .5) * 2) ** 2; lin *= (1 - .17 * np.clip(r2 - .25, 0, 2) ** 1.1)[..., None]
o = np.clip(lin, 0, 1) ** (1 / 2.2); o = o + .16 * (o * o * (3 - 2 * o) - o); lum = o.mean(2, keepdims=True); o = lum + (o - lum) * 1.07; o *= np.array([1.012, 1.0, .982], np.float32)
for c, s in ((0, 1.0004), (2, .9996)): o[..., c] = o[np.clip(((yy - h / 2) / s + h / 2).round().astype(int), 0, h - 1), np.clip(((xx - w / 2) / s + w / 2).round().astype(int), 0, w - 1), c]
rg = np.random.default_rng(1); g = blur(rg.normal(0, 1, (h, w, 1)).astype(np.float32), .7 * w / 3000 + .15); g /= g.std(); o += g * .0085 * (1 - .6 * lum) + rg.normal(0, .003, o.shape)
out = bpy.data.images.new('o', w, h); out.colorspace_settings.name = 'Non-Color'; out.pixels.foreach_set(np.concatenate([np.clip(o, 0, 1), np.ones((h, w, 1))], 2).astype(np.float32).ravel()); out.filepath_raw = a[1]; out.file_format = 'JPEG' if a[1].endswith('jpg') else 'PNG'; out.save(quality=95) if a[1].endswith('jpg') else out.save()
