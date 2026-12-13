import json,numpy as np,sys
from scipy.spatial.transform import Rotation as R
from pathlib import Path
import os
os.chdir(Path(__file__).parent)
source=Path(os.environ.get('VALE_CLOSET','../assets/people'))
def unit(x):return x/np.maximum(1e-9,np.linalg.norm(x,axis=-1,keepdims=True))
def basis(z,y):
 z=unit(z);x=unit(np.cross(y,z));y=np.cross(z,x)
 return np.stack([x,y,z])
def mesh(role,glove=False):
 g=json.loads((source/(role+'.gltf')).read_text());data=(source/(role+'.bin')).read_bytes()
 def read(i):
  v=g['accessors'][i];head=g['bufferViews'][v['bufferView']]
  dtype={5126:'f',5121:'B',5123:'H'}[v['componentType']]
  return np.frombuffer(data[head['byteOffset']:head['byteOffset']+head['byteLength']],dtype=dtype).reshape(v['count'],-1)
 a=g['meshes'][-1 if glove else 0]['primitives'][0]
 x,j,w=[read(a['attributes'][k]) for k in ['POSITION','JOINTS_0','WEIGHTS_0']]
 r=-read(g['skins'][0]['inverseBindMatrices'])[:,12:15]
 bones=g['nodes'][1:56]
 ix={n['name']:i for i,n in enumerate(bones)}
 o=r[ix['hand_r']];b=basis(r[ix['middle_01_r']]-o,r[ix['index_01_r']]-r[ix['pinky_01_r']])
 coord=lambda v:((np.asarray(v)-o)@b.T)*1000
 fingers=['index','middle','ring','pinky','thumb']
 chain=[[ix[k+'_0'+str(i+1)+'_r'] for i in range(3)] for k in fingers]
 keys=np.concatenate(chain);end=np.array([bones[k[2]]['extras']['end'] for k in chain])
 points=np.concatenate((coord(r[chain]),coord(end)[:,None]),axis=1)
 mask=np.isin(j[:,0],list(keys)+[ix['hand_r']])
 x=coord(x[mask]);j=j[mask];w=w[mask]/255.
 rename=np.zeros(len(r),int);rename[keys]=np.arange(1,16)
 j=rename[j]
 return x,j,w,points
