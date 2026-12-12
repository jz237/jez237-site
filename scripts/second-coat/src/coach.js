import {T,group,mesh,box,board,line,rod,orb,bake,glow,surface,shader,label,animate} from './stage.js'
import {noShadow} from './renderer.js'
const pi=Math.PI,black=0x1a2223,steel=0x494642,iron=0x363434,brass=0x947039
// Side glass picks up a broken line of warm light, with a softer coating inside.
export function tramGlass(){
 return shader(`
 void main(){
  vec3 n=normalize(N);
  vec3 ray=normalize(P-cameraPosition);
  vec3 r=reflect(ray,n);
  float falloff=pow(1.-abs(dot(n,ray)),3.);
  vec3 low=vec3(.023,.034,.047);
  vec3 sky=mix(vec3(.04,.075,.14),vec3(.46,.59,.71),sun);
  vec3 field=mix(low,sky,smoothstep(-.13,.51,r.y));
  vec2 cell=vec2(P.x*.53+3.6*r.x,P.y*.381+3.21*r.y);
  vec2 q=abs(fract(cell)-.5);
  vec2 crop=1.-smoothstep(vec2(.195,.265),vec2(.221,.311),q);
  float four=step(.016,q.x)*step(.012,q.y);
  float row=crop.x*crop.y*four*step(.388,h(floor(cell)))*(1.-smoothstep(.4,.75,r.y));
  field+=row*vec3(.84,.49,.18)*(.18+.66*wet);
  float seam=min(min(st.x,1.-st.x),min(st.y,1.-st.y));
  vec2 dropUV=st*vec2(87.,116.);
  float fleck=h(floor(dropUV));
  float bead=(1.-smoothstep(.023,.24,length((fract(dropUV)-.5)*vec2(1.72,.92))))*step(.81,fleck);
  field+=vec3(.32,.331,.372)*wet*bead;
  field+=vec3(.072,.097,.12)*wet*(1.-smoothstep(0.,.091,seam))*noise(st*vec2(48.,26.));
  float a=.256+falloff*.37+.23*wet*bead+.026*noise(st*11.);
  if(!gl_FrontFacing)a*=.461;
  gl_FragColor=vec4(fog(field),a);
 }`,{},{transparent:true,depthWrite:false})
}
// Rounded half-plan for the PCC bonnet and the canopy of the later cars.
function bow(g,top,depth,front,color){
 const s=new T.Shape()
 s.moveTo(-1.151,-.076);s.lineTo(-1.145,.053)
 s.bezierCurveTo(-1.03,front*.68,-.465,front,0,front)
 s.bezierCurveTo(.465,front,1.03,front*.68,1.145,.053)
 s.lineTo(1.151,-.076);s.closePath()
 let geo=new T.ExtrudeGeometry(s,{steps:1,depth,bevelSize:.014,bevelThickness:.019,bevelSegments:3,curveSegments:11})
 let shell=mesh(g,geo,'enamel',color,0,top,0);shell.rotation.x=pi/2
}
export function coachFace(body,k,type,base,main,pane,lit,rounded){
 const classic=type===0,pcc=type===1,bus=type===2,newer=type===3,arched=pcc||newer
 const cap=group(body,k*5.88,0,0,k*pi/2)
 let depth=arched?.347:.073
 if(arched){
  bow(cap,1.333,.802,.346,main)
  bow(cap,2.842,.365,.33,base)
  bow(cap,3.012,.181,.285,base)
  bow(cap,1.343,.063,.364,base)
  bow(cap,.653,.142,.379,steel)
  for(let j=0;j<3;j++){
   let a=.704+j*.034
   line(cap,[[-1.148,a,.085],[-.689,a,.293],[0,a,.353],[.689,a,.293],[1.148,a,.085]],.011,pcc?0xa9a59e:0x426f6e,'metal',32)
  }
 }else{
  box(cap,0,1.352,0,2.18,.089,.148,base)
  rounded(cap,0,.595,0,2.341,.164,.394,.066,iron,'metal')
 }
 for(let x of [-1.094,0,1.094])box(cap,x,1.943,x===0?depth:.077,x===0?.055:.102,1.247,.085,base,'enamel')
 for(let side of [-1,1]){
  let half=group(cap,side*.545,1.936,arched?.211:.072,arched?side*.207:0)
  let height=1.06
  board(half,0,0,.004,1.056,height,pane)
  for(let j of [-1,1]){
   box(half,0,j*.557,.004,1.099,.055,.113,base,'enamel')
   box(half,0,j*.526,.019,1.055,.016,.035,iron,'rubber')
   box(half,j*.523,0,.02,.021,1.052,.03,iron,'rubber')
  }
  if(!newer&&k>0){
   rod(half,[-.393*side,-.529,.054],[.038*side,-.063,.059],.009,black,'metal')
   rod(half,[-.181*side,-.38,.05],[.231*side,.193,.05],.011,black)
   rod(half,[-.393*side,-.529,.037],[-.393*side,-.529,.077],.032,steel,'metal')
  }
  bake(half)
  if(!newer){
   line(cap,[[1.028*side,2.301,.069],[1.216*side,2.33,.177],[1.331*side,2.24,.228],[1.331*side,2.199,.228]],.012,iron,'metal',16)
   rounded(cap,1.331*side,2.094,.228,.127,.252,.063,.022,iron,'metal')
  }
 }
 let route=newer?'15   DELAWARE':bus?'15   GIRARD':classic?'15   RICHMOND':'15    RICHMOND'
 let wide=pcc?1.657:1.874
 rounded(cap,0,2.681,depth-.024,wide,.346,.174,.049,classic?0x634231:iron,'enamel')
 board(cap,0,2.681,depth+.066,wide-.114,.279,surface('lit',label(route,'#10191b',newer?'#bfffff':'#ffcf94',5.39,'600 100px Barlow',.067,false),1.971))
 for(let x of [-1,1]){
  let z=depth-.063
  rod(cap,[x*.872,2.651,z-.065],[x*.872,2.651,z+.042],.047,steel,'metal',.048,18)
  rod(cap,[x*.872,2.651,z+.043],[x*.872,2.651,z+.057],.036,k===1?0xffbb65:0xde402c,lit,.034,16)
 }
 for(let x of ((pcc||classic)&&k===1)?[0]:[-.786,.786]){
  let back=arched?depth-.204*x*x:depth
  let rad=k>0?.152:.106
  rod(cap,[x,1.017,back-.064],[x,1.017,back+.065],rad+.028,0x775e41,'metal',rad+.019,32)
  rod(cap,[x,1.017,back+.066],[x,1.017,back+.088],rad+.002,iron,'metal',rad-.014,32)
  rod(cap,[x,1.017,back+.089],[x,1.017,back+.097],rad-.026,k>0?0xffe5b8:0xaa281e,surface('litAlways',null,k>0?3.91:1.42),rad-.026,32)
  const bulb=glow(cap,x,1.017,back+.108,k>0?2.462:1.256,k>0?0xffce91:0xff3014,.56)
  animate(e=>bulb.material.opacity=.72-.55*e.sun)
 }
 if(pcc||classic){
  for(let side of [-1,1]){
   let w=classic?.627:.567
   let baseZ=pcc?.267:.073
   let wing=group(cap,side*.642,.96,baseZ,pcc?side*.231:0)
   if(pcc)for(let j=0;j<3;j++)box(wing,0,.041*j,0,w-.076*j,.011,.024,0xe0be75,'metal')
   else for(let j=0;j<5;j++)box(wing,0,.046*j,0,w,.018,.027,0x412921)
   for(let ax of [-.3,.3])rod(wing,[ax,.221,0],[ax,.221,.022],.012,brass,'metal')
   bake(wing)
  }
 }
 if(classic)for(let j=0;j<12;j++)rod(cap,[-.901+j*.164,.568,.19],[-.901+j*.164,.229,.45],.015,iron)
 if(classic)rod(cap,[-1.015,.234,.45],[1.015,.234,.45],.03,iron)
 if(newer){
  line(cap,[[-1.068,2.446,.121],[-1.054,1.464,.14],[-.951,1.333,.198],[0,1.322,.394],[.951,1.333,.198],[1.054,1.464,.14],[1.068,2.446,.121]],.021,0xa6e1de,lit,50)
 }
 if(k===1&&!newer){
  const driver=group(cap,-.485,0,-.479)
  orb(driver,0,1.869,0,.228,.328,.168,0x203041,'cloth')
  rod(driver,[0,2.083,0],[0,2.228,.025],.075,0x7c4a32,'skin')
  orb(driver,0,2.278,.021,.102,.141,.104,0x8c5f47,'skin')
  orb(driver,0,2.351,.016,.124,.099,.128,0x292939,'cloth')
  orb(driver,0,2.334,.106,.123,.015,.079,0x22242b)
  for(let side of [-1,1]){
   rod(driver,[side*.183,2.014,0],[side*.218,1.763,.141],.066,0x203041,'cloth')
   rod(driver,[side*.218,1.763,.141],[side*.191,1.867,.381],.056,0x203041,'cloth')
   orb(driver,.191*side,1.86,.386,.046,.051,.062,0x8c5f47,'skin')
  }
  box(driver,0,1.603,.382,.894,.374,.342,0x2b3135)
  box(driver,0,1.793,.38,.823,.032,.292,0x544a3a)
  bake(driver)
 }
 bake(cap)
}
export function runningGear(g,type){
 const bus=type===2,early=type===0
 if(bus)return
 for(let side of [-1,1]){
  for(let mid of [-3.609,3.609]){
   let frame=group(g,mid,0,side*.95)
   box(frame,0,.359,0,1.922,.108,.112,0x2d2b29,'metal')
   for(let offset of [-.691,.691]){
    box(frame,offset,.343,.072*side,.24,.199,.083,0x555248,'metal')
    rod(frame,[offset,.343,.09*side],[offset,.343,.144*side],.069,0x25211d,'metal',.061,13)
   }
   for(let offset of [-.352,.352]){
    rod(frame,[offset,.364,.098*side],[offset,.472,.098*side],.06,0x292528)
    for(let j=0;j<4;j++)rod(frame,[offset,.376+j*.022,.098*side],[offset,.388+j*.022,.098*side],.071,0x52514a,'metal')
   }
   if(!early)box(frame,0,.439,.124*side,1.99,.027,.034,0x46443c)
   bake(frame)
  }
 }
}
