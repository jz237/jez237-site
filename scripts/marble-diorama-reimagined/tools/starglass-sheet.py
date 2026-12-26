# Contact sheet for quick review: python tools/starglass-sheet.py out.png cols width a.png b.png ...
import sys; from PIL import Image
out, cols, w, files = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4:]; ims = [Image.open(f).convert('RGB') for f in files]; h = round(w * ims[0].height / ims[0].width); rows = -(-len(ims) // cols); S = Image.new('RGB', (cols * w, rows * h))
for k, i in enumerate(ims): S.paste(i.resize((w, h), Image.LANCZOS), ((k % cols) * w, (k // cols) * h))
S.save(out)
