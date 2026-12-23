"""pack_bench.py <bench out> <assets dir>: baked light, probes, surfaces and geometry -> web files"""
import sys,json,gzip,os,re,numpy as np
from PIL import Image,ImageFilter
O,A=sys.argv[1:3];os.makedirs(f'{A}/bench',exist_ok=True);D=f'{A}/bench';R={}
def enc(a,name,q=92,pct=99.97,blur=0):
    r=float(np.percentile(a,pct))*1.02;b=np.sqrt(np.clip(a/r,0,1));im=Image.fromarray((b*255+.5).astype(np.uint8))
    if blur: im=im.filter(ImageFilter.GaussianBlur(blur))
    im.save(f'{D}/{name}.webp',quality=q,method=5);R[name]=r;print(name,im.size,round(r,3),os.path.getsize(f'{D}/{name}.webp')//1024,'KB')
for g in('bench','room'):
    for l in('lampD','lampI','door'): enc(np.load(f'{O}/lm_{g}_{l}.npy'),f'lm_{g}_{l}',blur=.6 if l=='lampD' else 1.0)
for p in('lamp','door'): enc(np.load(f'{O}/probe_{p}.npy'),f'probe_{p}',94,99.995)
m=json.load(open(f'{O}/workshop.json'));seen={};BIG=('painted_worn_brick','wood_table_worn','concrete_floor')
for t in m['mats']:
    for k in 'drn':
        f=t[k]
        if not f: continue
        if f not in seen:
            n=re.sub(r'[^a-z0-9_]','',os.path.basename(os.path.dirname(f)).replace('textures','')+'_'+os.path.basename(f).rsplit('.',1)[0].lower())
            im=Image.open(f).convert('RGB');z=2048 if any(b in f for b in BIG) else 1024 if k=='d' else 512
            im.resize((z,z),Image.LANCZOS).save(f'{D}/{n}.webp',quality=82 if k=='d' else 86,method=4);seen[f]=n
        t[k]=seen[f]
m['range']=R;json.dump(m,open(f'{D}/workshop.json','w'),separators=(',',':'))
gzip.open(f'{D}/workshop.bin.gz','wb',9).write(open(f'{O}/workshop.bin','rb').read())
for q in('engine','engine_lo','arm','arm_lo'):
    if os.path.exists(f'{O}/{q}.bin'): gzip.open(f'{D}/{q}.bin.gz','wb',9).write(open(f'{O}/{q}.bin','rb').read());json.dump(json.load(open(f'{O}/{q}.json')),open(f'{D}/{q}.json','w'),separators=(',',':'))
print('total',sum(os.path.getsize(f'{D}/{f}') for f in os.listdir(D))//1024,'KB',len(os.listdir(D)),'files')

# ---------- the hospital
H=sys.argv[3] if len(sys.argv)>3 else None
if H and os.path.exists(f'{H}/hospital.bin'):
    D=f'{A}/ward';os.makedirs(D,exist_ok=True);R.clear();seen.clear();BIG=('red_brick',)
    for g in('in','out'): enc(np.load(f'{H}/lm_{g}.npy'),f'lm_{g}',blur=.7)
    enc(np.load(f'{H}/probe_ward.npy'),'probe_ward',92,99.99);m=json.load(open(f'{H}/hospital.json'))
    for t in m['mats']:
        for k in 'drn':
            f=t[k]
            if not f: continue
            if f not in seen:
                n=re.sub(r'[^a-z0-9_]','',os.path.basename(os.path.dirname(f)).replace('textures','')+'_'+os.path.basename(f).rsplit('.',1)[0].lower());im=Image.open(f).convert('RGB');z=2048 if any(b in f for b in BIG) and k!='r' else 1024 if k=='d' else 512;im.resize((z,z),Image.LANCZOS).save(f'{D}/{n}.webp',quality=82 if k=='d' else 86,method=4);seen[f]=n
            t[k]=seen[f]
    m['range']=R;json.dump(m,open(f'{D}/set.json','w'),separators=(',',':'));gzip.open(f'{D}/set.bin.gz','wb',9).write(open(f'{H}/hospital.bin','rb').read());print('ward',sum(os.path.getsize(f'{D}/{f}') for f in os.listdir(D))//1024,'KB')
