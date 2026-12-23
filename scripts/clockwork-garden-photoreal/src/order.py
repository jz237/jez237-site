"""The film's running order, and how many frames each shot has (24 a second). cut.py, sound.py and web.py all read it here."""
LEN = {'s1': 144, 's2': 96, 's3': 110, 's4': 84, 's5': 120, 'fox': 120, 'arch': 125, 'pool': 134, 'frog': 106, 'rim': 82, 'grotto': 130, 'bench': 110, 'web': 91, 'wild': 120, 'log': 96, 'nest': 101, 'work': 115, 'hive': 120, 's6': 144, 's7': 101, 's8': 192}
SHOTS = list(LEN); FPS = 24; START = {}; _t = 0
for _s in SHOTS: START[_s] = _t / FPS; _t += LEN[_s]
SECS = _t / FPS
