#!/usr/bin/env python3
"""measure.py FILE [--win 5] [--beat SEC] : loudness curve, spectrum, clicks, silence, onset grid"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dsp import *
def onsets(m):
    w, h = 2048, 480; k = (len(m) - w) // h; W = np.hanning(w); S = np.stack([np.log1p(200 * np.abs(np.fft.rfft(m[i * h:i * h + w] * W))[2:700]) for i in range(k)]); fl = np.maximum(np.diff(S, axis=0), 0).sum(1)
    loc = np.convolve(fl, np.ones(101) / 101, 'same'); i = np.arange(3, len(fl) - 3); pk = i[(fl[i] > fl[i - 1]) & (fl[i] >= fl[i + 1]) & (fl[i] > 1.6 * loc[i] + 2)]; return (pk * h + w / 2) / SR, fl
def grid(t, beat):
    """length of the mean phase vector: 1 = locked to the grid, 1/sqrt(n) = chance"""
    return (abs(np.exp(2j * np.pi * t / beat).mean()), 1 / np.sqrt(max(len(t), 1))) if len(t) else (0, 1)
def clicks(m):
    d = np.abs(np.diff(m, 2)); w = 480; k = len(d) // w; b = d[:k * w].reshape(k, w); r = np.sqrt((b ** 2).mean(1)); loc = np.convolve(r, np.ones(9) / 9, 'same'); return [(round(i * w / SR, 2), round(float(b[i].max() / (loc[i] + 1e-7)), 1)) for i in np.where((b.max(1) > 14 * loc) & (b.max(1) > 2e-3))[0]]
if __name__ == '__main__':
    a = sys.argv; x = load(a[1]); win = float(a[a.index('--win') + 1]) if '--win' in a else 5; bt = float(a[a.index('--beat') + 1]) if '--beat' in a else 1.
    
    if '--from' in a: x = x[:, int(float(a[a.index('--from') + 1]) * SR):int(float(a[a.index('--to') + 1]) * SR)]
    m = x.mean(0); n = int(win * SR); print(a[1], round(len(m) / SR, 2), 's  peak', round(float(db(np.abs(x).max())), 1), ' rms', round(float(db(rms(x))), 1), ' stereo corr', round(float(np.corrcoef(x)[0, 1]), 2))
    c = [float(db(rms(x[:, i:i + n]))) for i in range(0, len(m) - n // 2, n)]; print('level/%gs:' % win, ' '.join('%d' % v for v in c)); print('bands', bands(x))
    t, _ = onsets(m); print('onsets', len(t), 'grid lock R=%.2f chance=%.2f' % grid(t, bt), ' clicks', clicks(m)[:12])
