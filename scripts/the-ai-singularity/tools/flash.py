"""flash.py <video> <film second at start>: WCAG 2.x general and red flash test on a 32x18 grid (a cell is ~10 degrees-ish on a TV).
A flash is a pair of opposing changes of >=10% relative luminance where the darker state is below 0.80, over >=25% of the picture."""
import sys,subprocess,numpy as np
f,t0=sys.argv[1],float(sys.argv[2]);W,H,FPS=32,18,30
p=subprocess.Popen(['ffmpeg','-v','error','-i',f,'-vf',f'fps={FPS},scale={W}:{H}:flags=area','-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE);b=p.stdout.read();a=np.frombuffer(b,np.uint8).reshape(-1,H,W,3)/255.
lin=np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4);L=lin@np.array([.2126,.7152,.0722]);n=len(L);ext=L[0].copy();d=np.zeros((H,W));ev=np.zeros((n,H,W),np.int8)
for i in range(1,n):
    x=L[i];up=x-ext
    # follow the running extreme, record a transition each time luminance turns by 10%
    t=(np.abs(up)>=.10)&(np.minimum(x,ext)<.80)&(np.sign(up)!=d);ev[i][t]=np.sign(up)[t];d[t]=np.sign(up)[t]
    m=(np.sign(up)==d)|t;ext[m]=x[m]
c=np.zeros((H,W,n+1));k=np.cumsum(ev!=0,0);worst=(0,0);bad=[]
for i in range(FPS,n):
    tr=k[i]-k[i-FPS];fl=tr//2;area=[(fl>=q).mean() for q in(1,2,3,4)];s=max([q for q in(1,2,3,4) if area[q-1]>=.25],default=0)
    if s>worst[0]:worst=(s,t0+i/FPS)
    if s>3:bad.append(round(t0+i/FPS,2))
R=a[...,0]>=.8*a.sum(-1).clip(1e-3);print('frames',n,'worst flashes in any second over >=25% of picture:',worst,'violations',len(bad),bad[:10],'| saturated red share max',R.mean((1,2)).max().round(3))
g=np.abs(np.diff(L.mean((1,2))));i=np.argsort(-g)[:6];print('largest one-frame jumps of mean luminance:',[(round(t0+j/FPS,2),round(float(g[j]),3)) for j in sorted(i)])
