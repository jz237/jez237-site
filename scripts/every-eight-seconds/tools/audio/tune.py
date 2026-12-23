"""tune.py files -> how far from A440, which notes carry the energy per 8 s, loudness curve"""
import sys, numpy as np, soundfile as sf, scipy.signal as ss, subprocess, io
for f in sys.argv[1:]:
    x, sr = sf.read(io.BytesIO(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ar', '12000', '-ac', '1', '-f', 'wav', '-'], capture_output=True).stdout)); N = 'C C# D D# E F F# G G# A A# B'.split(); print(f.split('/')[-1], 'secs', round(len(x) / sr, 1)); F, T, Z = ss.stft(x, sr, nperseg=16384, noverlap=12288); P = np.abs(Z) ** 2; k = (F > 60) & (F < 1200); m = 69 + 12 * np.log2(F[k] / 440); w = P[k].sum(1); print('  cents off', round(100 * np.angle((w * np.exp(2j * np.pi * m)).sum()) / 2 / np.pi))
    for a in range(0, int(T[-1]), 8):
        q = P[k][:, (T >= a) & (T < a + 8)].sum(1); c = np.bincount(np.round(m).astype(int) % 12, q, 12); o = c.argsort()[::-1][:5]; lo = (F > 25) & (F < 140); b = P[lo][:, (T >= a) & (T < a + 8)].sum(1); print(f'  {a:3d}s {10 * np.log10(q.sum() + 1e-15):6.1f} dB ', ' '.join(f'{N[i]}{100 * c[i] / c.sum():.0f}' for i in o), ' bass', N[int(round(69 + 12 * np.log2(F[lo][b.argmax()] / 440))) % 12], round(F[lo][b.argmax()], 1))
