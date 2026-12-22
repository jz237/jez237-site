"""python tools/crop.py out shot film x y w h (in 1920 x 1080) : full-size piece, live over film"""
import sys, numpy as np
from PIL import Image
sys.path.insert(0, 'tools'); o, s, f, x, y, w, h = sys.argv[1:4] + [int(v) for v in sys.argv[4:]]
def op(p):
    im = Image.open(p)
    a = np.asarray(im).astype(np.float32); a = a / (65535 if a.max() > 255 else 255) * 255; return Image.fromarray(a[..., :3].astype(np.uint8)).resize((1920, 1080)).crop((x, y, x + w, y + h))
Image.fromarray(np.concatenate([op(f'work/shots/{s}.png'), op(f)], 1 if w <= h * 1.2 else 0)).save(f'work/{o}.png')
