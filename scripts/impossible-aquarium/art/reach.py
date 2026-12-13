"""Fit curved ways out of the den to the tucked and extended arm poses.

Run with the same environment as den.py. The browser evaluates only the
resulting small table of cubic splines. Lengths below are measured in cm.
"""
import gzip
import json
import os
from pathlib import Path
import struct
import subprocess

os.environ['OPENBLAS_NUM_THREADS'] = '1'
os.environ['MKL_NUM_THREADS'] = '1'
import numpy as np
from scipy.optimize import minimize
from scipy.spatial import cKDTree
from scipy.ndimage import map_coordinates

root = Path(__file__).resolve().parents[1]
folder = root / 'src' / 'data'
buf = gzip.decompress((folder/'den.gz').read_bytes())
nv, nf = struct.unpack_from('<II', buf)
offset = 8+10*nv+12*nf
a, b, c, pitch, *orig = struct.unpack_from('<IIIffff', buf, offset)
gap = np.frombuffer(buf, 'i1', a*b*c, offset+28).reshape((a, b, c))*.07
step, low = pitch*100, np.asarray(orig)*100
gradient = np.gradient(gap, step)
shape = np.asarray(gap.shape, 'i')-1
raw = json.loads(subprocess.check_output(
    ['node','qa/den-lab.mjs','art/arm-rest.js'],cwd=root))
body = np.array([[arm['joints'] for arm in f] for f in raw])*100
rad = np.array([[arm['radii'] for arm in f] for f in raw])*100
U, M, P, _ = body.shape
E, J = 7, 19

def weights(t, n):
    """Catmull-Rom basis shared with the real-time interpolator."""
    x = np.asarray(t)*(n-1)
    i = np.minimum(n-2, x.astype('i'))
    s = x-i
    A = np.zeros((len(x), n))
    for j,w in enumerate([-.5*s*(1.-s)**2, 1.+s*s*(1.5*s-2.5),
                          .5*s*(1.+s*(4.-3.*s)), -.5*s*s*(1.-s)]):
        A[np.arange(len(i)), np.clip(i+j-1,0,n-1)] += w
    return A
def mag(x):
    return np.sqrt((x*x).sum(-1)+1.e-12)

# Keep the crown of the web close to the sculpted attachment. Use broad
# strokes on the way out and allow tighter coils at the ends of the arms.
s = np.linspace(0.,1.,P)
t = np.linspace(0.,1.,U)
A = weights(t,E)
B = weights(s,J)
root_fade = np.clip((s-.036)/.224,0.,1.)
B *= (root_fade**2*(3.-2.*root_fade))[:,None]
def lift(w):
    k = w.reshape(E,-1)
    c = (A@k).reshape(U,M,J,3).transpose(0,1,3,2)
    return (c@B.T).transpose(0,1,3,2)
def lower(w):
    k = (w.transpose(0,1,3,2)@B).transpose(0,1,3,2).reshape(U,-1)
    return (A.T@k).ravel()

segment = mag(np.diff(body,axis=2))
length = segment.sum(2)
mean = ((1-t[:,None])*length[0]+t[:,None]*length[-1])/(P-1)
ref = mean[:,:,None]
# Sample the proximal and distal portions of a curve against each other.
# A collision test using arc length omits neighbouring sections of tissue.
def pairs():
    x = np.arange(0,P,3)
    i,j=np.triu_indices(len(x),2)
    al = (x[j]-x[i])[None,None,:]*ref
    select = al>1.931*(rad[:,:,x[i]]+rad[:,:,x[j]])
    e,m,k = np.nonzero(select)
    left = (e*M+m)*P+x[i[k]]
    right = (e*M+m)*P+x[j[k]]
    size = rad.reshape(-1)
    limit = (size[left]+size[right])*1.18+.47+.47*(x[j[k]]/(P-1))**8
    return left,right,limit

first,last,target = pairs()
# Separation between arms. Work on a coarser grid than for the tight bend
# of a single arm. Each posture is assigned its own slice of 3D space.
ids = np.arange(U*M*P).reshape(U,M,P)[:,:,::5].ravel()
pad = (ids//(P*M)*168)[:,None]*np.array([1.,0.,0.])
def neighbours(points):
    centre=points[ids]+pad
    a,b=cKDTree(centre).query_pairs(12.3,output_type='ndarray').T
    l,r=ids[a],ids[b]
    pick = (l//P!=r//P)&((l%P+r%P)>.43*P)
    l,r=l[pick],r[pick]
    size=rad.ravel()
    return l,r,(size[l]+size[r])*1.091+.41

progress=0
def energy(z):
    global progress
    progress+=1
    delta = lift(z)
    p = body+delta
    # Stay near the original holds. Extra tension at the start and finish
    # lets the tip lift and unroll while passing from one to the other.
    bias = (.011+.061*(np.abs(2*t-1)**6))[:,None,None,None]
    g = np.ascontiguousarray(delta*bias)
    cost = (g*delta).sum() + .006*(z*z).sum()
    # Distance between successive sections and resistance to a sharp fold.
    diff = np.diff(p,axis=2)
    width = mag(diff)
    short = np.minimum(0.,width-.808*ref)
    long = np.maximum(0.,width-1.173*ref)
    pull = width-ref
    cost += (7*pull**2+314*short**2+31*long**2).sum()
    F = diff*((7*pull+314*short+31*long)/width)[...,None]
    g[:,:,:-1] -= F
    g[:,:,1:] += F
    bend = np.diff(diff,axis=2)
    w = (12+32*(1.-s[1:-1]))[None,None,:,None]
    H = bend*w
    cost += (bend*H).sum()
    g[:,:,:-2] += H
    g[:,:,1:-1] -= 2*H
    g[:,:,2:] += H
    # A small temporal bending energy keeps the tips turning continuously.
    H = np.diff(delta, n=2, axis=0)
    cost += 2.7*(H*H).sum()
    g[:-2] += 2.7*H
    g[1:-1] -= 5.4*H
    g[2:] += 2.7*H
    point = p.reshape(-1,3)
    grad = g.reshape(-1,3)
    # The original holds include downward pressure on the sloping shelf.
    # Aim for light contact. Small residuals are resolved during animation.
    ijk = ((point-low)/step).T
    depth = map_coordinates(gap,ijk,order=1,cval=8.4)
    radius = rad.reshape(-1)
    hit = depth < radius+.24
    u = ijk[:,hit]
    sign = (depth-radius-.24)[hit]
    marks = np.stack([map_coordinates(j,u,order=1,cval=.0) for j in gradient],axis=1)
    cost += 7.91*(sign**2).sum()
    grad[hit] += 7.91*marks*sign[:,None]
    for l,r,d,k in [(first,last,target,24.73), (*neighbours(point),17.33)]:
        span = point[l]-point[r]
        distance = mag(span)
        take = distance<d
        residual = distance[take]-d[take]
        cost += k*(residual**2).sum()
        D = span[take]*(k*residual/distance[take])[:,None]
        np.add.at(grad,l[take],D)
        np.add.at(grad,r[take],-D)
    return .5*cost,lower(g)+.006*z

def run():
    init = np.zeros((E,M,J,3))
    fit = minimize(energy,init.ravel(),method='L-BFGS-B',jac=True,
        options={'maxiter':386,'maxcor':19,'ftol':1.e-10})
    print(fit.message,fit.nit,fit.fun,'samples',progress,flush=True)
    tab = np.rint(fit.x.reshape(E,M,J,3)*100).astype('i')
    data = (folder/'grasp.json')
    data.write_text(json.dumps(tab.tolist(),separators=(',',':'))+'\n')
if __name__=='__main__':
    run()
