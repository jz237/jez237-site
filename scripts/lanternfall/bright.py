# How bright is a picture where the pilot looks (960x540, no .png in the name)? By day keep p50 under 175 and p95 under 205 ("Daylight" in CONTRACT.md)
import sys
from PIL import Image
for f in sys.argv[1:]:
  im = Image.open(f + '.png').convert('L').crop((200, 130, 760, 430)); h = im.histogram(); n = sum(h); q = lambda p: next(i for i in range(256) if sum(h[:i + 1]) >= n * p); print(f, 'p5', q(.05), 'p50', q(.5), 'p95', q(.95))
