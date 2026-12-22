"""Stream-power erosion (implicit, Braun & Willett 2013) on a wrapping grid. erode.py <out> <n>"""
import sys,time,numpy as np
from numba import njit
from PIL import Image
O=sys.argv[1];N=int(sys.argv[2]);DX=240000/N;rs=np.random.default_rng(237)
def fnoise(b,seed,lo=1,hi=None):
    r=np.random.default_rng(seed);f=np.fft.fft2(r.normal(size=(N,N)));k=np.hypot(*np.meshgrid(np.fft.fftfreq(N)*N,np.fft.fftfreq(N)*N));k[0,0]=1
    a=k**(-b);a[k<lo]=0
    if hi:a*=np.exp(-(k/hi)**2)
    x=np.fft.ifft2(f*a).real;return (x-x.mean())/x.std()
@njit(cache=True)
def step(h,U,fix,K,dt,dx,n,m):
    N=n*n;rec=np.empty(N,np.int32);L=np.ones(N,np.float32);nd=np.zeros(N,np.int32)
    for i in range(n):
        for j in range(n):
            p=i*n+j;rec[p]=p;b=0.
            if fix[p]:continue
            for a in(-1,0,1):
                for c in(-1,0,1):
                    if a==0 and c==0:continue
                    q=((i+a)%n)*n+(j+c)%n;l=dx*(1.41421356 if a*c else 1.);s=(h[p]-h[q])/l
                    if s>b:b=s;rec[p]=q;L[p]=l
    for p in range(N):
        if rec[p]!=p:nd[rec[p]]+=1
    st=np.zeros(N+1,np.int32)
    for p in range(N):st[p+1]=st[p]+nd[p]
    w=st[:-1].copy();dn=np.empty(N,np.int32)
    for p in range(N):
        if rec[p]!=p:dn[w[rec[p]]]=p;w[rec[p]]+=1
    od=np.empty(N,np.int32);k=0;sk=np.empty(N,np.int32)
    for r in range(N):
        if rec[r]!=r:continue
        t=0;sk[0]=r;t=1
        while t:
            t-=1;p=sk[t];od[k]=p;k+=1
            for z in range(st[p],st[p+1]):sk[t]=dn[z];t+=1
    A=np.full(N,dx*dx)
    for z in range(k-1,-1,-1):
        p=od[z]
        if rec[p]!=p:A[rec[p]]+=A[p]
    for z in range(k):
        p=od[z];r=rec[p]
        if fix[p]:continue
        x=h[p]+U[p]*dt
        if r!=p:
            f=K*dt*A[p]**m/L[p];x=(x+f*h[r])/(1+f)
        h[p]=x
    return A
@njit(cache=True)
def talus(h,n,dx,s,it):
    for _ in range(it):
        g=h.copy()
        for i in range(n):
            for j in range(n):
                for a,c in((1,0),(0,1),(1,1),(1,-1)):
                    q=((i+a)%n,(j+c)%n);l=dx*(1.41421356 if a*c else 1.);d=g[i,j]-g[q]
                    if abs(d)>s*l:
                        e=(abs(d)-s*l)*.12*(1 if d>0 else -1);h[i,j]-=e;h[q]+=e
t0=time.time()
big=fnoise(1.9,3,1,14);rid=1-np.abs(fnoise(1.7,11,2,22));base=big*.55+rid*.5
u=np.clip((base-np.quantile(base,.20))/(np.quantile(base,.97)-np.quantile(base,.20)),0,1.15)
fix=(base<np.quantile(base,.13)).ravel()
U=(u**1.25*1.15e-3).ravel()+2e-5;h=(fnoise(1.6,5,2)*60+200+u*300).ravel().astype(np.float64);h[fix]=0
K=np.exp(fnoise(1.4,21,3,90)*.35).mean()*3.1e-6
for i in range(260):
    A=step(h,U,fix,K,6e4 if i<200 else 2.5e4,DX,N,.46)
    if i%40==0:
        H=h.reshape(N,N);H+= .10*(np.roll(H,1,0)+np.roll(H,-1,0)+np.roll(H,1,1)+np.roll(H,-1,1)-4*H);print(i,h.max(),h.mean(),time.time()-t0,flush=True)
H=h.reshape(N,N).copy();talus(H,N,DX,.95,18)
H+=fnoise(1.35,77,30)*9*np.clip(H/1500,.05,1)
F=np.log(A.reshape(N,N)/(DX*DX));F=np.clip((F-3.0)/(np.log(N*N*.02)-3.0),0,1)
# valleys widen the light: distance-faded flow
G=F.copy()
for r in(1,2,3):G=np.maximum(G,.80**r*np.maximum.reduce([np.roll(F,s,a) for s in(-r,r) for a in(0,1)]))
# ambient occlusion from local relief at several scales
fk=np.hypot(*np.meshgrid(np.fft.fftfreq(N)*N,np.fft.fftfreq(N)*N));HF=np.fft.fft2(H);ao=np.zeros_like(H)
for s in(6,16,44):ao+=np.fft.ifft2(HF*np.exp(-(fk*s/N*2.2)**2)).real-H
ao=np.clip(1-ao/900,.15,1.25)/1.25
H-=H.min();np.save(O+'/h.npy',H.astype(np.float32));q=np.round(H/H.max()*65535).astype(np.uint16)
Image.fromarray(np.dstack([(q>>8).astype(np.uint8),(q&255).astype(np.uint8),np.zeros((N,N),np.uint8)])).save(O+'/terrain_h.png',optimize=True)
Image.fromarray(np.dstack([(G*255).astype(np.uint8),(ao*255).astype(np.uint8),(np.clip(u,0,1)*255).astype(np.uint8)])).save(O+'/terrain_f.webp',quality=88,method=5)
# preview, lit low from the right
gx,gy=np.gradient(H,DX);n=np.dstack([-gx*1.4,-gy*1.4,np.ones_like(H)]);n/=np.linalg.norm(n,axis=2,keepdims=True);l=np.array([.35,.8,.48]);s=np.clip(n@l,0,1)
P=np.dstack([s*230+G**3*90,s*215+G**3*70,s*200+40])*ao[...,None]**.7;Image.fromarray(P.clip(0,255).astype(np.uint8)).resize((1024,1024),1).save(O+'/terrain_prev.jpg',quality=88)
print('max',H.max(),'mean',H.mean(),'q',np.quantile(H,[.1,.5,.9,.99]),time.time()-t0)
