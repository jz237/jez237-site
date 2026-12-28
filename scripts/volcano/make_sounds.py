"""Builds the volcano's explosion sounds from scratch: python scripts/volcano/make_sounds.py [outdir]
Needs numpy, scipy and ffmpeg. Every run gives the same files (fixed seeds).
Each blast is layered the way a real one arrives: the shock front, the ground thump, the turbulent roar whose treble dies first, crackle, echoes, falling rock."""
import subprocess, sys
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

SR = 44100
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parents[2] / 'games/2026-07-24/volcano/assets/audio/bang'
R = None
def t_(d): return np.arange(round(d * SR)) / SR
def filt(x, kind, f, order=2): return sosfilt(butter(order, f, kind, fs=SR, output='sos'), x)
def rms(x): return np.sqrt((x ** 2).mean()) + 1e-12
def slow(n, hz, depth):
    """a wandering loudness around 1: the rolling in a roar"""
    k = max(4, int(n / SR * hz) + 3); p = R.normal(0, 1, k); y = np.interp(np.linspace(0, k - 1.001, n), np.arange(k), p); return np.exp(depth * y)
def attack(t, a): return 1 - np.exp(-t / a)

BANDS = [(28, 56), (56, 112), (112, 224), (224, 450), (450, 900), (900, 1800), (1800, 3600), (3600, 7200), (7200, 15000)]
def roar(d, levels, longest, tilt=0.62, att=0.004, roll=(5, 0.35)):
    """turbulent noise in octaves: each octave up fades tilt times as long as the one below"""
    t = t_(d); y = np.zeros(len(t))
    for i, ((a, b), l) in enumerate(zip(BANDS, levels)):
        if l <= 0: continue
        n = filt(R.normal(0, 1, len(t)), 'band', (a, b)); n /= rms(n); T = longest * tilt ** i
        y += l * n * attack(t, att * (1 + 6 / (i + 1))) * (0.8 * np.exp(-t / T) + 0.2 * np.exp(-t / (T * 2.6))) * slow(len(t), roll[0], roll[1])
    return y
def front(d, T, k=1.0):
    """the shock itself (Friedlander): straight up, down through zero, a long pull"""
    t = t_(d); return k * (1 - t / T) * np.exp(-t / T)
def thump(d, f0, f1, fall, dec):
    t = t_(d); f = f1 + (f0 - f1) * np.exp(-t / fall); return np.sin(2 * np.pi * np.cumsum(f) / SR) * attack(t, 0.003) * np.exp(-t / dec)
def crackle(d, rate, dec, lo=700, tail=1.4):
    """hundreds of small shocks with a few loud ones among them, thinning out"""
    n = round(d * SR); y = np.zeros(n + SR); t = 0.0
    while t < d:
        t += R.exponential(1 / (rate * max(0.03, np.exp(-t / dec)))); i = int(t * SR)
        if i >= n: break
        m = int(R.uniform(0.0012, 0.007) * SR); y[i:i + m * 4] += front(m * 4 / SR, m / SR)[:len(y[i:i + m * 4])] * min(9, R.pareto(tail) + 0.25) * np.exp(-t / dec * 0.7) * R.choice([1, 1, 1, -1])
    return filt(y[:n], 'high', lo)
def rocks(d, rate, dec, lo=260, hi=2600):
    """stones landing: short knocks, each with its own pitch, and grit behind them"""
    n = round(d * SR); y = np.zeros(n + SR); t = 0.02
    while t < d:
        t += R.exponential(1 / (rate * max(0.04, np.exp(-t / dec)))); i = int(t * SR)
        if i >= n: break
        m = int(R.uniform(0.02, 0.09) * SR); q = np.arange(m) / SR; f = np.exp(R.uniform(np.log(lo), np.log(hi)))
        k = (np.sin(2 * np.pi * f * q + R.uniform(0, 6)) * 0.55 + np.sin(2 * np.pi * f * 1.71 * q) * 0.3 + R.normal(0, 0.8, m) * np.exp(-q * 160)) * np.exp(-q * R.uniform(45, 130)) * np.minimum(1, q * 3000)
        y[i:i + m] += k * R.lognormal(-0.6, 0.8) * (0.25 + np.exp(-t / dec))
    return y[:n]
def echoes(x, taps, wet):
    """the same bang off far slopes: later, duller, smeared"""
    n = len(x); y = x.copy()
    for s, g, f in taps:
        i = int(s * SR); m = int(0.10 * SR); sm = R.normal(0, 1, m) * np.exp(-np.arange(m) / m * 4); sm /= np.sqrt((sm ** 2).sum()); e = filt(fftconvolve(x, sm)[:n], 'low', f); y[i:] += wet * g * e[:n - i]
    return y
def snap(k):
    """the first instant: a short spray of treble, what tells you it was close"""
    t = t_(0.22); return k * filt(R.normal(0, 1, len(t)), 'high', 1500) * (np.exp(-t / 0.012) + 0.35 * np.exp(-t / 0.05))
def push(x, k): return np.tanh(x / np.abs(x).max() * k) / np.tanh(k)
def done(x, fade=0.35, peak=0.92, sub=0.55):
    """less of what no speaker plays, a clean end, one level"""
    low = filt(x, 'low', 45, 2); x = filt(x - (1 - sub) * low, 'high', 24, 2); n = int(fade * len(x)); x[-n:] *= np.cos(np.linspace(0, np.pi / 2, n)) ** 2; return x / np.abs(x).max() * peak
def fit(*xs):
    n = max(map(len, xs)); y = np.zeros(n)
    for x in xs: y[:len(x)] += x
    return y
def at(x, s): return np.concatenate([np.zeros(int(s * SR)), x])
def wide(make):
    """two takes of the noise over one shared bang, so that a big blast has width"""
    global R
    s = R.integers(1 << 30); out = []
    core = make(np.random.default_rng(s), None)
    for k in (1, 2): out.append(make(np.random.default_rng(s), np.random.default_rng(s + k)))
    n = len(core); l, r = [0.5 * core + 0.5 * o for o in out]; return np.stack([l, r], 1) / max(np.abs(l).max(), np.abs(r).max()) * 0.92

def crack(i):
    d = 1.7; T = [0.0045, 0.007, 0.0055, 0.0095][i]
    x = fit(front(0.12, T, 3.2), at(front(0.1, T * 0.8, 1.5), R.uniform(0.012, 0.03)), at(front(0.1, T, 0.9), R.uniform(0.05, 0.09)), snap(1.9), 0.85 * roar(d, [0.1, 0.45, 0.8, 0.9, 1.1, 1.3, 1.2, 0.9, 0.5], 0.32, 0.86, 0.001), 0.10 * crackle(d, 120, 0.35))
    x = push(x, 2.6); return done(echoes(x, [(0.19 + 0.04 * i, 0.5, 2400), (0.43, 0.32, 1500), (0.71 + 0.05 * i, 0.2, 900)], 0.8), sub=0.3)
def boom(i, big=False):
    global R
    d = 9.5 if big else [4.6, 5.0, 4.4, 5.4, 4.8][i]; a = R.uniform(0.9, 1.15); sd = R.integers(1 << 30)
    def make(r0, r1):
        global R
        R = r0; L = 1.9 if big else 0.95; T = 0.016 if big else 0.010 * a; hit = R.uniform(0.07, 0.16)
        core = fit(front(0.3, T, 3.6), at(front(0.25, T * 1.4, 2.2), hit), 1.5 * thump(d, 105 * a, 38, 0.12, 0.55 * L), 1.0 * thump(d, 190 * a, 74, 0.07, 0.32 * L))
        if big: core = fit(core, at(front(0.4, 0.022, 3.4), 0.62), at(1.6 * thump(4, 120, 34, 0.2, 1.1), 0.62), at(front(0.3, 0.014, 2.2), 1.35), at(1.1 * thump(3, 100, 40, 0.15, 0.8), 1.35))
        if r1 is not None: R = r1
        body = 1.35 * roar(d, [0.5, 0.9, 1.15, 1.25, 1.2, 1.1, 0.9, 0.6, 0.3], 1.15 * L, 0.82, 0.003, (6, 0.42)); cr = 0.13 * crackle(d, 95 if big else 70, 1.0 * L)
        x = push(fit(core, body, cr, snap(1.3)), 3.0 if big else 2.7); w = 1 + 0.6 * big
        return done(echoes(x, [(0.34 * w, 0.5, 1500), (0.78 * w, 0.42, 950), (1.35 * w, 0.32, 600), (2.05 * w, 0.24, 420)], 0.85), 0.45, sub=0.6)
    R = np.random.default_rng(sd); return wide(make)
def pop(i):
    """a gas bubble as big as a house bursts through lava: a round whoomp, a rip, and gobbets slapping down"""
    d = 1.9; f = [150, 118, 176, 132, 98][i]
    x = fit(front(0.1, 0.006, 1.6), 1.7 * thump(0.7, f * 1.7, f * 0.55, 0.05, 0.13), snap(0.8), 0.75 * roar(d, [0, 0.4, 0.9, 1.2, 1.2, 1.1, 0.8, 0.45, 0.2], 0.36, 0.84, 0.006, (14, 0.5)), 0.09 * crackle(d, 60, 0.5, 500))
    if i % 2: x = fit(x, at(0.6 * fit(front(0.1, 0.005, 1.5), 1.5 * thump(0.5, f * 2, f * 0.7, 0.04, 0.1)), R.uniform(0.16, 0.30)))
    x = push(x, 2.3); return done(echoes(fit(x, 0.09 * rocks(d, 26, 0.7, 180, 900)), [(0.27, 0.3, 1200), (0.55, 0.2, 700)], 0.7), 0.5, sub=0.35)
def far(i):
    """the same thing from the next island: no edge left, only the roll"""
    d = 5.2; x = np.zeros(int(d * SR))
    for k in range([3, 5, 4][i]):
        s = R.uniform(0, 0.12) + k * R.uniform(0.32, 0.62); y = fit(thump(1.6, R.uniform(95, 135), 52, 0.1, 0.32), 0.9 * roar(2.4, [0.3, 0.9, 1.3, 1.0, 0.45, 0.12, 0, 0, 0], 0.6, 0.8, 0.03, (7, 0.5))) * R.uniform(0.45, 1) * 0.86 ** k; x = fit(x, at(y, s))
    return done(echoes(filt(push(x[:int(d * SR)], 1.8), 'low', 1100), [(0.5, 0.5, 700), (1.1, 0.4, 450), (1.9, 0.3, 320)], 0.9), 0.5, sub=0.5)
def rain(i):
    d = 3.6; x = rocks(d, [110, 160, 80][i], 1.2, [240, 380, 180][i], [2400, 3600, 1500][i]); return done(push(fit(x, 0.10 * roar(d, [0, 0, 0.4, 0.7, 0.8, 0.8, 0.6, 0.4, 0.2], 1.2, 0.9, 0.2)) * np.minimum(1, t_(d) * 4), 5), 0.4, 0.8, sub=0.4)
def wet(i):
    """magma meets the sea: a heavy slap under water, then the jet tearing up through it"""
    d = 3.0; gurgle = roar(d, [0.1, 0.6, 1.3, 1.2, 0.6, 0.2, 0, 0, 0], 0.7, 0.85, 0.02, (22, 0.7)); jet = roar(d, [0, 0, 0.1, 0.4, 0.7, 1.0, 0.9, 0.7, 0.4], 0.95, 0.95, 0.09, (17, 0.45))
    x = fit(front(0.2, 0.012, 2.4), 1.9 * thump(1.4, [130, 105, 155][i], 46, 0.09, 0.3), 1.1 * gurgle, at(0.6 * jet, 0.07), 0.10 * crackle(d, 70, 0.6)); return done(echoes(push(x, 2.4), [(0.4, 0.35, 900), (0.95, 0.25, 600)], 0.8), 0.45, sub=0.5)
def tear():
    """the crackle of a column at full thrust, for looping: its end runs into its start"""
    d, x_ = 7.0, 0.6; n, m = int(d * SR), int(x_ * SR); y = 0.5 * crackle(d + x_, 230, 1e9, 350, 1.7); b = filt(R.normal(0, 1, n + m), 'band', (90, 1500)); y = push(y / rms(y) + 1.6 * b / rms(b) * slow(n + m, 9, 0.35), 2.2); w = np.sin(np.linspace(0, np.pi / 2, m)); y[:m] = y[:m] * w + y[n:] * w[::-1]; y = y[:n]
    pad = int(0.1 * SR); y = np.concatenate([y[-pad:], y, y[:pad]]); return y / np.abs(y).max() * 0.85

MAKE = [('crack', crack, 4), ('boom', boom, 5), ('mega', lambda i: boom(i, True), 2), ('pop', pop, 5), ('far', far, 3), ('rain', rain, 3), ('wet', wet, 3), ('tear', lambda i: tear(), 1)]
if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True); total = 0
    for j, (name, f, n) in enumerate(MAKE):
        for i in range(n):
            R = np.random.default_rng(1000 * j + i + 7); x = np.atleast_2d(f(i).T).T.astype(np.float32); p = OUT / f'{name}{i}.mp3'
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', str(x.shape[1]), '-i', '-', '-map_metadata', '-1', '-c:a', 'libmp3lame', '-b:a', '112k' if x.shape[1] == 2 else '80k', str(p)], input=x.tobytes(), check=True); total += p.stat().st_size
    print(f'{sum(n for *_, n in MAKE)} files, {total / 1024:.0f} KB')
