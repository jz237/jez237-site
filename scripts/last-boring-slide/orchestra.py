"""Render the two new instrumental cues with NumPy, SciPy and FFmpeg. No samples."""
from pathlib import Path
import subprocess
from functools import lru_cache
import numpy as np
from scipy import signal

ROOT = Path(__file__).resolve().parents[2] / "demos/last-boring-slide/music"
RATE = 44100
TAU = 2*np.pi
motif = (57,64,59,60)   # A E B C
rng = np.random.default_rng(23122026)


def tone(pitch):
    return 440 * 2**((pitch-69)/12)


def clock(duration):
    return np.arange(round(duration*RATE), dtype="f")/RATE


def noise(times, low, high):
    sos = signal.butter(2, [low,high], btype="bandpass",fs=RATE,output="sos")
    x = signal.sosfilt(sos, rng.normal(size=len(times)))
    return (x/(np.std(x)+1e-8)).astype("f")


def ease(x):
    u = x.clip(0,1)
    return u*u*(3-2*u)


@lru_cache(maxsize=92)
def instrument(kind, pitch, duration):
    f = tone(pitch)
    release = dict(strings=.58,horn=.46,organ=.21,stroke=.22,keys=1.44)[kind]
    t = clock(duration+release)
    x = np.zeros_like(t)
    if kind=="keys":
        # Inharmonic piano partials and two detuned strings on each hammer.
        for n,g in enumerate([1,.39,.21,.12,.09,.06,.032,.018,.012,.005],1):
            p = TAU*t*n*f*(1+.00014*n*n)
            x += g*(np.sin(p)+.46*np.sin(p*1.0014))*np.exp(-t*(.93+n*.29))
        x += .064*noise(t,200,5500)*np.exp(-114*t)
        x *= (1-np.exp(-235*t))*ease((duration+release-t)/release)
    if kind in ("strings","stroke","horn"):
        short = kind=="stroke"
        horn = kind=="horn"
        count = 2 if short else (3 if horn else 5)
        for v in range(count):
            tune = 1+rng.uniform(-.0027,.0027)
            vibrato = rng.uniform(4.2,5.7)
            offset = rng.uniform(-3.14,3.14)
            phase = TAU*t*f*tune+offset
            phase += f*(.00025 if horn else .00059)*np.sin(t*TAU*vibrato+offset)*ease(4*t)
            y = np.zeros_like(t)
            for n in range(1,(12 if horn else 9 if short else 14)):
                if f*n>10300: break
                amp=(1/n)**(.91 if horn else 1.17)
                amp*=1+.62*np.exp(-((n*f-(690 if horn else 2180))/(410 if horn else 725))**2)
                wave = np.sin(n*phase+n*offset*.028)
                if horn and n>2: wave*=.1+.83*ease(t/.44)
                y += amp*wave
            bow = noise(t,420,6500)*(.006 if horn else .014)
            x += (y+bow)*(1+.066*np.sin(t*7+offset*2.2))
        x /= np.sqrt(count)
        attack = .034 if short else .26 if horn else .38
        x *= ease((t+.002)/attack)*ease((duration+release-t)/release)
        x *= np.exp(-5.7*t) if short else .79+.21*np.sin(t/(duration+release)*np.pi)
    if kind=="organ":
        for n,g in [(1,.87),(2,.49),(3,.31),(4,.216),(5,.046),(6,.09),(8,.047)]:
            p=TAU*t*f*n
            x += g*(np.sin(p)+.39*np.sin(p*.9981)+.37*np.sin(p*1.0023))
        x *= (1-np.exp(-42*t))*ease((duration+release-t)/release)
    return x


@lru_cache(maxsize=28)
def drum(kind, length, f):
    t = clock(length)
    if kind=="skin":
        # A rapid pitch drop and several inharmonic membrane modes.
        y = np.zeros_like(t)
        for r,a in [(1,1),(1.505,.43),(1.96,.17),(2.46,.13),(3.09,.086)]:
            y += a*np.sin(TAU*r*f*(t+.015*(1-np.exp(-32*t))))*np.exp(-t*(r*2.4))
        y += .18*noise(t,54,1130)*np.exp(-13*t)
        y += .131*noise(t,300,4500)*np.exp(-102*t)
        return y*ease(t/.003)*ease((length-t)/.24)
    if kind=="metal":
        return (noise(t,3600,14000)*.32+noise(t,900,5800)*.13)*np.exp(-11*t)*ease(t/.002)
    if kind=="roll":
        return (noise(t,470,5300)*.29+noise(t,41,131)*.45)*ease(t/length)**2*ease((length-t)/.089)
    if kind=="crash":
        return (noise(t,2600,12600)*.33+noise(t,700,3300)*.17)*np.exp(-1.93*t)*ease(t/.006)*ease((length-t)/.16)


class Hall:
    def __init__(self, duration):
        self.duration = duration
        self.mix=np.zeros((int(RATE*duration),2),dtype="f")

    def place(self,start,voice,gain,pan):
        first=max(0,int(start*RATE))
        n=min(len(voice),len(self.mix)-first)
        if n<1: return
        self.mix[first:first+n,0]+=voice[:n]*(gain*np.sqrt(.5*(1-pan)))
        self.mix[first:first+n,1]+=voice[:n]*(gain*np.sqrt(.5*(1+pan)))

    def play(self,kind,start,pitch,length,gain,pan=0):
        self.place(start+rng.uniform(-.013,.013),instrument(kind,pitch,length),gain*rng.uniform(.963,1.03),pan)

    def hit(self,kind,t,gain,f=51,pan=0,duration=2):
        self.place(t,drum(kind,duration,f),gain,pan)

    def phrase(self,t,kind,octave,gain,stretch=1):
        for j,(p,q,d) in enumerate(zip(motif,(0,.84,1.61,3.14),(.93,.9,1.52,.92))):
            self.play(kind,t+stretch*q,p+12*octave,round(stretch*d,2),gain,(j-1.5)*.125)

    def render(self,filename):
        recording=self.mix.copy()
        time=clock(4)
        for ch in range(2):
            early=noise(time,220,4400)*np.exp(-2.27*time)
            tail=noise(time,81,1900)*np.exp(-1.67*time)
            ir=(early*.4+tail)*ease((time-.02)/.06)
            ir*=.29/np.sqrt(np.sum(ir**2))
            for delay,vol in [(.037,.115),(.073,.08),(.15,.053),(.215,.042)]:
                ir[int(RATE*(delay+ch*.008))]+=vol
            wet=signal.fftconvolve(self.mix[:,ch]*.73+self.mix[:,1-ch]*.27,ir)
            recording[:,ch]+=wet[:len(self.mix)]
        recording=signal.sosfilt(signal.butter(2,27,fs=RATE,btype="highpass",output="sos"),recording,axis=0)
        if filename == 'selectall':
            t = clock(self.duration)
            # The organ opens out of the eclipse and the bass falls away on eye contact.
            recording *= (1-.996*ease((t-43.25)/1.46)*(1-ease((t-45.95)/.17)))[:, None]
            recording *= (1-.75*ease((t-86.15)/.92))[:, None]
        recording=np.tanh(recording*.62)
        data=(recording/max(.1,np.max(np.abs(recording)))).astype('<f4')
        print(filename,len(data)//RATE,'seconds',flush=True)
        subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(RATE),'-ac','2','-i','-',
           '-af',f'loudnorm=I=-18:TP=-2.4:LRA=12,afade=t=out:st={self.duration-4}:d=3.6','-ar',str(RATE),
           '-b:a','192k',str(ROOT/(filename+'.mp3'))],input=data.tobytes(),check=True)


# Two seconds per bar. These changes follow the arm, roof, weather, orbit,
# photosphere, galaxy, ignition of the web and the turn of the head.
voicings = {
    'a': (33,45,52,60,64,71),
    'f': (29,48,53,57,64,69),
    'c': (36,48,55,59,64,67),
    'g': (31,43,50,59,62,69),
    'd': (38,45,53,60,65,69),
    'e': (28,47,52,59,64,67),
    's': (31,50,55,60,62,67),
    'b': (35,47,50,57,62,65)
}


def bar(hall,i,key,scale,section):
    at=2*i
    bass,tenor,fifth,inner,alto,high=voicings[key]
    ch=voicings[key]
    strength=.35+scale*.65
    hall.play("strings",at,bass,2.16,.175*strength,-.15)
    hall.play("strings",at+.052,tenor,2.06,.085*strength,.38)
    for n,p in enumerate((fifth,inner,alto,high)):
        hall.play("strings",at+.023*n,p,1.96,.064*strength,[-.6,.2,.7,-.44][n])
    if section>=1:
        hall.play("horn",at+.058,tenor,1.78,.123*scale,-.26)
        hall.play("horn",at+.084,fifth,1.75,.078*scale,.29)
    if section>=2:
        hall.play("organ",at,bass,1.93,.231*scale)
        hall.play("organ",at,tenor,1.89,.099*scale,-.19)
        hall.play("organ",at,inner,1.93,.057*scale,.5)
        hall.play("strings",at+.01,alto+12,1.7,.069*scale,-.21)
    if section<3:
        seq=(1,2,3,2,1,3,4,3) if i%2==0 else (1,3,5,2,1,4,3,2)
        for n,keyidx in enumerate(seq):
            if section==-1 and n%2: continue
            hall.play("stroke",at+.25*n,ch[keyidx],.23,.144*strength*(1 if n%2==0 else .67),(-1)**n*.43)
            if section>0 and n%2==0:
                hall.play("stroke",at+.25*n,ch[keyidx]+12,.21,.055*scale,.31)
            if n%2==1: hall.hit("metal",at+.25*n,.034*scale,pan=-.4 if n%3 else .5,duration=.39)
    if section>=0:
        hall.hit("skin",at,.5*scale,50)
        if section>0:
            hall.hit("skin",at+.75,.225*scale,84,-.29)
            hall.hit("skin",at+1.47,.349*scale,59,.21)
        if section==2:
            hall.hit("skin",at+1,.19*scale,114,-.2)
            hall.hit("skin",at+1.75,.194*scale,119,.36)


def ascent():
    h=Hall(96)
    plan="aafcgaafcg"+"afcgdfgsa"+"afcgafsga"+"afcgdafgafsa"
    assert len(plan)==40
    for i,chord in enumerate(plan):
        section= -1 if i<4 else 0 if i<10 else 1 if i<19 else 2 if i<27 else -1 if i<31 else 1 if i<34 else 2
        strength=np.interp(i,[0,4,9,11,18,23,26,27,30,34,38,39],[.19,.34,.74,.48,.92,.81,1,.17,.25,.83,1.22,.44])
        bar(h,i,chord,strength,section)
    for at in (1.25,10.05,19.98,29.94,42,56):
        h.phrase(at,"keys",1,.157)
    for at in (12,21.98,38,45.98,66.03,74):
        h.phrase(at,"horn",0,.172 if at<38 else .208)
        h.phrase(at,"strings",1,.123)
    h.phrase(56,"keys",2,.086,1.88)
    h.phrase(69.91,"organ",1,.135)
    h.phrase(74,"strings",2,.074)
    h.phrase(78,"keys",0,.14)
    for at,gain in [(9,.51),(19.97,.43),(37.97,.74),(49.96,.56),(56,.16),(66,.49),(73.98,1),(78,.65)]:
        h.hit("roll",at-2.35,.184*gain,duration=2.42)
        h.hit("crash",at,.27*gain,pan=.18,duration=3.22)
        h.hit("skin",at,.89*gain,37)
    for p in [33,45,52,60,64]:
        h.play("organ",77.99,p,3.51,.102)
    for j,p in enumerate([33,40,45,52,57,60,64,69,76,81]):
        h.play('organ',45.96+j*.04,p,4.0-j*.09,.206/(1+.097*j),(-1)**j*.28)
    h.hit('skin',46,.88,37)
    h.hit('crash',46.08,.163,pan=-.18,duration=3.43)
    h.hit('roll',47,.13,duration=2.93)
    for j,p in enumerate([33,45,52,59,60]):
        h.play('strings',80+j*.39,p,6.4-j*.37,.105,(-1)**j*.31)
    h.phrase(81.98,'keys',0,.093)
    h.hit('skin',85.99,.48,42)
    h.render("selectall")


def return_home():
    h=Hall(37)
    for i,key in enumerate("aafcgdacsfgaa"):
        gain=np.interp(i,[0,4,8,11,12],[.25,.74,.94,1.17,.63])
        bar(h,i,key,gain,0 if i<3 else 1 if i<6 else 2 if i<11 else 3)
    for at in [1.8,10.03,18.02]:
        h.phrase(at,'horn',0,.173)
        h.phrase(at,'strings',1,.141)
    for t in [8,12,16,20,22]:
        h.hit('skin',t,.59,43)
        h.hit('crash',t,.163,pan=-.22)
    h.hit('roll',18.75,.185,duration=3.27)
    for p in [33,45,52,59,60,64,69]:
        h.play('organ',21.996,p,3.28,.162)
    h.phrase(26.2,'keys',0,.117)
    h.render('pile')


if __name__=="__main__":
    ascent()
    return_home()
