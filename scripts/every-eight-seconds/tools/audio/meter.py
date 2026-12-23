"""meter.py file.wav start [step]  -> loudness (LUFS, 3 s / step windows), peak, and third-band balance"""
import sys, numpy as np, soundfile as sf, pyloudnorm as pyln, scipy.signal as ss
x, sr = sf.read(sys.argv[1]); s0 = float(sys.argv[2]); st = float(sys.argv[3]) if len(sys.argv) > 3 else 4; y = x.copy()
for f in pyln.Meter(sr)._filters.values(): y = ss.lfilter(f.b, f.a, y, axis=0)
bands = [(20, 60), (60, 150), (150, 400), (400, 1000), (1000, 2500), (2500, 6000), (6000, 16000)]
print('time    LUFS   peak   corr | ' + ' '.join(f'{b}' .rjust(7) for b, _ in bands))
for a in np.arange(0, len(x) / sr - .1, st):
    i, j = int(a * sr), int(min(len(x), (a + st) * sr)); e = (y[i:j] ** 2).sum(1).mean(); m = x[i:j].mean(1); P = np.abs(np.fft.rfft(m * ss.windows.tukey(len(m), .02))) ** 2; F = np.fft.rfftfreq(len(m), 1 / sr); n = (len(m) ** 2) * .49
    B = [10 * np.log10(P[(F >= p) & (F < q)].sum() * 2 / n / 1 + 1e-15) for p, q in bands]; c = np.corrcoef(x[i:j].T)[0, 1] if e > 0 else 0
    print(f'{s0 + a:6.1f} {-.691 + 10 * np.log10(e + 1e-15):7.1f} {np.abs(x[i:j]).max():6.3f} {c:5.2f} | ' + ' '.join(f'{b:7.1f}' for b in B))
