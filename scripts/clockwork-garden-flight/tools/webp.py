"""work/tex/*.npy → public/tex/*.webp"""
import glob, os, numpy as np
from PIL import Image
from multiprocessing import Pool
H = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); O = os.path.join(H, 'public', 'tex')
def one(f):
    n = os.path.basename(f)[:-4]; a = np.load(f); cut = n.endswith('_c') and a[..., 3].min() < 250; im = Image.fromarray(a if cut else a[..., :3]); p = os.path.join(O, n + '.webp'); im.save(p, quality=(82 if n.endswith('_c') else 74 if n.startswith(('forest', 'mossy', 'concrete')) else 82) if n != 'petal_c' else 90, method=5, exact=True, alpha_quality=100 if '_places' not in f else 55); return n, a.shape[0], os.path.getsize(p) // 1024
if __name__ == '__main__':
    os.makedirs(O, exist_ok=True)
    with Pool(8) as p: r = p.map(one, sorted(glob.glob(os.path.join(H, 'work', 'tex*', '*.npy'))))
    q = Image.open(os.path.join(H, '..', 'clockwork-garden-photoreal', 'assets', 'pages.png')).convert('RGBA').resize((2048, 1024), 3); q.putalpha(5); q.save(os.path.join(O, 'pages_c.webp'), quality=84, method=5, exact=True); Image.new('RGB', (8, 8), (128, 128, 216)).save(os.path.join(O, 'pages_n.webp'), quality=90)      # (the notebook's page and the seed packets)
    print(*r, sep='\n'); print('total MB', sum(x[2] for x in r) / 1024)
