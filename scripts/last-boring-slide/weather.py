"""Render thirty thousand key strikes dissolving into a rainstorm. No recordings."""
from pathlib import Path
import subprocess
import numpy as np
from scipy.signal import butter, sosfilt

RATE = 44100
rng = np.random.default_rng(723)
audio = np.zeros((27*RATE, 2))
time = np.arange(len(audio))/RATE
phase = np.arange(round(.076*RATE))/RATE


def band(t, low, high):
    filt = butter(3, (low, high), 'bandpass', output='sos', fs=RATE)
    y = sosfilt(filt, rng.standard_normal(t.shape))
    return y / np.std(y)


def voice():
    """The resonances of a keycap and the resonances of a moving air bubble."""
    t = phase
    pitch = rng.uniform(570, 970)
    tap = band(t, 950, 7800)*np.exp(-300*t)
    tap += .75*np.sin(6.283*pitch*t)*np.exp(-128*t)
    tap += np.roll(tap, round(rng.uniform(.013, .029)*RATE))*.43
    tap += .28*np.sin(6.283*pitch*.49*t)*np.exp(-70*t)
    freq = rng.uniform(500, 3260)
    drop = np.sin(6.283*freq*t*(1+6*t))*np.exp(-246*t)
    drop += band(t, 520, 8200)*np.exp(-140*t)*.97
    drop *= 1-np.exp(-1240*t)
    return tap, drop


voices = [voice() for _ in range(49)]
# Integrate an accelerating rate so that exactly 30,000 separate contacts are mixed.
rate = np.interp(time, [0, 3, 6, 9, 11, 14, 17, 20, 24, 27],
                 [4, 10, 38, 132, 960, 3400, 3600, 680, 20, 0])
cdf = np.cumsum(rate)
starts = np.searchsorted(cdf, (np.arange(30000)+rng.random(30000))*cdf[-1]/30000)
for start in starts:
    t = start/RATE
    amp = rng.uniform(.5, 1.4)*min(1, (16/(1+rate[start]))**.36)
    amp *= min(1, max(0, 25-t)/5)
    stereo = rng.uniform(-.94, .94)
    tap, drop = voices[rng.integers(0, len(voices))]
    wet = np.clip((t-8)/6+rng.uniform(-.21,.21), 0, 1)
    event = amp*(tap*(1-wet) + drop*wet)
    n = min(len(event), len(audio)-start)
    audio[start:start+n,0] += np.sqrt(1-stereo)*event[:n]
    audio[start:start+n,1] += np.sqrt(1+stereo)*event[:n]

# Broad air, glass resonance, then two distant rolls. The room muffles the street.
rise = np.interp(time, [0,8,12,16,18,22,26,27], [0,0,.28,1,.85,.24,0,0])
inside = np.clip((time-18.5)/3,0,1)
for channel in (0,1):
    x = audio[:,channel]
    x += rise*(.155*band(time, 840, 7700)+.084*band(time, 137, 620))
    for offset in [16.49, 17.26, 18.93]:
        age = np.maximum(0, time-offset-.1*channel)
        x += (.45 if offset<17 else .19)*band(time, 30, 124)*np.exp(-age)*np.minimum(1, age*14)
    x[:] += (sosfilt(butter(3,1550,fs=RATE,output='sos'),x)-x)*inside*.91
    x[:] = np.tanh(x*.85)
out = Path(__file__).resolve().parents[2]/'demos/last-boring-slide/music/weather.mp3'
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(RATE),'-ac','2','-i','-',
                '-af','loudnorm=I=-19:TP=-2:LRA=11,afade=t=out:st=24:d=2.8',
                '-ar',str(RATE),'-b:a','160k',str(out)],input=audio.astype('<f4').tobytes(),check=True)
