from weave import *

def generate(name,role):
 p,expr=form(role['sex'],role['blend'],role['age'],role['mass'],role['muscle'],role['shape'])
 side=anchors(p)
 shoe=garment(role['shoes']).fit(p)
 origin=np.array([0.,shoe[:,1].min(),side['thigh_l'][2]])
 scale=role['height']/(p[B.groups['body'],1].max()-origin[1])
 norm=lambda q:(q-origin)*scale
 q=norm(p);joint=anchors(q)
 shapes={'blinkL':expr['eye-left-closure']*scale,'blinkR':expr['eye-right-closure']*scale,
  'smile':expr['mouth-corner-puller']*scale,'brow':(expr['eyebrows-left-down']+expr['eyebrows-right-down'])*scale}
 meta={k:v for k,v in role.items() if k in ('height','safety','bike','gloves','eyes','hat','coatcolor','haircolor','sex')}
 meta['shoe']=[round(float(a),6) for a in [norm(shoe)[:,2].max(),norm(shoe)[:,2].min(),abs(norm(shoe)[:,0]).max()-joint['foot_l'][0]]]
 meta['headWidth']=round(float(np.percentile(abs(q[(q[:,1]>joint['head'][1])&(np.arange(len(q))<13380),0]),99)),6)
 model=Writer(name,meta,joint,anchors(q,'tail'))
 skin,body=cropbody(q,role,joint)
 maps=swatch(skinmap(role['skin']),2048 if role.get('hero') or name in ('otto','artie') else 1024,'skin')
 model.piece('Face and hands',skin,body,B.uv,BW,'skin',(maps,None),moves=shapes)
 eye=garment('eyes/high-poly')
 eyes=norm(eye.fit(p))
 w=onehot(len(eyes),'eye_l')
 w[eyes[:,0]<0]=onehot(np.sum(eyes[:,0]<0),'eye_r')
 # Original eyes include an optically clear outer shell. Leave its transparent patch
 # out of the opaque depth pass and calculate the tear-film specular in the shader.
 uvEye=eye.uv[eye.f[:,:,1]].mean(1)
 liveEye=eye.f[(uvEye[:,0]<.855)|(uvEye[:,1]<.855)]
 model.piece('Eyes',eyes,liveEye,eye.uv,w,'eye',(swatch(Path('system/eyes/materials/'+role['eyes']+'_eye.png'),512,'eye'),None))
 def part(label,key,kind,tint='ffffff'):
  item=garment(key);x=norm(item.fit(p));f=item.f;w=item.w
  anim=None
  if kind in ('brow','hair','hat','beard','lash'):w=onehot(len(x),'head')
  if kind in ('brow','lash','beard'):
   anim={k:item.transfer(d) for k,d in shapes.items()}
   if kind=='lash':anim={k:v for k,v in anim.items() if k.startswith('blink')}
   if kind=='brow':anim={'brow':anim['brow']}
   if kind=='beard':anim={'smile':anim['smile']}
  if kind=='hair' and ('hat' in role or role.get('safety') or role.get('bike')):
   # Tuck the crown and sideburns under the hat brim. Keep relief at the nape.
   temple=joint['eye_l'][1]+(.027 if role.get('hat') else .023)
   amount=smooth(temple-.018,temple+.055,x[:,1])
   x[:,0]*=1.028-.099*amount
   x[:,1]-=np.maximum(0,x[:,1]-temple)*.19
   x[:,2]-=(x[:,2]-joint['head'][2])*.096*amount
  if key==cap:
   x[:,1]-=.014
   x[:,0]*=1.043
  if key==beard:
   # Bring a short beard in against the jaw.
   nearest=cKDTree(q[B.groups['body']]).query(x)[1]
   x=.68*x+.32*q[B.groups['body'][nearest]]
  if kind=='clothes':
   # Give the shoulder and waist a little tailored ease.
   ax=np.abs(x[:,0]);l=joint['upperarm_l']
   under=smooth(l[1],joint['hand_l'][1],x[:,1])
   a=smooth(.26,.15,ax)*smooth(l[1]+.05,l[1]-.05,x[:,1])*smooth(joint['pelvis'][1]-.12,joint['pelvis'][1]+.08,x[:,1])
   x[:,0]+=x[:,0]*a*.034
   x[:,2]+=x[:,2]*a*.045
   if role['clothes']==work:
    # Ease the sleeve overlap with the biceps.
    b=smooth(.15,.24,ax)*smooth(l[1]+.01,l[1]-.08,x[:,1])
    x[:,2]+=b*.045*(x[:,2]-l[2])
  if kind=='pants':
   # Vest covers waistband.
   x[:,[0,2]]*=1.-.14*smooth(joint['pelvis'][1]-.04,joint['pelvis'][1]+.1,x[:,1])[:,None]
  model.piece(label,x,f,item.uv,w,kind,textiles(key,kind),tint,anim)
 part('Brows','eyebrows/eyebrow%03d'%role['brow'],'brow',role['haircolor'])
 part('Lashes','eyelashes/eyelashes01','lash','241918')
 part('Hair','hair/'+role['hair'],'hair',role['haircolor'])
 if role.get('beard'):meta['stubble']=True
 if role.get('moustache'):part('Moustache','rehmanpolanski_moustache_viking','beard',role['haircolor'])
 if 'hat' in role:part('Hat',role['hat'],'hat',role['dye'])
 if role['clothes']==wool:part('Trousers','toigo_wool_pants','pants','4a4a4b')
 part('Wardrobe',role['clothes'],'clothes',role['coatcolor'])
 part('Shoes',role['shoes'],'shoe')
 if 'gloves' in role:part('Work gloves',role['gloves'],'glove',role['leather'])
 model.finish()
if __name__=='__main__':
 start=perf_counter()
 for k in sys.argv[1:] or roles:generate(k,roles[k])
 print(sum(x.stat().st_size for x in assets.glob('*'))/1e6,'MB',round(perf_counter()-start,1),'s')
