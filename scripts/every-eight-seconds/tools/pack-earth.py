# Packs the Earth maps (Solar System Scope, CC BY 4.0) into small greyscale and colour webps. python3 pack-earth.py SRC OUT
import sys,numpy as np; from PIL import Image,ImageFilter; Image.MAX_IMAGE_PIXELS=None; S,O=sys.argv[1:3]; L=Image.LANCZOS
def save(a,n,q=86): Image.fromarray(np.clip(a,0,255).astype('uint8')).save(f'{O}/{n}.webp',quality=q,method=6)
day=Image.open(S+'/8k_earth_daymap.jpg').convert('RGB').resize((4096,2048),L); d=np.asarray(day).astype('f4'); nor=np.asarray(Image.open(S+'/8k_earth_normal_map.tif').convert('RGB').resize((4096,2048),L)).astype('f4')
flat=np.hypot(nor[...,0]-128,nor[...,1]-128); r,g,b=d[...,0],d[...,1],d[...,2]; sea=((b>r*1.25+4)&(b>g*1.05)&(r<70)).astype('f4')*255; sea=np.asarray(Image.fromarray(sea.astype('uint8')).filter(ImageFilter.MedianFilter(3)).filter(ImageFilter.GaussianBlur(.7))).astype('f4')
save(d,'albedo',84); save(nor[...,0],'nx',84); save(nor[...,1],'ny',84); save(sea,'sea',80)
n=np.asarray(Image.open(S+'/8k_earth_nightmap.jpg').convert('RGB')).astype('f4'); w=np.clip(n[...,0]*.6+n[...,1]*.4-n[...,2]*.55-6,0,255)*1.7; save(w,'night',84); c=np.asarray(Image.open(S+'/8k_earth_clouds.jpg').convert('L')); save(c,'clouds',80); print('sea share',(sea>128).mean(),'night max',w.max(),(w>20).mean(),'flat',np.median(flat))
