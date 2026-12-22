#!/usr/bin/env python3
"""Version A (composed) against Version B (ElevenLabs music) on the same chapters. usage: compare.py WORK EL"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dsp import *
from measure import onsets, grid
W, EL = sys.argv[1:3]; NM = 'C C# D Eb E F F# G Ab A Bb B'.split(); nm = lambda f: (lambda m: f'{NM[round(m) % 12]}{round(m) // 12 - 1}')(69 + 12 * np.log2(f / 440))
def top(m, k=2):
    S = np.abs(np.fft.rfft(m * np.hanning(len(m)), 4 * len(m))); f = np.fft.rfftfreq(4 * len(m), 1 / SR); S[(f < 60) | (f > 1200)] = 0; o = []; M = S.max()
    while len(o) < k and S.max() > .18 * M and S.max() > 0: i = S.argmax(); o.append(f[i]); S[abs(f - f[i]) < f[i] * .035] = 0
    return '/'.join(nm(q) for q in sorted(o)) or '-'
fx, fa = load(f'{W}/A_fixed.flac'), load(f'{W}/A_fall.flac'); cut = lambda x, a, b: x[:, int(a * SR):int(b * SR)]
for name, x, bt in (('A opening', cut(fx, 0, 70), 1), ('B opening', load(f'{EL}/B1_bent_star.mp3'), 1), ('A far side', cut(fx, 70, 150), 1), ('B far side', load(f'{EL}/B2_far_side.mp3'), 1), ('A out', cut(fa, 70.45, 130.9), 2), ('B out', load(f'{EL}/B3_out.mp3'), 2)):
    n = 2 * SR; v = np.array([float(db(rms(x[:, i:i + n]))) for i in range(0, x.shape[1] - n, n)]); core = v[v > v.max() - 60]; t, _ = onsets(x.mean(0)); S = bands(x)
    print(f'{name:11s} loudness spread P10-P90 {np.percentile(core, 90) - np.percentile(core, 10):5.1f} dB | within 3 dB of its own peak {100 * np.mean(v > v.max() - 3):3.0f}%% of the time | below -45 dB {100 * np.mean(v < -45):3.0f}%% | under 60 Hz {S["sub<60"]} dB | onsets {len(t)} lock %.2f (chance %.2f)' % grid(t, bt))
    if 'opening' in name: print('   strongest pitches every 4 s:', ' '.join(top(x.mean(0)[i:i + 4 * SR]) for i in range(0, x.shape[1] - 4 * SR, 4 * SR)))
