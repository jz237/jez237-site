#!/usr/bin/env python3
"""Cut, synthesise the beds, encode. usage: finish.py WORK_DIR ELEVENLABS_DIR ASSET_DIR MASTER_DIR"""
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dsp import *
from score import P, hz, smooth
W, EL, OUT, MA = sys.argv[1:5]
for d in ('score', 'ambience', 'events'): os.makedirs(f'{OUT}/{d}', exist_ok=True)
os.makedirs(MA, exist_ok=True)
ROLL = 1.0
def enc(name, x, rate, info):
    save(f'{MA}/{os.path.basename(name)}.flac', x, args=['-sample_fmt', 's32', '-c:a', 'flac'])
    save(f'{OUT}/{name}.mp3', x, args=['-c:a', 'libmp3lame', '-b:a', rate, '-metadata', 'title=Event Horizon: ' + os.path.basename(name), '-metadata', 'comment=' + info]); print(name, round(x.shape[1] / SR, 3), 's', os.path.getsize(f'{OUT}/{name}.mp3') // 1024, 'KB')
def loop(x, sec, X=3.0):
    """crossfade the end into the start, then add a second of itself on both sides so decoder padding cannot matter"""
    n, k, r = int(sec * SR), int(X * SR), int(ROLL * SR); y = x[:, :n].copy(); w = np.sin(np.pi / 2 * np.arange(k) / k); y[:, :k] = x[:, :k] * w + x[:, n:n + k] * w[::-1]; return np.concatenate([y[:, -r:], y, y[:, :r]], 1)
def band(x, lo, hi, s=2):
    F = np.fft.rfft(x, axis=1); f = np.fft.rfftfreq(x.shape[1], 1 / SR) + 1e-9; return np.fft.irfft(F / np.sqrt(1 + (lo / f) ** (2 * s)) / np.sqrt(1 + (f / hi) ** (2 * s)), x.shape[1], axis=1)
WHO = 'Composed for this film; analogue-style synthesis plus VSCO 2 Community Edition strings (CC0, Versilian Studios)'
fx = load(f'{W}/A_fixed.flac'); fa = load(f'{W}/A_fall.flac')
CUT = [('score/1-bent-star', 8, 72), ('score/2-far-side', 68, 152), ('score/3-skimming', 148, 222), ('score/4-the-seven', 218, 292), ('score/5-letting-go', 288, 358), ('score/8-from-the-station', 662, 712)]
for n, a, b in CUT: enc(n, fx[:, int(a * SR):int(b * SR)], '256k', WHO)
q = [0, P(426), P(513), P(661.8)]
for i, n in enumerate(('score/6-one-minute', 'score/7a-out', 'score/7b-around-in')): a = max(0, q[i] - 2); enc(n, fa[:, int(a * SR):int(q[i + 1] * SR)], '256k', WHO); print('   fall content from', round(a, 4), 'to', round(q[i + 1], 4))
h = load(f'{W}/hold.flac'); enc('score/hold', h, '192k', WHO)
rng = np.random.default_rng(80); n = 28 * SR; t = np.arange(n) / SR
# filament: mains-free warm hum on D with a slow lamp flutter, and air moving in thick glass
hum = np.zeros((2, n)); fl = 1 + .25 * np.interp(t * 1.7, np.arange(60), rng.standard_normal(60)) * .5
for s in (0, 1):
    for k, a in ((38, 1), (50, .5), (57, .16), (62, .1), (74, .03)): hum[s] += a * np.sin(2 * np.pi * (hz(k) + (s - .5) * .11 * a) * t + rng.random() * 6)
    hum[s] = hum[s] * fl * .1 + band(rng.standard_normal((1, n)), 500, 1500)[0] * .012 + .02 * band(rng.standard_normal((1, n)), hz(81) * .985, hz(81) * 1.015, 6)[0]
enc('ambience/lantern', loop(hum, 24), '160k', 'Synthesised for this film')
# the disk from far above: ElevenLabs coal bed, cleaned of rumble, over synthesised slow grain
e = load(f'{EL}/disk_b.mp3'); e = band(e, 160, 9000); e = e / rms(e) * .05; e = np.stack([e[0], np.roll(e[1], int(7.3 * SR))])[:, int(.2 * SR):]
g = np.stack([band(rng.standard_normal((1, n)), 60, 260)[0] * (1 + .5 * np.interp(t * .35, np.arange(12), rng.standard_normal(12))) for _ in (0, 1)]); g = g / rms(g) * .05; m = e.shape[1]
enc('ambience/disk', loop((np.tanh(e * 2.5) / 2.5 + g[:, :m]) * .8, 18), '160k', 'ElevenLabs Sound Effects v3 (coals) mixed with synthesised grain')
# the rim: noise ringing at high partials of D, thin as wire
rim = np.zeros((2, n))
for s in (0, 1):
    for h_, a in ((24, 1), (32, .8), (36, .5), (45, .4), (54, .25), (64, .2)): f = 73.416 * h_ / 1; y = band(rng.standard_normal((1, n)), f * .996, f * 1.004, 8)[0]; rim[s] += a * y / rms(y)
rim *= .02; enc('ambience/rim', loop(rim, 24), '160k', 'Synthesised for this film')
# lantern 8: four real escapement hits, one every half second
x = band(load(f'{EL}/tick_b.mp3'), 500, 14000); m = np.abs(x).max(0); hits = []
while len(hits) < 4: i = int(m.argmax()); hits.append(i); m[max(0, i - int(.6 * SR)):i + int(.6 * SR)] = 0
o = np.zeros((2, int(2.1 * SR))); print('tick hits at', sorted(round(i / SR, 3) for i in hits))
for j, i in enumerate(sorted(hits)):
    a = max(0, i - int(.012 * SR)); y = x[:, a:a + int(.16 * SR)]; w = np.minimum(1, np.arange(y.shape[1]) / 96) * np.clip((y.shape[1] - np.arange(y.shape[1])) / (.08 * SR), 0, 1); c = int((.1 + j * .5) * SR); o[:, c:c + y.shape[1]] += y * w / np.abs(y).max() * .5
enc('events/lantern-tick', o, '192k', 'ElevenLabs Sound Effects v3')
