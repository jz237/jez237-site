"""Signal test for voice-like content, no model involved. voicecheck.py a.wav ... ; 'control' makes and tests a synthetic choir and a synthetic hum.
For each 1 s window: (1) the clearest pitch 90-900 Hz and how harmonic it is (normalised autocorrelation, band 90-4000 Hz); (2) vibrato: 4-8 Hz wobble of that pitch in cents; (3) glide: pitch travel inside the window in cents;
(4) formants: LPC envelope at 10 kHz, how far the best pair of peaks in 300-1000 and 900-2600 Hz stands above the valley between and around them.
A window is voice-like when it is harmonic (> .55) AND (vibrato 15-120 cents, or a glide of 60-700 cents) AND (formants stand > 9 dB, or it is almost purely harmonic, > .85, as a hum is). Singing and speech do this all the time; struck tones, engines, wind and water do not."""
import sys, numpy as np, soundfile as sf, scipy.signal as ss
SR = 10000
def lpc(x, p=12):
    r = np.correlate(x, x, 'full')[len(x) - 1:len(x) + p]; r[0] *= 1.0001
    from scipy.linalg import solve_toeplitz
    return np.concatenate([[1], -solve_toeplitz(r[:p], r[1:p + 1])]) if r[0] > 0 else np.array([1.0])
def windows(x):
    x = ss.sosfiltfilt(ss.butter(4, [90, 4000], 'band', fs=SR, output='sos'), x); out = []
    for a in range(0, len(x) - SR + 1, SR // 2):
        w = x[a:a + SR]
        if np.sqrt((w ** 2).mean()) < 1e-5: continue
        f0, hr = [], []
        for b in range(0, SR - 500, 100):  # 50 ms frames, 10 ms hop
            y = w[b:b + 500] * np.hanning(500); r = np.fft.irfft(np.abs(np.fft.rfft(y, 2048)) ** 2)[:120]; nrm = np.fft.irfft(np.abs(np.fft.rfft(np.hanning(500), 2048)) ** 2)[:120]; r = r / (r[0] + 1e-12) * nrm[0] / nrm; lo = 11; mx = r[lo:111].max(); pk0 = [i for i in range(lo + 1, 110) if r[i] >= r[i - 1] and r[i] >= r[i + 1] and r[i] > .85 * mx]; k = pk0[0] if pk0 and mx > 0 else lo + int(np.argmax(r[lo:111]))
            if 11 < k < 110: d = r[k - 1] - 2 * r[k] + r[k + 1]; z = k + (r[k - 1] - r[k + 1]) / (2 * d) if d else k
            else: z = k
            f0.append(1200 * np.log2(SR / z)); hr.append(r[k])
        f0 = np.array(f0); h = float(np.median(hr)); m = np.median(f0); g = np.abs(f0 - m) < 700; c = np.where(g, f0, m); c = ss.medfilt(c, 5); s = ss.savgol_filter(c, 41, 1); v = c - s; F = np.abs(np.fft.rfft(v * np.hanning(len(v)), 1000)); q = np.fft.rfftfreq(1000, .01); inb = (q > 4) & (q < 8); vib = float(F[inb].max() / (len(v) / 4)); share = float(F[inb].max() / (F[q > 1].max() + 1e-9)); vib = vib if share > .9 and g.mean() > .85 else 0; gl = float(np.ptp(s[8:-8])) if g.mean() > .9 else 0
        e = np.append(w[0], w[1:] - .95 * w[:-1]) * np.hanning(SR); A = lpc(e); fr, H = ss.freqz(1, A, 512, fs=SR); E = 20 * np.log10(np.abs(H) + 1e-9); pk = ss.find_peaks(E, prominence=3)[0]; pr = ss.peak_prominences(E, pk)[0] if len(pk) else []
        f1 = max([p for i, p in zip(pk, pr) if 300 < fr[i] < 1000] or [0]); f2 = max([p for i, p in zip(pk, pr) if 900 < fr[i] < 2600] or [0]); fm = float(min(f1, f2)); out.append((a / SR, h, vib, gl, fm, h > .55 and (15 < vib < 120 or 60 < gl < 700) and (fm > 9 or h > .85)))
    return out
def report(name, x):
    w = windows(x); n = sum(q[5] for q in w); A = np.array([q[1:5] for q in w]) if w else np.zeros((1, 4)); print(f"{name:26s} windows {len(w):4d}  voice-like {n:3d} ({100 * n / max(1, len(w)):.1f}%)  median harmonic {np.median(A[:, 0]):.2f}  vibrato {np.median(A[:, 1]):.0f}c  glide {np.median(A[:, 2]):.0f}c  formant {np.median(A[:, 3]):.1f} dB  at {[round(q[0], 1) for q in w if q[5]][:10]}")
def control():
    t = np.arange(8 * SR) / SR; rng = np.random.default_rng(1); src = 0
    def voice(f, vib, det): ph = 2 * np.pi * np.cumsum(f * 2 ** ((vib * np.sin(2 * np.pi * (5.2 + det) * t + det * 9)) / 1200)) / SR; return sum(np.sin(k * ph) / k for k in range(1, int(4500 / f)))
    def form(x, F): return sum(g * ss.lfilter([1 - np.exp(-np.pi * b / SR)], [1, -2 * np.exp(-np.pi * b / SR) * np.cos(2 * np.pi * f / SR), np.exp(-2 * np.pi * b / SR)], x) for f, b, g in F)
    ah = [(730, 90, 1), (1090, 110, .6), (2440, 160, .3)]; report('CONTROL one singer', form(voice(220, 45, .1), ah)); report('CONTROL choir of 12', sum(form(voice(220 * 2 ** (rng.normal() * 9 / 1200), 35, rng.random()), ah) for _ in range(12))); report('CONTROL hum', form(voice(180, 25, .2), [(300, 80, 1), (1000, 200, .08), (2300, 250, .05)])); g = 160 * 2 ** (np.sin(2 * np.pi * 1.1 * t) * 250 / 1200); report('CONTROL speech pitch', form(sum(np.sin(k * 2 * np.pi * np.cumsum(g) / SR) / k for k in range(1, 25)), ah))
if __name__ == '__main__':
    for f in sys.argv[1:]:
        if f == 'control': control(); continue
        x, sr = sf.read(f, always_2d=True); report(f.split('/')[-1], ss.resample_poly(x.mean(1), SR, sr))
