"""Numeric listening test for every file in assets/audio.json: python tools/audio-verify.py"""
import json, os, subprocess, sys
import numpy as np
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets')
def load(f, sr):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(A, f), '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True)
    assert r.returncode == 0, r.stderr
    return np.frombuffer(r.stdout, '<f4').astype(float)
dB = lambda v: 20 * np.log10(v + 1e-9)
rms = lambda x: np.sqrt((x ** 2).mean())
man = json.load(open(os.path.join(A, 'audio.json'), encoding='utf8'))
bad, total = [], {}
for kind in ('music', 'voice', 'sfx'):
    for key, m in man[kind].items():
        for f in m.get('files') or [m['file']]:
            sr = 48000 if kind == 'music' else 44100
            x = load(f, sr); pk = np.abs(x).max(); size = os.path.getsize(os.path.join(A, f)); total[kind] = total.get(kind, 0) + size
            line = f'{f:28s} {size/1024:6.0f}K {len(x)/sr:6.2f}s pk{dB(pk):6.1f} rms{dB(rms(x)):6.1f}'
            if pk < .05 or rms(x) < .003 and 'amb_' not in f: bad.append((f, 'too quiet'))
            if (np.abs(x) > .999).sum() > 8: bad.append((f, 'clipped', int((np.abs(x) > .999).sum())))
            if 'loopStart' in m:
                a, b = round(m['loopStart'] * sr), round(m['loopEnd'] * sr); w = int(.05 * sr)
                pre, end, post, head = x[a - w:a], x[b - w:b], x[b:b + w], x[a:a + w]
                c1, c2 = np.corrcoef(pre, end)[0, 1], np.corrcoef(post, head)[0, 1]
                fd = int((m.get('beat') or (1 if 'amb_' in f else .25)) * sr)
                lv = [float(round(dB(rms(x[q:q + fd])), 1)) for q in (b - 2 * fd, b - fd, a, a + fd) if q >= 0]
                line += f'  seam corr before {c1:.4f} after {c2:.4f}  level around seam {lv}'
                if min(c1, c2) < (.7 if 'amb_' in f else .96) or max(lv) - min(lv) > 14:  # mp3 re-rolls the noise in ambiences
                    bad.append((f, 'seam', round(c1, 3), round(c2, 3), lv))
            elif kind == 'sfx' or kind == 'voice':
                on = np.argmax(np.abs(x) > pk * (.1 if kind == 'sfx' else .02)) / sr * 1000
                line += f'  onset {on:5.1f}ms'
                if on > (10 if kind == 'sfx' else 60) and key not in ('fall', 'boost', 'vanish', 'page', 'timeup', 'train_whistle', 'train_pass'): bad.append((f, 'late onset', on))
            print(line)
print({k: f'{v/1e6:.2f} MB' for k, v in total.items()}); print('PROBLEMS', bad); sys.exit(bool(bad))
