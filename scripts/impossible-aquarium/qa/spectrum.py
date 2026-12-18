import sys,pathlib
import numpy as np
from scipy.signal import welch
from scipy.io import wavfile
root=pathlib.Path(sys.argv[1])
print('Sample dBFS, by band in Hz')
print(' t <40  40..120 120..260 260..510 510..1000 1000..3000 3000..7500 >7500')
for f in sorted(root.glob('cue-*.wav'), key=lambda f:int(f.stem[4:])):
    sr,s=wavfile.read(f); x=s.astype('float64')/32768
    freqs,psd=welch(x,fs=sr,nperseg=16384,axis=0)
    bands=[0,40,120,260,510,1000,3000,7500,sr/2]
    p=[np.mean(np.sum(psd[(freqs>=lo)&(freqs<hi)],axis=0))*(freqs[1]-freqs[0]) for lo,hi in zip(bands,bands[1:])]
    print('%3s '%f.stem[4:]+('  '.join('%6.2f'%j for j in 10*np.log10(np.array(p)+1e-16))))
