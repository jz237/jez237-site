"""Small DSP kit for the Event Horizon score. numpy + ffmpeg only."""
import subprocess, numpy as np
SR = 48000
def load(path, sr=SR, ch=2):
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-f', 'f32le', '-ac', str(ch), '-ar', str(sr), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(b, np.float32).reshape(-1, ch).T.astype(np.float64)
def save(path, x, sr=SR, args=()):
    p = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', str(x.shape[0]), '-ar', str(sr), '-i', '-', *args, str(path)], input=x.T.astype(np.float32).tobytes(), capture_output=True)
    if p.returncode: raise RuntimeError(p.stderr.decode())
db = lambda v: 20 * np.log10(np.maximum(np.asarray(v, float), 1e-9))
def rms(x): return float(np.sqrt(np.mean(np.square(x)))) if x.size else 0.0
def f0(x, sr=SR, lo=25, hi=2500):
    """autocorrelation pitch of the steady middle of a note"""
    x = x - x.mean(); n = len(x); m = x[n // 4: n // 4 + min(n // 2, sr)]
    N = 1 << int(np.ceil(np.log2(2 * len(m)))); S = np.abs(np.fft.rfft(m * np.hanning(len(m)), N)) ** 2
    r = np.fft.irfft(S); r /= r[0]; a, b = int(sr / hi), min(int(sr / lo), len(m) - 2)
    k = np.arange(a, b); pk = k[(r[k] > r[k - 1]) & (r[k] >= r[k + 1])]
    if not len(pk): return 0.0
    best = r[pk].max(); i = pk[r[pk] > 0.93 * best][0]; y0, y1, y2 = r[i - 1:i + 2]
    return sr / (i + 0.5 * (y0 - y2) / (y0 - 2 * y1 + y2))
def bands(x, sr=SR):
    m = x.mean(0) if x.ndim == 2 else x; S = np.abs(np.fft.rfft(m)) ** 2; f = np.fft.rfftfreq(len(m), 1 / sr); T = S.sum() + 1e-30
    return {n: round(10 * np.log10(S[(f >= a) & (f < b)].sum() / T + 1e-12), 1) for n, a, b in (('sub<60', 0, 60), ('60-200', 60, 200), ('200-800', 200, 800), ('800-3k', 800, 3000), ('3k-8k', 3000, 8000), ('8k+', 8000, 24000))}
def fftconv(x, h):
    n = len(x) + len(h) - 1; N = 1 << int(np.ceil(np.log2(n))); return np.fft.irfft(np.fft.rfft(x, N) * np.fft.rfft(h, N), N)[:n]
