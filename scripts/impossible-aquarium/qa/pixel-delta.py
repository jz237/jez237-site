from pathlib import Path
from PIL import Image
import sys,numpy as np
for ref in sorted(Path(sys.argv[1]).glob('*.png')):
 path=Path(sys.argv[2])/ref.name
 if not path.exists():continue
 a,b=[np.asarray(Image.open(p).convert('RGB'),dtype=np.int16) for p in [ref,path]]
 delta=np.abs(a-b)
 print(ref.stem,'mean',round(delta.mean(),6),'max',delta.max(),'pixels > 3',np.any(delta>3,axis=2).sum())
