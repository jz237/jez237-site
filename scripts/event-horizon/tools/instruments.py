"""Generate the seven original instruments for The Unspent Light.
No samples or network input. The PCM bank is little endian, 24 kHz mono.
Rebuild with Python 3.12, NumPy and SciPy. All oscillators are periodic
over the loop interval, including the detuning and bow-pressure functions.
"""
from pathlib import Path
import math
import numpy as np
from scipy.signal import butter, sosfilt
R = 24000
rng = np.random.default_rng(816441)
bank = []
pi = np.pi
def store(s, gain=.86):
    s = s / max(1.e-9, np.max(np.abs(s))) * gain
    bank.append(np.rint(s * 32767).astype('<i2'))
def clock(duration):
    return np.arange(int(R * duration)) / R
def noise(t, low, high):
    f = np.fft.rfftfreq(len(t), 1/R)
    w = (1-np.exp(-(f/low)**5))*np.exp(-(f/high)**4)
    s = np.fft.irfft(w * np.exp(2j*pi*rng.random(len(f))))
    return s / np.std(s)
def wave(freq, duration, t, phase=0):
    return np.sin(2*pi*round(freq*duration)/duration*t+phase)
def strings(duration, base):
    t = clock(duration)
    s = np.zeros_like(t)
    for j in range(7):
        vibrato = wave(4.55+rng.uniform(-.88,.88),duration,t,rng.uniform(0,2*pi))
        wag = wave(.23+rng.uniform(0,.5),duration,t,rng.uniform(0,2*pi))
        pressure = .76+.16*wag+.034*noise(t,.4,6)
        phase = rng.random()*6+.042*vibrato*(.65+.31*wag)+.124*wag+.0016*noise(t,18,680)
        f = base + rng.normal(0,.49)
        for k in range(1,26):
            body = .48+1.35*np.exp(-((base*k-475)/105)**2)+.7*np.exp(-((base*k-1280)/260)**2)
            s += pressure*wave(f*k,duration,t,phase*k+.3*j)*body/(k**1.26)*np.exp(-k/14.)
        s += .011*noise(t,1560,4880)*pressure
    return s
def electric(duration):
    t = clock(duration)
    f = 110
    s = 0
    for j,p in enumerate([-.33,-.1,0,.135,.29]):
        drift = wave(.18+j*.14,duration,t,.79*j)*.33
        for k in [1,2,3,4,5,7,8]:
            s += wave((f+p)*k,duration,t,k*drift+j*2.9)*math.exp(-k/3.4)/k**.93
    s += 2.1*wave(f/2,duration,t,.02*wave(.13,duration,t))
    return np.tanh(.29*s)
def air(duration, sign):
    t = clock(duration)
    a = .24*noise(t,8,295)+.032*noise(t,270,730)
    for i,(f,level) in enumerate([(36.75,.52),(55,.2),(73.5,.43),(110,.33),(164.8,.088),(220,.148),(330,.07),(659,.032)]):
        for detune in [-.19,0,.21]:
            a += level * wave(f+detune+sign*i*.019,duration,t,1.4*i+sign) * (.6+.27*wave(.085*i+.13,duration,t))
    return a
def struck(duration, f, decay, partials, hiss):
    t = clock(duration)
    a = 0
    for i,o in enumerate(partials):
        a += np.sin(2*pi*t*f*o+.026*i)*(1/(i+1)**1.29)*np.exp(-t*decay*(1+.13*i))
    a += hiss*noise(t,375,4050)*np.exp(-t*92)
    return a*(1-np.exp(-t*(260 if decay>8 else 11)))*np.minimum(1,(duration-t)*12)
store(electric(8))
store(strings(8,146.875))
store(air(12,-1))
store(air(12,1))
store(struck(6,440,.85,[1,2.005,3.017,4.06,5.21,8.27],.0003))
store(struck(.75,395,14.,[1,1.995,3.17,6.3],.12))
store(struck(.25,1440,49.,[1,2.17,2.67,3.32,5.01],.32))
out=Path(__file__).resolve().parents[1]/'assets'/'instrument.pcm'
out.write_bytes(np.concatenate(bank).tobytes())
print(out.name, out.stat().st_size, 'bytes')
