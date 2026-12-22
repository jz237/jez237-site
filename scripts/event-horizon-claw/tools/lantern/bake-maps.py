#!/usr/bin/env python3
# Makes the lantern's three detail maps from nothing but maths and a fixed seed. CPU, numpy + Pillow.
#   scratch.png  RG = groove slope, B = slope energy (so mips keep the lost roughness)
#   grain.png    three independent tileable noise fields
#   thumb.png    a synthetic thumbprint: orientation field + iterated oriented band-pass filtering
import numpy as np, sys, os
from PIL import Image
out = sys.argv[1] if len(sys.argv) > 1 else 'assets/lantern'; os.makedirs(out, exist_ok=True); rng = np.random.default_rng(88)
def save(a, n): Image.fromarray(np.clip(np.round(a), 0, 255).astype(np.uint8)).save(f'{out}/{n}', optimize=True)

def scratches(S=1024, tile=24.0, n=950):
    sx = np.zeros((S, S)); sy = np.zeros((S, S)); px = S / tile
    for k in range(n):
        L = min(rng.pareto(1.3) * 1.2 + 0.5, 15); a = rng.normal(0.5, 0.5) if rng.random() < .45 else rng.uniform(0, np.pi); c = rng.normal(0, .05)
        dep = min(.05 * rng.pareto(1.6) + .03, .5); w = rng.uniform(.55, 1.0) + dep * 1.3; m = int(L * px * 1.6) + 2; t = np.linspace(0, 1, m)
        x0, y0 = rng.uniform(0, S, 2); an = a + c * L * (t - .5); X = x0 + np.cumsum(np.cos(an)) * L * px / m; Y = y0 + np.cumsum(np.sin(an)) * L * px / m
        env = np.clip(np.minimum(t, 1 - t) * 6, 0, 1) ** .7 * (0.65 + .35 * np.sin(t * rng.uniform(8, 60) + rng.uniform(0, 6)))
        nx, ny = -np.sin(an), np.cos(an); ix, iy = np.floor(X).astype(int), np.floor(Y).astype(int)
        for dx in range(-3, 4):
            for dy in range(-3, 4):
                d = (ix + dx + .5 - X) * nx + (iy + dy + .5 - Y) * ny; al = (ix + dx + .5 - X) * ny * -1 * -1 + (iy + dy + .5 - Y) * -nx
                s = dep * (d / w) * np.exp(.5 - .5 * (d / w) ** 2) * env * np.exp(-al ** 2 * 1.2) * .8
                np.add.at(sx, ((iy + dy) % S, (ix + dx) % S), s * nx); np.add.at(sy, ((iy + dy) % S, (ix + dx) % S), s * ny)
    sx = np.clip(sx, -.5, .5); sy = np.clip(sy, -.5, .5); save(np.dstack([sx * 254 + 128, sy * 254 + 128, (sx ** 2 + sy ** 2) * 4 * 255]), 'scratch.png'); print('scratch rms', np.sqrt((sx**2+sy**2).mean()))

def spec(S, p, lo=1.0, hi=1e9, an=1.0):
    fx = np.fft.fftfreq(S, 1 / S)[None, :] * an; fy = np.fft.fftfreq(S, 1 / S)[:, None]; f = np.hypot(fx, fy); f[0, 0] = 1
    A = f ** -p * (f >= lo) * np.exp(-(f / hi) ** 2); A[0, 0] = 0; z = np.fft.ifft2(np.fft.fft2(rng.normal(size=(S, S))) * A).real; return z / z.std()
def grain(S=512):
    a = spec(S, 1.75, 2); b = spec(S, 1.15, 3, 200); warp = spec(S, 2.2, 2); yy, xx = np.mgrid[0:S, 0:S]; w2 = spec(S, 2.2, 2)
    b = b[(yy + (warp * 9).astype(int)) % S, (xx + (w2 * 9).astype(int)) % S]
    pts = rng.uniform(0, S, (420, 2)); d = np.full((S, S), 1e9)
    for q in pts: dy = np.abs(yy - q[0]); dx = np.abs(xx - q[1]); d = np.minimum(d, np.hypot(np.minimum(dy, S - dy), np.minimum(dx, S - dx)) / rng.uniform(.4, 1.6))
    c = np.exp(-(d / 5.5) ** 2) * 1.0 + .12 * spec(S, .9, 6)
    g = lambda z, k: 127.5 + 127.5 * np.tanh(z * k); save(np.dstack([g(a, .62), g(b, .62), np.clip(c, 0, 1) * 255]), 'grain.png')

def thumb(W=704, H=880, mm=17.6):
    px = W / mm; y, x = np.mgrid[0:H, 0:W]; u = (x - W / 2) / (W / 2); v = (H / 2 - y) / (W / 2)      # v up
    z = u + 1j * v; core = [complex(-.05, .26), complex(.05, .02)]; delta = [complex(-.95, -.78), complex(.88, -.9)]
    ang = .5 * (sum(np.angle(z - c) for c in core) - sum(np.angle(z - d) for d in delta)) + .06 * np.sin(3 * u + 2 * v)   # Sherlock-Monro whorl
    f0 = 1 / (0.47 * px); K = 16; fx = np.fft.fftfreq(W)[None, :]; fy = -np.fft.fftfreq(H)[:, None]
    fr = np.hypot(fx, fy); fa = np.arctan2(fy, fx); banks = []
    for k in range(K): da = np.angle(np.exp(2j * (fa - (np.pi * k / K + np.pi / 2)))) / 2; banks.append([np.exp(-((fr - f0 * q) / (f0 * .20)) ** 2) * np.exp(-(da / .22) ** 2) for q in (.80, 1.22)])
    fq = np.clip(.5 + .42 * np.kron(spec(256, 1.7, 2), np.ones((4, 4)))[:H, :W], 0, 1)   # ridge pitch wanders across the pad
    I = rng.normal(size=(H, W)); ka = (ang % np.pi) / np.pi * K; k0 = np.floor(ka).astype(int) % K; w = ka - np.floor(ka)
    for it in range(11):
        F = np.fft.fft2(I); R = np.zeros((H, W)); 
        for k in range(K): r = np.fft.ifft2(F * banks[k][0]).real * (1 - fq) + np.fft.ifft2(F * banks[k][1]).real * fq; R += r * ((k0 == k) * (1 - w) + (((k0 + 1) % K) == k) * w)
        I = np.tanh(R / R.std() * 1.5) + (.30 * rng.normal(size=(H, W)) if it < 8 else 0)
    def sm(S0, p, lo): return np.kron(spec(256, p, lo), np.ones((4, 4)))[:H, :W]
    def blur(a, r):
        for _ in range(2):
            for ax in (0, 1): a = sum(np.roll(a, k, ax) for k in range(-r, r + 1)) / (2 * r + 1)
        return a
    press = blur(sm(0, 1.6, 2), 3); fine = blur(rng.normal(size=(H, W)), 1); fine /= fine.std()
    ridge = np.clip(.5 + .5 * np.tanh((I * (1 + .15 * press) + .34 * press + .04 + .13 * fine) * 3.4), 0, 1)
    R = np.fft.fft2(rng.normal(size=(H, W))); pores = np.fft.ifft2(R * np.exp(-((fr - f0 * 1.15) / (f0 * .3)) ** 2)).real; pores /= pores.std(); ridge *= 1 - .75 * np.clip((pores - 1.9) * 2.5, 0, 1) * (I > .55)
    for (x0, y0, a, L) in [(-.32, .1, .5, .5), (.3, -.35, -.35, .45), (.12, -.62, .2, .6)]:  # creases
        d = -(u - x0) * np.sin(a) + (v - y0) * np.cos(a) + .012 * np.sin(u * 30); l = (u - x0) * np.cos(a) + (v - y0) * np.sin(a); ridge *= 1 - .8 * np.exp(-(d / .011) ** 2) * (np.abs(l) < L / 2)
    rad = np.hypot(u / .80, (v + .02) / 1.04) + .10 * press + .02 * np.sin(np.angle(z) * 9); mask = np.clip((.98 - rad) / .10, 0, 1); mask = mask * mask * (3 - 2 * mask)
    slide = np.clip((rad - .80) / .2, 0, 1); val = ridge * (1 - .45 * slide) + .12 * np.clip(press, 0, 2) * .5; val = np.clip(val, 0, 1) * mask
    save(np.dstack([val * 255, mask * 255, np.clip(np.exp(-((rad - 1.0) / .05) ** 2), 0, 1) * 255]), 'thumb.png')
w = sys.argv[2] if len(sys.argv) > 2 else 'all'
if w in ('all', 'scratch'): scratches()
if w in ('all', 'grain'): grain()
if w in ('all', 'thumb'): thumb()
