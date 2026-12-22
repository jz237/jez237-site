"""Looks for flicker and fireflies in rendered shots.  python check.py s3 [s7 …]"""
import sys, os, glob, numpy as np
from PIL import Image
from multiprocessing import Pool
def one(s):
    fs = sorted(glob.glob(f'../renders/film/{s}/f*.png')); A = [np.asarray(Image.open(f).convert('RGB').resize((960, 540), Image.BOX), np.float32) for f in fs]; m = np.array([a.mean() for a in A]); d2 = np.abs(m[1:-1] - (m[:-2] + m[2:]) / 2); pops = []
    for i in range(1, len(A) - 1):       # a pixel far brighter than in the frames either side and than its neighbours now
        l = A[i].max(2); o = np.maximum(A[i - 1].max(2), A[i + 1].max(2)); n = np.maximum.reduce([np.roll(l, (dy, dx), (0, 1)) for dy, dx in ((0, 3), (0, -3), (3, 0), (-3, 0))]); pops.append(int(((l - o > 70) & (l - n > 70)).sum()))
    worst = np.argsort(pops)[::-1][:3]; return f'{s}: {len(fs)} frames, brightness {m.min():.0f}-{m.max():.0f}, worst one-frame jump {d2.max():.2f} at f{int(d2.argmax()) + 2}, stray bright pixels mean {np.mean(pops):.1f}, most ' + ', '.join(f'f{w + 2}:{pops[w]}' for w in worst)
if __name__ == '__main__':
    with Pool(4) as p: print('\n'.join(p.map(one, sys.argv[1:])))
