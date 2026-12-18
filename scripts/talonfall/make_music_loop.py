#!/usr/bin/env python3
"""Turn a generated music track into a seamlessly looping MP3 for Talonfall.

usage: make_music_loop.py <in.mp3> <out.mp3> [--once]

The output plays from 0 and loops over [loopStart, loopStart + period] (printed as JSON; copy into
MUSIC_LOOPS in games/2026-12-10/talonfall/js/audio.js). Layout of the output:
  x[0:t]                      the track up to the loop point
  x[t:t+F] -> x[0:F]          crossfade from the tail back into the opening (beat-matched by correlation)
  x[F:F+1.2]                  one extra second of the loop, so decoder padding cannot expose the seam
With --once the track is only trimmed, faded out and levelled.
Needs ffmpeg and numpy.
"""
import json, subprocess, sys
import numpy as np

SR = 44100
F = 2.0            # crossfade seconds
TARGET_RMS_DB = -15.5

def decode(path):
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', path, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'],
                         check=True, capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(np.float64)

def rms_frames(mono, hop):
    n = len(mono) // hop
    return np.sqrt(np.mean(mono[:n * hop].reshape(n, hop) ** 2, axis=1) + 1e-12)

def main():
    src, dst = sys.argv[1], sys.argv[2]
    once = '--once' in sys.argv
    x = decode(src)
    mono = x.mean(axis=1)
    hop = SR // 20
    env = rms_frames(mono, hop)
    med = np.median(env)
    loud = np.nonzero(env > med * 0.05)[0]
    x = x[loud[0] * hop:]                                   # drop leading silence
    mono = x.mean(axis=1); env = rms_frames(mono, hop)
    # drop a fade-out or ring-out at the end: keep up to the last half second that is still at full level
    half = rms_frames(mono, SR // 2)
    full = np.nonzero(half > np.median(half) * 0.6)[0]
    end = min(len(x), (full[-1] + 1) * (SR // 2))
    info = {}
    if once:
        y = x.copy()
        fade = int(1.5 * SR)
        y[-fade:] *= np.linspace(1, 0, fade)[:, None] ** 2
    else:
        Fn = int(F * SR)
        # onset envelope at 5 ms for beat-matching the tail to the opening
        h = SR // 200
        e = rms_frames(mono[:end], h)
        on = np.maximum(0, np.diff(e)); on = on / (on.std() + 1e-9)
        fl = Fn // h
        head = on[:fl]
        lo, hi = max(fl * 4, (end - Fn - 14 * SR) // h), (end - Fn) // h - 1
        best, bt = -1e9, hi
        for t in range(lo, hi):
            c = float(np.dot(on[t:t + fl], head))
            if c > best: best, bt = c, t
        t = bt * h
        fo = np.cos(np.linspace(0, np.pi / 2, Fn))[:, None]; fi = np.sin(np.linspace(0, np.pi / 2, Fn))[:, None]
        cross = x[t:t + Fn] * fo + x[:Fn] * fi
        y = np.concatenate([x[:t], cross, x[Fn:Fn + int(1.2 * SR)]])
        info = {'loopStart': round(F + 0.1, 4), 'period': round(t / SR, 4)}
    g = 10 ** (TARGET_RMS_DB / 20) / np.sqrt(np.mean(y ** 2))
    y = y * g
    peak = np.abs(y).max()
    if peak > 0.94: y = np.tanh(y / 0.94 * 1.0) * 0.94 if peak < 1.6 else y * (0.94 / peak)
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-',
                    '-c:a', 'libmp3lame', '-b:a', '128k', dst], input=y.astype(np.float32).tobytes(), check=True)
    info.update({'seconds': round(len(y) / SR, 2), 'gain_db': round(20 * np.log10(g), 1), 'peak_in': round(float(peak), 2)})
    print(json.dumps(info))

if __name__ == '__main__':
    main()
