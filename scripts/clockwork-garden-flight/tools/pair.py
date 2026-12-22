"""python tools/pair.py out shot film [shot film ...] : live (left) beside the film (right), in work/"""
import sys, os
import numpy as np
from PIL import Image
os.environ['OPENCV_IO_ENABLE_OPENEXR'] = '0'
H = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); a = sys.argv[1:]; rows = []
def op(f):
    im = Image.open(f)
    if im.mode.startswith('I'): im = Image.fromarray((np.asarray(im) / 257).astype(np.uint8))
    return im.convert('RGB').resize((1000, 562), Image.LANCZOS)
for s, f in zip(a[1::2], a[2::2]): rows.append(np.concatenate([np.asarray(op(f'{H}/work/shots/{s}.png')), np.asarray(op(f if f.startswith('..') else f'{H}/work/{f}'))], 1))
Image.fromarray(np.concatenate(rows, 0)).save(f'{H}/work/{a[0]}.jpg', quality=90)
