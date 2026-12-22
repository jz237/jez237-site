#!/usr/bin/env python3
"""Independent look at the real-time recording made by test/sound.mjs. usage: check_recording.py out/film.f32 out/film.json WORK_DIR"""
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dsp import *
from score import GT
from measure import clicks
x = np.fromfile(sys.argv[1], np.float32).reshape(-1, 2).T.astype(float); off = json.load(open(sys.argv[2]))['off']; at = lambda a, z: x[:, int((a + off) * SR):int((z + off) * SR)]
print('length', round(x.shape[1] / SR, 2), 's')
# clicks: a tick or pulse is a wanted transient, so look where those cannot be and report the rest
c = [(round(t - off, 2), r) for t, r in clicks(at(-off, 720).mean(0))]; odd = [q for q in ((t + off - off, r) for t, r in c) if abs((q[0] - .5) - round(q[0] - .5)) > .05]; print('sharp transients', len(c), '| away from the lantern tick:', odd[:20])
# joins: level in half-second steps around each file change, recording against the uncut master
fx = load(sys.argv[3] + '/A_fixed.flac')
for t in (69, 71, 149, 151, 219, 221, 289, 291):
    a, m = at(t - .25, t + .25), fx[:, int((t - .25) * SR):int((t + .25) * SR)]; n = min(a.shape[1], m.shape[1]); F = lambda y: np.fft.rfft(y[:, :n].mean(0)); f = np.fft.rfftfreq(n, 1 / SR); w = (f > 180) & (f < 1200); print(f'join {t}: recording/master level {db(np.sqrt((abs(F(a)[w])**2).sum() / (abs(F(m)[w])**2).sum())):.2f} dB', end='  ')
print()
# are the two files in step while both sound? correlation of the recording with the uncut master, best over +-40 ms
for t in (69.5, 71, 219, 220, 289):
    n = SR // 2; lim = int(.04 * SR); y, m = at(t - .25, t + .25).mean(0)[:n], fx[:, int((t - .25) * SR) - lim:int((t + .25) * SR) + lim].mean(0); bp = lambda q: np.fft.irfft(np.where((lambda f: (f > 180) & (f < 1200))(np.fft.rfftfreq(len(q), 1 / SR)), np.fft.rfft(q), 0), len(q)); y, m = bp(y), bp(m); r = [float(np.dot(y, m[k:k + n]) / np.sqrt(np.dot(y, y) * np.dot(m[k:k + n], m[k:k + n]))) for k in range(0, 2 * lim, 6)]; print(f'join {t}: correlation {max(r):.3f}', end='  ')
print()
# the held note and the pulsar's shift
for t in (414, 418, 420, 424, 430):
    y = at(t - 1.5, t + 1.5).mean(0); S = np.abs(np.fft.rfft(y * np.hanning(len(y)), 8 * len(y))); f = np.fft.rfftfreq(8 * len(y), 1 / SR); S[(f < 250) | (f > 320)] = 0; p = f[S.argmax()]; w = 293.665 * 2 * np.interp(t, GT[:, 0], GT[:, 1]); print(f'held note at {t}: {p:.2f} Hz, expected {w:.2f} ({1200 * np.log2(p / w):+.1f} cents)')
for a, z in ((655, 659.95), (660.02, 663.8), (664.5, 667)): print(f'{a}-{z}: peak {float(db(np.abs(at(a, z)).max())):.1f} dBFS')
