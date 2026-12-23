# Source pictures -> tiling material layers. python3 tools/room/tex.py SRC_DIR ; writes assets/room/a00.webp (colour) and n00.webp (normal xy, roughness)
import sys, os, numpy as np
from PIL import Image
src, out, S = sys.argv[1], 'assets/room', 1024; os.makedirs(out, exist_ok=True)
lin = lambda c: np.where(c <= .04045, c/12.92, ((c+.055)/1.055)**2.4); srgb = lambda c: np.where(c <= .0031308, c*12.92, 1.055*np.clip(c, 0, 1)**(1/2.4)-.055)
def blur(a, s):  # periodic gaussian
    h, w = a.shape[:2]; fy, fx = np.fft.fftfreq(h)[:, None], np.fft.rfftfreq(w)[None]; k = np.exp(-2*(np.pi*s)**2*(fx**2+fy**2))
    f = lambda q: np.fft.irfft2(np.fft.rfft2(q)*k, s=(h, w)); return f(a) if a.ndim == 2 else np.stack([f(a[..., i]) for i in range(a.shape[2])], -1)
def tile(a, m=.16):  # fold the borders over each other
    n = a.shape[0]; b = int(n*m); o = a
    for ax in (0, 1):
        o = np.moveaxis(o, ax, 0); k = o.shape[0]; w = np.linspace(0, 1, b)[:, None, None]; w = w*w*(3-2*w); c = o[:k-b].copy(); q = np.sqrt(w), np.sqrt(1-w); mu = o.mean((0, 1)); c[:b] = (o[:b]-mu)*q[0]+(o[k-b:]-mu)*q[1]+mu; o = np.moveaxis(c, 0, ax)
    return o
# name: (mean linear colour or grey, keep hue, how flat the lighting is made, bump, rough mean, rough swing)
L = [('oak', (.215, .118, .056), .30, .9, .50, .30), ('oak_macro', .5, .55, 1.3, .50, .35), ('floor', (.30, .225, .155), .30, 1.1, .72, .18), ('plaster', (.66, .63, .57), .55, 1.6, .90, .06), ('runner', None, .4, 1.5, .95, .04), ('paint', (.62, .57, .46), .5, 1.0, .48, .22), ('stone', (.235, .215, .180), .2, 2.6, .92, .08), ('flag', (.30, .275, .235), .45, 1.8, .78, .16), ('soil', (.050, .062, .022), .5, 2.2, .95, .04), ('bark', (.115, .098, .080), .3, 3.0, .95, .05), ('tin', .80, .5, .5, .42, .25), ('paper', (.74, .68, .54), .6, .7, .92, .05)]
Q = {'oak': 86, 'oak_macro': 80, 'floor': 84, 'runner': 84}
CROP = {'oak': .13, 'plaster': .15, 'floor': .05}
for i, (n, mean, flat, bump, ro, rs) in enumerate(L):
    f = f'{src}/{n}.jpg'
    if not os.path.exists(f): print('waiting for', n); continue
    im = Image.open(f).convert('RGB'); c = CROP.get(n, .02); w = im.width; im = im.crop((int(w*c), int(w*c), int(w*(1-c)), int(w*(1-c)))); a = lin(np.asarray(im).astype(np.float64)/255); a = tile(a); a = np.asarray(Image.fromarray(np.uint8(np.clip(srgb(a), 0, 1)*255+.5)).resize((S, S), Image.LANCZOS)).astype(np.float64)/255; a = lin(a)
    lo = blur(a, 150); a = a*(1-flat)+a/np.maximum(lo, 1e-3)*a.mean((0, 1))*flat; a = np.clip(a, 0, None)
    if isinstance(mean, tuple): a = a*np.array(mean)/a.mean((0, 1))
    elif mean: g = a@[.2126, .7152, .0722]; a = (a/a.mean((0, 1))*.45+(g/g.mean())[..., None]*.55)*mean
    g = np.log(np.maximum(a@[.2126, .7152, .0722], 1e-4)); h = (g-blur(g, 40))*.55+(blur(g, 1.2)-blur(g, 9))*.9; h = np.clip(h/(h.std()+1e-6), -3.2, 3.2)
    dx = (np.roll(h, -1, 1)-np.roll(h, 1, 1))*bump*.16; dy = (np.roll(h, -1, 0)-np.roll(h, 1, 0))*bump*.16; l = np.sqrt(1+dx*dx+dy*dy); r = np.clip(ro-rs*.33*h, .06, 1)
    a = a*np.clip(1+.07*h, .75, 1.15)[..., None]
    Image.fromarray(np.uint8(np.clip(srgb(a), 0, 1)*255+.5)).save(f'{out}/a{i:02d}.webp', quality=Q.get(n, 80), method=6)
    Image.fromarray(np.uint8(np.clip(np.stack([-dx/l*.5+.5, -dy/l*.5+.5, r], -1), 0, 1)*255+.5)).save(f'{out}/n{i:02d}.webp', quality=74, method=6)
    print(i, n, 'mean', a.mean((0, 1)).round(3), 'seam', round(float(np.abs(a[0]-a[-1]).mean()/np.abs(a[1]-a[0]).mean()), 2), 'KB', [os.path.getsize(f'{out}/{c}{i:02d}.webp')//1024 for c in 'an'])
