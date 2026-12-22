"""The darkroom and the cutting table: grades every frame, sets the title, joins the shots and the sound.
  python cut.py film ../renders/clockwork-garden-film.mp4     (reads renders/film/s1 … s8)"""
import sys, os, glob, subprocess, shutil, numpy as np
from multiprocessing import Pool
HERE = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(HERE, '..', 'renders'); SHOTS = ['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8']; FPS = 24
LEN = {'s1': 144, 's2': 96, 's3': 110, 's4': 84, 's5': 120, 's6': 144, 's7': 101, 's8': 192}
# per shot: exposure (stops), warmth, bloom
LOOK = {'s1': (.10, 1.02, 1.3), 's2': (.0, 1.0, .8), 's3': (.05, 1.0, .8), 's4': (.05, 1.01, 1.0), 's5': (.05, 1.02, 1.1), 's6': (.08, 1.01, 1.0), 's7': (.0, 1.0, .8), 's8': (.05, 1.02, 1.3)}
FF = shutil.which('ffmpeg') or glob.glob(os.path.expanduser('~/AppData/Local/Microsoft/WinGet/Packages/Gyan.FFmpeg*/*/bin/ffmpeg.exe'))[0]
def small(x): h, w = x.shape[0] // 4 * 4, x.shape[1] // 4 * 4; return x[:h, :w].reshape(h // 4, 4, w // 4, 4, 3).mean((1, 3))
def big(x, h, w):
    v, u = np.clip((np.arange(h) + .5) / 4 - .5, 0, x.shape[0] - 1.001), np.clip((np.arange(w) + .5) / 4 - .5, 0, x.shape[1] - 1.001); i, j = v.astype(int), u.astype(int); fv, fu = (v - i)[:, None, None].astype(np.float32), (u - j)[None, :, None].astype(np.float32); y = x[i] * (1 - fv) + x[i + 1] * fv; return y[:, j] * (1 - fu) + y[:, j + 1] * fu
def title(w, h):
    from PIL import Image, ImageDraw, ImageFont, ImageFilter
    f = [x for x in glob.glob(os.path.join(HERE, '..', '..', '..', 'demos', 'clockwork-garden', 'assets', 'fonts', '*')) if x.lower().endswith(('.ttf', '.otf', '.woff2', '.woff')) and 'italic' not in x.lower()]; s = int(h * .078); font = None
    for x in f + ['C:/Windows/Fonts/GARA.TTF', 'C:/Windows/Fonts/georgia.ttf']:
        try:
            font = ImageFont.truetype(x, s)
            try: font.set_variation_by_axes([600])
            except Exception: pass
            break
        except Exception: pass
    im = Image.new('L', (w, h), 0); d = ImageDraw.Draw(im); t = 'THE CLOCKWORK GARDEN'; tr = s * .20; W = sum(d.textlength(c, font=font) + tr for c in t) - tr; x = (w - W) / 2; y = h * .405
    for c in t: d.text((x, y), c, font=font, fill=255); x += d.textlength(c, font=font) + tr
    a = np.asarray(im, np.float32) / 255; sh = np.asarray(im.filter(ImageFilter.GaussianBlur(h * .012)), np.float32) / 255; sh2 = np.asarray(im.filter(ImageFilter.GaussianBlur(h * .05)), np.float32) / 255; return a, np.clip(sh * .55 + sh2 * 1.1, 0, .62)
def grade(p, shot, k, n, g, T):
    from scipy.ndimage import gaussian_filter as gf; ev, warm, bl = LOOK[shot]; lin = p ** 2.2 * 2 ** ev; h, w = lin.shape[:2]; q = small(lin); L = q.max(2, keepdims=True); hot = q * np.clip((L - .5) / .5, 0, 1)
    glow = sum(c * gf(hot, (s * w / 1920, s * w / 1920, 0), truncate=3) for c, s in ((.18, 2.2), (.11, 8), (.10, 28))) * bl; lin = lin + big(glow.astype(np.float32), h, w)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); r2 = ((xx / w - .5) * 2) ** 2 + ((yy / h - .5) * 2) ** 2; lin *= (1 - .15 * np.clip(r2 - .3, 0, 2) ** 1.1)[..., None]; o = np.clip(lin, 0, 1) ** (1 / 2.2); o = o + .15 * (o * o * (3 - 2 * o) - o); m = o.mean(2, keepdims=True); o = m + (o - m) * 1.06; o *= np.array([warm, 1, 2 - warm - .012], np.float32)
    rg = np.random.default_rng(g); gr = gf(rg.normal(0, 1, (h, w)).astype(np.float32), .62 * w / 1920 + .1, truncate=3); gr /= gr.std(); o += (gr * .006)[..., None] * (1 - .6 * m)
    if shot == 's1': o *= min(1, (k / 30)) ** 1.3
    if shot == 's8':
        a_ = np.clip((k - 118) / 30, 0, 1); a_ = a_ * a_ * (3 - 2 * a_)
        if a_ > 0: t, sh = T; o = o * (1 - sh * .85 * a_)[..., None]; o = o * (1 - (t * a_)[..., None]) + (t * a_)[..., None] * np.array([.985, .955, .885], np.float32)
        o *= np.clip((n - 1 - k) / 26, 0, 1) ** .9
    return (np.clip(o, 0, 1) * 255 + rg.random(o.shape)).clip(0, 255).astype(np.uint8)
def shot_job(a):
    src, s, g0, out = a; d = os.path.join(R, src, s); from PIL import Image; w, h = Image.open(os.path.join(d, 'f0001.png')).size; n = LEN[s]; T = title(w, h) if s == 's8' else None; w2, h2 = w // 2 * 2, h // 2 * 2
    i = subprocess.Popen([FF, '-loglevel', 'error', '-framerate', str(FPS), '-i', os.path.join(d, 'f%04d.png'), '-f', 'rawvideo', '-pix_fmt', 'rgb48le', '-'], stdout=subprocess.PIPE); o = subprocess.Popen([FF, '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{w2}x{h2}', '-framerate', str(FPS), '-i', '-', '-c:v', 'ffv1', '-pix_fmt', 'gbrp', out], stdin=subprocess.PIPE); k = 0
    while True:
        b = i.stdout.read(w * h * 6)
        if len(b) < w * h * 6: break
        o.stdin.write(grade(np.frombuffer(b, '<u2').reshape(h, w, 3).astype(np.float32) / 65535, s, k, n, g0 + k, T)[:h2, :w2].tobytes()); k += 1
    o.stdin.close(); o.wait(); i.wait(); assert k == n, (s, k, n); return s, k
if __name__ == '__main__':
    src, dst = sys.argv[1], os.path.abspath(sys.argv[2]); tmp = os.path.join(R, 'graded_' + src); os.makedirs(tmp, exist_ok=True); jobs, g = [], 0
    for s in SHOTS:
        n = len(glob.glob(os.path.join(R, src, s, 'f*.png'))); assert n == LEN[s], f'{s}: {n} of {LEN[s]} frames'; jobs.append((src, s, g, os.path.join(tmp, s + '.mkv'))); g += n
    with Pool(8) as p: print('graded', p.map(shot_job, jobs, 1))
    lst = os.path.join(tmp, 'list.txt'); open(lst, 'w').write(''.join(f"file '{s}.mkv'\n" for s in SHOTS))
    subprocess.run([FF, '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lst, '-i', os.path.join(R, 'sound.wav'), '-c:v', 'libx264', '-preset', 'slow', '-crf', '14', '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-vf', 'scale=out_color_matrix=bt709', '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', dst], check=True); print(dst, round(os.path.getsize(dst) / 1e6, 1), 'MB')
