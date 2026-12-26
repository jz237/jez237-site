# Contact sheet: python tools/fx-sheet.py out.png cols width file...
import sys; from PIL import Image, ImageDraw
out, cols, w, files = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4:]
ims = [Image.open(f).convert('RGB') for f in files]; h = max(int(i.height * w / i.width) for i in ims); rows = -(-len(ims) // cols); S = Image.new('RGB', (cols * w, rows * h))
for k, i in enumerate(ims):
    i = i.resize((w, int(i.height * w / i.width)), Image.LANCZOS); S.paste(i, ((k % cols) * w, (k // cols) * h)); ImageDraw.Draw(S).text(((k % cols) * w + 6, (k // cols) * h + 4), files[k].split('/')[-1][:-4], fill=(255, 255, 0))
S.save(out)
