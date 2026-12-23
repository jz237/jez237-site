"""pack_street.py <bake out> <assets dir>: baked houses -> web files. Plain paints become vertex colours, so a house is a handful of draws."""
import sys,json,gzip,os,re,numpy as np
from PIL import Image,ImageFilter
O,A=sys.argv[1:3];D=f'{A}/street';os.makedirs(D,exist_ok=True)
for f in os.listdir(D): os.remove(f'{D}/{f}')
m=json.load(open(f'{O}/street.json'));B=open(f'{O}/street.bin','rb').read();M={q['name']:q for q in m['mats']};PL=['siding','trim','dark','shutter','doorpaint','metal','hedge'];GL=['litglass','nightglass','lampglass'];R={};out=bytearray();mesh={};tex={}
def put(a):
    global out;o=len(out);out+=a.tobytes();out+=b'\0'*(-len(out)%4);return o
for h,e in m['mesh'].items():
    for l in('lamp','sky'):
        a=np.load(f'{O}/lm_{h}_{l}.npy');r=float(np.percentile(a,99.9 if l=='lamp' else 98));im=Image.fromarray((np.sqrt(np.clip(a/r,0,1))*255+.5).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.8))
        if l=='sky': im=im.convert('L').resize((1024,1024),Image.LANCZOS)
        im.save(f'{D}/lm_{h}_{l}.webp',quality=88,method=5);R[f'{h}_{l}']=r
    n=e['n'];op,on,ou,ol,oi=e['off'];P=np.frombuffer(B,np.float32,n*3,op).reshape(-1,3);N=np.frombuffer(B,np.int8,n*4,on).reshape(-1,4);U=np.frombuffer(B,np.float32,n*2,ou).reshape(-1,2);L=np.frombuffer(B,np.uint16,n*2,ol).reshape(-1,2);I=np.frombuffer(B,np.uint32,e['i'],oi)
    g={}
    for name,st,c in e['groups']:
        k='plain' if name in PL else 'glass' if name in GL else name;g.setdefault(k,[]).append((name,I[st:st+c]))
    kind=np.zeros((n,4),np.uint8);order=[];grp=[]
    for k in sorted(g):
        s=sum(len(x) for x in order)
        for name,ix in g[k]:
            i=(PL.index(name) if name in PL else GL.index(name) if name in GL else 0);kind[ix,0]=i;order.append(ix)
        grp.append((k,s,sum(len(x) for x in order)-s))
    # rough front-to-back independence: keep file order; quantise
    sp=float(np.abs(P).max());su=float(np.abs(U).max());P16=np.zeros((n,4),np.int16);P16[:,:3]=np.round(P/sp*32767);U16=np.round(U/su*32767).astype(np.int16);N4=N.copy();N4[:,3]=0
    mesh[h]={'n':n,'i':int(sum(map(len,order))),'groups':grp,'sp':sp,'su':su,'off':[put(P16),put(N4),put(U16),put(L.copy()),put(kind),put(np.concatenate(order).astype(np.uint32))]};print(h,n,mesh[h]['i']//3,[q[0] for q in grp])
use={k for e in mesh.values() for k,_,_ in e['groups']};mats=[]
for q in m['mats']:
    if q['name'] not in use: continue
    for k in 'drn':
        f=q[k]
        if not f: continue
        if f not in tex:
            n=re.sub(r'[^a-z0-9_]','',os.path.basename(os.path.dirname(f)).replace('textures','')+'_'+os.path.basename(f).rsplit('.',1)[0].lower());im=Image.open(f).convert('RGB');z=1024 if k in 'dn' and q['name'] in('brick','roof','deck','conc','lawn','pave') else 512;im.resize((z,z),Image.LANCZOS).save(f'{D}/{n}.webp',quality=80 if k=='d' else 84,method=4);tex[f]=n
        q[k]=tex[f]
    mats.append(q)
json.dump({'mats':mats,'mesh':mesh,'range':R},open(f'{D}/set.json','w'),separators=(',',':'));gzip.open(f'{D}/set.bin.gz','wb',9).write(bytes(out));print('street',sum(os.path.getsize(f'{D}/{f}') for f in os.listdir(D))//1024,'KB; bin',os.path.getsize(f'{D}/set.bin.gz')//1024,'KB')
