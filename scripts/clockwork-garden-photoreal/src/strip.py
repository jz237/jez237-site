"""python strip.py folder out.png "s5:1,10,20 s7:…" [width]"""
import sys
from PIL import Image, ImageDraw
w=int(sys.argv[4]) if len(sys.argv)>4 else 400; rows=[]
for part in sys.argv[3].split():
    s,_,fs=part.partition(':'); r=[]
    for f in fs.split(','):
        i=Image.open(f'../renders/{sys.argv[1]}/{s}/f{int(f):04d}.png').convert('RGB'); i=i.resize((w,int(i.height*w/i.width))); ImageDraw.Draw(i).text((4,3),f'{s} {f}',fill=(255,255,0)); r.append(i)
    rows.append(r)
S=Image.new('RGB',(max(len(r) for r in rows)*w,sum(r[0].height for r in rows))); y=0
for r in rows:
    for k,i in enumerate(r): S.paste(i,(k*w,y))
    y+=r[0].height
S.save(sys.argv[2])
