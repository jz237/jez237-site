"""Bleed colours under the alpha edge, then write webp sheets. pack.py <baked> <out>"""
import sys,numpy as np
from PIL import Image
B,O=sys.argv[1:3]
def bleed(rgb,a,n=12):
    rgb=rgb.astype(np.float32);w=(a>.5).astype(np.float32);c=rgb*w[...,None]
    for _ in range(n):
        sc=c.copy();sw=w.copy()
        for dx,dy in((1,0),(-1,0),(0,1),(0,-1)): sc+=np.roll(c,(dy,dx),(0,1));sw+=np.roll(w,(dy,dx),(0,1))
        m=(w==0)&(sw>0);c[m]=sc[m]/sw[m][:,None];w[m]=1
    f=rgb[a>.5].mean(0);c[w==0]=f;return c.clip(0,255).astype(np.uint8)
for n in('fir','sap','grass'):
    A=np.asarray(Image.open(f'{B}/{n}_a.png').convert('RGBA')).astype(np.float32);N=np.asarray(Image.open(f'{B}/{n}_n.png').convert('RGBA')).astype(np.float32);al=A[...,3]/255
    un=lambda X:X[...,:3]
    Image.fromarray(np.dstack([bleed(un(A),al),(al*255).astype(np.uint8)])).save(f'{O}/{n}_a.webp',quality=86,alpha_quality=90,method=5,exact=True)
    Image.fromarray(bleed(un(N),al)).save(f'{O}/{n}_n.webp',quality=84,method=5)
