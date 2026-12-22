"""Contact sheet of a shot's preview frames.  python sheet.py out.png cols width folder[:every] …"""
import sys, glob, os
from PIL import Image, ImageDraw
out, cols, w = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); im = []
for a in sys.argv[4:]:
    d, _, e = a.partition(':'); fs = sorted(glob.glob(f'../renders/{d}/f*.png'))[::int(e or 1)]
    for f in fs: i = Image.open(f).convert('RGB'); i = i.resize((w, int(i.height * w / i.width))); ImageDraw.Draw(i).text((5, 4), f"{os.path.basename(d)} {os.path.basename(f)[1:5]}", fill=(255, 255, 0)); im.append(i)
h = im[0].height; s = Image.new('RGB', (cols * w, -(-len(im) // cols) * h)); [s.paste(i, ((k % cols) * w, k // cols * h)) for k, i in enumerate(im)]; s.save(out)
