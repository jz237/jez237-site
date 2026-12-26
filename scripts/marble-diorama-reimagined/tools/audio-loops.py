"""Find musically seamless loop points: python tools/audio-loops.py <raw-music-dir> <out.json> [names,…]   (only the names given, or every track found in the folder)"""
import json, os, subprocess, sys
import numpy as np

NOMINAL = dict(cabinet=76, workbench=112, clockwork=124, porcelain=116, papersky=130, sweetshop=138, starglass=134, dream=118, railway=126, classic=120)
SR, HOP, WIN = 24000, 240, 1024

def load(path, sr, ch):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', str(ch), '-ar', str(sr), '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, '<f4').reshape(-1, ch).copy()

def features(x):
    n = (len(x) - WIN) // HOP
    idx = np.arange(WIN)[None] + HOP * np.arange(n)[:, None]
    mag = np.abs(np.fft.rfft(x[idx] * np.hanning(WIN), axis=1))
    fr = np.fft.rfftfreq(WIN, 1 / SR)
    edges = np.geomspace(60, 11000, 41)
    mel = np.stack([mag[:, (fr >= a) & (fr < max(b, a + 24))].sum(1) for a, b in zip(edges[:-1], edges[1:])], 1)
    log = np.log1p(30 * mel / (mel.max() + 1e-9))
    flux = np.r_[0, np.maximum(0, np.diff(log, axis=0)).sum(1)]
    big = 8192
    pad = np.pad(x, big // 2)
    ci = np.arange(0, n, 4)
    cm = np.abs(np.fft.rfft(np.stack([pad[i * HOP:i * HOP + big] for i in ci]) * np.hanning(big), axis=1))
    cf = np.fft.rfftfreq(big, 1 / SR)
    ok = (cf > 80) & (cf < 2500)
    pc = np.round(12 * np.log2(cf[ok] / 440)).astype(int) % 12
    chroma = np.stack([cm[:, ok][:, pc == k].sum(1) for k in range(12)], 1)
    chroma = np.repeat(chroma / (np.linalg.norm(chroma, axis=1, keepdims=True) + 1e-9), 4, axis=0)[:n]
    return log, flux - flux.mean(), chroma

def tempo(flux, nominal):
    t = np.arange(len(flux)) * HOP / SR
    bpms = np.arange(nominal * .96, nominal * 1.04, .01)
    def power(b): return sum(w * abs(np.dot(flux, np.exp(-2j * np.pi * m * b / 60 * t))) for m, w in ((1, 1), (2, 1), (4, .7)))
    s = np.array([power(b) for b in bpms])
    b = bpms[s.argmax()]
    phase = np.angle(np.dot(flux, np.exp(-2j * np.pi * b / 60 * t)))
    return b, (-phase / (2 * np.pi)) % 1 * 60 / b, s.max() / np.median(s)

def cos(a, b): return float((a * b).sum() / (np.linalg.norm(a) * np.linalg.norm(b) + 1e-9))

def main(src, out, only=''):
    res = {}
    fps = SR / HOP
    for name, nominal in NOMINAL.items():
        if only and name not in only.split(',') or not only and not os.path.exists(os.path.join(src, name + '.mp3')): continue
        x = load(os.path.join(src, name + '.mp3'), SR, 1)[:, 0]
        log, flux, chroma = features(x)
        lz = log - log.mean(0)
        bpm, off, conf = tempo(flux, nominal)
        beat = 60 / bpm
        level = np.sqrt((x[:len(x) // SR * SR].reshape(-1, SR) ** 2).mean(1))          # per second; ignore a faded-out tail
        dur = float(np.where(level > np.median(level) * .35)[0][-1] + 1)
        best = None
        pre, post = int(2.0 * fps), int(3.0 * fps)
        for bars in range(8, 64, 4):  # at least ~half of the track, so the loop does not wear thin
            L = bars * 4 * beat
            if L < .49 * dur: continue
            for k in range(int((dur * .5 - off) / beat)):
                s = off + k * beat
                if s < 2.05 or s + L > dur - 3.1: continue
                a, e0 = int(round(s * fps)), int(round((s + L) * fps))
                sm = cos(lz[a - pre:a + post], lz[e0 - pre:e0 + post])
                sc = float((chroma[a - pre:a + post] * chroma[e0 - pre:e0 + post]).sum(1).mean())
                score = sm + sc + .003 * bars + (.03 if bars % 8 == 0 else 0)
                if best is None or score > best[0]: best = (score, s, bars, sm, sc)
        score, s, bars, sm, sc = best
        # refine the end so that onsets around the seam line up to the frame, then to the sample
        a, e0 = int(round(s * fps)), int(round((s + bars * 4 * beat) * fps))
        w = int(3 * fps)
        lag = max(range(-3, 4), key=lambda d: float(np.dot(flux[a - pre:a + w], flux[e0 - pre + d:e0 + w + d])) if e0 + w + d <= len(flux) else -1e9)
        L = (e0 + lag - a) / fps
        res[name] = dict(bpm=round(float(bpm), 3), start=round(float(s), 5), length=round(float(L), 5), bars=bars,
                         conf=round(float(conf), 2), lagFrames=lag, spectral=round(sm, 3), chroma=round(sc, 3), duration=round(dur, 3))
        print(name, res[name])
    json.dump(res, open(out, 'w'), indent=1)

main(*sys.argv[1:4])
