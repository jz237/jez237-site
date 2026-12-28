#!/usr/bin/env python3
"""Lanternfall's sound effects: turns the ElevenLabs recordings into the three packs the game loads.

  python3 sfx.py build <raw folder> [name ...]   process recordings and write sfx/core.bin, more.bin, deep.bin, index.json
  python3 sfx.py unpack <folder>                 write every packed sound out as an MP3, to listen to or compare
  python3 sfx.py check                           measure what is packed: size, level, start, seams

sfx-list.json is the recipe book. Each sound has the prompt(s) and length it was generated with, and its takes. A take is
one or more layers; `src` names a recording, `<sound>-<number>.mp3` in the raw folder (generate from the prompt, save under
that name). `eq` shapes the finished sound (see eq()).
With names after `build`, only those sounds are made again and the rest are copied from the present packs, byte for byte:
so new sounds need only their own recordings. A take may borrow a layer from any other sound's recordings.

Adding sounds: 1. record each prompt a few times and save the takes as above, loops as `loop.<sound>-<number>.mp3`;
2. write the entry: `pack`, `level` (compare with a neighbour of the same weight), `max` seconds (which also fades the last third;
leave it out where a sound must end at its height), `ch` 2 only where the two sides differ, `sr` 24000 and `kb` 32 where nothing
lies above 5 kHz. `tune` is written in A and moved by the score, `steady` is never nudged, neither is varied a little each time.
Look up the rate the game plays the name at: `note` says so where it is far from 1. Give each prompt its `takes` if there are two;
3. `build <raw> <new names>`, then `check`. Pack: `deep` for what only the deep hollows have, `more` for what any Fathom may need.
Needs ffmpeg, numpy and scipy.
"""
import hashlib, json, os, subprocess, sys
import numpy as np
from concurrent.futures import ThreadPoolExecutor
from scipy.signal import butter, fftconvolve, lfilter, sosfilt, sosfiltfilt

HERE = os.path.dirname(os.path.abspath(__file__)); LIST = os.path.join(HERE, 'sfx-list.json'); OUT = os.path.join(HERE, '../../games/2026-12-27/lanternfall/sfx'); SR = 44100
PACKS = ['core', 'more', 'deep']  # needed at once, soon after, and only in the deep hollows

def ff(args, data=None): return subprocess.run(['ffmpeg', '-v', 'error', *args], input=data, capture_output=True, check=True).stdout
def read(path=None, data=None):
    # Always two channels; a mono file is simply doubled, which ffmpeg's own upmix would do 3 dB too quiet
    b = ff(['-i', path or 'pipe:0', '-ar', str(SR), '-c:a', 'pcm_f32le', '-f', 'wav', '-bitexact', 'pipe:1'], data); n = int.from_bytes(b[22:24], 'little'); a = np.frombuffer(b[b.index(b'data', 36) + 8:], np.float32).astype(float); a = a[:len(a) // n * n].reshape(-1, n); return a if n == 2 else np.repeat(a[:, :1], 2, 1)
def loud(x):
    """Loudest 60 ms, with the deep end counted for less: the same measure as Take.loud() in js/audio/dsp.js, so levels carry over."""
    x = x if x.ndim > 1 else x[:, None]; k = 1 - np.exp(-2 * np.pi * 110 / SR); e = ((x - .75 * lfilter([k], [1, k - 1], x, axis=0)) ** 2).mean(1); W = int(.06 * SR); c = np.concatenate([[0], np.cumsum(np.pad(e, (0, W)))]); return float(np.sqrt(max(1e-18, (c[W:] - c[:-W]).max() / W)))
def level(x, db, ceil=.9):
    """Loudness in dB, then peaks rounded off under the ceiling."""
    x = x * 10 ** (db / 20) / loud(x); k = ceil * .72; w = ceil - k; a = np.abs(x); return np.where(a > k, np.sign(x) * (k + w * np.tanh((a - k) / w)), x)
def flt(x, kind, f, order=2): return sosfilt(butter(order, f, kind, fs=SR, output='sos'), x, axis=0)
def eq(x, bands):
    """Bands [frequency, dB, Q]: a bell; without Q, a shelf from there up. Takes the edge off a ring that would grate when heard nine times a second."""
    for f, db, *q in bands:
        A = 10 ** (db / 40); w = 2 * np.pi * f / SR; c = np.cos(w)
        if q: a = np.sin(w) / (2 * q[0]); b0, b1, b2, a0, a1, a2 = 1 + a * A, -2 * c, 1 - a * A, 1 + a / A, -2 * c, 1 - a / A
        else: r = np.sin(w) * np.sqrt(2 * A); b0, b1, b2, a0, a1, a2 = A * (A + 1 + (A - 1) * c + r), -2 * A * (A - 1 + (A + 1) * c), A * (A + 1 + (A - 1) * c - r), A + 1 - (A - 1) * c + r, 2 * (A - 1 - (A + 1) * c), A + 1 - (A - 1) * c - r
        x = lfilter([b0 / a0, b1 / a0, b2 / a0], [1, a1 / a0, a2 / a0], x, axis=0)
    return x
def pitch(x, near, span=.07):
    """The strongest partial near a frequency, to a few hundredths of a per cent."""
    m = x.sum(1) if x.ndim > 1 else x; m = m[int(.03 * SR):int(2.5 * SR)]; n = 1 << 19; F = np.abs(np.fft.rfft(m * np.hanning(len(m)), n)); a, b = int(near * (1 - span) * n / SR), int(near * (1 + span) * n / SR); i = a + int(F[a:b].argmax()); p, q, r = np.log(F[i - 1:i + 2] + 1e-12); return (i + .5 * (p - r) / (p - 2 * q + r)) * SR / n
def warp(x, rate):
    """Plays faster or slower, as tape does. rate may be [from, to] for a glide."""
    if np.isscalar(rate):
        if abs(rate - 1) < 1e-6: return x
        if rate > 1: x = sosfiltfilt(butter(6, min(.98, .92 / rate), output='sos'), x, axis=0)
        t = np.arange(0, len(x) - 1, rate)
    else:
        a, b = rate; n = int(len(x) / ((a + b) / 2)); t = np.cumsum(np.linspace(a, b, n)); t = t[t < len(x) - 1]
    i = t.astype(int); f = (t - i)[:, None]; g = lambda k: x[np.clip(i + k, 0, len(x) - 1)]; y0, y1, y2, y3 = g(-1), g(0), g(1), g(2)
    return y1 + .5 * f * (y2 - y0 + f * (2 * y0 - 5 * y1 + 4 * y2 - y3 + f * (3 * (y1 - y2) + y3 - y0)))
def mono(x):
    m = x.mean(1); return (m if (m ** 2).sum() > .5 * (x ** 2).mean(1).sum() else x[:, 0])[:, None]
def onset(x, th):
    """Start of the sound: 3 ms before the level first passes th of its peak."""
    W = int(.002 * SR); e = np.sqrt(np.convolve((x ** 2).mean(1), np.ones(W) / W, 'same')); return max(0, int(np.argmax(e > th * e.max())) - int(.003 * SR))
def tail(x, th=-54):
    W = int(.01 * SR); e = np.sqrt(np.convolve((x ** 2).mean(1), np.ones(W) / W, 'same')); i = np.nonzero(e > e.max() * 10 ** (th / 20))[0]; return x[:i[-1] + W] if len(i) else x

def layer(L, ch, raw):
    """Keys: src, db, at (s), on (onset threshold), skip (s after the onset), rate or to+near (retune so the partial near `near` lands on `to`), hp, lp, len, fade, rise (starts at this level and swells)."""
    x = read(os.path.join(raw, L['src'] + '.mp3')); x = mono(x) if ch == 1 else x; r = L.get('rate', 1)
    if 'to' in L: r = L['to'] / pitch(x, L['near'])
    x = x[onset(x, L.get('on', .06)) + int(L.get('skip', 0) * SR):]; x = warp(x, r); x = flt(x, 'highpass', L.get('hp', 35))
    if 'lp' in L: x = flt(x, 'lowpass', L['lp'])
    if 'len' in L: x = x[:int(L['len'] * SR)].copy(); n = min(len(x), int(L.get('fade', L['len'] * .35) * SR)); x[len(x) - n:] *= (np.cos(np.linspace(0, np.pi, n)) * .5 + .5)[:, None]
    if 'rise' in L: x *= (L['rise'] + (1 - L['rise']) * np.linspace(0, 1, len(x)) ** 1.6)[:, None]
    n = min(len(x) // 2, int(.02 * SR)); x[len(x) - n:] *= np.linspace(1, 0, n)[:, None]; n = min(len(x), int(.0012 * SR)); x[:n] *= np.linspace(0, 1, n)[:, None]; return x * 10 ** (L.get('db', 0) / 20) / loud(x)
def one(S, take, raw):
    P = [(int(L.get('at', 0) * SR), layer(L, S['ch'], raw)) for L in take]; n = max(a + len(x) for a, x in P); y = np.zeros((n, S['ch']))
    for a, x in P: y[a:a + len(x)] += x
    y = tail(eq(y, S.get('eq', []))); m = S.get('max')
    if m and len(y) > m * SR: y = y[:int(m * SR)]
    n = min(len(y), int(min(.6, .3 * len(y) / SR) * SR)) if m else int(.012 * SR); y[len(y) - n:] *= (np.cos(np.linspace(0, np.pi, n)) * .5 + .5)[:, None]; return level(y, S['level'])

def blend(head, tail_):
    """Crossfade that keeps the power steady whether or not the two ends resemble each other."""
    n = len(head); u = np.linspace(0, np.pi / 2, n)[:, None]; rho = float((head * tail_).sum() / np.sqrt((head ** 2).sum() * (tail_ ** 2).sum() + 1e-18)); a, b = np.sin(u), np.cos(u); return (head * a + tail_ * b) / np.sqrt(np.maximum(.25, 1 + 2 * max(-.6, min(1, rho)) * a * b))
def circle(x, xf=.35):
    """A recording to a perfect loop: joins the ends where they agree best."""
    x = x[int(.03 * SR):len(x) - int(.03 * SR)]; X = int(xf * SR); m = x.sum(1); h = m[:X]; best, lag = -9, len(x) - X
    for k in range(len(x) - X - int(.25 * SR), len(x) - X, 7):
        s = m[k:k + X]; c = (h * s).sum() / np.sqrt((h * h).sum() * (s * s).sum() + 1e-18)
        if c > best: best, lag = c, k
    y = x[:lag].copy(); y[:X] = blend(x[:X], x[lag:lag + X]); return y
SPARE, X2 = .06, .30
def loop(S, take, raw):
    """Layers of any length are made endless, mixed, cut to S['len'] seconds, joined again. The file runs on past the join, so the game can throw away what MP3 does to the ends."""
    n = int(S['len'] * SR); X = int(.5 * SR); y = np.zeros((n + X, S['ch']))
    for L in take:
        x = read(os.path.join(raw, L['src'] + '.mp3')); x = mono(x) if S['ch'] == 1 else x; r = L.get('rate', 1)
        if 'to' in L: r = L['to'] / pitch(x, L['near'])
        x = warp(circle(flt(x, 'highpass', L.get('hp', 35))), r)
        if 'even' in L:
            # Calms a recording that swells and sinks too much: level pulled toward its own average over about half a second
            W = int(.4 * SR); e = np.sqrt(np.maximum(0, fftconvolve(np.tile((x ** 2).mean(1), 3), np.hanning(W) / np.hanning(W).sum(), 'same')[len(x):2 * len(x)])) + 1e-5; x = x * ((np.sqrt((x ** 2).mean()) / e) ** L['even'])[:, None]
        if 'lp' in L: x = flt(np.tile(x, (2, 1)), 'lowpass', L['lp'])[len(x):]
        if 'shelf' in L: x = x * .5 + flt(np.tile(x, (2, 1)), 'lowpass', L['shelf'], 1)[len(x):] * .5
        y += np.tile(x, (-(-(n + X) // len(x)), 1))[:n + X] * 10 ** (L.get('db', 0) / 20) / loud(x)
    z = circle_exact(y, n, X); z = eq(np.tile(z, (2, 1)), S['eq'])[n:] if 'eq' in S else z; z = level(z, S['level']); k = int((X2 + 2 * SPARE) * SR); return np.vstack([z, z[:k]]) if len(z) >= k else z
def circle_exact(y, n, X): z = y[:n].copy(); z[:X] = blend(y[:X], y[n:n + X]); return z

def encode(x, kb, sr): return ff(['-f', 'f32le', '-ar', str(SR), '-ac', str(x.shape[1]), '-i', 'pipe:0', '-c:a', 'libmp3lame', '-b:a', f'{kb}k', '-ar', str(sr), '-compression_level', '0', '-map_metadata', '-1', '-f', 'mp3', '-id3v2_version', '0', '-write_id3v1', '0', 'pipe:1'], x.astype('<f4').tobytes())
def packed():
    """What the packs hold now: {kind/name/take: bytes}, and the index."""
    p = os.path.join(OUT, 'index.json')
    if not os.path.exists(p): return {}, None
    I = json.load(open(p)); B = {k: open(os.path.join(OUT, k + '.bin'), 'rb').read() for k in PACKS[:len(I['packs'])]}; return {f'{kind}/{n}/{i}': B[PACKS[e['p']]][a:a + l] for kind in 'sl' for n, e in I[kind].items() for i, (a, l) in enumerate(e['t'])}, I

def build(raw, only):
    D = json.load(open(LIST)); old, _ = packed(); jobs = []
    for S in D['sounds']:
        S.setdefault('ch', 1); k = 'l' if S.get('loop') else 's'
        for i, t in enumerate(S['takes']): jobs.append((S, k, i, [L if isinstance(L, dict) else {'src': L} for L in (t if isinstance(t, list) else [t])]))
    def run(j):
        S, k, i, t = j; key = f"{k}/{S['name']}/{i}"
        if only and S['name'] not in only and key in old: return old[key]
        try: return encode((loop if k == 'l' else one)(S, t, raw), S.get('kb', 96 if S['ch'] == 2 else 64), S.get('sr', 44100))
        except Exception as e: raise RuntimeError(f'{key}: {e}') from e
    with ThreadPoolExecutor(os.cpu_count()) as ex: data = list(ex.map(run, jobs))
    I = {'v': 1, 'packs': [], 's': {}, 'l': {}}; B = [bytearray() for _ in PACKS]
    # Within a pack the short sounds come first; within a sound the first two takes are the ones phones keep
    for (S, k, i, t), b in zip(jobs, data):
        p = PACKS.index(S['pack']); e = I[k].setdefault(S['name'], {'p': p, 't': [], **({'n': 1} if S.get('tune') else {}), **({'j': 0} if S.get('steady') else {}), **({'len': S['len']} if k == 'l' else {})}); e['t'].append([len(B[p]), len(b)]); B[p] += b
    os.makedirs(OUT, exist_ok=True); I['packs'] = [[n + '.bin', len(b), hashlib.sha256(b).hexdigest()[:10]] for n, b in zip(PACKS, B)]
    for n, b in zip(PACKS, B): open(os.path.join(OUT, n + '.bin'), 'wb').write(b)
    open(os.path.join(OUT, 'index.json'), 'w').write(json.dumps(I, separators=(',', ':'))); print(f"{len(I['s'])} effects in {sum(len(e['t']) for e in I['s'].values())} takes, {len(I['l'])} loops; " + ', '.join(f'{n} {len(b) / 1024:.0f} KB' for n, b in zip(PACKS, B)))
def unpack(d):
    os.makedirs(d, exist_ok=True); P, _ = packed()
    for k, b in P.items(): open(os.path.join(d, k.replace('s/', '', 1).replace('l/', 'loop.', 1).replace('/', '-') + '.mp3') if k[0] == 'l' else os.path.join(d, k[2:].replace('/', '-') + '.mp3'), 'wb').write(b)
    print(len(P), 'files')
def seam(x, n):
    """How well a loop closes, joined as js/audio/bank.js joins it: the sharpest edge at the join, and the biggest step in level there, each against the most the loop does by itself."""
    a, w = int(.06 * SR), min(int(.28 * SR), len(x) - int(.06 * SR) - n); y = x[a:a + n].copy(); over = x[a + n:a + n + w]; u = (np.arange(w) / w * np.pi / 2)[:, None]; r = np.maximum(-.5, (y[:w] * over).sum(0) / np.sqrt((y[:w] ** 2).sum(0) * (over ** 2).sum(0) + 1e-18)); y[:w] = (y[:w] * np.sin(u) + over * np.cos(u)) / np.sqrt(1 + 2 * r * np.sin(u) * np.cos(u))
    z = np.roll(y, n // 2, 0); e = np.abs(np.diff(z, 2, axis=0)).max(1); c = n // 2; q = int(.003 * SR); W = int(.1 * SR); p = np.concatenate([[0], np.cumsum((z ** 2).mean(1))]); v = 10 * np.log10((p[W:] - p[:-W]) / W + 1e-12); s = np.abs(v[W:] - v[:-W]); near = np.arange(len(s)) + W; at = (near > c - W) & (near < c + w + W); return e[c - q:c + q].max() / np.r_[e[:c - q], e[c + q:]].max(), s[at].max(), s[~at].max()
def check():
    P, I = packed(); L = {('l/' if s.get('loop') else 's/') + s['name']: s for s in json.load(open(LIST))['sounds']}; bad = 0; sec = 0
    for k, b in P.items():
        x = read(data=b); s = L[k.rsplit('/', 1)[0]]; ch = s.get('ch', 1); x = x[:, :ch]; d = 20 * np.log10(loud(x)); pk = np.abs(x).max(); W = int(.002 * SR); e = np.abs(x).max(1); on = np.argmax(e > .02 * pk) / SR * 1000; sec += len(x) / SR * ch; w = ''
        if abs(d - s['level']) > 1.6: w += f" level {d:.1f} wants {s['level']}"
        if pk > .999: w += f' peak {pk:.3f}'
        if k[0] == 's' and on > 20 + 1105000 / s.get('sr', 44100): w += f' starts at {on:.0f} ms'  # MP3 itself puts 1105 samples in front
        if k[0] == 'l' and len(x) / SR < s['len'] + X2 + SPARE: w += ' too short for its join'
        elif k[0] == 'l':
            c, here, else_ = seam(x, int(s['len'] * SR)); print(f"{k} join: edge {c:.2f} of the loop's own, level step {here:.1f} dB, elsewhere {else_:.1f}")
            if c > 1.2 or here > max(3, else_ + 1.5): w += ' its join can be heard'
        if w: bad += 1; print(k, w)
    print(f'{len(P)} takes, {sec:.0f} channel-seconds, {bad} to look at; ' + ', '.join(f'{n} {l / 1024:.0f} KB' for n, l, _ in I['packs']))
if __name__ == '__main__':
    a = sys.argv[1:]
    if a[:1] == ['build'] and len(a) > 1: build(a[1], a[2:])
    elif a[:1] == ['unpack'] and len(a) == 2: unpack(a[1])
    elif a == ['check']: check()
    else: sys.exit(__doc__)
