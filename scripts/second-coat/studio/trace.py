"""Extract poses for the seven passes from CMU 13_20 (120 Hz).
Run python trace.py path/to/13_20.c3d with c3d 0.6, NumPy and SciPy.
Source https://mocap.cs.cmu.edu/subjects/13/13_20.c3d
"""
from pathlib import Path
import json,sys
import c3d
import numpy as np
from scipy.ndimage import gaussian_filter1d

class Optical(c3d.Reader):
    def _check_metadata(self):
        # The old Vicon file has unused analog rate metadata and zero analog
        # channels. Only the optical points are read. Check their header below.
        if self.analog_used or self.point_rate != 120 or self._header.analog_count:
            raise ValueError("Expecting optical points at 120 Hz")

def read(path):
    with open(path,'rb') as file:
        reader=Optical(file)
        labels=[k.strip().split(':')[-1] for k in reader.point_labels[:42]]
        values=np.stack([p[:42,:4] for _,p,_ in reader.read_frames()])
        assert values.shape==(5719,42,4)
        d={}
        for name in ['RFIN','RSHO','RELB','LWRA','RWRA','RWRB','LSHO','RFWT','LFWT']:
            a=values[:,labels.index(name)]
            good=(a[:,3]>=0)&(a[:,:3]!=0).any(axis=1)
            t=np.arange(len(a))
            d[name]=gaussian_filter1d(np.array([np.interp(t,t[good],a[good,i]) for i in range(3)]).T,4,axis=0)
        return d

def normalize(v):
    return v/np.linalg.norm(v,axis=1,keepdims=True).clip(min=.01)

def reduce(data):
    # Coordinate system faces the work. Positive x points to the worker's left.
    wrist=(data['RWRA']+data['RWRB'])*.5
    shoulder=data['RSHO']
    up=np.zeros_like(wrist)
    up[:,2]=1
    lateral=data['LSHO']-shoulder
    z=normalize(np.cross(lateral,up))
    x=np.cross(up,z)
    reach=normalize(wrist-shoulder)
    arm=data['RELB']-shoulder
    swing=normalize(arm-reach*np.sum(arm*reach,axis=1,keepdims=True))
    axes=np.array([np.sum(swing*d,axis=1) for d in [x,up,z]]).T
    waist=(data['RFWT']+data['LFWT'])*.5
    hip=waist[:,2]
    lift=shoulder[:,2]-data['LSHO'][:,2]
    advance=np.sum((shoulder-waist)*z,axis=1)
    slide=waist[:,1]-gaussian_filter1d(waist[:,1],50)
    cuts=[1260,1317,1371,1441,1503,1572,1630,1680]
    window=slice(cuts[0],cuts[-1])
    samples=[]
    for a,b in zip(cuts,cuts[1:]):
        t=np.linspace(a,b,13)
        def sample(y):
            return np.interp(t,np.arange(len(y)),y)
        def centered(y):
            return sample(y)-np.mean(y[window])
        f=sample(data['RFIN'][:,2])
        p=np.maximum.accumulate((f-f[0])/(f[-1]-f[0])).clip(0,1)
        table=[p*1000,centered(lift),centered(advance),centered(hip),centered(slide)]
        table+=[sample(c)*1000 for c in axes.T]
        samples.append(np.stack(table,axis=1).round().astype(int).tolist())
    return samples

if __name__=='__main__':
    result=reduce(read(sys.argv[1]))
    target=Path(__file__).resolve().parents[1]/'src'/'strokes.json'
    target.write_text('[\n'+',\n'.join(json.dumps(row,separators=(',',':')) for row in result)+'\n]\n',encoding='utf-8',newline='\n')
