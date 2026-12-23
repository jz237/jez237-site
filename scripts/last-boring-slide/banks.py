"""Synthesize two isolated, loopable stereo perspectives on Mara's landing.
Uses NumPy, SciPy and ffmpeg. No recordings, speech, services or samples.
"""
from pathlib import Path
import subprocess

import numpy as np
from scipy.signal import butter, sosfilt

rate = 44100
seconds = 24
n = seconds * rate
t = np.arange(n) / rate
tau = np.pi * 2
rng = np.random.default_rng(20302050)
dest = Path(__file__).resolve().parents[2] / 'demos/last-boring-slide/music'
mill = np.zeros((n, 2))
shore = np.zeros_like(mill)


def bed(length, low, high):
    # Warm up the filter then crossfade the seam in broad-band texture.
    count = length + int(.4 * rate)
    noise = rng.standard_normal(count)
    f = butter(3, [low, high], 'bandpass', output='sos', fs=rate)
    wave = sosfilt(f, noise)
    cross = count - length
    blend = np.linspace(0, np.pi / 2, cross)
    wave[:cross] = wave[:cross]*np.sin(blend) + wave[length:]*np.cos(blend)
    return wave[:length] / np.std(wave[:length])


def sound(bus, start, audio, pan=0.0):
    # Wrap any ringing tails back to the beginning.
    start = int(start * rate) % n
    wave = audio[:, None] * np.sqrt(.5*np.array([1-pan, 1+pan]))
    m = min(len(wave), n - start)
    bus[start:start + m] += wave[:m]
    if m < len(wave):
        bus[:len(wave)-m] += wave[m:]


def local(duration):
    return np.arange(round(duration*rate))/rate


for channel in range(2):
    phase = .54*channel
    # Turbine, generator, gear chatter, pressure valves.
    w = mill[:, channel]
    w += .135*bed(n, 56, 158) + .041*bed(n, 220, 1450)
    w += (.11+.035*np.cos(t*tau/3)) * np.sin(t*tau*54 + .12*np.sin(t*tau*.75)+phase)
    w += .046*np.cos(t*tau*112+2*np.sin(t*tau/8)+phase)
    w += .029*bed(n, 3100, 6200)*(.5+.45*np.sin(t*tau*8+phase))
    stream = shore[:, channel]
    # Fast water over stones, leaf rustle and long gusts through the canopy.
    gust = .53+.19*np.sin(t*tau/6+phase)+.24*np.cos(t*tau/8+1.64)
    stream += (.135+.096*gust)*bed(n, 170, 1270)
    stream += (.032+.083*gust**2)*bed(n, 2400, 7900)
    stream += .142*bed(n, 83, 214)*gust

for j in range(24):
    beat = j + .12
    k = local(1.9)
    # A short, heavy impact followed by modes of a struck steel sheet.
    strike = .8*np.sin(tau*(47*k+1.83*(1-np.exp(-k*29))))*np.exp(-k*11)
    strike += .52*bed(len(k), 291, 6300)*np.exp(-k*79)
    for i, f in enumerate((324.1, 516, 917.4, 1551.4, 2313, 4034.3)):
        strike += .227*np.cos(tau*f*k)*np.exp(-k*(2.92+.65*i))
    strike *= np.minimum(1,k*1800)
    sound(mill, beat, strike, -.42)
    sound(mill, beat+.394, .51*strike[::2], .64)
    if j % 3 == 1:
        air = bed(len(k), 724, 4600)*np.minimum(k*18, 1)*np.exp(-3.3*k)
        sound(mill, beat+.49, .26*air, .33)
for j in range(255):
    k = local(.15)
    f = rng.uniform(600, 2540)
    bubble = np.sin(tau*f*k*(1+1.9*k))*np.exp(-k*81)
    sound(shore, rng.uniform(0, seconds), bubble*rng.uniform(.036,.14), rng.uniform(-.9,.9))

for start,pan in [(1.2,.65),(4.7,-.32),(9.22,.33),(13.1,-.5),(17.6,.72),(21.4,.08)]:
    # Three short, curved chirps, with a different pitch on each branch.
    pitch = rng.uniform(1930, 3110)
    for i in range(rng.integers(2,5)):
        k = local(rng.uniform(.083,.204))
        f = pitch*(1+.14*i+.11*np.sin(tau*k*6)+.036*np.cos(tau*k*19))
        phase = tau*np.cumsum(f)/rate
        call = (np.sin(phase)+.14*np.sin(2*phase))*np.maximum(0,np.sin(np.pi*k/k[-1]))**1.6
        sound(shore, start+i*.235, .157*call, pan)

for start,pan in [(3.2,.8),(11.5,-.62),(19.73,.17)]:
    k=local(2.8)
    for j in range(2):
        bell=sum(amp*np.sin(tau*hz*k)*np.exp(-k*decay) for hz,amp,decay in
            [(1491,.32,2.65),(1512,.17,3.4),(2873,.28,3.3),(4150,.14,6),(6140,.092,15)])
        sound(shore,start+j*.178,bell*np.minimum(1,k*731)*(1-.32*j),pan-j*.16)

for name,track in [('foundry',mill),('riverbank',shore)]:
    for delay,gain in [(.052,.105),(.133,.08),(.252,.059)]:
        track += np.roll(track[:,::-1],round(delay*rate),axis=0)*gain
    if not np.isfinite(track).all():
        raise ValueError('Non-finite samples for '+name)
        track /= max(.01,np.max(np.abs(track)))
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(rate),'-ac','2',
        '-i','-','-af','loudnorm=I=-18:TP=-2:LRA=8','-ar',str(rate),'-b:a','160k',
        str(dest / (name+'.mp3'))],input=track.astype('<f4').tobytes(),check=True)
