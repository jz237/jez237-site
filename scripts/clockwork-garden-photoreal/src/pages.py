"""The maker's notebook page and four seed packets, drawn onto one sheet: assets/pages.png (2048 x 1024). Left half: the page. Right half, lower: the packets."""
import math, os, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter
W, H = 4096, 2048; im = Image.new('RGB', (W, H), (222, 208, 170)); d = ImageDraw.Draw(im); r = random.Random(4); ink = (52, 40, 34); F = lambda n, s: ImageFont.truetype('C:/Windows/Fonts/' + n, s); hand = 'Inkfree.ttf' if os.path.exists('C:/Windows/Fonts/Inkfree.ttf') else 'segoepr.ttf'
def line(P, w=4, c=ink): d.line([(x + r.gauss(0, 1.2), y + r.gauss(0, 1.2)) for x, y in P], fill=c, width=w, joint='curve')
circ = lambda x, y, q, w=4, a0=0, a1=360: line([(x + q * math.cos(math.radians(a)), y + q * math.sin(math.radians(a))) for a in range(a0, a1 + 1, 6)], w)
def wheel(x, y, q, n, w=4):
    P = []
    for k in range(n): a, b = 2 * math.pi * k / n, math.pi / n; P += [(x + math.cos(a + t * b) * q * s, y + math.sin(a + t * b) * q * s) for t, s in ((-.6, .88), (-.35, 1), (.35, 1), (.6, .88))]
    line(P + P[:1], w); circ(x, y, q * .72, w); circ(x, y, q * .16, w); [line([(x + math.cos(a) * q * .16, y + math.sin(a) * q * .16), (x + math.cos(a) * q * .72, y + math.sin(a) * q * .72)], w) for a in [2 * math.pi * k / 5 for k in range(5)]]
for k in range(26): d.line([(120, 230 + k * 68), (1930, 230 + k * 68)], fill=(196, 188, 160), width=2)
d.text((150, 90), 'Bee, the fourth', font=F(hand, 120), fill=ink)
# the bee from above: body, wings, legs
cx, cy = 860, 800
for y, a, b in ((-250, 105, 90), (-60, 150, 135), (240, 150, 250)): line([(cx + a * math.cos(t / 20 * math.pi), cy + y + b * math.sin(t / 20 * math.pi)) for t in range(41)], 6)
[line([(cx - 145 * math.sqrt(1 - (q / 250) ** 2), cy + 240 + q), (cx + 145 * math.sqrt(1 - (q / 250) ** 2), cy + 240 + q)], 4) for q in (-140, -60, 30, 120)]
for s in (-1, 1):
    line([(cx + s * 120, cy - 90), (cx + s * 380, cy - 330), (cx + s * 640, cy - 380), (cx + s * 700, cy - 260), (cx + s * 520, cy - 110), (cx + s * 150, cy - 40)], 6); line([(cx + s * 140, cy - 20), (cx + s * 400, cy - 20), (cx + s * 540, cy + 80), (cx + s * 430, cy + 160), (cx + s * 160, cy + 40)], 5); line([(cx + s * 130, cy - 80), (cx + s * 420, cy - 250), (cx + s * 660, cy - 320)], 3); line([(cx + s * 300, cy - 170), (cx + s * 420, cy - 120)], 3); line([(cx + s * 40, cy - 330), (cx + s * 110, cy - 440), (cx + s * 210, cy - 470)], 5)
    for y0, x1, y1, x2, y2 in ((-120, 260, -190, 300, -60), (-30, 300, 60, 330, 220), (50, 230, 170, 260, 420)): line([(cx + s * 135, cy + y0), (cx + s * x1, cy + y1), (cx + s * x2, cy + y2)], 5)
wheel(cx, cy - 70, 78, 22, 4); wheel(1610, 420, 150, 28); wheel(1790, 590, 88, 17); wheel(1480, 1420, 190, 34, 5); wheel(1760, 1330, 105, 19)
circ(1480, 1420, 120, 3); [circ(1130 + k * 2.2, 1460, 18 + k * 5.4, 3, k * 20 % 300, k * 20 % 300 + 200) for k in range(14)]
for x, y, t in ((1330, 640, 'balance: 5 beats a second'), (150, 1260, 'wings: glass, four, veined brass'), (150, 1345, 'legs hold best on warm petals'), (150, 1430, 'she will not fly in the rain'), (150, 1620, 'wants thirteen wheels.'), (150, 1705, 'I have mislaid every one.'), (150, 1830, 'look where a bee would hide them'), (1330, 1690, 'mainspring, 9 turns')): d.text((x, y), t, font=F(hand, 74), fill=ink)
line([(150, 1925), (930, 1930)], 5); im2 = im.filter(ImageFilter.GaussianBlur(1.4))
# packets
P = [('FOXGLOVE', (120, 52, 92), (232, 214, 196)), ('SUNFLOWER', (178, 112, 22), (238, 224, 186)), ('POPPY', (168, 44, 26), (236, 218, 196)), ('LAVENDER', (82, 66, 128), (226, 218, 214))]
for k, (n, c, bg) in enumerate(P):
    x0, y0, w, h = 2048 + 512 * k, 1024, 512, 1024; q = ImageDraw.Draw(im2); q.rectangle((x0, y0, x0 + w, y0 + h), fill=bg); q.rectangle((x0 + 26, y0 + 26, x0 + w - 26, y0 + h - 26), outline=c, width=8); f = F('GARA.TTF' if os.path.exists('C:/Windows/Fonts/GARA.TTF') else 'georgia.ttf', 74); t = q.textlength(n, font=f); q.text((x0 + (w - t) / 2, y0 + 70), n, font=f, fill=c); f2 = F('georgia.ttf', 34); s = ('sow in autumn', 'sow in April', 'sow where they are to flower', 'sow under glass')[k]; t = q.textlength(s, font=f2); q.text((x0 + (w - t) / 2, y0 + 900), s, font=f2, fill=(90, 74, 60)); mx, my = x0 + w / 2, y0 + 540; g = (84, 104, 52); q.line((mx, my, mx, y0 + 850), fill=g, width=12)
    if k == 0: [q.ellipse((mx - 70 + (j % 2) * 60, y0 + 230 + j * 62, mx + 10 + (j % 2) * 60, y0 + 310 + j * 62), fill=(178, 80, 134)) for j in range(9)]
    if k == 1: [q.ellipse((mx + 130 * math.cos(a) - 48, my - 80 + 130 * math.sin(a) - 48, mx + 130 * math.cos(a) + 48, my - 80 + 130 * math.sin(a) + 48), fill=(226, 160, 30)) for a in [j * math.pi / 8 for j in range(16)]]; q.ellipse((mx - 95, my - 175, mx + 95, my + 15), fill=(84, 48, 20))
    if k == 2: [q.ellipse((mx - 150 + dx, my - 190 + dy, mx + 60 + dx, my + 20 + dy), fill=c_) for dx, dy, c_ in ((0, 0, (196, 50, 28)), (90, 0, (206, 62, 34)), (45, -60, (186, 40, 24)), (45, 40, (212, 70, 40)))]; q.ellipse((mx - 40, my - 125, mx + 40, my - 45), fill=(30, 20, 24))
    if k == 3: [[q.ellipse((mx + e * 90 - 20, y0 + 260 + j * 38 + abs(e) * 60, mx + e * 90 + 20, y0 + 300 + j * 38 + abs(e) * 60), fill=(116, 92, 172)) for j in range(9)] for e in (-1, 0, 1)]; [q.line((mx + e * 90, y0 + 600 + abs(e) * 60, mx, y0 + 850), fill=g, width=8) for e in (-1, 1)]
import numpy as np
a = np.asarray(im2, np.float32); rg = np.random.default_rng(2); n = np.asarray(Image.fromarray((rg.random((128, 256)) * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC), np.float32) / 255; n2 = np.asarray(Image.fromarray((rg.random((24, 48)) * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC), np.float32) / 255; a *= (.90 + .07 * n + .10 * n2)[..., None]; Image.fromarray(a.clip(0, 255).astype(np.uint8)).resize((2048, 1024), Image.LANCZOS).save(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'pages.png'))
