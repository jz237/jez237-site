"""Compile the fictional cast from MPFB's CC0 game rig and the listed MakeHuman wardrobe.
Only the skin that is used by the stage costumes is exported. All units are metres.
"""
from pathlib import Path
from functools import lru_cache
import numpy as np
import re,json,math,sys,os,io,gzip,hashlib
from PIL import Image
from scipy.spatial import cKDTree
here=Path(__file__).resolve().parent
os.chdir(here)
root=Path(os.environ.get('VALE_MH_DATA','base/src/mpfb/data'))
assets=Path(os.environ.get('VALE_CLOSET','../assets/people'))
assets.mkdir(parents=True,exist_ok=True)
def unit(a):
 return a/np.maximum(1e-12,np.linalg.norm(a,axis=-1,keepdims=True))
def smooth(a,b,x):
 u=np.clip((x-a)/(b-a),0.,1.)
 return u*u*(3-2*u)
def around(d,x):
 return np.exp(-np.square(x/d))

class Obj:
 def __init__(self,path):
  self.path=Path(path)
  group='base'
  pos=[];uv=[];faces={};vsets={}
  for l in self.path.read_text(encoding='utf-8-sig',errors='ignore').splitlines():
   if l.startswith('v '):pos.append(list(map(float,l.split()[1:4])))
   elif l.startswith('vt '):uv.append(list(map(float,l.split()[1:3])))
   elif l.startswith('g '):group=l.split()[1]
   elif l.startswith('f '):
    pts=[s.split('/') for s in l.split()[1:]]
    verts=[[int(p[0])-1,int(p[1])-1 if len(p)>1 and p[1] else 0] for p in pts]
    vsets.setdefault(group,set()).update(p[0] for p in verts)
    g=faces.setdefault(group,[])
    # Alternate which way quads split, taking the shorter diagonal.
    if len(verts)==4:
     a,b,c,d=(pos[p[0]] for p in verts)
     if math.dist(a,c)>math.dist(b,d):verts=verts[1:]+verts[:1]
    for i in range(1,len(verts)-1):g.append([verts[0],verts[i],verts[i+1]])
  self.p=np.array(pos)
  self.uv=np.array(uv or [[0.,0.]])
  self.uv[:,1]=1.-self.uv[:,1]
  self.groups={k:np.array(sorted(v),dtype=int) for k,v in vsets.items()}
  self.faces={k:np.array(v,dtype=int) for k,v in faces.items()}
  self.f=np.concatenate(list(self.faces.values()))
B=Obj(root/'3dobjs/base.obj')
rigBase=json.loads((root/'rigs/standard/rig.game_engine.json').read_text())
rigKeys=list(rigBase)+['eye_l','eye_r']
for k in 'lr':
 rigBase['eye_'+k]={'parent':'head','head':{'cube_name':'joint-'+k+'-eye'},'tail':{'cube_name':'joint-'+k+'-eye'}}
def bone(k):return rigKeys.index(k)
rawW=json.loads((root/'rigs/standard/weights.game_engine.json').read_text())['weights']
BW=np.zeros((len(B.p),len(rigKeys)))
for k,items in rawW.items():
 for v,w in items:BW[v,bone(k)]=w
def onehot(n,key):
 a=np.zeros((n,len(rigKeys)));a[:,bone(key)]=1
 return a
def anchors(p,index='head'):
 def get(t):
  ix=t.get('vertex_indices') or B.groups[t['cube_name']]
  return p[ix].mean(0)
 return {k:get(r[index]) for k,r in rigBase.items()}

@lru_cache(None)
def target(file):
 path=root/'targets'/(file+'.target.gz')
 block=gzip.open(path,'rt',encoding='ascii').read()
 delta=np.zeros_like(B.p)
 if block.strip():
  vals=np.loadtxt(io.StringIO(block),ndmin=2)
  delta[vals[:,0].astype('int')]=vals[:,1:]
 return delta
def form(sex,blend,age,mass,muscle,mods):
 a=np.zeros_like(B.p)
 expr={}
 for era,f in [('young',1-age),('old',age)]:
  for face,g in zip(('caucasian','african','asian'),blend):
   if f*g:a+=f*g*target(f'macrodetails/{face}-{sex}-{era}')
  for mu,g in [('average',1-muscle),('max',muscle)]:
   for size,h in [('average',1-abs(mass)),('min' if mass<0 else 'max',abs(mass))]:
    if f*g*h:a+=f*g*h*target(f'macrodetails/universal-{sex}-{era}-{mu}muscle-{size}weight')
 for m,w in mods.items():
  prefix=m.split('-')[0] if '/' not in m else ''
  a+=w*target((prefix+'/' if prefix else '')+m)
 for name in ['eye-left-closure','eye-right-closure','mouth-corner-puller','eyebrows-left-down','eyebrows-right-down']:
  expr[name]=sum(g*target('expression/units/'+face+'/'+name) for face,g in zip(('caucasian','african','asian'),blend) if g)
 return B.p+a,expr
class Garment(Obj):
 def __init__(self,mpath):
  self.dir=mpath.parent
  self.name=self.dir.name
  fields={};rows=[];delete='';section='meta'
  for line in mpath.read_text(encoding='utf-8-sig',errors='ignore').splitlines():
   a=line.strip().split()
   if len(a)==0 or a[0].startswith('#'):continue
   if re.match('^[a-zA-Z]+',a[0]):
    fields[a[0]]=a[1:]
    if a[0] in ('verts','delete_verts'):section=a[0]
    continue
   if section=='verts':
    if len(a)==1:a=[a[0],a[0],a[0],1,0,0,0,0,0]
    rows.append(list(map(float,a)))
   if section=='delete_verts':delete+=' '+line
  self.fields=fields
  super().__init__(self.dir/fields['obj_file'][0])
  if len(rows)!=len(self.p):raise ValueError((mpath,len(rows),len(self.p)))
  r=np.array(rows)
  self.vid=r[:,:3].astype(int);self.bary=r[:,3:6];self.offset=r[:,6:]
  self.sc=[]
  for i,k in enumerate('xyz'):
   a,b,scale=fields.get(k+'_scale',[0,0,1])
   self.sc.append((int(a),int(b),float(scale)))
  self.deleted=set()
  for a,b in re.findall(r'(\d+)(?:\s*-\s*(\d+))?',delete):
   self.deleted.update(range(int(a),int(b or a)+1))
  self.w=np.einsum('ij,ijk->ik',self.bary,BW[self.vid])
 def fit(self,p):
  scale=np.array([abs(p[a,j]-p[b,j])/d if a!=b else 1 for j,(a,b,d) in enumerate(self.sc)])
  return self.transfer(p)+self.offset*scale
 def transfer(self,x):return np.einsum('ij,ijk->ik',self.bary,x[self.vid])
@lru_cache(None)
def item(key):
 loc=Path('extras/clothes')/key if not '/' in key else Path('system')/key
 return Garment(next(loc.glob('*.mhclo')))
def garment(name):
 if name.startswith(('male_','female_','shoes','fedora')):return item('clothes/'+name)
 return item(name)
def skinmap(key):return next(Path('system/skins/'+key).glob('*diffuse*.png'))
