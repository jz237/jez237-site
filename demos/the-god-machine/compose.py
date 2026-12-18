"""Original score, 'A Small Eternity'. Run with Python + NumPy to regenerate."""
import numpy as np, wave, subprocess
from pathlib import Path
out=Path(__file__).parent/'audio'
rng=np.random.default_rng(171)
sr=32000
pi=np.pi*2
def clock(s):return np.arange(int(s*sr))/sr
def save(name,v):
    v=v/np.max(abs(v))*.84
    print(name,round(np.max(abs(v[0]-v[-1])),5))
    with wave.open(str(out/(name+'.wav')),'w') as f:
        f.setparams((1 if v.ndim==1 else 2,2,sr,0,'NONE',''));f.writeframes((v*32767).astype('<i2').tobytes())
    if name in ('orbit','pendulum','tide','birth','weight'):
        src=out/(name+'.wav')
        subprocess.run(['ffmpeg','-y','-v','error','-i',str(src),'-compression_level','10',str(src.with_suffix('.flac'))],check=True)
        src.unlink()
def note(n):return 55*2**(n/12)
def env(t,a,d):return (1-np.exp(-t/a))*np.exp(-t/d)
S=np.sin
for name,notes,step in [('pendulum',[0,19,12,14,7,19,24,14,0,19,12,14,3,22,17,14],.5),('orbit',[31,None,26,24,None,19,26,None,31,34,None,26,24,None,19,22],.25)]:
    t=clock(step*len(notes));v=0
    for i,n in enumerate(notes):
        if n is None:continue
        a=(t-i*step)%(len(t)/sr)
        w=a*note(n)*pi
        v=v+(S(w+.28*S(w*2)*np.exp(-a*14))+.24*S(2*w)+.08*S(3*w))*env(a,.004,.18)*(1 if i%4==0 else .55)
    save(name,v+.21*np.roll(v,int(.375*sr))+.12*np.roll(v,int(.75*sr)))
t=clock(12)
def choir(side):
    y=0
    for i,n in enumerate([12,19,26,27,34,38,43,50,55]):
        f=round(note(n)*12)+side*(i%3+1)
        y=y+(1+.36*S(pi*t*(i%4+1)/12+i))*S(pi*t*f/12+.42*S(pi*t/6+i)+i*.74)/(1+i*.38)
    return y
save('birth',np.stack([choir(-1),choir(1)],axis=1))
save('tide',S(pi*t*55)+.45*S(pi*t*82.5)+.25*S(pi*t*110))
for name,length,f,d in [('ratchet',.33,588,.044),('lock',1.6,128,.21),('crystal',3.4,660,.53),('weight',4,43,.53)]:
    t=clock(length);v=0
    for j,r in enumerate([1,1.008,2.02,3.98,5.44,7.21]):
        v=v+S(pi*f*r*t+(.04 if name=='crystal' else .82)*S(pi*t*7))*env(t,.001 if f>100 else .09,d/(1+j*.1))/(1+j*.34)
    if name!='crystal':
        v+=rng.normal(size=len(t))*env(t,.0004,.006)*1.9
        v+=np.roll(v,int(sr*.021))*.39
    save(name,v*np.minimum(1,(length-t)*150))
