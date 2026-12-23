"""One sheet from quick looks: python strip.py out.jpg cols shot shot …  (reads renders/prev)"""
import sys, glob, os
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'renders', 'prev'); n = int(sys.argv[2]); W = 1920 // n; f = [x for s in sys.argv[3:] for x in sorted(glob.glob(f'{R}/{s}/f*.png'))]; H = W * 9 // 16; o = Image.new('RGB', (W * n, H * -(-len(f) // n)))
for i, x in enumerate(f): o.paste(Image.open(x).convert('RGB').resize((W, H)), (i % n * W, i // n * H))
o.save(sys.argv[1], quality=88)
