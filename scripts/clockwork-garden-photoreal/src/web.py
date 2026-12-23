"""From the finished film, everything the site's page needs, each file under Cloudflare Pages' 25 MiB.
  python web.py ../renders/clockwork-garden-film.mp4"""
import sys, os, shutil, subprocess, tempfile
from PIL import Image
from cut import FF
from order import SECS, START
SRC = os.path.abspath(sys.argv[1]); HERE = os.path.dirname(os.path.abspath(__file__)); DEMOS = os.path.abspath(os.path.join(HERE, '..', '..', '..', 'demos')); OUT = os.path.join(DEMOS, 'clockwork-garden', 'film'); MOTION = os.path.abspath(os.path.join(DEMOS, '..', 'assets', 'motion'))
run = lambda *a, cwd=None: subprocess.run([FF, '-y', '-loglevel', 'error', *a], check=True, cwd=cwd); LIMIT = 25 * 1024 * 1024; AUDIO = 160
which = sys.argv[2:] or ['stills', 'h264', 'av1', 'hd', 'loop']
if 'h264' in which:
    kbps = int(22.5e6 * 8 / SECS / 1000 - AUDIO)
    with tempfile.TemporaryDirectory() as t:
        v = ['-c:v', 'libx264', '-preset', 'veryslow', '-profile:v', 'high', '-tune', 'film', '-b:v', f'{kbps}k', '-maxrate', f'{kbps * 2}k', '-bufsize', f'{kbps * 3}k', '-pix_fmt', 'yuv420p']; run('-i', SRC, *v, '-pass', '1', '-an', '-f', 'null', '-', cwd=t); run('-i', SRC, *v, '-pass', '2', '-c:a', 'aac', '-b:a', f'{AUDIO}k', '-movflags', '+faststart', os.path.join(OUT, 'film.mp4'), cwd=t)
if 'av1' in which: run('-i', SRC, '-c:v', 'libsvtav1', '-preset', '4', '-b:v', f'{int(21e6 * 8 / SECS / 1000 - AUDIO)}k', '-pix_fmt', 'yuv420p', '-g', '96', '-c:a', 'aac', '-b:a', f'{AUDIO}k', '-movflags', '+faststart', os.path.join(OUT, 'film-av1.mp4'))
if 'hd' in which:       # the sharp copy player.js streams, in pieces
    hd = os.path.join(OUT, 'hd'); shutil.rmtree(hd, ignore_errors=True); os.makedirs(hd); run('-i', SRC, '-c:v', 'libsvtav1', '-preset', '4', '-crf', '27', '-svtav1-params', 'mbr=9000k', '-pix_fmt', 'yuv420p', '-g', '96', '-c:a', 'aac', '-b:a', '192k', '-max_interleave_delta', '0', '-f', 'hls', '-hls_time', '8', '-hls_playlist_type', 'vod', '-hls_segment_type', 'fmp4', '-hls_fmp4_init_filename', 'init.mp4', '-hls_segment_filename', 'p%02d.m4s', 'film.m3u8', cwd=hd)
def frame(sec):
    p = os.path.join(tempfile.gettempdir(), 'cgfilm_frame.png'); run('-ss', str(sec), '-i', SRC, '-frames:v', '1', p); return Image.open(p).convert('RGB').copy()
def fill(im, w, h, cx=.5, cy=.5): k = max(w / im.width, h / im.height); i = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS); x, y = int((i.width - w) * cx), int((i.height - h) * cy); return i.crop((x, y, x + w, y + h))
if 'stills' in which:
    hero = frame(START['s6'] + 5.4); hero.save(os.path.join(OUT, 'poster.jpg'), quality=86, optimize=True, progressive=True); fill(hero, 1200, 630).save(os.path.join(OUT, '..', 'og.jpg'), quality=86, optimize=True); fill(hero, 1100, 579).save(os.path.join(DEMOS, 'assets', 'clockwork-garden-film.jpg'), quality=85, optimize=True, progressive=True); frame(8.8).save(os.path.join(OUT, 'movement.jpg'), quality=86, optimize=True, progressive=True)
if 'loop' in which: run('-ss', str(START['pool'] + 1.2), '-t', '4', '-i', SRC, '-an', '-vf', 'scale=640:-2', '-c:v', 'libx264', '-preset', 'veryslow', '-crf', '27', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', os.path.join(MOTION, 'clockwork-garden.mp4'))
for d, _, fs in os.walk(OUT):
    for f in fs: n = os.path.getsize(os.path.join(d, f)); print(f'{f:16} {n / 1e6:6.2f} MB', 'TOO BIG' if n > LIMIT else '')
