import sys
from PIL import Image
import numpy as np
for f in sys.argv[1:]:
    a=np.asarray(Image.open(f).convert('RGB')).astype(float)/255; L=a@[.2126,.7152,.0722]; h=len(L)
    print(f.split('/')[-1],'rgb',a.mean((0,1)).round(2),'L 5/50/95/99.5',np.percentile(L,[5,50,95,99.5]).round(2),'white',(a.min(2)>.97).mean().round(3),'rows top/mid/low',[round(float(L[int(h*q):int(h*q)+20].mean()),2) for q in (.1,.3,.42,.5,.7,.9)])
