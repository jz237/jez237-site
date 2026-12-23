# split.py <sheet.jpg> [out prefix]: find the figures on the grey ground, crop each to a square-safe picture on the same grey
import sys, itertools; from PIL import Image; import numpy as np
f = sys.argv[1]; pre = sys.argv[2] if len(sys.argv) > 2 else f.rsplit('.', 1)[0]
I = Image.open(f).convert('RGB'); im = np.asarray(I).astype(float); bg = np.median(np.concatenate([im[:12].reshape(-1, 3), im[:, :8].reshape(-1, 3)]), 0)
m = np.abs(im - bg).sum(2) > 45; c = m.sum(0) > 4; x = 0; figs = []
for k, g in itertools.groupby(c):
    n = len(list(g))
    if k and n > 40: ys = np.where(m[:, x:x + n].sum(1) > 3)[0]; figs.append((x, x + n, int(ys.min()), int(ys.max())))
    x += n
print(f.split('/')[-1], I.size, 'bg', bg.round(), figs)
if len(sys.argv) > 2 or '-w' in sys.argv or True:
    H = I.height
    for i, (a, b, t, u) in enumerate(figs):
        W = max(b - a + 60, int(H * 0.62)); o = Image.new('RGB', (W, H + 40), tuple(int(v) for v in bg)); lo = figs[i - 1][1] if i else 0; hi = figs[i + 1][0] if i + 1 < len(figs) else I.width
        l = max((lo + a) // 2 if i else 0, a - 25); r = min((hi + b) // 2 if i + 1 < len(figs) else I.width, b + 25); o.paste(I.crop((l, 0, r, H)), ((W - (r - l)) // 2, 20)); o.save(f'{pre}_{i}.png')
