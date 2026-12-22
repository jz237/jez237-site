"""python tools/px.py shot film x y [film x y] r : mean colour of a patch (1920 x 1080)"""
import sys, numpy as np
from PIL import Image
a = [int(v) for v in sys.argv[3:]]; r = a[-1]; A = a[:2]; B = a[2:4] if len(a) > 4 else A
def m(f, c): a = np.asarray(Image.open(f)).astype(np.float32); a = a / (65535 if a.max() > 255 else 255); return a[c[1]-r:c[1]+r, c[0]-r:c[0]+r, :3].mean((0, 1)).round(3)
print(m(f'work/shots/{sys.argv[1]}.png', A), m(sys.argv[2], B))
