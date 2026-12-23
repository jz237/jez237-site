"""Render Tuesday, 2030. Requires numpy and ffmpeg. No network or samples."""
from pathlib import Path
import subprocess
import numpy as np

rate = 44100
out = np.zeros((rate * 101, 2), dtype=np.float32)
rng = np.random.default_rng(2030)

def note(start, pitch, duration=3.3, gain=.14, pan=0, bowed=False):
    t = np.arange(int(rate * duration)) / rate
    f = 440 * 2 ** ((pitch - 69) / 12)
    x = np.zeros_like(t)
    if bowed:
        env = (1 - np.exp(-t*1.4)) * np.clip((duration-t)/1.35, 0, 1)
        for detune in [-.0018, .0016]:
            ph = 2*np.pi*f*t*(1+detune)+.06*np.sin(23*t)
            x += np.sin(ph)+.29*np.sin(2*ph)+.11*np.sin(3*ph)
        x *= env * .52
    else:
        for n,v in enumerate([1,.35,.12,.09,.048,.013],1):
            ph = 2*np.pi*n*f*(1+.00012*n*n)*t
            x += v*(np.sin(ph)+.4*np.sin(ph*1.0017)) * np.exp(-t*(1+.35*n))
        x += .06*rng.standard_normal(len(t))*np.exp(-t*100)
        x *= (1-np.exp(-t*260))*np.clip((duration-t)/.18,0,1)
    i=int(start*rate)
    out[i:i+len(t)] += x[:,None]*gain*np.sqrt(np.array([1-pan,1+pan])*.5)

# One five-second phrase per half scene. The bass falls away at the empty landing.
plan=[(45,52,60,64),(41,48,57,60),(48,55,64,67),(43,50,59,62),
      (38,45,53,60),(41,48,57,64),(45,52,60,64),(43,50,57,62),
      (41,48,57,60),(48,55,64,67),(38,45,53,60),(41,48,57,64),(45,52,60,64)]
plan[3:3]=[(41,48,57,60),(43,50,59,62),(48,55,64,67)]
# The drop and the two figures borrow three additional measures.
plan[1:1]=[(40,47,55,62)]
plan[6:6]=[(43,50,59,62),(41,48,57,64)]
for bar,chord in enumerate(plan):
    base=bar*5+.26
    for j,key in enumerate(chord[:3]):
        note(base+j*.12,key,5.8,.055,(-1)**j*.24,True)
    for j,k in enumerate([0,1,2,3,1,3,2,1]):
        if bar>=16 and j%2: continue
        note(base+j*.625,chord[k],3,.09 if j else .16,(k-2)*.18)
    if bar in (0,4,6,8,10,12,14,16,18):
        for j,key in enumerate([69,76,71,72]):
            note(base+.42+[0,.84,1.61,3.14][j],key+(0 if bar!=18 else -12),3.3,.113,.13)
for delay,level in [(.041,.18),(.113,.14),(.235,.1),(.482,.095)]:
    d=int(delay*rate)
    out[d:] += out[:-d,::-1]*level
out /= max(.1,np.max(np.abs(out)))
path=Path(__file__).resolve().parents[2]/'demos/last-boring-slide/music/tuesday.mp3'
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(rate),'-ac','2','-i','-',
 '-af','loudnorm=I=-18:TP=-2:LRA=10,afade=t=out:st=94:d=5','-ar','44100','-b:a','160k',str(path)],input=out.tobytes(),check=True)
