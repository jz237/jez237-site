"""pack_cabin.py <bake out> <assets dir>: every surface becomes a kind number on the vertex, so each piece is one draw"""
import sys,json,gzip,os,numpy as np
from PIL import Image,ImageFilter
O,A=sys.argv[1:3];D=f'{A}/cabin';os.makedirs(D,exist_ok=True);m=json.load(open(f'{O}/cabin.json'));B=open(f'{O}/cabin.bin','rb').read();KN='vinyl cloth chrome plastic brushed carpet beige glassy wrap thread print paper rubber keyc'.split();out=bytearray();mesh={};R={}
def put(a):
    global out;o=len(out);out+=a.tobytes();out+=b'\0'*(-len(out)%4);return o
for h,e in m['mesh'].items():
    a=np.load(f'{O}/lm_{h}.npy');r=np.maximum(np.percentile(a.reshape(-1,3),99.7,axis=0),1e-6);im=Image.fromarray((np.sqrt(np.clip(a/r,0,1))*255+.5).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.9));im.save(f'{D}/lm_{h}.webp',quality=93,method=5);R[h]=[float(x) for x in r]
    n=e['n'];op,on,ou,ol,oi=e['off'];P=np.frombuffer(B,np.float32,n*3,op).reshape(-1,3);N=np.frombuffer(B,np.int8,n*4,on).reshape(-1,4).copy();L=np.frombuffer(B,np.uint16,n*2,ol).reshape(-1,2);I=np.frombuffer(B,np.uint32,e['i'],oi);kind=np.zeros(n,np.int8)
    for name,st,c in e['groups']: kind[I[st:st+c]]=KN.index(name.split('.')[0])
    N[:,3]=kind;sp=float(np.abs(P).max());P16=np.zeros((n,4),np.int16);P16[:,:3]=np.round(P/sp*32767);mesh[h]={'n':n,'i':e['i'],'sp':sp,'off':[put(P16),put(N),put(L.copy()),put(I.copy())]};print(h,n,e['i']//3)
json.dump({'mesh':mesh,'range':R},open(f'{D}/set.json','w'),separators=(',',':'));gzip.open(f'{D}/set.bin.gz','wb',9).write(bytes(out));print('cabin',sum(os.path.getsize(f'{D}/{f}') for f in os.listdir(D))//1024,'KB')
