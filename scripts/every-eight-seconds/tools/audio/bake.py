"""Masters -> shipped audio. Runs on a worker in the lab folder (audio/ = tools/audio, vsco/ = VSCO 2 Community Edition, CC0).
bake.py beds|shots|piano|mech|strings|all    writes master/*.wav (24 bit), out/*.mp3 and out/manifest.json"""
import sys, json, subprocess, pathlib, glob, re, numpy as np, soundfile as sf, scipy.signal as ss, pyloudnorm as pyln
SR = 48000; R = pathlib.Path('.'); SRC = R / 'audio/masters/sfx'; MA = R / 'master'; OUT = R / 'out'; MA.mkdir(exist_ok=True); OUT.mkdir(exist_ok=True)
PICK = json.load(open('audio/picks.json')) if pathlib.Path('audio/picks.json').exists() else {}
STEREO = {'gust', 'wind_grass', 'wind_warm', 'water_quay', 'water_bay', 'water_lift', 'river_clear', 'birds_many', 'crickets', 'town_hum', 'build', 'world', 'wings'}
BEDS = ['wind_grass', 'wind_warm', 'water_quay', 'water_bay', 'water_lift', 'river_clear', 'crickets', 'birds_many', 'town_hum', 'mill', 'boat_engine', 'kite', 'sprinkler', 'tractor']
SHOTS = ['bird_a', 'bird_b', 'gust', 'halyard', 'ferry_horn', 'dog_bark', 'school_bell', 'hammer', 'knife', 'anchor', 'chain_free', 'chalk', 'wings', 'buoy', 'moor', 'block']
man = json.load(open(OUT / 'manifest.json')) if (OUT / 'manifest.json').exists() else {}
def read(f):
    x, sr = sf.read(f, always_2d=True); return x if sr == SR else ss.resample_poly(x, SR, sr)
def kw(x):  # loudness weighted copy
    m = pyln.Meter(SR); y = x.copy()
    for f in m._filters.values(): y = f.apply_filter(y.T).T if False else ss.lfilter(f.b, f.a, y, axis=0)
    return y
def loud(x, win=.4):  # loudest window, LUFS-like
    y = kw(x); e = (y ** 2).sum(1); n = min(len(e), int(win * SR)); c = np.convolve(e, np.ones(n) / n, 'valid')[::480]; return -.691 + 10 * np.log10(c.max() + 1e-12)
def mean_loud(x): y = kw(x); return -.691 + 10 * np.log10((y ** 2).sum(1).mean() + 1e-12)
def hp(x, f): return ss.sosfiltfilt(ss.butter(2, f, 'high', fs=SR, output='sos'), x, axis=0)
def lp(x, f): return ss.sosfiltfilt(ss.butter(2, f, 'low', fs=SR, output='sos'), x, axis=0)
def ramp(n): return np.sin(np.linspace(0, np.pi / 2, n))[:, None]
def ship(name, x, loop=None, q='3', g=0):
    if name not in STEREO: x = x.mean(1, keepdims=True)
    pk = np.abs(x).max()
    if pk > .89: g += 20 * np.log10(pk / .89); x = x * .89 / pk
    sf.write(MA / f'{name}.wav', x, SR, subtype='PCM_24'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(MA / f'{name}.wav'), '-c:a', 'libmp3lame', '-q:a', q, '-map_metadata', '-1', str(OUT / f'{name}.mp3')], check=True)
    man[name] = {k: v for k, v in dict(loop=loop, g=round(g, 2) or None).items() if v is not None}; print(name, x.shape, 'peak', round(float(np.abs(x).max()), 3), 'kB', (OUT / f'{name}.mp3').stat().st_size // 1024, flush=True)
# start, end (s), highpass, lowpass: only trimming and gentle filtering
FIX = {'gulls_far': (1.2, 26, 260, 9000), 'water_lift': (0, 22, 28, 1500), 'water_bay': (0, 24, 60, 1800), 'kite': (0, 16, 220, 8000), 'town_hum': (0, 24, 40, 1400), 'mill': (2.2, 20, 45, 5000), 'moor': (0, 10, 90, 3500), 'hammer': (0, 6, 50, 5000), 'bird_a': (0, 6, 1300, 9000), 'bird_b': (0, 6, 1300, 9000), 'ferry_horn': (0, 3.0, 45, 1600), 'dog2': (0, 3, 120, 5000), 'dog_bark': (0, 2.5, 120, 9000), 'halyard': (0, 10, 900, 14000), 'school_bell': (0, 7, 200, 5000), 'chalk': (0, 10, 300, 5000), 'knife': (0, 3, 100, 7000), 'wings': (0, 6, 100, 4000), 'gust': (0, 12, 30, 1600), 'wind_grass': (0, 26, 90, 5000), 'boat_engine': (2, 16, 45, 6000), 'tractor': (1, 16, 45, 3000), 'buoy': (0, 8, 120, 6000), 'crickets': (0, 20, 900, 6000), 'birds_many': (0, 28, 500, 12000), 'chain_free': (0, 7, 200, 1100), 'anchor': (0, 8, 90, 6000)}
def src(n):
    x = read(SRC / f"{PICK.get(n, n + '.a')}.wav")
    if n in FIX: a, b, lo, hi = FIX[n]; x = lp(hp(x[int(a * SR):int(b * SR)], lo), hi)
    return x
def beds():
    for n in BEDS:
        x = hp(src(n), 28); x = x - x.mean(0); o = int(1.5 * SR)
        e = np.sqrt(ss.oaconvolve((x ** 2).mean(1), np.ones(SR // 2) / (SR // 2), 'same') + 1e-12)  # level slow swells so a loop has no hump
        if n not in ('gulls_far', 'birds_many', 'kite', 'mill'): s = ss.oaconvolve(np.pad(e, SR * 2, 'edge'), np.hanning(SR * 4) / (SR * 2), 'same')[SR * 2:-SR * 2]; x = x * (np.median(s) / np.maximum(s, 1e-5))[:, None] ** .7
        L = len(x) - o; b = x[:L].copy(); b[:o] = b[:o] * ramp(o) + x[L:] * ramp(o)[::-1]; b = b * 10 ** ((-23 - mean_loud(b)) / 20)
        h = SR // 2; ship(n, np.concatenate([b[-h:], b, b[:h]]), [.5, round(L / SR, 6)], q='3')
def shots():
    for n in SHOTS:
        x = hp(src(n), 45); m = np.abs(x).max(1); on = np.argmax(m > .03 * m.max()); x = x[max(0, on - int(.012 * SR)):]; m = np.abs(x).max(1); env = ss.oaconvolve(m, np.ones(2400) / 2400, 'same'); last = len(env) - np.argmax(env[::-1] > .004 * env.max()); x = x[:min(len(x), last + 4800)]; k = min(len(x) // 3, int(.5 * SR)); x[-k:] *= np.cos(np.linspace(0, np.pi / 2, k))[:, None] ** 2; na = int(.35 * SR) if n == 'gust' else 240; x[:na] *= np.linspace(0, 1, na)[:, None] ** 2
        ship(n, x * 10 ** ((-20 - loud(x)) / 20))
def pitch(x):  # Hz, from the middle second
    y = lp(x, 1500).mean(1); y = y[len(y) // 3:][:SR]; y = y * np.hanning(len(y)); a = np.fft.irfft(np.abs(np.fft.rfft(y, 1 << 18)) ** 2)[:SR // 25]; a[:SR // 1300] = 0; z = np.argmax(a < 0) if (a < 0).any() else 0; pk = [i for i in ss.find_peaks(a)[0] if i > SR // 1300]; best = max(a[i] for i in pk); i = next(i for i in pk if a[i] > .9 * best); return SR / i
def shift(x, r): # play faster by r
    n = int(len(x) / r); t = np.arange(n) * r; i = np.minimum(t.astype(int), len(x) - 2); u = (t - i)[:, None]; y = lp(x, 14000); return y[i] * (1 - u) + y[i + 1] * u
A = lambda m: 440 * 2 ** ((m - 69) / 12)
JUST = {2: 0, 4: 3.91, 6: -13.69, 9: 1.96, 11: -15.64, 7: -1.96}  # cents from equal temperament that make D E F# A B pure, like the lights (D is home)
def tune(m): return A(m) * 2 ** (JUST.get(m % 12, 0) / 1200)
def piano():
    for m in (45, 47, 50, 52, 57, 62, 64, 66, 69, 71, 74):
        k = min(range(0, 46, 2), key=lambda k: abs(21 + 2 * k - m)); f = f'vsco/Keys/Upright Piano/Player_dyn1_rr1_{k:03d}.wav'
        x = read(f); x = shift(x, tune(m) / A(21 + 2 * k)); mm = np.abs(x).max(1); x = x[max(0, np.argmax(mm > .05 * mm.max()) - 200):][:int(7 * SR)]; x = lp(hp(x, 40), 5200); x[-SR * 3:] *= np.cos(np.linspace(0, np.pi / 2, len(x[-SR * 3:])))[:, None] ** 2; x[:96] *= np.linspace(0, 1, 96)[:, None]; ship(f'p{m}', x * 10 ** ((-20 - loud(x)) / 20), q='5')
def mech():
    rng = np.random.default_rng(8)
    for i, r in enumerate([1, 9 / 8, 5 / 4, 3 / 2, 5 / 3]):
        f = 293.6648 * 2 * r; t = np.arange(int(1.1 * SR)) / SR; x = sum(a * np.sin(2 * np.pi * f * q * t) * np.exp(-t / d) for q, a, d in [(1, 1, .22), (2.76, .28, .07), (5.4, .16, .03), (.5, .25, .12)]); c = ss.sosfilt(ss.butter(2, [2500, 7000], 'band', fs=SR, output='sos'), rng.normal(size=len(t))) * np.exp(-t / .006); x = (x + c * .5) * (1 - np.exp(-t / .0008)); x[-4800:] *= np.linspace(1, 0, 4800); x = np.stack([x, x], 1); ship(f'm{i}', x * 10 ** ((-20 - loud(x, .2)) / 20))
_bank = {}
def bank(k):
    if k not in _bank:
        g = {'cello': 'vsco/Strings/Cello Section/susvib/*_v1_1.wav', 'viola': 'vsco/Strings/Viola Section/susvib/*.wav', 'bass': 'vsco/Strings/Solo Contrabass/SusNV/*.wav', 'cello3': 'vsco/Strings/Cello Section/susvib/*_v3_1.wav', 'tuba': 'vsco/Brass/Tuba/sus/*.wav', 'tbn': 'vsco/Brass/Tenor Trombone/sus/*.wav'}[k]; r = []
        for f in sorted(glob.glob(g)): x = read(f); r.append((69 + 12 * np.log2(pitch(x) / 440), x))
        _bank[k] = r; print(k, [round(m, 1) for m, _ in r])
    return _bank[k]
def bow(k, m, dur, att, rel):
    p, x = min(bank(k), key=lambda q: abs(q[0] - m)); x = shift(x, tune(m) / A(p)); e = np.abs(x).max(1); x = x[np.argmax(e > .1 * e.max()):]; a, b = int(.5 * SR), min(len(x), int(7 * SR)) - int(1.2 * SR); seg = x[a:b]; o = int(1.4 * SR); n = int((dur + rel) * SR); y = np.zeros((n + len(seg), 2)); q = 0
    while q < n: s = seg.copy(); s[:o] *= ramp(o); s[-o:] *= ramp(o)[::-1]; y[q:q + len(s)] += s; q += len(s) - o
    y = y[:n]; y /= np.sqrt((y ** 2).mean()) + 1e-9; w = np.minimum(1, np.arange(n) / (att * SR)); w = w * w * (3 - 2 * w); z = np.clip((n - np.arange(n)) / (rel * SR), 0, 1); return y * (w * z * z * (3 - 2 * z))[:, None]
def lay(T, parts):
    y = np.zeros((int(T * SR), 2))
    for at, dur, k, m, dbv, pan, att, rel in parts: s = bow(k, m, dur, att, rel) * 10 ** (dbv / 20) * [np.sqrt(1 - pan), np.sqrt(1 + pan)]; i = int(at * SR); e = min(len(y), i + len(s)); y[i:e] += s[:e - i]
    return y
def env(y, pts): t = np.arange(len(y)) / SR; return y * (10 ** (np.interp(t, *zip(*pts)) / 20))[:, None]
def pluck(k, m, dbv, dur=9):  # struck or plucked, never held
    if k == 'piano': j = min(range(0, 46, 2), key=lambda j: abs(21 + 2 * j - m)); f, base = f'vsco/Keys/Upright Piano/Player_dyn2_rr1_{j:03d}.wav', 21 + 2 * j
    else:
        N = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11); g = [(12 * (int(re.search(r'_([A-G])(\d)', f)[2]) + (2 if k == 'glock' else 1)) + N[re.search(r'_([A-G])(\d)', f)[1]], f) for f in glob.glob('vsco/Strings/Harp/*.wav' if k == 'harp' else 'vsco/Percussion/Glock/*.wav')]; base, f = min(g, key=lambda q: abs(q[0] - m))
    if (k, m) not in _bank:
        x = read(f); q = A(m) * 0 + pitch2(x, A(base)); x = shift(x, tune(m) / q); e = np.abs(x).max(1); x = x[max(0, np.argmax(e > .05 * e.max()) - 150):][:int(dur * SR)].copy(); n = min(len(x), int(2.5 * SR)); x[-n:] *= np.cos(np.linspace(0, np.pi / 2, n))[:, None] ** 2; x[:72] *= np.linspace(0, 1, 72)[:, None]; _bank[(k, m)] = lp(x, 6000 if k == 'piano' else 9000) * 10 ** ((-20 - loud(x)) / 20)
    return _bank[(k, m)] * 10 ** (dbv / 20)
def pitch2(x, guess):  # the strongest partial near where the note should be, any octave label
    y = x[int(.15 * SR):int(1.65 * SR)].mean(1); P = np.abs(np.fft.rfft(y * np.hanning(len(y)), 1 << 19)); F = np.fft.rfftfreq(1 << 19, 1 / SR); best = None
    for o in (0,): w = (F > guess * 2 ** (o - .06)) & (F < guess * 2 ** (o + .06)); f = F[w][P[w].argmax()]; best = f
    if abs(1200 * np.log2(best / guess)) > 60: print('   odd pitch', guess, best)
    return best
def put(y, at, x, pan=0): i = int(at * SR); e = min(len(y), i + len(x)); y[i:e] += x[:e - i] * [np.sqrt(1 - pan), np.sqrt(1 + pan)]
def strings():
    C, B, V = 'cello', 'bass', 'viola'
    # The crossing. It comes at us in D minor and opens into D major on the beat of arrival. The theme (A . F E | D) has one note to a beat.
    L = 60; t = np.arange(L * SR) / SR; mb = read('mbuild1.wav')[:int(31.9 * SR)]; mb = lp(hp(mb, 28), 1700); e = np.sqrt(ss.oaconvolve((mb ** 2).mean(1), np.hanning(4 * SR) / (2 * SR), 'same') + 1e-9); mb = mb / e[:, None] ** .8; mb *= .1 / np.sqrt((mb ** 2).mean()); y = np.zeros((L * SR, 2)); y[:len(mb)] += mb; y = env(y, [(0, -40), (.7, -28), (7.9, -27), (8.6, -20), (15.9, -19), (16.6, -13), (23.9, -12), (24.6, -5), (31.2, -1), (31.5, -20), (31.8, -80)])
    low = [(0, 16, C, 38, -8, .2, 6, 2), (8, 16, C, 45, -8, .3, 4, 2), (8, 16, B, 38, -6, 0, 4, 2), (16, 15.6, 'tuba', 38, -7, -.1, 5, .5), (16, 15.6, C, 41, -7, .35, 3, .5), (24, 7.7, 'tbn', 50, -9, -.3, 3, .4), (24, 7.7, 'tbn', 45, -8, .2, 3, .4), (24, 7.7, C, 53, -9, .4, 2, .4), (24, 7.7, 'cello3', 38, -5, .1, 3, .4), (24, 7.7, B, 38, -2, 0, 2, .4), (16, 15.7, 'cello3', 39, -8, -.3, 1.5, .3), (16, 15.7, C, 44, -7, .4, 1.5, .3), (24, 7.7, C, 51, -3, -.5, 1.2, .3)]
    lo = env(lay(L, low), [(0, -40), (.8, -28), (7.9, -28), (8.7, -22), (15.9, -21), (16.7, -14), (23.9, -14), (24.7, -6), (31.2, -3), (31.6, -40), (32, -80)])
    big = []  # the bloom: from the ground up, one voice after another, then it breathes to G and home
    for at, d, m, g in [(0, 12, 38, 0), (.6, 11.4, 45, -3), (1.6, 10.4, 50, -3), (2.8, 9.2, 54, -5), (4.2, 7.8, 57, -6), (8, 8, 43, -3), (8, 8, 50, -5), (8.6, 7.4, 55, -7), (9, 7, 59, -9), (16, 10, 38, -1), (16, 10, 45, -4), (16.6, 9.4, 54, -7), (17, 9, 57, -8)]:
        for k, dg, pan in ((C, 0, .45), ('cello3', -4, -.45), (B if m < 52 else C, -2, 0), ('tbn' if m > 44 else 'tuba', -6, -.25)): big.append((32 + at, d, k, m, g + dg, pan, 1.1 if at == 0 else 1.8, 3.5))
    hi = env(lay(L, big), [(0, -80), (31.9, -80), (32, -4), (32.8, -1), (35, 0), (40, -1), (48, -6), (60, -16)]); hi = lp(hp(hi, 34), 1000); lo = lp(hp(lo, 34), 900); b, a_ = ss.iirpeak(170, .7, SR); lo = lo + .8 * ss.filtfilt(b, a_, lo, axis=0)
    wob = 1 + .22 * np.sin(2 * np.pi * .19 * t) * np.sin(2 * np.pi * .07 * t + 1); sub = np.sin(2 * np.pi * 36.708 * t) + .55 * np.sin(2 * np.pi * 36.98 * t + 1) + .8 * np.sin(2 * np.pi * 55.06 * t + 2); sub = env((sub * wob)[:, None] * np.ones(2), [(0, -90), (7.9, -60), (8.8, -40), (15.9, -38), (16.8, -27), (23.9, -26), (24.8, -15), (31.3, -11), (31.6, -40), (32, -22), (32.8, -11), (36, -10), (44, -18), (54, -44), (60, -90)])
    z = np.zeros_like(y)
    for at, ms, g in [(0, [57], -9), (8, [57, 45], -6), (16, [53, 41], -3), (24, [52, 40], 0), (32, [50, 38, 62], -4)]:
        for j, m in enumerate(ms): put(z, at + .015 * j, lp(pluck('piano', m, g), 1800), (-.1, .1, .2)[j])
    def n(q, d): return q * 10 ** ((d - loud(q, 1)) / 20)
    y = n(y, -19.5) + n(lo, -16) + n(hi, -11) + sub * .46 + z * .6; w = np.interp(t, [0, 12, 24, 31.5, 32, 34, 60], [.06, .12, .3, .5, .8, 1.5, 1.35])[:, None]; m = y.mean(1, keepdims=True); y = m + (y - m) * w; ship('build', y, q='1'); print('build loudness', [round(loud(y[int(a * SR):int((a + 4) * SR)], 1), 1) for a in range(0, 60, 4)])
    # The world, 5:20 to 6:32: piano and low strings (ElevenLabs music_v2_5, D major, 60 BPM) from 5:28; real basses, cellos and tuba and a slow sub under it. It is still growing when it is cut.
    L = 72; t = np.arange(L * SR) / SR; mw = hp(read('mworld.wav'), 30); y = np.zeros((L * SR, 2)); y[8 * SR:] += mw[:64 * SR]; y = env(y, [(0, 5), (22, 6), (32, 5), (40, 4), (56, 3), (64, 4), (72, 6)]); w = []
    for i, (m, mm) in enumerate([(38, 50), (38, 45), (38, 50), (43, 50), (43, 45), (46, 53)]): at = 24 + i * 8; w += [(at, 8, C, m, 0, .4, 2.5, 2.5), (at, 8, 'cello3', mm, -5, -.4, 2.5, 2.5), (at, 8, B, 34 if i == 5 else 38, -1, 0, 2.5, 2.5), (at, 8, 'tuba', 34 if i == 5 else 38, -8, -.2, 2.5, 2.5)]
    lo = env(lay(L, w), [(0, -40), (24, -12), (40, -7), (56, -3), (71, 0), (72, 0)]); lo = lp(hp(lo, 34), 700); sub = env((np.sin(2 * np.pi * 36.708 * t) + .6 * np.sin(2 * np.pi * 36.93 * t))[:, None] * np.ones(2), [(0, -90), (30, -50), (50, -24), (62, -15), (65, -30), (72, -40)])
    y = y * 10 ** ((-19 - loud(y[8 * SR:], 8)) / 20) + lo * 10 ** ((-17 - loud(lo, 3)) / 20) + sub; k = np.interp(t, [0, 30, 71], [.7, 1.0, 1.5])[:, None]; m = y.mean(1, keepdims=True); ship('world', m + (y - m) * k, q='1'); print('world loudness', [round(loud(y[int(a * SR):int((a + 8) * SR)], 1), 1) for a in range(0, 72, 8)])
what = sys.argv[1]
for n, f in dict(beds=beds, shots=shots, piano=piano, mech=mech, strings=strings).items():
    if what in (n, 'all'): f()
json.dump(man, open(OUT / 'manifest.json', 'w'), separators=(',', ':'), sort_keys=True)
