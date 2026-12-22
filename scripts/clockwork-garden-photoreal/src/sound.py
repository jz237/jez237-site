"""The film's sound, made from nothing: air and birds, the movement's tick, the wings, landings, and a small music box.  python sound.py out.wav
Shot starts must match cut.sh."""
import numpy as np, sys
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
SR = 48000; rng = np.random.default_rng(5)
DUR = {'s1': 6.0, 's2': 4.0, 's3': 110 / 24, 's4': 3.5, 's5': 5.0, 's6': 6.0, 's7': 101 / 24, 's8': 8.0}; ORD = list(DUR); T0 = {}; t = 0
for k in ORD: T0[k] = t; t += DUR[k]
TOTAL = t + .0; N = int(TOTAL * SR); mix = np.zeros((N, 2)); wet = np.zeros((N, 2))
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def put(x, at, g=1.0, pan=0.0, send=0.0):
    i = int(at * SR); 
    if i >= N: return
    if i < 0: x = x[-i:]; i = 0
    x = x[:N - i]; a = np.pi / 4 * (1 + pan); s = np.stack([x * np.cos(a), x * np.sin(a)], 1) * g; mix[i:i + len(x)] += s; wet[i:i + len(x)] += s * send
env = lambda n, a, d: np.minimum(1, np.arange(n) / (a * SR)) * np.exp(-np.maximum(0, np.arange(n) / SR - a) / d)
def interp(pts, n=N): x = np.arange(n) / SR; return np.interp(x, [p[0] for p in pts], [p[1] for p in pts])
# ---- the air of a warm house, leaves, distant birds
nz = rng.normal(0, 1, (N + SR, 2)); air = np.stack([lp(nz[SR:, c] , 420) * .5 + bp(nz[SR:, c], 900, 3200) * .10 for c in (0, 1)], 1); slow = lp(rng.normal(0, 1, N), .35); slow /= np.abs(slow).max(); lev = interp([(0, 0), (2, 1), (T0['s2'] - .1, 1), (T0['s2'] + .15, .35), (T0['s4'], .45), (T0['s5'], .9), (T0['s7'], .5), (T0['s8'], .7), (T0['s8'] + 3, 1), (TOTAL - 1.5, 1), (TOTAL, 0)])
mix += air * (.020 * (1 + .5 * slow) * lev)[:, None]
def chirp(kind):
    out = []
    for _ in range(rng.integers(2, 6)):
        n = int(rng.uniform(.05, .13) * SR); u = np.linspace(0, 1, n); f0 = rng.uniform(2700, 4600); f = f0 * (1 + rng.uniform(-.28, .3) * u + .05 * np.sin(u * rng.uniform(10, 40))); out += [np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * u) ** 1.4, np.zeros(int(rng.uniform(.03, .10) * SR))]
    return np.concatenate(out)
for _ in range(26):
    at = rng.uniform(.4, TOTAL - 1.2); close = any(T0[k] <= at < T0[k] + DUR[k] for k in ('s2', 's3', 's7')); put(chirp(0), at, .012 * rng.uniform(.4, 1.2) * (.35 if close else 1), rng.uniform(-.9, .9), 2.2)
# ---- the movement: 5 beats a second in the close shots, as in film.py (b = t*5)
def tick(hi):
    n = int(.09 * SR); x = np.zeros(n)
    for f, g, d in ((5200, .5, .004), (3350, .6, .007), (7900, .3, .0025), (1240, .25, .012)): x += g * np.sin(2 * np.pi * f * (1.06 if hi else 1) * np.arange(n) / SR + rng.uniform(0, 6)) * env(n, .0003, d)
    x += bp(rng.normal(0, 1, n), 2500, 9000) * env(n, .0002, .003) * .8; y = np.zeros(n + 700); y[:n] += x; y[620:620 + n - 0][:len(y) - 620] += .35 * x[:len(y) - 620]; return y
for k, a, b, g in (('s2', 1.0, 4.0, .26), ('s3', 0, 9, .085), ('s7', 0, 9, .090), ('s4', 0, 1.4, .03), ('s8', 0, 1.5, .018)):
    m = 0
    while m / 5 < min(DUR[k], b):
        tt = m / 5
        if tt >= a: put(tick(m % 2), T0[k] + tt, g * (min(1, (tt - .9) / 1.2) if k == 's2' else 1) * rng.uniform(.88, 1.08), .05, .25)
        m += 1
def whirr(at, d, g):       # the train running up
    n = int(d * SR); u = np.linspace(0, 1, n); f = 60 + 210 * u ** .7; ph = 2 * np.pi * np.cumsum(f) / SR; x = np.sign(np.sin(ph)) * .3 + np.sin(ph * 3) * .3; put(bp(x + rng.normal(0, .3, n), 700, 4200) * np.sin(np.pi * u) ** .7, at, g, 0, .3)
whirr(T0['s2'] + 1.0, 1.7, .018)
# ---- bristles and feet
for k, a, b, n_, g in (('s3', 1.8, 4.0, 22, .020), ('s7', 0, 4.1, 26, .013), ('s6', 3.6, 5.9, 12, .013), ('s4', .2, 2.0, 8, .012)):
    for _ in range(n_): d = int(rng.uniform(.02, .08) * SR); put(bp(rng.normal(0, 1, d), 1800, 7000) * np.hanning(d), T0[k] + rng.uniform(a, b), g * rng.uniform(.4, 1.2), rng.uniform(-.2, .2), .1)
def plink(at, f, g, pan=0): n = int(.12 * SR); put((np.sin(2 * np.pi * f * np.arange(n) / SR) * env(n, .0005, .018) + bp(rng.normal(0, 1, n), 800, 3500) * env(n, .0005, .008) * .4), at, g, pan, .2)
for i, d in enumerate((0, .05, .09)): plink(T0['s6'] + 3.55 + d, 420 + 90 * i, .03)
for i, d in enumerate((0, .03)): plink(T0['s4'] + 2.15 + d, 360 + 80 * i, .02)
# ---- the wings: a buzz with the beat's own unevenness, its level and pitch drawn shot by shot
def buzz(pts_g, pts_f, pts_p, bright=1.0):
    g, f, p = interp(pts_g), interp(pts_f), interp(pts_p); j = lp(rng.normal(0, 1, N), 9); j /= np.abs(j).max(); j2 = lp(rng.normal(0, 1, N), 60); j2 /= np.abs(j2).max(); ph = 2 * np.pi * np.cumsum(f * (1 + .035 * j + .012 * j2)) / SR; x = sum(np.sin(ph * h + h * .7) * a for h, a in ((1, .75), (2, 1.0), (3, .62), (4, .45), (5, .30), (6, .22), (8, .12), (10, .07)))
    x = np.tanh(x * .8) * (1 + .22 * j2) + bp(rng.normal(0, 1, N), 900, 5200) * .10 * (1 + np.sin(ph)); x = x * g * .085; a = np.pi / 4 * (1 + np.clip(p, -.95, .95)); s = np.stack([x * np.cos(a), x * np.sin(a)], 1); mix[:] += s; wet[:] += s * .22
A = T0['s4']; buzz([(0, 0), (A + 1.05, 0), (A + 1.75, .55), (A + 2.1, .85), (A + 2.6, 1.0), (A + 3.2, .45), (A + 3.5, .55), (A + 3.55, .72), (T0['s6'] - .05, .72), (T0['s6'], .0), (TOTAL, 0)], [(0, 90), (A + 1.05, 70), (A + 1.8, 178), (A + 2.3, 205), (A + 3.5, 192), (T0['s5'] + 1.2, 186), (T0['s5'] + 2.4, 197), (T0['s5'] + 3.6, 184), (T0['s6'], 194), (TOTAL, 190)], [(0, .1), (A + 2.2, .05), (A + 3.4, -.35), (T0['s5'], .0), (T0['s6'] - .3, .1), (TOTAL, 0)])
B = T0['s6']; buzz([(0, 0), (B, .0), (B + .3, .04), (B + 1.4, .22), (B + 2.2, .75), (B + 2.9, .95), (B + 3.6, .80), (B + 3.95, .28), (B + 4.15, 0), (TOTAL, 0)], [(0, 180), (B, 186), (B + 1.8, 198), (B + 2.6, 188), (B + 3.6, 170), (B + 4.1, 62), (TOTAL, 60)], [(0, .5), (B, .5), (B + 2, .35), (B + 3.4, .08), (TOTAL, 0)])
C = T0['s8']; buzz([(0, 0), (C + 1.7, 0), (C + 2.15, .5), (C + 2.6, .85), (C + 3.2, .5), (C + 4.0, .20), (C + 5.2, .06), (C + 6.6, 0), (TOTAL, 0)], [(0, 70), (C + 1.7, 66), (C + 2.2, 182), (C + 2.7, 206), (C + 4, 192), (TOTAL, 184)], [(0, .15), (C + 2.6, .1), (C + 4, -.05), (TOTAL, 0)])
# ---- a music box, and a held chord under it. D major, slow; it begins when the movement does
def note(m, g, at, pan=0, d=1.6):
    f = 440 * 2 ** ((m - 69) / 12); n = int(min(5, d * 3) * SR); tt = np.arange(n) / SR; x = sum(a * np.sin(2 * np.pi * f * r * tt + rng.uniform(0, 6)) * np.exp(-tt / (d * k)) for r, a, k in ((1, 1, 1), (2.003, .28, .5), (3.01, .10, .3), (5.42, .13, .11), (8.9, .05, .05))); x *= np.minimum(1, tt / .002); n2 = int(.012 * SR); x[:n2] += bp(rng.normal(0, 1, n2), 2000, 6000) * np.hanning(n2) * .25; put(x, at, g, pan, .9)
def pad(ms, a, b, g):
    n = int((b - a + 2.5) * SR); tt = np.arange(n) / SR; e = np.minimum(1, tt / 2.2) * np.clip((b - a + 2.5 - tt) / 2.5, 0, 1); e = e * e * (3 - 2 * e)
    for m in ms:
        f = 440 * 2 ** ((m - 69) / 12)
        for dt, pn in ((-.0022, -.6), (.0017, .6), (.0004, 0)): x = sum(np.sin(2 * np.pi * f * (1 + dt) * h * tt + rng.uniform(0, 6)) * a_ for h, a_ in ((1, 1), (2, .35), (3, .16), (4, .06))) * (1 + .12 * np.sin(2 * np.pi * .21 * tt + rng.uniform(0, 6))); put(x * e, a, g / len(ms), pn, .8)
q = .60; S2 = T0['s2'] + 1.6; CH = [(0, 38, (50, 57, 62, 66)), (8, 35, (47, 54, 62, 66)), (16, 43, (43, 55, 59, 62)), (24, 45, (45, 52, 57, 61)), (32, 38, (50, 57, 62, 66)), (40, 43, (43, 55, 59, 66)), (48, 45, (45, 52, 57, 64)), (54, 38, (38, 50, 57, 62, 66))]
pad((38, 50, 57), .2, S2, .042)
for i, (b, _, ms) in enumerate(CH): e = CH[i + 1][0] if i + 1 < len(CH) else 66; pad(ms, S2 + b * q - .4, min(TOTAL - 1.2, S2 + e * q - .2), .047)
MEL = [(0, 78), (1, 81), (2, 86), (4, 85), (5, 81), (6, 78), (8, 76), (9, 78), (10, 81), (12, 78), (14, 74), (16, 71), (17, 74), (18, 79), (20, 78), (21, 76), (22, 74), (24, 73), (25, 76), (26, 81), (28, 79), (30, 76), (32, 78), (33, 81), (34, 86), (35, 88), (36, 90), (38, 88), (39, 86), (40, 83), (42, 81), (43, 79), (44, 83), (46, 81), (48, 85), (50, 81), (51, 79), (52, 76), (54, 78), (55.5, 81), (57, 86), (60, 90)]
for b, m in MEL:
    at = S2 + b * q + rng.uniform(-.012, .012); 
    if at < TOTAL - 1.0: note(m, .050, at, .25 * np.sin(b), 1.5)
for i, (b, r, ms) in enumerate(CH):
    e = CH[i + 1][0] if i + 1 < len(CH) else 60
    for j, bb in enumerate(np.arange(b, e, 1.0)):
        at = S2 + (bb + .5) * q
        if at < TOTAL - 1.4: note(ms[1:][j % (len(ms) - 1)] + 12, .016, at, -.3, 1.0)
# ---- the house's own ring, then level
n = int(2.6 * SR); tt = np.arange(n) / SR; ir = np.stack([lp(rng.normal(0, 1, n), 5200) * np.exp(-tt / .62) for _ in (0, 1)], 1); ir[: int(.012 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum(0)); rev = np.stack([fftconvolve(wet[:, c], ir[:, c])[:N] for c in (0, 1)], 1); out = mix + rev * .55; out = np.stack([sosfilt(butter(2, 32, 'high', fs=SR, output='sos'), out[:, c]) for c in (0, 1)], 1); out *= interp([(0, 0), (.6, 1), (TOTAL - 1.6, 1), (TOTAL, 0)])[:, None]
rms = np.sqrt((out ** 2).mean()); out *= 10 ** (-19 / 20) / rms; out = np.tanh(out * 1.05) / 1.05; out *= .92 / max(.92, np.abs(out).max()); wavfile.write(sys.argv[1], SR, (out * 32767).astype(np.int16)); print('seconds %.2f  peak %.2f  rms dB %.1f' % (TOTAL, np.abs(out).max(), 20 * np.log10(np.sqrt((out ** 2).mean()))), {k: round(v, 2) for k, v in T0.items()})
