"""Find visually similar passages in our film. The source is the RGB
thumbnail stream from ffmpeg at two samples per second, 88 x 50.
Scores flag shots to review. A high score can mean two views of open
water or the same animal from different angles, so examine both reels.
"""
import hashlib
import json
import sys
from pathlib import Path
import numpy as np

def norm(a):
    a=a.reshape(len(a),-1).astype('f')
    return a / np.maximum(np.linalg.norm(a,axis=1,keepdims=True),.001)

def correlations(pix):
    n=len(pix)
    im=pix.reshape(n,25,2,44,2,3).mean(axis=(2,4),dtype='f')
    grey=im[...,0]*.226+im[...,1]*.556+im[...,2]*.218
    mu=grey.mean(axis=(1,2),keepdims=True)
    rgb=im[:,:24].reshape(n,6,4,11,4,3).mean(axis=(2,4))
    edge=grey[:,1:,1:]-grey[:,:-1,:-1]
    edge2=grey[:,1:,:-1]-grey[:,:-1,1:]
    desc=np.column_stack([norm(grey-mu)*.59,norm(rgb-rgb.mean((1,2,3),keepdims=True))*.42,
        norm(edge)*.32,norm(edge2)*.32,norm(rgb)*.441])
    desc=norm(desc)
    return desc @ desc.T

def top(score,window,reverse,gap):
    n=len(score)-window+1
    accum=np.zeros((n,n),dtype='f')
    for k in range(window):
        j=(window-1-k) if reverse else k
        accum+=score[k:k+n,j:j+n]
    accum/=window
    accum[np.tril_indices(n,gap*2-1)]=-3
    peaks=[]
    for i in range(36):
        a,b=np.unravel_index(accum.argmax(),accum.shape)
        peaks.append([float(a/2),float(b/2),round(float(accum[a,b]),5)])
        # Suppress nearby starting points from the same take.
        accum[max(0,a-26):a+27,max(0,b-26):b+27]=-3
    return peaks

def report(src):
    x=np.fromfile(src,dtype='uint8').reshape(-1,50,88,3)
    digest={hashlib.sha256(f).hexdigest() for f in x}
    score=correlations(x)
    out={'samples':len(x),'distinct':len(digest),'width':88,'height':50,'fps':2}
    for w in [10,20]:
        for reverse in [False,True]:
            key=('reverse' if reverse else 'forward')+str(w//2)
            out[key]=top(score,w,reverse,22)
    out['separated']=top(score,10,False,87)
    # Slow or stationary segments are inspected apart from duplicated takes.
    low=[float(score.diagonal(10)[j]) for j in range(len(x)-10)]
    choices=[]
    for j in np.argsort(low)[::-1]:
        if all(abs(j*.5-t)>11 for t,_ in choices):choices.append((float(j*.5),round(low[j],5)))
        if len(choices)>=30:break
    out['still']=choices
    Path(src).with_suffix('.json').write_text(json.dumps(out,indent=2))
    print(src,len(x),len(digest),out['forward5'][:4])
if __name__=='__main__':report(sys.argv[1])
