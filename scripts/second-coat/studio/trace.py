"""Track the pink application card in GK Motor Factors' hinge demonstration.

Pass the original 120.4 s MP4 as argv[1]. No footage is part of the project.
https://www.gkmotorfactors.com/post/hingemethod
Requires FFmpeg, numpy and scipy. The two components of each key are travel
and transverse deviation in thousandths of a stroke, not body marker data.
"""
from pathlib import Path
import json,sys,subprocess
import numpy as np
from scipy.ndimage import gaussian_filter1d

def passes(path):
    args=['ffmpeg','-loglevel','error','-ss','61','-i',str(path),'-t','7',
          '-vf','fps=60,scale=180:320,format=rgb24','-f','rawvideo','-']
    frames=np.frombuffer(subprocess.check_output(args),dtype=np.uint8).reshape(-1,320,180,3)
    r,g,b=frames.astype(np.int16).transpose(3,0,1,2)
    card=(r-g>60)&(b-g>28)&(r>128)&(r-b>20)
    # The tool is obscured by the knuckles. Use the median of visible resin.
    # Ignore the turn from one end of the sign to the other.
    start=[99,110,124,135,197,209,219]
    stop=[110,124,135,149,209,219,232]
    rows=[]
    for a,z in zip(start,stop):
        pts=np.array([np.median(np.argwhere(m),axis=0) for m in card[a:z+1]])
        assert np.isfinite(pts).all()
        pts=gaussian_filter1d(pts,1.45,axis=0,mode='nearest')
        delta=pts[-1]-pts[0]
        norm=delta@delta
        assert norm>4400
        v=pts-pts[0]
        p=np.maximum.accumulate(np.clip(v@delta/norm,0,1))
        cross=v@np.array([-delta[1],delta[0]])/norm
        keys=np.array([np.interp(np.linspace(0,1,13),np.linspace(0,1,len(p)),c) for c in [p,cross]])
        rows.append((1000*keys.T).round().astype(int).tolist())
    return rows

if __name__=='__main__':
    out=Path(__file__).resolve().parents[1]/'src'/'strokes.json'
    out.write_text('[\n'+',\n'.join(json.dumps(s,separators=(',',':')) for s in passes(sys.argv[1]))+'\n]\n',encoding='utf8',newline='\n')
