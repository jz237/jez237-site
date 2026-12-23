"""earth.py <src dir> <assets/tex>: the part of the Earth the road leaves from, seen from above northern Italy, sunrise side ahead (-z). Azimuthal equidistant, 58 degrees out."""
import sys,numpy as np
from PIL import Image
S,O=sys.argv[1:3];N=3072;Image.MAX_IMAGE_PIXELS=None;la0,lo0=np.radians(44.),np.radians(9.);mx=np.radians(58.)
x,z=np.meshgrid((np.arange(N,dtype=np.float32)+.5)/N*2-1,(np.arange(N,dtype=np.float32)+.5)/N*2-1);r=np.hypot(x,z)+1e-9;c=np.minimum(r,1.42)*mx;north,east=-x/r,-z/r
la=np.arcsin(np.cos(c)*np.sin(la0)+np.sin(c)*np.cos(la0)*north);lo=lo0+np.arctan2(east*np.sin(c),np.cos(c)*np.cos(la0)-np.sin(c)*np.sin(la0)*north);u=((lo/(2*np.pi)+.5)%1);v=.5-la/np.pi
def samp(f,ch=3):
    a=np.asarray(Image.open(f'{S}/{f}.jpg').convert('RGB' if ch==3 else 'L'),np.float32);a=a if ch==3 else a[...,None];H,W=a.shape[:2];X=u*W-.5;Y=np.clip(v*H-.5,0,H-1.001);x0=np.floor(X).astype(int);y0=Y.astype(int);fx=(X-x0)[...,None];fy=(Y-y0)[...,None];g=lambda i,j:a[np.minimum(y0+j,H-1),(x0+i)%W];return (g(0,0)*(1-fx)+g(1,0)*fx)*(1-fy)+(g(0,1)*(1-fx)+g(1,1)*fx)*fy
Image.fromarray(samp('daymap').clip(0,255).astype(np.uint8)).save(f'{O}/earth_day.webp',quality=84,method=5)
n=samp('nightmap');cl=samp('clouds',1)[...,0];lum=np.clip((n.max(-1)-26)*1.35,0,255);Image.fromarray(np.stack([cl,lum,cl*0],-1).clip(0,255).astype(np.uint8)).save(f'{O}/earth_cn.webp',quality=86,method=5)
