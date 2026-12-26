"""Rebuild assets/{music,voice,sfx} + assets/audio.json from the raw ElevenLabs downloads.
   python tools/audio-build.py <raw-dir> <loops.json> [music] [voice | voice2] [sfx] [round3]
round3 only adds the seventh world and the classics (2026-12-26) to what is there; it changes no other file. After a full rebuild, run it too.
raw-dir holds music/<theme>.mp3, voice/v1..v10.mp3 (round3: v11 v12), sfx/<key>[_n].mp3; loops.json comes from tools/audio-loops.py.

Loops: the crossfade is baked into the PCM and the file is extended periodically past both loop points.
Playing it with AudioBufferSourceNode.loop between loopStart and loopEnd is therefore seamless even when a
decoder adds or strips mp3 padding, because shifting both points by the same few ms lands on identical audio."""
import json, os, subprocess, sys
import numpy as np

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
ASSETS = os.path.join(ROOT, 'assets')
SR = 44100
rng = np.random.default_rng(237)

def ff(*a, data=None):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-y', *a], input=data, capture_output=True)
    if r.returncode: raise RuntimeError(r.stderr.decode())
    return r.stdout

def load(path, ch=1, sr=SR):
    return np.frombuffer(ff('-i', path, '-ac', str(ch), '-ar', str(sr), '-f', 'f32le', '-'), '<f4').reshape(-1, ch).astype(np.float64)

def save(path, x, kbps, sr=SR, af=None):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    ff('-f', 'f32le', '-ar', str(sr), '-ac', str(x.shape[1]), '-i', '-', *(['-af', af] if af else []),
       '-map_metadata', '-1', '-c:a', 'libmp3lame', '-b:a', f'{kbps}k', '-ar', str(sr), path, data=x.astype('<f4').tobytes())

db = lambda v: 10 ** (v / 20)
rms = lambda x: np.sqrt((x ** 2).mean() + 1e-20)

def lufs(x, sr=SR):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-f', 'f32le', '-ar', str(sr), '-ac', str(x.shape[1]), '-i', '-', '-af', 'ebur128', '-f', 'null', '-'],
                       input=x.astype('<f4').tobytes(), capture_output=True).stderr.decode()
    return float(r.rsplit('I:', 1)[1].split('LUFS')[0])

def ramp(x, a_ms, z_ms):
    x = x.copy(); a, z = int(a_ms * SR / 1000), int(z_ms * SR / 1000)
    if a: x[:a] *= np.linspace(0, 1, a)[:, None]
    if z: x[-z:] *= (np.cos(np.linspace(0, np.pi, z)) * .5 + .5)[:, None]
    return x

def bake_loop(x, s, n, fade, intro, post):
    """x[s:s+n] looped; the last `fade` samples blend into the audio that precedes s."""
    t = np.linspace(0, np.pi / 2, fade)[:, None]
    body = x[s:s + n].copy()
    a, b = body[-fade:], x[s - fade:s]
    # equal-power for unrelated material, equal-gain for correlated material
    c = np.clip((a * b).sum() / (np.sqrt((a ** 2).sum() * (b ** 2).sum()) + 1e-12), 0, 1)
    g = 1 / np.sqrt(1 + c * np.sin(2 * t))
    body[-fade:] = (a * np.cos(t) + b * np.sin(t)) * g
    lead = x[s - intro:s].copy() if intro is not None else None
    return body, lead, np.concatenate([body] * (1 + post // n))[:post]

def settle(path, x_sr, m, back=.12):
    """The mp3 encodes the two copies of the join slightly differently: slide both points together to where they agree best.
    back=0 only looks behind the join, where both copies are the same audio: for tracks whose blend is still under way just before it."""
    y = load(path, 1, x_sr)[:, 0]
    a, b = round(m['loopStart'] * x_sr), round(m['loopEnd'] * x_sr)
    d = np.arange(-int(back * x_sr), int(.12 * x_sr)); d = d[(b + d + 3 < len(y)) & (a + d > 3)]
    cost = sum(np.abs(y[a + d + j] - y[b + d + j]) for j in (-2, -1, 0, 1, 2))
    q = int(d[cost.argmin()])
    m['loopStart'], m['loopEnd'] = round((a + q) / x_sr, 6), round((b + q) / x_sr, 6)

def seam(x, a, b, w=2048):
    """level and spectral difference between the 2 windows meeting at the seam and the natural neighbour"""
    left, right = x[b - w:b].mean(1), x[a:a + w].mean(1)
    j = abs(left[-1] - right[0]) / (np.abs(np.diff(np.r_[left, right])).max() + 1e-12)
    return dict(levelDb=round(20 * np.log10(rms(left) / rms(right)), 2), step=round(float(j), 3))

# ------------------------------------------------------------------ music
def build_music(raw, loops, back=.12):
    out = {}
    for k, L in loops.items():
        sr = 48000
        x = load(f'{raw}/music/{k}.mp3', 2, sr)
        s, n = int(L['start'] * sr), int(round(L['length'] * sr))
        fade = int(sr * 60 / L['bpm'])                                   # one beat
        body, lead, post = bake_loop(x, s, n, fade, s, int(.4 * sr))
        y = np.concatenate([lead, body, post])
        g = db(-16 - lufs(y, sr))
        y = y * g
        save(f'{ASSETS}/music/{k}.mp3', y, 112, sr, f'alimiter=limit={db(-3):.4f}:level=false:attack=4:release=60' if np.abs(y).max() > db(-1.5) else None)
        out[k] = dict(file=f'music/{k}.mp3', gain=1, bpm=round(L['bpm'], 2), beat=round(60 / L['bpm'], 5), bars=L['bars'],
                      loopStart=round(s / sr, 5), loopEnd=round((s + n) / sr, 5), firstBeat=round((L['start'] % (60 / L['bpm'])), 4))
        settle(f'{ASSETS}/music/{k}.mp3', sr, out[k], back)
        print('music', k, out[k], 'seam', seam(y, s, s + n), 'gain dB', round(20 * np.log10(g), 1))
    return out

# ------------------------------------------------------------------ voice
VOICE = [['welcome', 'ready', 'go', 'w_workbench', 'w_clockwork', 'w_porcelain', 'w_papersky', 'w_sweetshop', 'w_starglass'],
         ['w_dream', 'hurry', 'fall1', 'fall2', 'fall3', 'fall4', 'shatter1', 'shatter2', 'ink'],
         ['steelie', 'crystal', 'crystals', 'goal1', 'goal2', 'clean', 'record', 'gold'],
         ['timeup', 'demo', 'daily', 'finale', 'p1', 'p2', 'unlock']]
TEXT = dict(welcome='Ah. You found the cabinet.', ready='Ready.', go='Off you roll!', w_workbench='First Light. Mind the dominoes.',
    w_clockwork='The Clockwork Orchard. Everything turns.', w_porcelain='Porcelain Tide. Do not chip anything.', w_papersky="Paper Sky. Don't look down.",
    w_sweetshop='The Upside-Down Sweetshop. Everything you know is wrong.', w_starglass='Starglass. The last one I ever made.',
    w_dream="I dreamed this one. I can't promise it's safe.", hurry='Ten seconds.', fall1='Oh, dear.', fall2="I'll fetch another.",
    fall3="They don't bounce, you know.", fall4='Mind the edge.', shatter1='That was my favorite.', shatter2='Sweep, sweep.', ink="Well, that won't wash out.",
    steelie='Watch the black one.', crystal='Lovely find.', crystals='All three! Clever thing.', goal1='Beautifully rolled.', goal2='Home.',
    clean='Not a scratch on it.', record='A new record. Write it down.', gold='Gold!', timeup="Time, I'm afraid.", demo='Let me show you.',
    daily="Today's dream, and only today's.", finale="You've rolled them all. The cabinet is yours.", p1='Red wins it.', p2='Blue wins it.',
    unlock='Something new in the marble tray.')
# word timings (s) of each line's first word start and last word end, from the aligned transcript of the four takes
SPAN = [[(.13, 2.32), (3.74, 4.24), (5.6, 6.6), (7.84, 10.36), (11.5, 15.08), (16.24, 19.16), (20.4, 22.76), (24.0, 28.28), (29.44, 32.7)],
        [(.13, 3.48), (4.3, 5.14), (5.9, 6.68), (7.42, 8.28), (9.12, 10.52), (11.34, 12.2), (13.12, 14.44), (15.24, 16.1), (16.92, 18.45)],
        [(.2, 1.72), (3.0, 4.44), (5.24, 7.72), (8.6, 9.88), (10.74, 11.48), (12.36, 13.8), (14.55, 16.36), (17.0, 17.76)],
        [(.13, 1.92), (3.0, 3.96), (4.95, 7.78), (8.76, 11.96), (12.76, 13.72), (14.3, 15.46), (16.14, 18.25)]]

# second round (2026-12-26): other ways to say the lines heard again and again. Three prompts, two takes each; v5..v10 are
# a1 a2 b1 b2 c1 c2. Per line: words, then the span in the first and in the second take. The livelier take is kept (more energy between 2 and 8 kHz).
ROUND2 = [
    [('ready1', 'Are you ready?', (.16, .92), (.24, 1.04)), ('ready2', 'Steady hands, now.', (2.64, 3.80), (2.80, 3.96)), ('ready3', 'Ready when you are.', (5.28, 6.20), (5.36, 6.28)),
     ('go2', 'Away you go.', (7.44, 8.44), (7.50, 8.52)), ('go3', 'Gently does it.', (9.60, 10.60), (9.60, 10.66)), ('go4', 'And down we go.', (11.92, 13.40), (11.76, 13.38)),
     ('check1', 'Safe ground.', (14.56, 15.48), (14.48, 15.40)), ('check2', 'So far, so good.', (16.72, 18.12), (16.48, 17.80)), ('check3', 'Catch your breath.', (19.28, 20.20), (18.88, 19.80)),
     ('check4', 'Nicely steered.', (21.52, 22.68), (20.96, 22.16)), ('hurry2', 'Ten seconds left.', (23.84, 24.92), (23.10, 24.18)), ('hurry3', 'Quickly now. Ten seconds.', (25.96, 27.64), (25.04, 26.82))],
    [('fall5', 'Oh dear, oh dear.', (.15, 2.08), (.15, 2.32)), ('fall6', 'Down it went.', (3.68, 4.60), (4.16, 5.20)), ('fall7', 'I have a drawer full of those.', (5.92, 7.88), (6.40, 8.12)),
     ('fall8', 'Never mind. Try again.', (8.84, 10.52), (9.20, 10.84)), ('shatter3', "That's one for the floor.", (11.68, 13.00), (12.12, 13.40)), ('shatter4', 'Fetch the dustpan.', (13.80, 14.84), (14.46, 15.48)),
     ('goal3', 'Home at last.', (15.96, 17.32), (16.70, 17.96)), ('goal4', 'Safely home.', (18.32, 19.32), (19.04, 20.04)), ('goal5', 'And there it rests. Well done.', (20.16, 22.52), (21.12, 23.46)),
     ('record2', "That's your best yet.", (23.34, 24.84), (24.40, 25.88)), ('record3', "Quicker than ever. I'll note that down.", (25.70, 27.96), (26.86, 29.05))],
    [('gold2', 'Gold. I knew you had it in you.', (.22, 3.00), (.22, 2.84)), ('gold3', 'A gold run. Splendid.', (4.39, 6.68), (4.08, 6.36)), ('clean2', 'Not one fall. Very tidy.', (7.84, 10.52), (7.52, 10.04)),
     ('timeup2', 'Out of time. Once more?', (11.84, 13.88), (11.36, 13.32)), ('timeup3', 'The clock wins this one.', (15.26, 16.68), (14.64, 15.96)), ('crystal2', 'Ah, a crystal.', (18.00, 19.56), (17.32, 18.84)),
     ('crystal3', 'Well spotted.', (20.76, 21.68), (19.96, 20.84)), ('crystals2', "That's all three. Well hunted.", (22.92, 25.16), (22.04, 24.20)), ('steelie2', 'Mind the black marble.', (26.50, 27.86), (25.50, 26.76)),
     ('ink2', 'Ink. It gets everywhere.', (29.04, 30.92), (28.00, 29.94))]]
RETIRED = ['ready', 'fall1', 'goal2']                                   # the quietest and dullest of the first round; their words live on in ready1, fall5 and goal3

def presence(x):
    F, q = np.abs(np.fft.rfft(x)) ** 2, np.fft.rfftfreq(len(x), 1 / SR)
    return 10 * np.log10(F[(q > 2000) & (q < 8000)].sum() / F[(q > 100) & (q < 2000)].sum())

def cut(x, loud, h, a, b, before, after):
    """One line out of a take: trimmed to what is heard inside its share of the pause on either side, ends faded, speech at -19 dB."""
    lo, hi = (before + a) / 2, (b + after) / 2
    f = np.where(loud[int(lo * 200):int(hi * 200)])[0] + int(lo * 200)
    s, t = max(0, f[0] * h - int(.012 * SR)), min(len(x), (f[-1] + 1) * h + int(.09 * SR))
    y = ramp(x[s:t], 4, 60)
    return y * db(-19) / rms(y[np.abs(y[:, 0]) > np.abs(y).max() * .05])

VOICE_FILTER = f'highpass=f=70,alimiter=limit={db(-1.5):.4f}:level=false:attack=3:release=50'

# third round (2026-12-26): Snowbound Junction, the six classics, the champion's ghost. One prompt, two takes: v11 v12.
ROUND3 = [
    [('w_railway', 'Snowbound Junction. I may have made just one more.', (.11, 4.79), (.12, 4.79)), ('w_classic', 'The six classics. Older than I am.', (5.56, 8.59), (5.49, 8.52)),
     ('champion', "The champion's ghost. Try to keep up.", (9.22, 11.53), (9.15, 11.81)), ('beaten', 'You beat the champion!', (12.14, 13.66), (12.29, 13.81)),
     ('outrun', 'The ghost was quicker. This time.', (14.12, 16.15), (14.27, 16.35)), ('campaign', 'All six classics. Just as they used to be rolled.', (16.73, 20.18), (16.92, 20.32)),
     ('train', 'Mind the train!', (20.60, 21.41), (20.75, 21.54)), ('ontime', 'Right on time.', (21.90, 22.87), (21.98, 22.99))]]

def build_takes(raw, rounds=ROUND2, first=5):
    out = {}
    for p, lines in enumerate(rounds):
        takes = []
        for q in (0, 1):
            x = load(f'{raw}/voice/v{first + p * 2 + q}.mp3'); h = SR // 200
            e = np.array([rms(x[j:j + h]) for j in range(0, len(x) - h, h)])
            takes.append((x, e > e.max() * db(-42), h))
        for n, line in enumerate(lines):
            best = []
            for q in (0, 1):
                x, loud, h = takes[q]; a, b = line[2 + q]
                y = cut(x, loud, h, a, b, lines[n - 1][2 + q][1] if n else -a, lines[n + 1][2 + q][0] if n + 1 < len(lines) else 2 * len(x) / SR - b)
                best.append((presence(y[:, 0]), q, y))
            pr, q, y = max(best, key=lambda v: v[0]); key = line[0]
            save(f'{ASSETS}/voice/{key}.mp3', y, 64, SR, VOICE_FILTER)
            out[key] = dict(file=f'voice/{key}.mp3', gain=1, duration=round(len(y) / SR, 3), text=line[1])
            print('voice', key, 'take', q + 1, out[key]['duration'], 'presence', [round(v[0], 1) for v in best])
    return out

def even(voice):
    """Per-line gain, used by the engine: every line at the same loudest-moment level (short lines read low on a plain integrated meter)."""
    for key, v in voice.items():
        x = load(f"{ASSETS}/{v['file']}")[:, 0]; F = np.fft.rfft(x); q = np.fft.rfftfreq(len(x), 1 / SR)
        x = np.fft.irfft(F * np.clip(q / 500, .2, 1), len(x)); w = int(.3 * SR); c = np.cumsum(np.concatenate([[0], x ** 2, np.zeros(w)]))
        v['gain'] = round(float(np.clip(db(-20) / np.sqrt((c[w:] - c[:-w]).max() / w), .7, 1.6)), 3)
    return voice

def build_voice(raw):
    out = {}
    for i, keys in enumerate(VOICE):
        x = load(f'{raw}/voice/v{i + 1}.mp3')
        h = SR // 200
        e = np.array([rms(x[j:j + h]) for j in range(0, len(x) - h, h)])
        loud = e > e.max() * db(-42)
        spans = SPAN[i]
        for q, (key, (a, b)) in enumerate(zip(keys, spans)):
            lo = 0 if q == 0 else (spans[q - 1][1] + a) / 2
            hi = len(x) / SR if q == len(keys) - 1 else (b + spans[q + 1][0]) / 2
            f = np.where(loud[int(lo * 200):int(hi * 200)])[0] + int(lo * 200)
            s, t = max(0, f[0] * h - int(.012 * SR)), min(len(x), (f[-1] + 1) * h + int(.09 * SR))
            y = ramp(x[s:t], 4, 60)
            act = np.abs(y[:, 0]) > np.abs(y).max() * .05
            y *= db(-19) / rms(y[act])
            save(f'{ASSETS}/voice/{key}.mp3', y, 64, SR, f'highpass=f=70,alimiter=limit={db(-1.5):.4f}:level=false:attack=3:release=50')
            out[key] = dict(file=f'voice/{key}.mp3', gain=1, duration=round(len(y) / SR, 3), text=TEXT[key])
            print('voice', key, round(s / SR, 2), round(t / SR, 2), out[key]['duration'], 'aligned', a, b)
    return out

# ------------------------------------------------------------------ sfx
def tone(f, d, tau, a=1, f1=None, n=None, ph=0):
    n = n or int(d * SR); t = np.arange(n) / SR
    fr = f if f1 is None else f1 + (f - f1) * np.exp(-t / (d * .25))
    return (a * np.exp(-t / tau) * np.sin(2 * np.pi * np.cumsum(np.broadcast_to(fr, n)) / SR + ph))[:, None]

def bell(f, d, tau, ratios=((1, 1, 1), (2.01, .5, .7), (2.99, .28, .5), (4.17, .16, .3), (5.43, .08, .2))):
    y = sum(tone(f * r, d, tau * tt, a) for r, a, tt in ratios)
    y[:44] *= np.linspace(0, 1, 44)[:, None]
    return y

def mix(n_s, *parts):
    y = np.zeros((int(n_s * SR), 1))
    for at, g, p in parts:
        i = int(at * SR); m = min(len(p), len(y) - i); y[i:i + m] += g * p[:m]
    return y

def speedup(x, r):
    p = np.arange(0, len(x) - 1, r); return np.interp(p, np.arange(len(x)), x[:, 0])[:, None]

# key: (raw clip, start ms, end ms, fade-out ms, target peak dB). Starts sit on the measured transient.
CUT = dict(
    hit_wood_1=('hit_wood_1', 344, 500, 60, -1.5), hit_wood_2=('hit_wood_2', 318, 520, 80, -1.5), hit_wood_3=('hit_wood_3', 328, 466, 40, -1.5),
    hit_metal_1=('hit_metal_1', 222, 520, 120, -1.5), hit_metal_2=('hit_metal_2', 41, 240, 80, -1.5), hit_metal_3=('hit_metal_3', 262, 590, 160, -1.5),
    hit_porcelain_1=('hit_porcelain_1', 22, 260, 90, -1.5), hit_porcelain_2=('hit_porcelain_2', 219, 350, 50, -1.5), hit_porcelain_3=('hit_porcelain_3', 62, 240, 70, -1.5),
    hit_paper_1=('hit_paper_1', 122, 335, 90, -1.5), hit_paper_2=('hit_paper_2', 157, 322, 60, -1.5), hit_paper_3=('hit_paper_3', 241, 408, 60, -1.5),
    hit_candy_1=('hit_candy_1', 390, 450, 25, -1.5), hit_candy_2=('hit_candy_2', 286, 340, 22, -1.5), hit_candy_3=('hit_candy_3', 604, 660, 22, -1.5),
    hit_glass_1=('hit_glass_1', 262, 370, 50, -1.5), hit_glass_2=('clack_1', 306, 392, 40, -1.5),
    clack_1=('clack_1', 306, 392, 40, -1.5), clack_2=('clack_2', 192, 252, 25, -1.5),
    clash_1=('clash_1', 146, 400, 120, -1), clash_2=('clash_2', 126, 440, 140, -1),
    shatter_1=('shatter_1', 505, 1300, 250, -1), shatter_2=('shatter_2', 322, 1300, 250, -1),
    fall=('fall', 120, 1450, 250, -4), boost=('boost', 90, 900, 200, -3), domino=('domino', 768, 1260, 120, -2), gulp=('gulp', 303, 600, 60, -2),
    squash=('squash', 46, 330, 40, -3), crystal=('crystal', 76, 1400, 300, -2), goal=('goal', 5, 2480, 300, -1.5), fanfare=('fanfare', 0, 2900, 500, -1.5),
    tick=('tick', 32, 230, 60, -2), timeup=('timeup', 440, 2480, 500, -2), page=('page', 380, 780, 120, -4), crack=('crack', 535, 900, 200, -1.5),
    vanish=('vanish', 70, 1190, 250, -4), ui_move=('ui_move', 264, 325, 25, -5), ui_ok=('ui_ok', 4, 780, 250, -4), ui_back=('ui_back', 291, 580, 120, -5),
    spring=('spring', 0, 480, 150, -2), dome=('dome', 264, 1300, 500, -2), hammer=('hammer', 0, 420, 200, -1.5))
SOFT = ('fall', 'boost', 'vanish', 'page', 'timeup')                     # no transient, keep the swell
GAIN = dict(tick=.7, ui_move=.45, ui_ok=.55, ui_back=.5, page=.5, squash=.5, domino=.7, fall=.6, boost=.7, crystal=.8, vanish=.6, goal=.85, fanfare=.8, timeup=.8, dome=.8, assemble=.6)
AMB = dict(cabinet=-33, workbench=-31, clockwork=-32, porcelain=-28, papersky=-29, sweetshop=-31, starglass=-28, dream=-30)

def tidy(x):  # sub-rumble and DC out
    return np.frombuffer(ff('-f', 'f32le', '-ar', str(SR), '-ac', str(x.shape[1]), '-i', '-', '-af', 'highpass=f=45', '-f', 'f32le', '-', data=x.astype('<f4').tobytes()), '<f4').reshape(x.shape).astype(float)

def build_sfx(raw):
    out = {}; pcm = {}
    get = lambda k: load(f'{raw}/sfx/{k}.mp3')
    for k, (src, a, b, z, pk) in CUT.items():
        y = tidy(get(src))[int(a * SR / 1000):int(b * SR / 1000)]
        if k not in SOFT:                                                 # start 2 ms before the transient
            y = y[max(0, np.argmax(np.abs(y) > np.abs(y).max() * .09) - 88):]
        y = ramp(y, .5, z)
        pcm[k] = y / np.abs(y).max() * db(pk)
    pcm['hit_glass_2'] = ramp(speedup(pcm['hit_glass_2'], .74), .5, 40)
    pcm['hit_glass_3'] = ramp(speedup(pcm['hit_glass_1'], 1.17), .5, 30)
    # Clips that came back unusable (near silence) or thin, built or reinforced here instead of re-generated:
    n = int(.9 * SR); t = np.arange(n) / SR
    fizz = np.zeros((n, 1))
    for _ in range(46):
        at = .1 + .7 * rng.random() ** 1.6
        fizz = fizz + mix(.9, (at, .16 * (1 - at) * rng.random(), tone(700 + 2600 * rng.random(), .03, .009, 1, 3200)))
    plop = tone(1250, .16, .05, .9, 210) * np.r_[np.linspace(0, 1, 200), np.ones(int(.16 * SR) - 200)][:, None]
    pcm['splash'] = mix(.9, (0, .8, tone(420, .09, .025, .8, 130)), (.028, 1, plop), (.12, .35, tone(900, .1, .03, .8, 320)), (0, 1, fizz))
    pcm['checkpoint'] = mix(1.5, (0, .7, bell(659.26, 1.5, .5)), (.13, .8, bell(987.77, 1.37, .6)), (0, .15, pcm['hit_metal_1']))
    pcm['dome'] = mix(1.9, (0, .9, pcm['dome']), (.12, .12, bell(1174.7, 1.75, .8, ((1, 1, 1), (1.005, .8, 1), (2.32, .5, .6), (4.25, .2, .35)))))
    pcm['spring'] = mix(.6, (0, .75, pcm['spring']), (0, .3, tone(170, .55, .16, 1, 430)))
    pcm['hammer'] = mix(.45, (0, .9, pcm['hammer']), (0, .55, pcm['hit_wood_3']), (0, .5, tone(120, .3, .07, 1, 58)))
    bits = [pcm[k] for k in ('hit_wood_1', 'hit_wood_2', 'hit_candy_1', 'hit_candy_2', 'hit_porcelain_3', 'hit_wood_3')]
    asm = [(0, 1.1, ramp(tidy(get('assemble')), 2, 200))]
    at = .0
    while at < 2.3:
        p = at / 2.3
        asm.append((at, (.16 + .4 * p) * (.6 + .4 * rng.random()), speedup(bits[rng.integers(len(bits))], (1.0 + .5 * p) * (.9 + .25 * rng.random()))))
        at += .085 - .05 * p + .03 * rng.random()
    pcm['assemble'] = mix(2.6, *asm, (2.36, .8, pcm['hit_wood_2']))
    for k, y in pcm.items():
        pk = CUT[k][4] if k in CUT else -2
        y = ramp(y / np.abs(y).max() * db(pk), .3, 12)
        save(f'{ASSETS}/sfx/{k}.mp3', y, 96)
        base = k.rsplit('_', 1)[0] if k[-1].isdigit() else k
        g = out.setdefault(base, dict(files=[], gain=GAIN.get(base, 1)))
        g['files'].append(f'sfx/{k}.mp3'); g['duration'] = round(max(g.get('duration', 0), len(y) / SR), 3)
    out.update(build_loops(raw, [(f'amb_{k}', 2, v, 96, 1.0) for k, v in AMB.items()] + [(f'roll_{k}', 1, -20, 96, .25) for k in ('wood', 'metal', 'porcelain', 'paper', 'glass')]))
    return out

def build_loops(raw, loops, get=None):
    out = {}
    for k, ch, target, kbps, fade in loops:
        x = tidy(get(k, ch) if get else load(f'{raw}/sfx/{k}.mp3', ch))
        if k.startswith('roll_'):                                        # flatten knocks so constant speed sounds constant
            h = int(.03 * SR); env = np.sqrt(np.convolve(x[:, 0] ** 2, np.hanning(h) / np.hanning(h).sum(), 'same')) + 1e-5
            x = x * (np.median(env) / env)[:, None] ** .8
        f = int(fade * SR); s = f + int(.05 * SR); n = len(x) - s - int(.05 * SR)
        body, _, post = bake_loop(x, s, n, f, None, int(.3 * SR))
        pre = body[-int(.3 * SR):]
        y = np.concatenate([pre, body, post]); y *= db(target) / rms(y)
        m = np.abs(y).max()
        if m > db(-2): y = np.tanh(y / db(-2) * .9) / np.tanh(max(m / db(-2) * .9, .9)) * db(-2)
        save(f'{ASSETS}/sfx/{k}.mp3', y, kbps)
        out[k] = dict(files=[f'sfx/{k}.mp3'], gain=1, loopStart=.3, loopEnd=round(.3 + n / SR, 5), duration=round(len(y) / SR, 3))
        settle(f'{ASSETS}/sfx/{k}.mp3', SR, out[k])
        print('loop', k, out[k], 'seam', seam(y, int(.3 * SR), int(.3 * SR) + n), 'rms', round(20 * np.log10(rms(y)), 1), 'pk', round(20 * np.log10(np.abs(y).max()), 1))
    return out

# ------------------------------------------------------------------ round 3: the railway, the classics
def build_round3(raw):
    get = lambda k, ch=1: load(f'{raw}/sfx/{k}.mp3', ch)
    seg = lambda x, a, b: x[int(a * SR):int(b * SR)]
    pcm = {}
    # snow gives way: the thump of something heavy in something soft, and a handful of real crunches out of the rolling take
    roll = tidy(get('roll_snow')); roll = roll / np.abs(roll).max()
    e = np.convolve(roll[:, 0] ** 2, np.ones(int(.05 * SR)), 'same'); spots = []
    for i in np.argsort(-e[int(1 * SR):int(6.4 * SR)])[::1] + SR:            # the three loudest moments, well apart
        if all(abs(i - j) > .35 * SR for j in spots): spots.append(int(i))
        if len(spots) == 3: break
    for q, (i, f, tau) in enumerate(zip(spots, (150, 132, 170), (.034, .045, .028))):
        y = roll[i - int(.02 * SR):i + int(.2 * SR)]; y = y / np.sqrt((y ** 2).mean()) * .16
        n = len(y); t = np.arange(n) / SR; crunch = np.tanh(y * 1.6) * (np.exp(-t / .045) * np.minimum(1, t / .0015))[:, None]
        pcm[f'hit_snow_{q + 1}'] = (ramp(mix(.22, (0, 1, crunch), (0, .42, tone(f, .2, tau, 1, f * .5))), .3, 70), -4)
    pcm['train_whistle'] = (ramp(seg(tidy(get('train_whistle')), .06, 1.74), 60, 260), -4)
    y = seg(tidy(get('train_bell')), .1, 1.45); y = y[max(0, np.argmax(np.abs(y) > np.abs(y).max() * .09) - 88):]; pcm['train_bell'] = (ramp(y, .5, 350), -2)
    y = seg(tidy(get('train_pass')), .35, 4.6); y = y / np.sqrt((seg(y, 1.1, 2.2) ** 2).mean()) * db(-17); pcm['train_pass'] = (ramp(np.tanh(y * 1.25) / 1.25, 350, 900), -2)     # a few loud clicks on the rail joints would keep all the rest quiet
    out = {}
    for k, (y, pk) in pcm.items():
        y = ramp(y / np.abs(y).max() * db(pk), .3, 12); save(f'{ASSETS}/sfx/{k}.mp3', y, 96)
        base = k.rsplit('_', 1)[0] if k[-1].isdigit() else k; g = out.setdefault(base, dict(files=[], gain=GAIN3.get(base, 1)))
        g['files'].append(f'sfx/{k}.mp3'); g['duration'] = round(max(g.get('duration', 0), len(y) / SR), 3); print('sfx', k, round(len(y) / SR, 2), 's rms', round(20 * np.log10(rms(y)), 1))
    def source(k, ch):
        x = get(k, ch)
        if k == 'roll_snow': return seg(x, 1.4, 6.3)                       # the marble comes to rest at both ends of the take
        if k == 'amb_railway': m = x.mean(1, keepdims=True); x = m + (x - m) * .6     # the take is half out of phase: on one speaker it would fade away
        return x
    out.update(build_loops(raw, [('amb_railway', 2, AMB3['railway'], 96, 1.0), ('amb_classic', 2, AMB3['classic'], 96, 1.0), ('roll_snow', 1, -20, 96, .25)], source))
    return out
GAIN3 = dict(train_whistle=.4, train_bell=.45, train_pass=.55)
AMB3 = dict(railway=-31, classic=-32)

if __name__ == '__main__':
    raw, loops, which = sys.argv[1], json.load(open(sys.argv[2])), sys.argv[3:] or ['music', 'voice', 'sfx']
    path = f'{ASSETS}/audio.json'
    man = json.load(open(path, encoding='utf8')) if os.path.exists(path) else {}
    man['version'] = 1
    if 'music' in which: man['music'] = build_music(raw, loops)
    if 'voice' in which: man['voice'] = even({k: v for k, v in {**build_voice(raw), **build_takes(raw)}.items() if k not in RETIRED})
    elif 'voice2' in which: man['voice'] = even({k: v for k, v in {**man['voice'], **build_takes(raw)}.items() if k not in RETIRED})   # only the second round's takes at hand
    if 'sfx' in which: man['sfx'] = build_sfx(raw)
    if 'round3' in which:
        man['music'].update(build_music(raw, {k: v for k, v in loops.items() if k in ('railway', 'classic')}, 0))
        man['voice'].update(even(build_takes(raw, ROUND3, 11))); man['sfx'].update(build_round3(raw))
    json.dump(man, open(path, 'w', encoding='utf8'), indent=1, ensure_ascii=False)
