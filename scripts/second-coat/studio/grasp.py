"""Offline grip construction. Optimise measured finger pads against each prop's profile.
All coordinates here are local to the palm, in mm. The runtime stores just joint angles.
"""
from probe import *
from scipy.optimize import least_squares
from scipy.spatial.distance import cdist
import itertools,math
def quat(a,b):
 return unit(np.append(np.cross(a,b),1.+a@b))
def product(a,b):
 a=np.asarray(a);b=np.asarray(b)
 return np.concatenate((a[...,:3]*b[...,3:]+b[...,:3]*a[...,3:]+np.cross(a[...,:3],b[...,:3]),a[...,3:]*b[...,3:]-(a[...,:3]*b[...,:3]).sum(-1,keepdims=True)),axis=-1)
def rotate(q,v):
 return v+2.*np.cross(q[...,:3],np.cross(q[...,:3],v)+q[...,3:]*v)
def rig(role):
 global x,ix,w,p,base,L,scale
 x,ix,w,p=mesh(role,role in ['bea','runner','finn'])
 scale=np.linalg.norm(p[1,0])/106.5
 x/=scale;p/=scale
 base=unit(np.diff(p,axis=1))
 L=np.linalg.norm(np.diff(p,axis=1),axis=-1)
def directions(i,t):
 if i==4:
  theta=t[:3];phi=t[3:6]
  return np.stack((np.cos(phi)*np.sin(theta),np.sin(phi),np.cos(phi)*np.cos(theta)),1)
 else:
  return unit(np.stack((np.sin(t[:3]),np.repeat(t[3],3),np.cos(t[:3])),1))
def deform(i,var,skin=False):
 d=directions(i,var)
 q=np.concatenate([p[i,:1],p[i,:1]+np.cumsum(L[i,:,None]*d,0)])
 if not skin:return q
 rot=[np.array([0.,0.,0.,1.])]
 for k in range(3):
  pose=rot[-1]
  pose=product(quat(rotate(pose,base[i,k]),d[k]),pose)
  if i==4 and k==0:pose=product(np.append(d[0]*np.sin(var[6]/2),np.cos(var[6]/2)),pose)
  rot.append(pose)
 qr=np.stack(rot)
 off=q[:3]-rotate(qr[1:],p[i,:3])
 qd=product(.5*np.c_[np.vstack([np.zeros(3),off]),np.zeros(4)],qr)
 ids=ix[:,0]-3*i
 keep=(ids>=1)&(ids<=3)
 ind=(ix[keep]-3*i)
 ind[(ind<1)|(ind>3)]=0
 a=qr[ind];b=qd[ind];power=w[keep,:,None]*np.where((a*a[:,0:1,:]).sum(-1,keepdims=True)<0,-1.,1.)
 real=(a*power).sum(1);dual=(b*power).sum(1)
 norm=np.linalg.norm(real,axis=1,keepdims=True)
 real/=norm;dual/=norm
 moved=rotate(real,x[keep])+2*(real[:,3:]*dual[:,:3]-dual[:,3:]*real[:,:3]+np.cross(real[:,:3],dual[:,:3]))
 return q,moved,ind[:,0]

tools={
 'bar':([31,-4,86],[0,1,0],12.5),
 'bale':([27,-4,86],[0,1,0],7.4),
 'tube':([37,-4,87],[0,1,0],18),
 'brush':([45,23,117],[-.21,.582,-.79],6.8),
 'pencil':([44,21,117],[-.235,.53,-.82],4.2),
 'bolt':([45,24,119],[-.026,.187,.982],5.17),
 'pinch':([45,21,117],[0,1,0],4.5),
 'sheet':([47,20,117],[0,1,0],1),
 'card':([26,-2,119],[0,1,0],3.25),
 'edge':([43,-3,118],[0,1,0],19.4),
 'support':([24,0,144],[0,1,0],0)
}
def distance(k,v):
 c,axis,r=tools[k]
 if k=='support':return ((c[0]-v[:,0])+.225*(c[2]-v[:,2]))*scale/1.025
 v=(v-c)*scale+c
 if k=='card':
  # Body, opposing rails and felt. The pressure edge is 78.5 mm past the grip.
  d=v-c
  def box(z,h,w):
   q=abs(d[:,[0,2]]-[0,z])-[w,h]
   return np.linalg.norm(np.maximum(0,q),axis=1)+np.minimum(0,q.max(1))
  return np.minimum.reduce([box(22.5,44,2.55),box(.5,4.5,3.4),box(70,7.5,2.75),box(73.5,4.25,3.10)]+[box(17.5+6.1*j,1.2,3.95) for j in range(4)])
 if k in ['card','edge','support','sheet']:
  if k=='support':
   width=[160,34,150];center=[184,-17,165]
  elif k=='sheet':
   width=[.55,495,182];center=[c[0],c[1],c[2]+172]
  else:
   width=[r,280,45 if k=='card' else 550];center=[c[0],c[1],c[2]+width[-1]-(28 if k=='card' else 30)]
  d=abs(v-center)-width
  return np.linalg.norm(np.maximum(0,d),axis=1)+np.minimum(0,d.max(1))
 a=unit(np.array(axis));d=v-c
 return np.linalg.norm(d-((d@a)[:,None]*a),axis=1)-r
def variables(k,i):
 wide=k in ['bar','bale','tube']
 pen=k in ['pencil','brush','sheet','pinch','bolt']
 flat=k in ['edge','card']
 if i==4:
  if k=='support':var=[.45,.19,-.156,.86,.53,.12,.73]
  elif wide:var=[1.02,.77,.23,.53,-.06,-.67,.49]
  elif flat or k=='support':var=[.89,.68,-.24,.68,.02,-.65,.46]
  elif pen:var=[.82,.83,-.22,.42,.06,-.65,.68]
 else:
  spread=[-.065,.01,.065,.093][i]
  if k=='support':var=[-.125,.099,.213,[.115,.01,-.095,-.156][i]]
  elif wide:
   var=[(.56,.5,.53,.61)[i],(1.96,1.84,1.91,1.67)[i],(3.14,3.09,3.18,2.95)[i],spread]
   if k=='bale':var[:3]+=np.array([.21,.31,.32])
   if k=='tube':var[:3]-=np.array([.23,.31,.3])
  elif flat or k=='support':
   var=[-.13-(.10 if i==0 else 0),.12,.48,spread]
  elif pen:
   var=[[.32,1.36,2.63,-.07],[.62,1.52,2.89,.075],[.95,2.1,3.21,.015],[1.02,1.94,3.38,.043]][i]
   if k in ('pinch','sheet') and i>0:var=[.53,1.26,2.37,spread]
 return np.array(var)
def ideal(k,i):
 c,axis,r=tools[k]
 if k in ['bar','bale','tube']:
  aa=(1.06,.83,1.02,1.37)[i] if i<4 else .44
  if i==4:return [c[0]+r+14,6,c[2]+3]
  return [c[0]+(r+(9 if i<2 else 8))*np.sin(aa),[23,0,-20,-35][i],c[2]-(r+8)*np.cos(aa)]
 if k in ['pencil','brush']:
  if i==4:return [c[0]+r+10,24,c[2]-6]
  return [[c[0]-r-6,33,132],[c[0]+3,6,110],[46,-18,87],[38,-37,87]][i]
 if k=='bolt':
  return [[33,25,121],[47,1,113],[44,-20,94],[31,-35,77],[58,21,116]][i]
 if k in ['pinch','sheet']:
  return [[c[0]-r-8,24,118],[38,1,116],[43,-18,107],[37,-39,92],[c[0]+r+11,20,114]][i]
 if k=='support':
  return [[14,36,173],[8,2,184],[11,-25,172],[17,-48,139],[21,76,108]][i]
 if k in ['edge','card','support']:
  if i==4:return [74 if k=='edge' else 42,25 if k=='support' else 16,105]
  return [c[0]-r-11,[25,1,-18,-37][i],[168,174,166,142][i]]
def sample(q):
 return np.vstack([q[0]+(q[1]-q[0])*a for a in (.18,.51,1)]+[q[1]+(q[2]-q[1])*a for a in (.5,1)]+[q[2]+(q[3]-q[2])*a for a in (.32,.66,.85)])
def fit(k,i,prev):
 var=variables(k,i)
 if i==4:
  lo=[-.28,-.53,-1.48,-.04,-1.13,-1.41,-.87]
  hi=[1.54,1.82,1.6,1.2,.96,.78,1.36]
 else:
  lo=[-.32,-.28,.07,-.23]
  hi=[1.49,3.15,4.38,.23]
 reach=np.array(ideal(k,i))
 firm=(k=='support' or i in (0,4) or (k not in ['pinch','sheet','pencil','brush','support','bolt']) or (i==1 and k not in ['sheet','pinch']))
 def objective(t,skin):
  q=deform(i,t,skin)
  if skin:q,v,group=q
  surface=q[-1]+(q[-2]-q[-1])*.38
  pad=surface if k not in ('brush','pencil','pinch','sheet') else q[-1]+(q[-2]-q[-1])*.19
  err=[(t-var)*(1.62 if i==4 else 2.64),(pad-reach)*(.37 if firm else .12)]
  if i!=4:
   bend=np.diff(t[:3])
   err.extend([np.maximum(0,bend-[1.765,1.56])*36,np.minimum(0,bend+.02)*39,[(bend[1]-.76*bend[0])*1.86,t[3]*9.]])
  else:
   a=directions(i,t)
   bend=(a[:2]*a[1:]).sum(1)
   err.extend([np.minimum(0,bend-[.37,.30])*12,[(t[-1]-.38)*1.6]])
  sp=sample(q)
  for j,pj in enumerate(prev):
   pairs=cdist(sp,sample(pj))
   gap=(19 if i<3 else 16 if i==3 else 21)
   err.append(np.minimum(0,pairs-gap).ravel()*(.42 if i==4 else .28))
  if skin:
   sd=distance(k,v)
   err.append(np.minimum(0,sd+.03)*.74)
   if firm:err.append([(np.min(sd[group==3])+.56)*3.5])
  else:
   d=distance(k,sp)
   err.append(np.minimum(0,d-(11.7 if i==4 else 9 if i<3 else 7)))
  return np.concatenate(err)
 fit=least_squares(objective,var,args=(False,),bounds=(lo,hi),max_nfev=55)
 fine=least_squares(objective,fit.x,args=(True,),bounds=(lo,hi),max_nfev=48)
 q,v,g=deform(i,fine.x,True);sd=distance(k,v)
 return fine.x,q,round(float(np.min(sd)),1),round(float(np.min(sd[g==3])),1)
# The contact profile in the product is in the palm frame. A radius in this table
# is in world millimetres, independent of actor height. Only the fitted angles vary.
roles={
 'vic':{'card':3.25,'sheet':.55},
 'bea':{'edge':19.4,'brush':6.83,'bolt':4.6,'bar':12,'bale':7.4},
 'miles':{'bale':7.4,'brush':6.83},
 'iris':{'pencil':4.73,'bar':14.6,'support':0},
 'finn':{'brush':7.51,'bar':12,'tube':15.4},
 'runner':{'bar':15.5},
 'clay':{'bar':13},
 'nick':{'bar':14.6,'sheet':.55},'ben':{'bar':14.6},'artie':{'bar':14.6},
 'sol':{'bar':14},'ruth':{'bar':12.5,'bale':9},
 'jack':{'bale':9},'may':{'bale':9},'otto':{'bale':9.3},
}
default={'vic':['card','sheet'],'bea':['edge','bolt'],'miles':['brush','bale'],'iris':['pencil','support'],'finn':['tube'],'clay':['bar']}
if __name__=='__main__':
 f=Path(os.environ.get('VALE_GRIP_FILE','../src/grasp.json'))
 selected=sys.argv[1:]
 atlas=json.loads(f.read_text()) if selected and f.exists() else {}
 for name,dims in roles.items():
  if selected and name not in selected:continue
  rig(name)
  for k,r in dims.items():
   prev=[];poses=[];mins=[];pads=[]
   if k=='bar':tools[k]=([round((22+r)/scale,2),-4,86],[0,1,0],r)
   if k=='bale':tools[k]=([round((22+r)/scale,2),-4,86],[0,1,0],r)
   tools[k]=(*tools[k][:2],r)
   for i in range(5):
    t,q,m,b=fit(k,i,prev)
    prev.append(q);poses.append(t.round(5).tolist());mins.append(m);pads.append(b)
   slot=k if k in default.get(name,[]) else name+'/'+k
   atlas[slot]={'point':tools[k][0],'axis':tools[k][1],'bends':poses}
   print(name,k,mins,pads,flush=True)
 f.write_text(json.dumps(atlas,separators=(',',':'))+'\n',encoding='utf-8',newline='\n')
