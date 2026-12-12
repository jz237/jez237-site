r"""Sculpt the two bommies as one signed field, then cut their swim-throughs.
    front elevation                           plan   (rear is up)
      table                                       *    ^ *
         /\__        |fan|                      _ /    |  \
     ___/  \__        __                       /   __  .  / |
    /   __    |     __||__                   |   (_)  |   /
   /|  /  \   |     \__   \                    \/      __ /
    |  |   \  \       /   |                      \ _  |
  __/  /   /  \_____/   \_\                        channel

Field axes are world XYZ metres. The two islands have unequal ridgelines.
The channel meanders behind both pillars. Slots and grazing scars occur
at three length scales. Ambient occlusion is integrated out to 72 cm.
"""
from pathlib import Path
import gzip,struct
import numpy as np
from scipy import ndimage as ndi
from skimage.measure import marching_cubes
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
import subprocess
from math import cos,sin
out=Path(__file__).resolve().parents[1]/'src'/'data'
out.mkdir(parents=True,exist_ok=True)
rng=np.random.default_rng(4273)
minp=np.array([-5,-5,-4.5],dtype='f')
# Extend the vertical field beyond the uppermost ledges. Tile the original
# erosion across the extra rows to preserve the authored crevices below them.
size=np.array([10,6,9],dtype='f')
d=.04
base_shape=(size/d).round().astype(int)+1
extension=32
shape=tuple(base_shape+np.array([0,extension,0]))
print('Rock field',shape,flush=True)
X,Y,Z=np.ogrid[tuple(slice(0,i) for i in shape)]
X=(X*d+minp[0]).astype('f')
Y=(Y*d+minp[1]).astype('f')
Z=(Z*d+minp[2]).astype('f')
def noise(m):
    n=(np.ceil(size/m).astype(int)+1)
    a=rng.standard_normal(tuple(n),dtype='f')
    tile=ndi.zoom(a,base_shape/n,order=1)
    return np.pad(tile,((0,0),(0,extension),(0,0)),mode='reflect')
def shift(x,y,z,rx,rz,ry):
    u=x*cos(ry)-z*sin(ry)
    w=x*sin(ry)+z*cos(ry)
    v=y*cos(rx)+w*sin(rx)
    w=w*cos(rx)-y*sin(rx)
    return u*cos(rz)-v*sin(rz),v*cos(rz)+u*sin(rz),w
# Shared low frequency domain warp, then broken laminae.
ax=noise([.61,.42,.63])
az=noise([.65,.43,.63])
ay=noise([.94,.58,.95])
a=X+.124*ax
b=Y+.118*ay+.047*ax
c=Z+.123*az
field=np.full(shape,10.,dtype='f')
def cut(loc,dims,rot=(0,0,0),out=False,k=.115):
    global field
    x,y,z=loc
    w,h,l=dims
    # Restrict each brush to the neighbourhood of its support.
    r=max(dims)+.68
    lo=np.maximum(0,((np.array(loc)-r-minp)/d).astype(int))
    hi=np.minimum(shape,((np.array(loc)+r-minp)/d).astype(int)+1)
    q=tuple(slice(i,j) for i,j in zip(lo,hi))
    p=field[q]
    u,v,m=shift(a[q]-x,b[q]-y,c[q]-z,*rot)
    u=np.abs(u)-w
    v=np.abs(v)-h
    m=np.abs(m)-l
    bevel=.24*min(dims)
    dist=np.maximum(np.maximum(u,v),m)
    # Crystalline bevels. Deliberately planar, with irregular clipped corners.
    dist=np.maximum(dist,.67*(u+v+bevel))
    dist=np.maximum(dist,.69*(m+u+bevel))
    dist=np.maximum(dist,.69*(v+m+bevel))
    dist=np.maximum(dist,.57*(u+v+m+2.3*bevel))
    p0=-p if out else p
    union=np.minimum(dist,p0)-np.maximum(k-np.abs(dist-p0),0)**2/(4*k)
    field[q]=-union if out else union
# West. Arch, forked crown, exposed ledges and a sloping reef flat.
cut((-3.08,-2.25,-.33),(.84,1.85,1.07),(.21,.093,-.23))
cut((-2.63,-.71,-.35),(.71,1.56,.68),(-.04,.27,.35))
cut((-3.15,.239,-.76),(.48,.94,.57),(-.28,.36,.33))
cut((-2.74,.872,-.82),(.614,.264,.392),(.14,-.44,.04))
cut((-2.24,-.73,-.35),(1.49,.42,.83),(.014,-.16,-.064))
cut((-1.86,-.42,-.61),(.77,.38,.77),(.03,.045,.28))
cut((-1.13,-.967,-.22),(.66,.51,.49),(-.14,-.23,-.3))
cut((-.88,-2.4,-.21),(.398,1.29,.63),(.193,-.19,-.33))
cut((-.82,-3.4,.18),(.47,.84,.64),(.09,.08,.42))
cut((-1.08,-3.41,-1.05),(.57,.73,1.1),(-.26,-.13,.12))
cut((-1.34,-3.82,1.12),(.62,.7,.94),(.23,-.05,.49))
cut((-3.29,-2.96,1.04),(.712,1.16,.887),(.17,-.16,.08))
cut((-2.8,-2.73,1.85),(.73,.68,.902),(-.29,.15,-.16))
cut((-2.16,-3.49,2.47),(.75,.73,.67),(.34,.1,-.06))
cut((-3.46,-1.51,.65),(.82,.24,.97),(.09,.11,-.37))
cut((-2.11,-3.76,-1.82),(.89,.58,.68),(.08,.4,-.23))
cut((-2.6,-2.033,-1.97),(.754,1.68,.8),(-.22,.21,-.29))
cut((-2.72,-1.14,-2.27),(.72,.365,.81),(.07,.2,-.23))
cut((-2.26,-.473,-1.68),(.57,.49,.39),(.06,.19,-.11))
cut((-1.83,-2.84,-2.71),(.87,.77,.54),(.28,.06,-.65))
cut((-1.89,-2.15,-2.94),(.57,.19,.69),(-.1,.14,-.49))
# East. Cantilevered cleaning station below paired terraces.
cut((2.66,-2.78,.28),(.913,1.46,1.24),(.23,.12,.20))
cut((2.04,-1.97,.62),(1.025,.26,.806),(-.08,.11,-.32))
cut((1.45,-2.018,1.11),(.584,.158,.48),(-.06,-.11,.2))
cut((2.77,-1.27,-.45),(.827,.495,.85),(.045,-.18,-.21))
cut((3.35,-2.44,-.74),(.73,.905,.84),(-.07,.14,-.2))
cut((3.705,-2.93,-.21),(.64,.504,.78),(.023,.09,-.07))
cut((1.86,-3.48,.84),(.683,.647,.791),(.05,-.21,.18))
cut((1.83,-3.66,1.82),(.72,.612,.76),(.22,.1,.09))
cut((2.67,-3.38,2.21),(.655,.76,.79),(.29,.06,-.33))
cut((3.42,-3.03,1.3),(.68,.494,.87),(.23,.1,.13))
cut((2.81,-3.22,-2.075),(.65,.89,.68),(-.29,.18,.37))
cut((1.59,-2.1,-2.22),(.53,1.776,.64),(-.09,.11,-.32))
cut((1.88,-.819,-2.012),(.383,.56,.599),(-.25,.243,.62))
cut((2.31,-1.779,-1.56),(.779,.369,.73),(-.07,-.24,-.23))
cut((.853,-2.64,-2.81),(.522,1.329,.5),(.067,.22,-.3))
cut((.928,-2.352,-2.81),(.6,.46,.851),(.17,.01,-.2))
cut((.861,-3.59,-2.01),(.586,.752,.785),(.04,.13,.37))
# Open both ends of the arch, then notch a low grotto on the other side.
cut((-2.10,-2.365,-.34),(.845,1.017,3.73),(-.072,.04,.046),True,.17)
cut((-2.11,-1.674,-.52),(.64,.494,2.56),(.004,.055,.029),True,.116)
cut((2.367,-2.655,-.622),(.497,.438,1.609),(-.09,-.016,.521),True,.24)
cut((1.311,-2.584,1.22),(.678,.303,.819),(.0,.029,.17),True,.105)
cut((-2.841,-2.585,2.088),(.391,.188,.467),(.28,.1,-.29),True,.085)
cut((-1.769,-.806,.41),(.48,.073,.322),(.0,.09,.1),True,.087)
# Thin intersecting fault lines and a few outcrops.
for row in [(-3.45,-1.372,-.43),(-2.66,-.82,-1.76),(-2.73,-1.10,.13),(-.661,-1.181,-.16),(2.59,-1.49,.4),(1.931,-1.805,-2.17),(2.985,-2.282,1.08),(3.475,-2.09,-.37),(-2.94,-2.11,1.96),(-1.538,-3.04,.894)]:
    for i in range(3):
        cut(np.array(row)+rng.uniform(-.18,.18,3),(.602,rng.uniform(.038,.082),.333),tuple(rng.uniform(-.24,.24,3)),i!=0,.071)
print('Cutting cavities',flush=True)
del ax,az,ay,a,b,c
field+=.052*noise([.242,.157,.246])+.041*noise([.133,.078,.139])
field+=.019*noise([.074,.053,.074])+.012*noise([.051,.048,.051])
# Eroded shelves and small borings, concentrated on the outer 16 cm.
s=noise([.134,.117,.123])
t=noise([.077,.082,.078])
field+=.073*np.maximum(0,s-.64)**1.67+.043*np.maximum(0,t-.67)**1.36
field=np.maximum(field,(np.sqrt(X*X+Y*Y+Z*Z)-5.745)*.72)
field=np.maximum(field,-4.46-Y)
# Keep only connected limestone. Loose grains belong on sand.
labels,n=ndi.label(field<0)
regions=np.bincount(labels.flatten())
keep=np.where(regions>5400)[0];keep=keep[keep!=0]
field[(labels!=0)&~np.isin(labels,keep)]=.025
del labels,s,t
field=ndi.gaussian_filter(field,.45)
occ=(field<0).astype('f')
print('Connected components',regions[keep])
for axis in range(3):
    assert np.min(field.take([0,-1],axis=axis))>0, "Field edge clips the limestone"
verts,faces,norm,_=marching_cubes(field,level=0,allow_degenerate=False)
print('High resolution triangles',len(faces),flush=True)
# Closed, reduced mesh for display, source field for the baked normals.
source=struct.pack('<II',len(verts),148000)+verts.astype('<f4').tobytes()+faces.astype('<u4').tobytes()
compacted=subprocess.check_output(['node',str(Path(__file__).with_name('reduce.mjs'))],input=source)
used,new=np.unique(np.frombuffer(compacted,dtype='<u4'),return_inverse=True)
V=verts[used]
F=new.reshape((-1,3))
# Smoothing can seal a pocket or isolate a flake at a thin neck.
# Keep the two actual exterior meshes after all topology changes.
links=coo_matrix((np.ones(3*len(F)),(F.ravel(),np.roll(F,-1,1).ravel())),shape=(len(V),len(V)))
_,which=connected_components(links,directed=False,return_labels=True)
keep=np.bincount(which)[which]>5400
assert len(np.unique(which[keep]))==2
anchors=V
V=V[keep]
F=(np.cumsum(keep)-1)[F[keep[F[:,0]]]]
# Confirm that decimation has not opened the crown or left a crack.
edges=np.sort(np.concatenate([F[:,[j,(j+1)%3]] for j in range(3)]),axis=1)
_,counts=np.unique(edges,axis=0,return_counts=True)
print('Open edges',np.sum(counts==1),'forked edges',np.sum(counts>2))
assert np.all(counts==2), 'Mesh includes missing or shared faces'
xyz=V.T
gradient=np.array([ndi.map_coordinates(a,xyz,order=1,mode='nearest') for a in np.gradient(field)])
gradient/=np.maximum(.000001,np.linalg.norm(gradient,axis=0))
density=[]
for blur in [1.5,4.1,10.,18.]:
    density.append(ndi.map_coordinates(ndi.gaussian_filter(occ,blur),xyz+gradient*(blur*.94),order=1,mode='nearest'))
ao=np.clip(1.32-.62*density[0]-.69*density[1]-.61*density[2]-.68*density[3],.095,1.)
p=V*d+minp
print('AO quantiles',np.quantile(ao,[0,.1,.5,.9,1]),flush=True)
# A marching-cubes vertex lies on a lattice edge. Two different edges
# near a corner must not round to the same coordinate in the packed file.
packed=np.rint(p*5200.).astype(np.int32)
delta=V-np.rint(V)
corner=np.all(packed==np.rint((np.rint(V)*d+minp)*5200.),axis=1)
ids=np.flatnonzero(corner)
axis=np.argmax(abs(delta[ids]),axis=1)
packed[ids,axis]+=np.sign(delta[ids,axis]).astype(np.int32)
print('Vertices close to a corner',len(ids),'repeated',len(packed)-len(np.unique(packed,axis=0)),flush=True)
a=packed[F[:,1]]-packed[F[:,0]]
b=packed[F[:,2]]-packed[F[:,0]]
collapsed=np.all(np.cross(a,b)==0,axis=1)
print('Degenerate faces in final coordinates',np.sum(collapsed))
assert not collapsed.any()
assert len(np.unique(packed,axis=0))==len(V)
# Triangles store signed deltas, normals octahedrally encoded in two bytes.
n=gradient.T
octa=n[:,:2]/np.sum(abs(n),axis=1)[:,None]
octa[n[:,2]<0]=(1-np.abs(octa[n[:,2]<0,::-1]))*np.sign(octa[n[:,2]<0])
dv=F.flatten().astype(np.int32)
diff=np.diff(dv,prepend=0).astype('<i4')
bytes0=struct.pack('<II',len(p),len(F))+packed.T.astype('<i2').tobytes()+np.round(octa.T*127).astype('i1').tobytes()+np.round(ao*255).astype('u1').tobytes()+diff.view(np.uint8).reshape((-1,4)).T.tobytes()
# Recheck the field after smoothing, too. Omit sealed air pockets and
# loose chips from navigation as well as from the surface triangles.
islands,number=ndi.label(occ)
retained=np.argsort(np.bincount(islands.ravel())[1:])[-2:]+1
occ=ndi.binary_fill_holes(np.isin(islands,retained)).astype('f')
# Medium resolution distance field retained for navigation and swimming.
signed=(ndi.distance_transform_edt(1-occ)-ndi.distance_transform_edt(occ))*d
sdf=np.round(signed[::3,::3,::3]*100).clip(-127,127).astype('i1')
bytes0+=struct.pack('<III',*sdf.shape)+sdf.tobytes()
# Sample the same succession of settlement sites even after cleaning the
# shell. A seed cast above a removed fleck settles on the nearest wall.
missing=np.flatnonzero(~keep)
_,replacement=cKDTree(V).query(anchors[missing])
slots=np.column_stack([missing,replacement])
bytes0+=struct.pack('<I',len(slots))+slots.astype('<u4').tobytes()
(out/'stone.gz').write_bytes(gzip.compress(bytes0,compresslevel=9,mtime=0))
print('Vertices',len(p),'triangles',len(F),'compressed bytes',(out/'stone.gz').stat().st_size)
