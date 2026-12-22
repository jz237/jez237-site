"""The sound of the Light: one just-intoned chord on D, three intensities that share phase so they can be cross-faded.
60 s, loops exactly (every partial completes whole cycles)."""
import numpy as np,subprocess
SR=48000;L=60;n=SR*L;t=np.arange(n)/SR;rs=np.random.default_rng(1965)
def tone(f,a,cents=3.,vib=.0,ph=None):
    """three detuned copies a side, each rounded to whole cycles in the loop"""
    o=np.zeros((2,n))
    for ch in(0,1):
        for d in(-cents,0,cents):
            g=round(f*2**((d+rs.uniform(-1,1)*.6)/1200)*L)/L;lf=rs.integers(2,7)/L;p=rs.uniform(0,6.283)
            o[ch]+=np.sin(2*np.pi*g*t+p+.25*np.sin(2*np.pi*lf*t+p*2))*(.72+.28*np.sin(2*np.pi*rs.integers(1,5)/L*t+rs.uniform(0,6.28)))
    return o*a/3
def noise(lo,hi,a,tilt=1.):
    o=[]
    for _ in(0,1):
        k=np.fft.rfftfreq(n,1/SR);s=np.exp(1j*rs.uniform(0,6.283,len(k)))*((k>lo)&(k<hi))*np.maximum(k,1)**-tilt;x=np.fft.irfft(s,n);o.append(x/np.abs(x).max())
    e=.75+.25*np.sin(2*np.pi*3/L*t)*np.sin(2*np.pi*5/L*t+1);return np.array(o)*a*e
D=36.708
R={'root':1,'fifth':1.5,'oct':2,'third':2.5,'fifth2':3,'oct2':4,'ninth':4.5,'third2':5,'fifth3':6,'oct3':8,'third3':10,'fifth4':12}
low=tone(D,.55,2)+tone(D*2,.55,3)+tone(D*3,.34,3)+tone(D*4,.24,4)+tone(D*5,.10,4)+noise(28,120,.18)
mid=low*.0+tone(D*2,.45,3)+tone(D*3,.42,4)+tone(D*4,.40,4)+tone(D*5,.33,5)+tone(D*6,.26,5)+tone(D*8,.19,6)+tone(D*9,.10,6)+tone(D*10,.10,6)+noise(60,420,.16,1.2)
hi=tone(D*4,.26,5)+tone(D*6,.26,6)+tone(D*8,.24,6)+tone(D*9,.15,7)+tone(D*10,.17,7)+tone(D*12,.15,7)+tone(D*16,.09,8)+tone(D*20,.055,8)+tone(D*24,.035,9)+noise(300,3200,.10,1.0)
def warm(x,k): return np.tanh(x*k)/np.tanh(k)
for nm,x,k in(('chord_low',low,1.1),('chord_mid',mid,1.3),('chord_high',hi,1.2)):
    x=warm(x/np.abs(x).max(),k)*.80;pad=int(.5*SR);y=np.concatenate([x[:,-pad:],x,x[:,:pad]],1)
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','libmp3lame','-b:a','160k',f'assets/audio/{nm}.mp3'],input=y.T.astype(np.float32).tobytes(),check=True);print(nm,x.shape,float(np.sqrt((x**2).mean())))
