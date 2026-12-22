#!/usr/bin/env python3
"""Event Horizon: Version A of the score, written note by note.
usage: score.py SAMPLE_DIR OUT_DIR      (run on a worker, never on the coordination machine)

One idea drives everything: a single note splits into two voices that move apart in contrary motion, open to a pure
octave (the ring), and close again. Opening: closes on A, unresolved. Crossing: seven voices close on one D.
Last minute: the theme again, closing on D.

Two clocks. FIXED stems are in film seconds, 60 BPM. FALL stem is in the pulsar's own frame: the player runs it at
rate 2*g, so one pulsar beat is 2 s of this file and it sounds at written pitch when g = 0.5."""
import sys, glob, os, zlib, numpy as np
from multiprocessing import Pool
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dsp import *
SDIR, ODIR = (sys.argv + ['', ''])[1:3]
hz = lambda m: 440 * 2 ** ((np.asarray(m, float) - 69) / 12)
# true shift of light from straight behind (src/kerr.js path), film time -> g
GT = np.array([[357, .4902], [360, .4899], [370, .4878], [380, .4857], [390, .4835], [400, .4812], [410, .4789], [420, .4764], [435, .4727], [450, .4687], [465, .4645], [480, .46], [495, .4553], [510, .4503], [527, .4441], [540, .439], [555, .4327], [570, .4257], [585, .418], [600, .4094], [609, .4037], [620, .396], [630, .3883], [640, .3798], [651, .3694], [658, .3628], [662, .359]])
_f = np.linspace(357, 662, 30501); _p = np.concatenate([[0], np.cumsum(2 * np.interp(_f, GT[:, 0], GT[:, 1])[:-1] * np.diff(_f))])
P = lambda film: float(np.interp(film, _f, _p))
beat = lambda film: round(P(film) / 2) * 2.0      # nearest pulsar beat, in FALL seconds

def smooth(u): u = np.clip(u, 0, 1); return u * u * (3 - 2 * u)
def curve(pts, n):
    """breakpoints [(sec, value)] joined by smoothsteps"""
    t = np.arange(n) / SR; y = np.full(n, float(pts[0][1]))
    for (a, u), (b, v) in zip(pts, pts[1:]):
        if u != v or b > a: k = (t >= a); y[k] = u + (v - u) * smooth((t[k] - a) / max(b - a, 1e-3))
    return y
def adsr(n, atk, rel):
    t = np.arange(n) / SR; d = n / SR
    return np.sin(np.pi / 2 * np.clip(t / max(atk, 1e-3), 0, 1)) ** 2 * np.sin(np.pi / 2 * np.clip((d - t) / max(rel, 1e-3), 0, 1)) ** 2
def wander(n, rng, rate=.25):
    k = int(n / SR * rate) + 4; return np.interp(np.arange(n) / SR * rate, np.arange(k), rng.standard_normal(k))

# ---------- instruments ----------
def analogue(e, rng):
    """three drifting oscillators through a slow low-pass: additive, so nothing aliases"""
    n = int(e['d'] * SR); m = curve(e['m'], n) if isinstance(e['m'], list) else np.full(n, float(e['m']))
    fc = curve(e['fc'], n) if isinstance(e['fc'], list) else np.full(n, float(e['fc']))
    out = np.zeros((2, n)); top = min(15000, 3.2 * fc.max()); sp = e.get('spread', 6)
    for i, c in enumerate((-1, 0.13, 1)):
        f = hz(m + (c * sp + 2.2 * wander(n, rng)) / 100); ph = 2 * np.pi * (np.cumsum(f) / SR + rng.random()); H = max(1, int(top / f.min()))
        v = np.zeros(n)
        for h in range(1, min(H, 60) + 1):
            hf = h * f; a = 1 / h ** e.get('tilt', 1.15) / np.sqrt(1 + (hf / fc) ** 5) * (hf < 16000)
            v += a * np.sin(h * ph)
        g = .5 + .32 * c; out[0] += v * np.sqrt(1 - g); out[1] += v * np.sqrt(g)
    a = adsr(n, e['a'], e['r']) * (1 + .06 * wander(n, rng, .4)); return out * a * .33
def pluck(e, rng):
    """a lantern: rounded, no strike noise. Decays like a lamp being shaded"""
    n = int(e['d'] * SR); t = np.arange(n) / SR; f = float(hz(e['m'])); o = np.zeros((2, n))
    for h, a in ((1, 1), (2, .28), (3, .09), (4, .03)):
        for s in (0, 1): o[s] += a * np.sin(2 * np.pi * f * h * (1 + (s - .5) * .0011) * t) * np.exp(-t * (1 + .7 * (h - 1)) * 3.2 / e['d'])
    return o * np.clip(t / .03, 0, 1) ** 2 * np.clip((e['d'] - t) / .3, 0, 1) * .5
def pure(e, rng):
    n = int(e['d'] * SR); m = curve(e['m'], n) if isinstance(e['m'], list) else np.full(n, float(e['m'])); o = np.zeros((2, n))
    for s in (0, 1):
        ph = 2 * np.pi * np.cumsum(hz(m + .025 * wander(n, rng, .3))) / SR + rng.random() * 6
        o[s] = np.sin(ph) + .12 * np.sin(2 * ph) + .03 * np.sin(3 * ph)
    return o * adsr(n, e['a'], e['r']) * (1 + .12 * wander(n, rng, .3)) * .5
PC = dict(C=0, Cs=1, D=2, Ds=3, E=4, F=5, Fs=6, G=7, Gs=8, A=9, As=10, B=11); BANK = {}
def bank(sec, loud):
    k = (sec, loud)
    if k in BANK: return BANK[k]
    pat = {'cello': ('Cello_Section__susvib__*_v%d_1.wav' % (3 if loud else 1)), 'viola': 'Viola_Section__susvib__*_v%d_1.wav' % (2 if loud else 1), 'violins': 'Violin_Section__susVib__*_v%d.wav' % (2 if loud else 1),
           'bass': 'Solo_Contrabass__SusNV__*_v3_rr1.wav', 'solo': 'Solo_Violin__Arco_Vib__*_p.wav', 'spic': 'Cello_Section__spic__*_v%d_RR*.wav' % (2 if loud else 1)}[sec]
    out = {}
    for p in sorted(glob.glob(os.path.join(SDIR, pat))):
        nt = [q for q in os.path.basename(p)[:-4].split('_') if q and q[0] in 'ABCDEFG' and q[-1].isdigit() and len(q) <= 3 and (q[1] == 's' or q[1].isdigit())][0]
        out.setdefault(PC[nt[:-1]] + 12 * (int(nt[-1]) + (1 if sec == 'solo' else 2)), []).append(p)
    BANK[k] = out; return out
CACHE = {}
def sample(p):
    if p not in CACHE:
        x = load(p); mo = x.mean(0); e = np.sqrt(np.convolve(mo * mo, np.ones(2400) / 2400, 'same')); i = np.where(e > e.max() * .25)[0]
        x = x[:, max(0, i[0] - 480):i[-1]]; m = x.mean(0); CACHE[p] = x / (rms(m[len(m) // 5: len(m) * 4 // 5]) + 1e-9) * .1
        if len(CACHE) > 60: CACHE.pop(next(iter(CACHE)))
    return CACHE[p]
def tone(x, lo, hi):
    F = np.fft.rfft(x, axis=1); f = np.fft.rfftfreq(x.shape[1], 1 / SR); return np.fft.irfft(F / np.sqrt(1 + (f / hi) ** 4) * (f / np.sqrt(f * f + lo * lo)) ** 2, x.shape[1], axis=1)
def read(x, pos):
    i = np.clip(pos.astype(np.int64), 1, x.shape[1] - 3); u = pos - i; a, b, c, d = x[:, i - 1], x[:, i], x[:, i + 1], x[:, i + 2]
    return b + .5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a)))
def strings(e, rng):
    """recorded players, held as long as needed by crossfading inside the steady part of the bow"""
    n = int(e['d'] * SR); m = curve(e['m'], n) if isinstance(e['m'], list) else np.full(n, float(e['m'])); out = np.zeros((2, n)); B = bank(e['i'], e.get('loud', True)); keys = sorted(B, key=lambda k: abs(k - m.mean()))
    for L, k in enumerate(keys[:e.get('layers', 2)]):
        x = sample(B[k][rng.integers(len(B[k]))]); N = x.shape[1]; s0, s1 = int(.16 * N), int(.84 * N); X = int(1.1 * SR); need = np.cumsum(2 ** ((m - k + rng.normal(0, .03)) / 12)); T = int(need[-1]) + X + 8
        src = np.zeros((2, T + N)); at = 0; a = int(s0 * (.2 + .8 * rng.random())) if L or e['a'] > .6 else 0; first = True
        while at < T:
            seg = x[:, a:s1].copy(); w = seg.shape[1]; r = np.sin(np.pi / 2 * np.arange(X) / X)
            if not first: seg[:, :X] *= r
            seg[:, -X:] *= r[::-1]; src[:, at:at + w] += seg; at += w - X; a = s0 + int(rng.random() * (s1 - s0) * .25); first = False
        out += read(src, need + 1) / (L + 1) ** .5
    return tone(out * adsr(n, e['a'], e['r']), 28, e.get('fc', 2600)) * 1.6
def spic(e, rng):
    B = bank('spic', e.get('loud', False)); k = min(B, key=lambda q: abs(q - e['m'])); x = sample(B[k][rng.integers(len(B[k]))]); n = int(e['d'] * SR); r = 2 ** ((e['m'] - k) / 12)
    v = np.abs(x[:, :SR // 2]).max(0); v = np.sqrt(np.convolve(v * v, np.ones(144) / 144, 'same')); on = int(np.argmax(v > .35 * v.max())); pos = on - .02 * SR * r + np.arange(n) * r; pos = np.maximum(pos, 1)   # bow bite lands exactly 20 ms in
    pos = pos[pos < x.shape[1] - 4]
    y = read(x, pos); y = y * np.clip((len(pos) - np.arange(len(pos))) / (.12 * SR), 0, 1) * np.clip(np.arange(len(pos)) / (.012 * SR), 0, 1); return tone(y, 40, e.get('fc', 1800)) * 1.4
KIND = dict(an=analogue, pl=pluck, pu=pure, st=strings, sp=spic)
def render(e):
    rng = np.random.default_rng(zlib.crc32(repr(sorted((k, str(v)) for k, v in e.items())).encode())); y = KIND[e['k']](e, rng) * 10 ** (e['g'] / 20); p = e.get('p', 0); pan = curve(p, y.shape[1]) if isinstance(p, list) else p
    y[0] *= np.sqrt(np.clip(1 - pan, 0, 2)); y[1] *= np.sqrt(np.clip(1 + pan, 0, 2)); return e['t'], y.astype(np.float32), e.get('w', .3)
def hall(seconds=7.5):
    """decorrelated decaying noise, highs die first; no pre-echo, no modulation"""
    rng = np.random.default_rng(1885); n = int(seconds * SR); t = np.arange(n) / SR; f = np.fft.rfftfreq(n, 1 / SR); out = np.zeros((2, n))
    for s in (0, 1):
        N = np.fft.rfft(rng.standard_normal(n))
        for a, b, T in ((30, 180, 6.2), (180, 700, 5.6), (700, 2200, 4.0), (2200, 6000, 2.2), (6000, 14000, 1.0)):
            w = smooth((f - a * .75) / (a * .5)) * (1 - smooth((f - b * .75) / (b * .5))); out[s] += np.fft.irfft(N * w, n) * 10 ** (-3 * t / T) * (.55 if a < 100 else 1)
        out[s] *= np.clip((t - .018) / .05, 0, 1) * np.clip((seconds - t) / 1.5, 0, 1); out[s] /= np.sqrt((out[s] ** 2).sum())
    return out
def mix(ev, length, pool):
    n = int(length * SR); dry, wet = np.zeros((2, n)), np.zeros((2, n))
    for t, y, w in pool.imap_unordered(render, ev, 4):
        a = int(t * SR); y = y[:, max(0, -a):]; a = max(a, 0); y = y[:, :max(0, n - a)]; dry[:, a:a + y.shape[1]] += y; wet[:, a:a + y.shape[1]] += y * w
    H = hall(); return dry + 1.5 * np.stack([fftconv(wet[s] * .85 + wet[1 - s] * .15, H[s])[:n] for s in (0, 1)])

# ---------- the writing ----------
E = []
def add(k, t, d, m, g, a=2., r=3., **o): E.append(dict(k=k, t=t, d=d, m=m, g=g, a=a, r=r, **o))
def line(path, port=.9):
    """[(start, midi)...] -> pitch curve that leans from note to note"""
    t0 = path[0][0]; c = [(0, path[0][1])]
    for (ta, a), (tb, b) in zip(path, path[1:]): c += [(tb - t0 - port / 2, a), (tb - t0 + port / 2, b)]
    return c
def theme(t0, dy, end, g, axis=0, fc=700, low='cello', **o):
    """dy = [(beats, lower, upper)]"""
    t = t0; L, U = [], []
    for b, l, u in dy: L.append((t, l + axis)); U.append((t, u + axis)); t += b
    d = end - t0; sp = [(0, 0)] + [(L[i][0] - t0, min(.6, (dy[i][2] - dy[i][1]) / 24 * .6)) for i in range(1, len(dy))]
    add('an', t0, d, line(L), g, 3, 5, fc=[(0, fc * .6), (d * .5, fc * 1.3), (d, fc * .5)], p=[(a, -b) for a, b in sp], w=.42, **o)
    add('an', t0, d, line(U), g, 3, 5, fc=[(0, fc * .6), (d * .5, fc * 1.5), (d, fc * .5)], p=sp, w=.42, **o); return L, U
def chapter1():
    dy = [(6, 57, 57), (3, 55, 58), (3, 53, 60), (2, 52, 62), (5, 50, 64), (4, 50, 65), (8, 45, 69), (3, 50, 65), (2, 52, 62), (3, 53, 60), (3, 55, 58), (8, 57, 57)]
    L, U = theme(12, dy, 68, -25)
    add('st', 26, 40, line(L[4:]), -30, 5, 6, i='cello', p=-.25, w=.5); add('st', 36, 26, line(U[6:]), -35, 5, 6, i='viola', p=.3, w=.6, fc=1800)
    add('an', 24, 26, 38, -33, 8, 9, fc=190, w=.2); add('st', 34, 18, 38, -31, 5, 7, i='bass', fc=700, w=.3)
    add('pu', 35, 11, 81, -45, 4, 5, p=.35, w=.8); add('pu', 35.5, 10, 93, -52, 4, 5, p=-.35, w=.9)
    add('an', 58, 16, [(0, 38), (16, 38)], -31, 9, 4, fc=[(0, 120), (16, 260)], w=.25)
CH = [(70, 26, 38, 45, 53, 60, 64, 69), (78, 34, 46, 53, 57, 62, 65, 70), (86, 33, 45, 48, 55, 60, 65, 72), (94, 31, 43, 50, 58, 65, 69, 74), (102, 27, 39, 46, 55, 62, 69, 74), (110, 26, 38, 46, 53, 62, 70, 77), (118, 24, 36, 43, 52, 62, 67, 76), (126, 33, 45, 52, 57, 62, 64, 74), (134, 26, 38, 45, 57, 64, 69, 81)]
def chapter2():
    lev = [-4, -3, -2, -.5, 0, .8, .5, -1.5, -4]; cut = [420, 520, 640, 800, 980, 1300, 1150, 800, 520]
    for (t, *v), q, fc in zip(CH, lev, cut):
        last = t == 134; d = 12.5 if not last else 15.5; r = 4.5 if not last else 9
        for i, m in enumerate(v): add('an', t - .8, d, m, -27.5 + q - (1.5 if i == 0 else 0) - (i > 4) * 2, 2.4, r, fc=[(0, fc * .5), (5, fc), (d, fc * .55)], p=(0, 0, -.35, .4, -.5, .55, .15)[i], w=.12 if i < 2 else .38, tilt=1.05)
        add('st', t - .4, d - .6, v[1], -24.5 + q, 2.2, r, i='bass', fc=900, w=.25); add('st', t - .4, d - .6, v[2], -26 + q, 2.4, r, i='cello', p=-.3, w=.4); add('st', t - .2, d - .8, v[3], -28 + q, 2.6, r, i='cello', p=.2, w=.45)
        if t >= 86: add('st', t - .2, d - .8, v[4], -29 + q, 2.8, r, i='viola', p=.35, w=.5)
    top = [(94, 74), (102, 74), (110, 77), (118, 76), (126, 74), (134, 69)]; add('st', 93, 56, line(top, 1.3), -28.5, 6, 12, i='violins', p=-.2, w=.7, fc=2400); add('st', 101, 46, line([(a, b - 12) for a, b in top[1:]], 1.3), -29.5, 6, 11, i='viola', p=.15, w=.6)
    add('an', 78, 70, line([(78, 70), (86, 72), *top], 1.2), -29, 7, 14, fc=[(0, 500), (34, 1700), (70, 400)], p=.1, w=.6)
def chapter3():
    H = [(150, 38, 45, 50), (158, 38, 45, 53), (166, 36, 43, 52), (174, 34, 41, 50), (182, 31, 43, 50), (190, 34, 46, 53), (198, 36, 43, 55), (206, 38, 45, 53), (214, 38, 45, 50)]
    dyn = lambda t: np.interp(t, [150, 158, 170, 180, 186, 190, 200, 207, 213, 219], [-16, -10, -5, -2, -11, -9, -1, 0, -7, -18])
    pat = [(0, 0, 1), (.75, 1, .5), (1.5, 0, .7), (2, 2, .5), (2.75, 1, .6), (3.5, 1, .4)]
    for (t, a, b, c) in H:
        for bar in range(2 if t < 214 else 1):
            for q, w, ac in pat:
                T = t + bar * 4 + q
                if T < 153 or (bar and q in (.75, 3.5) and t in (150, 182)): continue
                m = (b, c, c + 7 if t in (174, 198, 206) else c)[w]; pos = np.sin((T - 150) * .16) * .45
                add('sp', T - .02, .9, m if m > 35 else m + 12, -21 + dyn(T) + 6 * np.log2(ac + .35), i='spic', p=pos, w=.3, fc=1400 + 90 * (dyn(T) + 16)); add('pl', T, .5, m, -34 + dyn(T) + 4 * ac, p=-pos, w=.2)
            add('sp', t + bar * 4 - .02, 1.2, b if b >= 36 else b + 12, -18 + dyn(t + bar * 4), i='spic', w=.25, loud=True, fc=700)
        q = float(dyn(t + 4)); d = 11 if t < 214 else 9
        add('an', t - .5, d, a - 12 if a > 36 else a, -28 + q * .5, 2, 3.5, fc=[(0, 140), (5, 300 + 14 * (q + 16)), (d, 130)], w=.12); add('st', t - .3, d - .5, a if a > 30 else a + 12, -27 + q * .5, 2, 3.5, i='bass', fc=800, w=.2)
    mel = [(166, 57), (171, 55), (174, 53), (178, 50), (182, 50)]; add('st', 165, 23, line(mel, .8), -26, 4, 6, i='cello', p=.3, w=.5)
    mel = [(190, 53), (194, 58), (198, 60), (202, 64), (206, 65), (211, 62), (214, 57)]; add('st', 189, 32, line(mel, .8), -24.5, 4, 8, i='cello', p=-.25, w=.5); add('st', 197, 23, line([(a, b + 12) for a, b in mel[2:]], .8), -31, 4, 8, i='viola', p=.3, w=.6)
SEVEN = [(50, 8, -.7), (57, 7, .5), (60, 9, -.3), (64, 11, .75), (65, 10, -.55), (69, 13, .2), (76, 12, .6)]
def chapter4():
    for j, (m, per, pan) in enumerate(SEVEN):
        t = 221 + j * 1.0 + (j % 3)
        while t < 345:
            u = smooth(np.array((t - 255) / 95.0)); u = float(u); mm = round(m + (62 - m) * u * .62)  # they draw together
            mm = min((50, 53, 55, 57, 60, 62, 64, 65, 67, 69, 72, 74, 76), key=lambda q: abs(q - mm))
            add('pl', t, 4.5, mm, -27 - 5 * u - (5 if t > 290 else 0), p=pan * (1 - .7 * u), w=.8); t += per if t < 290 else per + 2
    t, iv = 238.0, 1.0                                          # one dropped long ago: its beat stretches and its pitch falls by the same factor
    while t < 286: add('pl', t, 1.2 + iv * .5, 81 - 12 * np.log2(iv), -25 - 3.2 * np.log2(iv) * 1.9, p=-.15, w=.7); t += iv; iv *= 1.17
    for t, d, v, g in ((220, 14, (43, 50, 58, 65), -32.5), (238, 13, (46, 53, 57, 62), -31), (254, 13.5, (38, 45, 53, 60), -31), (271, 18, (45, 52, 57, 59), -30.5)):   # with air between them
        for i, m in enumerate(v): add('st', t, d, m, g, 5, 5 if t < 260 else 3.2, i='bass' if m < 44 else 'cello' if m < 57 else 'viola', p=(-.2, -.35, .3, .4)[i], w=.5, fc=1500); add('an', t, d, m, g - 4, 6, 4, fc=[(0, 200), (d / 2, 420), (d, 180)], p=(.2, .35, -.3, -.4)[i], w=.35)
    add('an', 252, 37, [(0, 33), (37, 33)], -34, 10, 2.4, fc=150, w=.1)     # the engine-like floor that is taken away at 290
def chapter5():
    V = [((69, 65, 62), -.5, 'violins'), ((76, 72, 65), .45, 'violins'), ((81, 77, 69), -.2, 'solo'), ((64, 58, 57), .25, 'viola')]
    for (a, b, c), p, i in V:
        add('st', 290.6, 64, [(0, a), (6, a), (31, b), (43, b), (60, c)], -33 if i != 'solo' else -36, 6, 13, i=i, p=p, w=.75, fc=2100); add('an', 291, 62, [(0, a), (6, a), (31, b), (43, b), (60, c)], -34, 8, 14, fc=[(0, 700), (34, 1300), (62, 260)], p=-p, w=.6)
    for m, g, p in ((43, -29, 0), (50, -30, -.3), (55, -31, .3)): add('st', 314, 27, m, g, 9, 11, i='bass' if m < 44 else 'cello', p=p, w=.45, fc=1500)   # the disk rises around us and passes
    add('an', 313, 27, 31, -30, 10, 11, fc=[(0, 90), (13, 260), (27, 90)], w=.15)
def station():
    dy = [(4, 57, 57), (3, 55, 58), (3, 53, 60), (2, 52, 62), (6, 50, 65), (4, 53, 64), (3, 57, 62), (3, 60, 62), (6, 62, 62)]
    L, U = theme(664, dy, 706, -26); add('st', 675, 27, line(L[4:]), -30, 5, 8, i='cello', p=-.25, w=.55); add('st', 675, 25, line(U[4:]), -34, 5, 8, i='viola', p=.3, w=.6, fc=1800)
    add('st', 675, 16, 38, -31, 5, 7, i='bass', fc=700, w=.3); add('an', 674, 19, 38, -32, 6, 8, fc=200, w=.2); add('pu', 677, 9, 81, -47, 3, 5, w=.9)
    t, iv = 672.0, 1.6                                          # eight lanterns at the edge; ours is the last, brightest, and never crosses
    for j in range(8): add('pl', t, 2.5 + iv * .7, 86 - 12 * np.log2(iv), -31 - 1.2 * j + (4 if j == 7 else 0), p=(-.4, .3, -.2, .45, -.3, .2, -.1, 0)[j], w=.9); t += iv; iv *= 1.24
def fall():
    """everything below is in the pulsar's frame"""
    for j, (m, t0, t1, p, i) in enumerate(((76, 361, 376, .6, 'violins'), (45, 366, 383, -.35, 'cello'), (69, 372, 390, -.5, 'viola'), (38, 376, 396, 0, 'cello'), (53, 384, 402, .4, 'cello'), (64, 390, 407, .25, 'viola'), (60, 396, 412, -.2, 'viola'))):
        a = P(357 + j * .35); s, e = P(t0) - a, P(t1) - a; d = e + 4; mm = [(0, m), (s, m), (e, 62)]
        add('st', a, d, mm, -31 - .5 * j, 5, 7, i=i, p=[(0, p), (s, p), (e, 0)], w=.6, fc=1700); add('an', a, d, mm, -32 - .4 * j, 5, 7, fc=[(0, 520), (e, 260)], p=[(0, -p), (s, -p), (e, 0)], w=.45)
    # OUT
    b = beat(428); dy = [(4, 62, 62), (4, 60, 64), (6, 58, 65), (4, 57, 67), (6, 55, 69), (8, 53, 72)]
    t = b; L, U = [], []
    for q, l, u in dy: L.append((t, l)); U.append((t, u)); t += q
    d = t - b + 3; add('st', b, d, line(U, 1.4), -29, 5, 6, i='solo', p=.2, w=.8, fc=2300, layers=1); add('st', b, d, line(L, 1.4), -29, 5, 6, i='viola', p=-.2, w=.7, fc=1500); add('an', b, d, line(U, 1.4), -36, 5, 6, fc=420, p=-.2, w=.6)
    U2 = [(t, 72), (t + 4, 70), (t + 8, 69), (t + 14, 65), (t + 20, 64), (t + 24, 62)]; add('st', t, 35, line(U2, 1.4), -30, 3, 9, i='solo', p=.15, w=.8, fc=2100, layers=1)
    for q, d, v in ((0, 10.5, (34, 41, 50, 57)), (8, 14.5, (31, 43, 50, 58)), (20, 17, (38, 45, 53))):
        for i, m in enumerate(v): add('st', t + q - .5, d, m, -31 - (i > 2), 4, 5, i='bass' if m < 42 else 'cello' if m < 55 else 'viola', p=(0, -.3, .3, -.4)[i], w=.55, fc=1200); add('an', t + q - .5, d, m, -35, 4, 5, fc=300, p=(0, .3, -.3, .4)[i], w=.4)
    # AROUND: the harmonic series of one low D, lit in order, dim red to burning blue
    for n in range(2, 17):
        f = 497 + (n - 2) * 4.3; a = beat(f); e = P(578 + min(8, (n - 2) * .9)); m = 26 + 12 * np.log2(n); u = (n - 2) / 14
        add('an' if n < 9 else 'pu', a, e - a, float(m), -31.5 - 6.5 * u, 9, 12, p=-.75 + 1.5 * u, w=.45 + .35 * u, **(dict(fc=[(0, hz(m) * 1.1), ((e - a) * .6, hz(m) * 3.2), (e - a, hz(m))], spread=3) if n < 9 else {}))
        if n in (4, 6, 8, 10, 12): add('st', a + 2, e - a - 2, float(m), -33 - 3 * u, 9, 11, i='cello' if m < 58 else 'viola' if m < 68 else 'violins', p=.6 - 1.2 * u, w=.6, fc=2400)
    b = beat(527); M = [(0, 69), (6, 71), (10, 74), (16, 78), (26, 76), (30, 74)]; add('st', b, 41, line([(b + q, m) for q, m in M], 1.4), -27.5, 5, 9, i='violins', p=.1, w=.7, fc=2600); add('st', b, 41, line([(b + q, m - 12) for q, m in M], 1.4), -29, 5, 9, i='cello', p=-.2, w=.6)
    # IN: nothing under it. Two notes that keep closing and never meet
    a, z = P(581), P(661.5); d = z - a
    add('pu', a, d, 81, -33.5, 12, .05, p=-.25, w=.25); add('pu', a, d, [(0, 82), (d * .25, 82), (d, 81.1)], -33.5, 14, .05, p=.25, w=.25); add('st', a, d, 81, -35, 14, .05, i='solo', p=0, w=.3, fc=5000, layers=1); add('st', a + 6, d - 6, [(0, 82), (d - 6, 81.1)], -37, 12, .05, i='solo', p=.1, w=.3, fc=5000, layers=1)
    for f, m, D, g in ((598, 57, 7, -33), (616, 55, 6, -34), (633, 53, 5, -35)): add('st', beat(f), D, m, g, 2.2, 3.2, i='viola', p=-.1, w=.8, fc=900)
def hold():
    """one note, D4, exactly periodic in 24 s so it can loop without a seam"""
    n = 26 * SR; t = np.arange(n) / SR; q = 1 / 24.; o = np.zeros((2, n)); rng = np.random.default_rng(8)
    for h, a in ((1, 1), (2, .3), (3, .16), (4, .05), (5, .03), (.5, .16)):
        for s in (0, 1):
            for k in (-2, 0, 2): f = round(293.665 * h / q) * q + k * q * (1 if h < 1 else h); o[s] += a / 3 * np.sin(2 * np.pi * (f * t + rng.random()))
    return o * .1
# fader ride in dB against film seconds, set from the measured loudness curve
RIDE = dict(A_fixed=[(0, -8), (40, -6), (62, -7), (76, -1), (100, 3), (124, 5), (134, 2), (150, 1), (154, 8), (180, 9), (214, 7), (222, 0), (236, -3), (286, -4), (292, -6), (312, -4), (328, 2), (342, -5), (358, -10), (662, -8), (678, -5), (690, -7), (706, -12)],
            A_fall=[(P(357), -5), (P(385), -4), (P(410), -5), (P(428), -10), (P(444), -7), (P(458), -8), (P(471), 0), (P(482), -3), (P(493), -10), (P(520), -4), (P(555), -1), (P(580), -5), (P(592), -4), (P(660), -3)])
def main():
    os.makedirs(ODIR, exist_ok=True)
    with Pool(24) as pool:
        for name, fs, L in (('A_fixed', (chapter1, chapter2, chapter3, chapter4, chapter5, station), 720), ('A_fall', (fall,), P(661.8))):
            E.clear(); [f() for f in fs]; x = mix(E, L, pool); x *= 10 ** (np.interp(np.arange(x.shape[1]) / SR, *zip(*RIDE[name])) / 20); save(f'{ODIR}/{name}.flac', x * .9, args=['-sample_fmt', 's32', '-c:a', 'flac']); print(name, len(E), 'notes', round(L, 2), 's peak', round(float(db(np.abs(x).max() * .9)), 1), 'dBFS')
    save(f'{ODIR}/hold.flac', hold(), args=['-sample_fmt', 's32', '-c:a', 'flac'])
    print('fall map', {f: round(P(f), 2) for f in (357, 360, 420, 430, 495, 540, 585, 660)})
if __name__ == '__main__': main()
