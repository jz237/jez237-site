import sys
from PIL import Image, ImageDraw
out, cols, w, *fs = sys.argv[1:]; cols=int(cols); w=int(w); ims=[]
for f in fs:
    im=Image.open(f).convert('RGB'); im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS); ImageDraw.Draw(im).text((8,6),f.split('/')[-1].rsplit('.',1)[0],fill=(255,255,255)); ims.append(im)
H=max(i.height for i in ims); s=Image.new('RGB',(cols*w,-(-len(ims)//cols)*H))
for i,im in enumerate(ims): s.paste(im,((i%cols)*w,(i//cols)*H))
s.save(out,quality=92)
