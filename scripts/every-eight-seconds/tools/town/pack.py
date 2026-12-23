"""Packs CC0 Poly Haven scans into the town's 16 texture layers. usage: python3 -I pack.py <scan dir> <out dir>
a_XX.jpg = sqrt(albedo / mean / 4) with large blotches flattened; n_XX.jpg = normal.x, normal.y, roughness."""
import sys,numpy as np
from PIL import Image
src,out=sys.argv[1:3]; N=1024
IDS='roof_slates_03 corrugated_iron_03 weathered_plank_siding brick_wall_10 old_stone_wall white_plaster_rough_01 asphalt_04 cobblestone_floor_08 concrete_wall_008 wood_planks_grey rusty_painted_metal stone_block_wall grey_roof_01 gravel_floor_02 leafy_grass'.split()
def load(i,m): return np.asarray(Image.open(f'{src}/{i}.{m}.jpg').convert('RGB').resize((N,N),Image.LANCZOS),np.float32)/255
fx=np.fft.fftfreq(N)[:,None]; fy=np.fft.rfftfreq(N)[None]; K=np.exp(-2*(np.pi*N*0.09)**2*(fx*fx+fy*fy))
blur=lambda a: np.fft.irfft2(np.fft.rfft2(a)*K,(N,N))
def save(k,a,n): Image.fromarray((np.clip(a,0,1)*255+.5).astype('u1')).save(f'{out}/a_{k:02d}.jpg',quality=88,subsampling=0); Image.fromarray((np.clip(n,0,1)*255+.5).astype('u1')).save(f'{out}/n_{k:02d}.jpg',quality=88,subsampling=0)
for k,i in enumerate(IDS):
    c=load(i,'Diffuse')**2.2; ao=load(i,'AO')[...,:1]; n=load(i,'nor_gl'); r=load(i,'Rough')[...,:1]
    c*=.45+.55*ao; L=c.mean(2); keep=.25 if k!=10 else .8
    c/=(np.maximum(blur(L),1e-4)/L.mean())[...,None]**(1-keep); m=c.mean((0,1)); sat=.55 if k in(2,9,5,8,12,0) else .8
    ratio=c/m; g=ratio.mean(2,keepdims=True); ratio=g+(ratio-g)*sat
    save(k,np.sqrt(ratio/4),np.concatenate([n[...,:2],r],2)); print(k,i,'mean',m.round(3),'rough',r.mean().round(2),'contrast',ratio.std().round(2))
rng=np.random.default_rng(5); h=sum(np.fft.irfft2(np.fft.rfft2(rng.standard_normal((N,N)))*np.exp(-2*(np.pi*s)**2*(fx*fx+fy*fy)),(N,N))*s*w for s,w in((1.2,.5),(4,.6),(14,1)))
h/=h.std(); gx=np.roll(h,-1,1)-np.roll(h,1,1); gy=np.roll(h,-1,0)-np.roll(h,1,0); a=1+.07*h
save(15,np.sqrt(np.repeat(a[...,None],3,2)/4),np.stack([.5-gx*.05,.5+gy*.05,.5+.06*h],2))
