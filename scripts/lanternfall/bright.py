# How bright is a picture where the pilot looks (960x540, no .png in the name)? By day keep p50 under 175 and p95 under 205 ("Daylight" in CONTRACT.md)
# python3 bright.py ink PREFIX : the pictures of ink.js, every one a line, and a sheet PREFIX-sheet.jpg. ! marks what is outside the limits of the Covered House
import sys, glob, os
from PIL import Image
if sys.argv[1:2] == ['ink']:
  P = sys.argv[2]; F = sorted(glob.glob(P + '-*.png'), key=os.path.getmtime); o = Image.new('RGB', (1440, 270 * ((len(F) + 2) // 3)))
  for i, f in enumerate(F):
    im = Image.open(f).convert('RGB'); o.paste(im.resize((480, 270)), (i % 3 * 480, i // 3 * 270)); W, H = im.size; h = im.convert('L').crop((int(W * .2), int(H * .24), int(W * .8), int(H * .8))).histogram(); n = sum(h); q = lambda p: next(i for i in range(256) if sum(h[:i + 1]) >= n * p); a, b, c, d = q(.05), q(.5), q(.95), 100 * sum(h[216:]) / n
    print(f[len(P) + 1:-4].ljust(16), 'p5', a, 'p50', b, 'p95', c, 'over215 %.2f%%' % d, '' if a > 40 and 80 <= b <= 115 and c < 185 and d < 1 else '!')
  o.save(P + '-sheet.jpg', quality=88); sys.exit()
for f in sys.argv[1:]:
  im = Image.open(f + '.png').convert('L').crop((200, 130, 760, 430)); h = im.histogram(); n = sum(h); q = lambda p: next(i for i in range(256) if sum(h[:i + 1]) >= n * p); print(f, 'p5', q(.05), 'p50', q(.5), 'p95', q(.95))
