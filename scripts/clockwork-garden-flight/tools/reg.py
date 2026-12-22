"""python tools/reg.py shot film : mean display value, live / film, in an 8 x 5 grid; then mean colour of each"""
import sys, numpy as np
from PIL import Image
def op(f):
    im = Image.open(f); a = np.asarray(im).astype(np.float32); a = a / (65535 if a.max() > 255 else 255); return a[..., :3]
def rs(a): h, w = a.shape[:2]; h5, w8 = h // 5, w // 8; return a[:h5 * 5, :w8 * 8].reshape(5, h5, 8, w8, 3).mean((1, 3))
A, B = rs(op(f'work/shots/{sys.argv[1]}.png')), rs(op(sys.argv[2])); L = lambda c: (c ** 2.2 @ [.2126, .7152, .0722])
print((L(A) / L(B)).round(2)); print(A.mean((0, 1)).round(3), B.mean((0, 1)).round(3), A.mean(1).round(2).tolist(), B.mean(1).round(2).tolist())
