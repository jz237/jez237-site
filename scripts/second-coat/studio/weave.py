"""Write editable glTF 2.0 models. Runtime reuses the joint names and inverse bind poses.
CC0 data attribution and pack links are in credits.txt. No MakeHuman code required.
"""
from costumes import *
from PIL import ImageDraw,ImageFilter
from scipy.sparse import coo_matrix
from scipy import ndimage
from time import perf_counter

def triangleNormals(p,f):
 i=f[:,:,0]
 a,b,c=[p[x] for x in i.T]
 n=np.cross(b-a,c-a)
 out=np.zeros_like(p)
 for j in i.T:np.add.at(out,j,n)
 return unit(out)
def tangent_frame(pos,uv,n,idx):
 # Keep a portable tangent basis for normal maps when importing the source glTF.
 i=idx.reshape(-1,3)
 a,b,c=pos[i].transpose(1,0,2)
 va,vb,vc=uv[i].transpose(1,0,2)
 u=vb-va;v=vc-va
 det=u[:,0]*v[:,1]-u[:,1]*v[:,0]
 w=np.where(np.abs(det)>1e-10,np.sign(det),0.)[:,None]
 x=w*((b-a)*v[:,1,None]-(c-a)*u[:,1,None])
 y=w*((c-a)*u[:,0,None]-(b-a)*v[:,0,None])
 t=np.zeros_like(pos);s=np.zeros_like(pos)
 for k in i.T:
  np.add.at(t,k,x);np.add.at(s,k,y)
 t=t-(n*t).sum(1,keepdims=True)*n
 bad=np.linalg.norm(t,axis=1)<1.e-10
 t[bad]=np.cross(n[bad],np.eye(3)[np.argmin(np.abs(n[bad]),axis=1)])
 t=unit(t)
 return np.column_stack([t,np.where((np.cross(n,t)*s).sum(1)<0,-1,1)])

def cavity(p,f,n,dist=.04):
 # Screened vertex occlusion, preserving direct relief at the knuckles and eyelids.
 ii=np.unique(f[:,:,0]);d,j=cKDTree(p[ii]).query(p[ii],k=min(38,len(ii)))
 dirs=unit(p[ii[j]]-p[ii,None,:])
 cosine=np.einsum('ijk,ik->ij',dirs,n[ii])
 weight=around(dist,d)
 amt=(np.maximum(cosine-.035,0)*weight).sum(1)/np.maximum(5.,weight.sum(1))
 a=np.ones(len(p));a[ii]=np.clip(1.-1.75*amt,.38,1)
 return a

@lru_cache(None)
def matte(w,h):
 # Never ship unused body pixels. Map just the face, neck and arm islands.
 use=[bone(k) for k in rigKeys if k.split('_')[0] in ('neck','head','upperarm','lowerarm','hand','index','middle','ring','pinky','thumb')]
 keep=(BW[:,use].sum(1)>.02)|((B.p[:,1]>4.65)&(abs(B.p[:,0])<1.9))
 tri=B.faces['body']
 uv=B.uv[tri[keep[tri[:,:,0]].any(1),:,1]]*[[w,h]]
 mask=Image.new('L',(w,h),0)
 ctx=ImageDraw.Draw(mask)
 for f in uv:ctx.polygon(f.ravel().tolist(),fill=255)
 a=ndimage.maximum_filter(np.array(mask),size=1+2*round(w*.006))
 return Image.fromarray(a)
@lru_cache(None)
def swatch(path,edge,kind,ao=None):
 path=Path(path)
 im=Image.open(path).convert('RGBA' if kind in ('hair','brow','lash','beard') else 'RGB')
 if kind=='skin':
  im=Image.composite(im,Image.new('RGB',im.size,(120,84,68)),matte(*im.size))
 if im.width>edge:im.thumbnail((edge,edge),Image.Resampling.LANCZOS)
 if ao:
  ao=Image.open(ao).convert('L').resize(im.size,Image.Resampling.LANCZOS)
  im=Image.fromarray(np.uint8(np.asarray(im)*(.24+.76*np.asarray(ao)[:,:,None]/255)))
 tag=path.parent.name if kind=='skin' else path.stem
 filename=tag.replace(' ','_').lower()+'-'+str(edge)
 if im.mode=='RGBA':
  # Keep proper alpha cutouts. Use one standard PNG for editability.
  target=filename+'.png'
  im.info.pop('icc_profile',None)
  im.quantize(colors=240,method=Image.Quantize.FASTOCTREE,dither=Image.Dither.NONE).save(assets/target,compress_level=8)
 else:
  target=filename+'.jpg'
  im.save(assets/target,quality=91 if kind in ('skin','eye') else 85,optimize=True,subsampling=0 if kind=='eye' else 2)
 return target

@lru_cache(None)
def textiles(key,kind):
 g=garment(key)
 fields={}
 for line in next(g.dir.glob('*.mhmat')).read_text(encoding='utf8',errors='ignore').splitlines():
  f=line.strip().split()
  if len(f)>1 and f[0].lower().endswith('texture') and (g.dir/f[1]).exists():fields[f[0].lower()]=g.dir/f[1]
 edge=1024 if kind in ('clothes','glove') else 768 if kind=='hair' else 512 if kind in ('hat','brow','beard','shoe','pants') else 256
 main=swatch(fields['diffusetexture'],edge,kind,fields.get('aomaptexture'))
 relief=swatch(fields['normalmaptexture'],min(edge,768),'normal') if 'normalmaptexture' in fields else None
 return main,relief

def combine(k,side='lr'):
 return BW[:,[i for i,n in enumerate(rigKeys) if n.split('_')[0] in k.split() and (not n.endswith(('_r','_l')) or n[-1] in side)]].sum(1)

def select(mask,f):
 return f[mask[f[:,:,0]].all(1)]
def cropbody(p,role,coords):
 # Retain an overlap at cuffs and collars. Delete the parts hidden by a costume.
 neck=coords['neck_01']
 torso=(p[:,1]>neck[1]-.110)&(abs(p[:,0])<.103)
 neckmask=((combine('head neck')>.016)&((abs(p[:,0])<.108)|(p[:,1]>neck[1])))|torso
 arm=combine('lowerarm upperarm hand index middle ring pinky thumb')
 hand=combine('hand index middle ring pinky thumb')
 exposed=(arm>.70)&(abs(p[:,0])>abs(coords['upperarm_l'][0])+.013) if role['clothes']==work else (hand>.007)|(combine('lowerarm')>.14)&(p[:,1]<coords['hand_l'][1]+.06)
 if 'gloves' in role:exposed=exposed&(hand<.98)&(combine('index middle ring pinky thumb')<.01)
 may=neckmask|exposed
 # Pass just a few millimetres inside collar.
 q=p.copy()
 v=smooth(neck[1]-.012,neck[1]-.10,p[:,1])*smooth(.155,.08,np.abs(p[:,0]))*neckmask
 q[:,[0,2]]*=1.-.15*v[:,None]
 q[:,1]-=.018*v
 if role['clothes']==work:q[:,0]*=1.-.036*smooth(.80,.45,arm)*neckmask
 return q,select(may,B.faces['body'])
def smoothcloth(q,f,w,kind):
 # Smooth only transferred weights on loose fabric. Lock the fingertips.
 if kind not in ('clothes','pants','shoe','glove'):return w
 i=f[:,:,0].reshape(-1);j=np.roll(f[:,:,0],1,1).reshape(-1)
 link=coo_matrix((1/(.012+np.linalg.norm(q[i]-q[j],axis=1)),(i,j)),shape=(len(q),len(q))).tocsr()
 link=link+link.T
 a=w.copy();d=np.maximum(.1,link.sum(axis=1).A)
 for _ in range(2 if kind=='glove' else 5 if kind=='shoe' else 7):
  a=.58*a+.42*(link@a)/d
 return a

class Writer:
 def __init__(self,name,details,joints,tips):
  self.name=name;self.buf=bytearray()
  d=self.g={'asset':{'version':'2.0','generator':'Vale Signs / studio tailor','copyright':'Fictional cast. MakeHuman and MPFB CC0 data. See credits.txt.'},'scene':0,
   'scenes':[{'nodes':[0]}],'nodes':[{'name':name,'children':[1]}],
   'skins':[],'materials':[],'textures':[],'images':[],'meshes':[],'bufferViews':[],'accessors':[],'extras':details}
  for name in rigKeys:
   parent=rigBase[name]['parent']
   v=joints[name]-(joints[parent] if parent else 0.)
   node={'name':name,'translation':v.round(7).tolist()}
   kids=[1+bone(k) for k in rigKeys if rigBase[k]['parent']==name]
   if kids:node['children']=kids
   if name.startswith(('index_03','middle_03','ring_03','pinky_03','thumb_03','ball_')):
    node['extras']={'end':tips[name].round(7).tolist()}
   d['nodes'].append(node)
  bind=np.tile(np.eye(4),(len(rigKeys),1,1))
  bind[:,3,:3]=-np.stack([joints[k] for k in rigKeys])
  d['skins'].append({'joints':list(range(1,len(rigKeys)+1)),'skeleton':1,'inverseBindMatrices':self.write(bind.reshape(-1,16))})
 def page(self,data,t=0):
  while len(self.buf)%4:self.buf.append(0)
  b=data.tobytes()
  item={'buffer':0,'byteLength':len(b),'byteOffset':len(self.buf)}
  if t:item['target']=t
  self.buf+=b
  self.g['bufferViews'].append(item);return len(self.g['bufferViews'])-1
 def write(self,a,dtype='<f4',target=0,pos=False,norm=False,sparse=False):
  a=np.asarray(a,dtype=dtype)
  fmt={'B':5121,'H':5123,'f':5126}[a.dtype.char]
  width=a.shape[-1] if a.ndim>1 else 1
  it={'type':{1:'SCALAR',2:'VEC2',3:'VEC3',4:'VEC4',16:'MAT4'}[width],'count':len(a),'componentType':fmt}
  if sparse:
   ix=np.where(np.max(abs(a),axis=1)>1e-7)[0]
   if len(ix):
    it['sparse']={'count':len(ix),'indices':{'bufferView':self.page(ix.astype('<u2')),'componentType':5123},'values':{'bufferView':self.page(a[ix])}}
   a[np.max(abs(a),axis=1)<=1e-7]=0
  else:it['bufferView']=self.page(a,target)
  if norm:it['normalized']=True
  if pos:it.update(min=a.min(0).tolist(),max=a.max(0).tolist())
  self.g['accessors'].append(it)
  return len(self.g['accessors'])-1
 def texture(self,path):
  ix=len(self.g['textures'])
  self.g['textures'].append({'source':ix})
  self.g['images'].append({'uri':path})
  return {'index':ix}
 def piece(self,name,q,f,uv,w,kind,files,tint='ffffff',moves=None):
  assert len(f)>0 and np.isfinite(q).all()
  d=self.g
  n=triangleNormals(q,f)
  shade=cavity(q,f,n,.026 if kind in ('skin','glove') else .06) if kind not in ('hair','brow','lash','beard','eye') else np.ones(len(q))
  w=smoothcloth(q,f,w,kind)
  comb,ix=np.unique(f.reshape(-1,2),axis=0,return_inverse=True)
  v,u=comb.T
  assert len(v)<65535 and np.min(v)>=0
  w=w[v].clip(0,1)
  top=np.argsort(-w,axis=1,kind='stable')[:,:4]
  wg=np.take_along_axis(w,top,axis=1)
  weights=np.round(255*wg/np.maximum(wg.sum(1,keepdims=True),.0001)).astype(int)
  weights[:,0]+=255-weights.sum(1)
  top[weights==0]=0
  attr={'POSITION':self.write(q[v],pos=True,target=34962),'NORMAL':self.write(n[v],target=34962),'TEXCOORD_0':self.write(uv[u],target=34962),
   'JOINTS_0':self.write(top,'u1',34962),'WEIGHTS_0':self.write(weights,'u1',34962,norm=True)}
  ca=np.ones((len(v),4))*255
  ca[:,:3]=(shade[v]*255)[:,None]
  if np.min(shade)<.999:attr['COLOR_0']=self.write(ca.astype(np.uint8),'u1',34962,norm=True)
  mat={'name':name,'doubleSided':True,'pbrMetallicRoughness':{'baseColorTexture':self.texture(files[0]),'metallicFactor':0,'roughnessFactor':.39 if kind=='eye' else .8},
    'extras':{'kind':kind,'tint':tint}}
  if files[1]:
   mat['normalTexture']=self.texture(files[1])
   attr['TANGENT']=self.write(tangent_frame(q[v],uv[u],n[v],ix),target=34962)
  if kind in ('brow','lash','hair','beard'):mat.update(alphaMode='MASK',alphaCutoff=.3)
  d['materials'].append(mat)
  prim={'attributes':attr,'indices':self.write(ix.ravel(),'<u2',34963),'material':len(d['materials'])-1}
  item={'name':name,'primitives':[prim]}
  if moves:
   prim['targets']=[{'POSITION':self.write(delta[v],pos=True,sparse=True)} for delta in moves.values()]
   item.update(weights=[0]*len(moves),extras={'targetNames':list(moves)})
  d['scenes'][0]['nodes'].append(len(d['nodes']))
  d['nodes'].append({'mesh':len(d['meshes']),'name':name,'skin':0})
  d['meshes'].append(item)
 def finish(self):
  filename=self.name+'.bin'
  self.g['buffers']=[{'byteLength':len(self.buf),'uri':filename}]
  (assets/filename).write_bytes(self.buf)
  (assets/(self.name+'.gltf')).write_text(json.dumps(self.g,separators=(',',':')),encoding='utf8')
  print(self.name,len(self.g['meshes']),sum(self.g['accessors'][x['primitives'][0]['indices']]['count']//3 for x in self.g['meshes']),'triangles',round(len(self.buf)/1e6,3),'MB',flush=True)
