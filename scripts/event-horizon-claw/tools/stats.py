import sys
from PIL import Image
import numpy as np
for f in sys.argv[1:]:
    a=np.asarray(Image.open(f).convert('RGB')).astype(float)/255; L=a@[.2126,.7152,.0722]
    print(f.split('/')[-1],a.shape[1::-1],'mean rgb',a.mean((0,1)).round(3),'L pct 5/50/95/99.5',np.percentile(L,[5,50,95,99.5]).round(3),'clip',(L>.98).mean().round(4),'black',(L<.01).mean().round(3))
