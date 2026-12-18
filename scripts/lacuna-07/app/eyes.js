import {T,V,U,sin,cos,PI,TAU,seed,mix,clamp,smooth,bell,common,group,mesh,wrap,gate} from './core.js'
import {SEAM,BROW} from './rig.js'
import {Braid} from './water.js'
import {std} from './set.js'
const COUNT=264
// The same lens can be carried on a material frame, the cylinder, or the room.
function lensGeometry(seg){
 const geo=new T.BufferGeometry(),p=[],uv=[],idx=[]
 // A clear corneal vault, two hinged flaps and a narrow raised meniscus at each free edge.
 for(let k of [0,1,-1,2,-2]){
  let start=p.length/3,rows=k===0?seg:Math.abs(k)===1?Math.floor(seg*.46):seg>=64?11:5
  for(let j=0;j<=rows;j++)for(let i=0;i<=seg;i++){
   p.push(i/seg*2-1,j/rows,k);uv.push(i/seg,j/rows)
   if(i*j){let n=start+j*(seg+1)+i;idx.push(n-seg-2,n-seg-1,n,n-seg-2,n,n-1)}
  }
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx)
 return geo
}
export const eyeVert=`
attribute vec4 growth;
varying vec3 P,N,local,X,Y,Z;
varying vec4 state;
varying vec2 st;
uniform float time;
vec3 vault(float a,float b,float k){
 float side=sign(k);
 float rim=sqrt(max(.0,1.-a*a)),g=growth.x;
 float y=(b*2.-1.)*rim*.86;
 float z=.64*sqrt(max(.0001,1.-a*a-y*y))-.105;
 float x=a;
 if(k!=0.){
  float span=(side>0.?.83:.68)*(.986+.012*sin(a*17.+growth.y)+.011*cos(29.*a+growth.y*.3));
  float stuck=(1.-smoothstep(.12,.48,g))*.78*exp(-pow(abs((a-.23)*5.),2.));
  float split=sign(k)*g*span*pow(rim,1.55)*(1.-stuck);
  float mid=(.093*sin(a*4.+growth.y*8.)+.029*sin(a*11.))*(1.-g)*rim;
  float q=abs(k)>1.5?b*.043:b;
  x=a*(1.+.32*q);y=mid*(1.-q)+mix(split,side*rim*1.24,q);
  float curve=max(.0001,1.-.86*x*x-.94*y*y);
  z=.68*sqrt(curve)-.088+.102*sin(q*3.14159)+.012*sin(a*29.+b*2.)*sin(q*3.14159);
  z-=.414*smoothstep(.61,1.,q);
  float fold=.59*sin(7.1*a+q*22.+2.04*sin(a*8.))+ .22*sin(35.*a+9.7*q+.83*cos(16.*a));
  z+=.022*fold*sin(3.14159*q)*rim;
  if(abs(k)<1.5){float curl=.037*cos(a*16.+growth.y*7.)+.029*sin(26.*a+growth.y);y+=side*rim*curl*q*q;x+=.051*a*sin(q*5.4)*q;}
  if(abs(k)>1.5)z+=.009+.026*sin(b*3.14159);
 }
 return vec3(x,y,z);
}
void main(){
 mat4 m=modelMatrix*instanceMatrix;
 X=normalize(m[0].xyz);Y=normalize(m[1].xyz);Z=normalize(m[2].xyz);
 float a=position.x,b=position.y,k=position.z;
 local=vault(a,b,k);P=(m*vec4(local,1.)).xyz;
 N=normalize(X*local.x+Y*local.y+Z*(local.z+.105)*2.44);
 #ifdef WET_MACRO
 // Sample the same hinged material, including the bit still sticking to
 // the cornea. The bar's highlight must roll through, not jump per facet.
 if(abs(k)>.5&&abs(a)<.9999){
  vec3 du=mat3(m)*(vault(a+.00081,b,k)-vault(a-.00081,b,k));
  vec3 dv=mat3(m)*(vault(a,b+.0012,k)-vault(a,b-.0012,k));
  vec3 face=cross(du,dv);N=length(face)>1.e-17?normalize(face)*sign(k):N;
 }
 #endif
 state=growth;st=uv;
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`
const eyeFrag=`
${common}
varying vec3 P,N,local,X,Y,Z;
varying vec4 state;
varying vec2 st;
varying float layer;
uniform vec3 gaze;
uniform float lookAway,opacityBody,wallEye;uniform vec4 peel;
void main(){
 vec3 v=normalize(cameraPosition-P),n=normalize(N),l=normalize(lamp-P);
 float k=layer,j=state.y,open=state.x;
 vec2 p=local.xy;
 vec2 tc=p*vec2(.155,.12)+vec2(j*.53,j*.87);
 vec3 tissue=texture2D(mapBio,tc).rgb,fine=texture2D(mapBio,tc*4.87).rgb;
 vec3 illumination=vec3(.33,.43,.51)*(.44+white*.49)+vec3(.95,.88,.79)*(.11+lit*(.13+.82*sat(.44+.56*dot(l,n))));
 vec3 color;
 if(abs(k)>.01){
  float rim=abs(k)>1.5?1.:0.;
  #ifndef WET_MACRO
  vec3 face=normalize(cross(dFdx(P),dFdy(P)));if(dot(face,n)<0.)face=-face;
  n=normalize(mix(n,face,.72));
  #endif
  if(dot(v,n)<0.)n=-n;
  float wrinkle=noise(p*vec2(29.,6.)+tissue.rg);
  float crease=sin(33.*st.y+2.*sin(4.*p.x)+3.*fine.g+2.*wrinkle);
  float crypt=pow(sat(.5+.5*sin(st.y*92.+5.*sin(p.x*7.)+3.*wrinkle)),6.);
  vec3 base=mix(vec3(.225,.049,.038),vec3(.55,.364,.247),smoothstep(.0,.86,st.y)*(1.-rim));
  base*=.54+.27*tissue.g+.084*crease+.13*fine.g+.16*noise(tc*32.)+.12*wrinkle-.086*crypt;
  base=mix(base,vec3(.16,.029,.014),sat(tissue.r*1.12+fine.r*.46+fine.b*.62));
  base=mix(base,vec3(.195,.051,.033)*(.43+.48*wrinkle+.15*crease),rim);
  base*=.68+.32*smoothstep(0.,.1,st.y);
  if(wallEye>1.5&&rim<.5){
    float soft=smoothstep(.44,.96,st.y);
    base=mix(base,vec3(.228,.097,.067)*(.58+.19*wrinkle+.28*tissue.g+.24*fine.g-.19*crypt),soft);
  }
  n=normalize(n+.095*(fine.gbr-.27)+.084*(tissue.grb-.2)+.132*rim*(Y*sin(st.y*2.5)+X*sin(p.x*24.)));
  float wet=.16+rim*.68;
  #ifdef WET_MACRO
  // Shallow blebs follow the stretched tissue coordinates. Resolve the
  // capillary edge separately from the broad, low-frequency lid surface.
  vec2 folds=vec2(st.x,st.y);
  float rift=sin(folds.x*54.+4.41*wrinkle+1.23*sin(16.*folds.x)+st.y*47.);
  float cell=noise(p*162.+fine.rg+.72*tissue.gb);
  float pore=smoothstep(.73,.94,cell)*smoothstep(.027,.35,folds.y)*(1.-rim);
  float pool=peak((st.y-.066-.016*rift)*28.)*(1.-rim);
  float cap=peak((st.y-.52-.11*rift)*4.5)*rim;
  vec3 tangent=normalize(X-n*dot(X,n)+vec3(.0001));
  vec3 up=normalize(cross(n,tangent));
  base*=1.-.23*pore+.067*rift*(1.-rim)-.102*pool;
  n=normalize(n+(tangent*(cell-.48)*.059+up*(rift*.041+.064*crypt))*(1.-.71*rim));
  wet*=.93+.52*cap+.66*pool+.27*cell;
  illumination*=.9+.14*sat(.5+.5*dot(n,l));
  #endif
  color=base*illumination+glint(P,n,v,.065)*wet+vec3(.017,.012,.009)*rim;
 }else{
  vec3 aim=normalize(gaze-P);
  vec2 axis=vec2(dot(aim,X),dot(aim,Y));
  axis=mix(vec2(.2*sin(j*87.+time),.134*cos(19.*j+time*.79)),axis*.49,state.z);
  if(j<.084&&j>.008)axis*=.2;
  if(wallEye>1.5){
    // A ring of sight converges on the chamber axis, behind the lens.
    vec2 toward=vec2(-sin(atan(P.x,P.z)),-P.y);
    axis=mix(.49*vec2(dot(aim,X),dot(aim,Y)),.484*toward/max(.048,length(toward)),1.-state.z);
  }
  axis=mix(axis,vec2(-.48,.176),lookAway);
  axis*=.84+.19*sin(j*95.);
  axis+=vec2(sin(time*1.7+24.*j),cos(time*1.14+83.*j))*(1.-state.z)*.11;
  vec2 refractView=vec2(dot(v,X),dot(v,Y))*.10;
  vec2 ip=(p-axis*.75-refractView)*vec2(1.,1.035);
  float rad=length(ip),angle=atan(ip.y,ip.x);
  float pupil=.176+.103*state.w+.045*sin(j*168.)+.003*sin(19.*angle+j)+.0025*sin(27.*angle);
  float dark=smoothstep(pupil-.009,pupil+.005,length(ip*vec2(.89,1.16)));
  float phase=angle+.042*sin(angle*8.+j*47.)+.073*sin(9.*rad+j*6.);
  phase+=.034*(noise(ip*28.)-.5)+.082*(noise(ip*8.)-.5);
  float crypts=noise(ip*42.+.75*noise(ip*16.));
  float coll=noise(vec2(phase*17.,rad*37.+crypts));
  float fil=noise(vec2(phase*31.,rad*9.))*.44+noise(vec2(phase*71.,rad*11.))*.38+noise(vec2(phase*194.,rad*22.))*.36;
  float fan=.5+.5*sin(phase*167.+rad*5.+fil*6.);
  float rosary=peak((rad-.339-.015*sin(phase*14.)-.04*fil-.035*crypts)*64.);
  float iris=1.-smoothstep(.553,.595,rad);
  vec3 ir=mix(vec3(.038,.067,.055),vec3(.355,.189,.057),(1.-smoothstep(.245,.545,rad)));
  ir=mix(ir,vec3(.102,.277,.27),smoothstep(.61,.8,j)*.56);
  ir*=.15+fil*fil*1.27+.24*fan+rosary*1.17+.39*coll;
  ir*=.5+.41*noise(ip*10.)+.48*crypts;
  ir=mix(ir,vec3(.015,.011,.006),smoothstep(.73,.96,crypts)*.77);
  ir+=vec3(.11,.086,.04)*pow(crypts,6.);
  ir*=.57+.43*smoothstep(.18,.57,rad);
  ir*=1.-.69*peak((rad-.535)*23.);
  ir+=vec3(.28,.128,.046)*peak((rad-pupil-.016)*82.);
  vec3 sclera=mix(vec3(.317,.241,.153),vec3(.22,.061,.027),sat(1.18*tissue.r+.71*fine.r+.3*tissue.b+.37*length(p)));
  vec3 base=mix(sclera,ir,iris)*dark+vec3(.003,.005,.006)*(1.-dark);
  float shadow=smoothstep(.02,.33,open-abs(p.y)*1.21);
  base*=.17+.83*shadow;
  base*=.6+.4*smoothstep(.05,.43,open-p.y);
  base*=.34+.66*smoothstep(.01,.175,open*.715*max(.0,1.-p.x*p.x)-abs(p.y));
  base*=.92+.16*noise(ip*89.);
  #ifdef WET_MACRO
  // Actual aperture shadow: asymmetric stuck region, closing edge and
  // low grazing light. The iris sits underneath; the reflection does not.
  float rx=sqrt(max(.0001,1.-p.x*p.x));
  float anchor=(1.-smoothstep(.12,.48,open))*.78*peak((p.x-.23)*5.);
  float lip=(.093*sin(p.x*4.+j*8.)+.029*sin(p.x*11.))*(1.-open)*rx;
  float arc=open*pow(rx,1.55)*(1.-anchor)*(.986+.012*sin(p.x*17.+j)+.011*cos(29.*p.x+j*.3));
  float dt=lip+arc*.83-p.y,db=p.y-lip+arc*.68;
  base*=.59+.41*smoothstep(0.,.17,min(dt,db));
  base+=vec3(.049,.034,.018)*peak((min(dt,db)-.012)*66.)*open;
  #endif
  float cloud=smoothstep(.72,.95,j)*(.56+.27*fine.g);
  color=mix(base*illumination,vec3(.208,.241,.213)*(.56+.32*crypts+.19*fil+.16*noise(ip*26.))*illumination,cloud);
  n=normalize(n+.012*(fine.gbr-.17));
  vec3 R=reflect(-v,n);
  vec3 envLight=textureCube(env,vec3(-R.x,R.yz)).rgb;
  if(wallEye>1.5&&wallEye<2.5){
   // Seen through two wells. Reflect the rails as separate narrow
   // sources and leave enough latitude to read the narrow pupil.
   float bar=peak((abs(R.x)-.148)*54.)*peak((R.y-.159)*11.);
   color+=envLight*.16+vec3(.237,.305,.269)*bar;
  }else color+=glint(P,n,v,.006)*.7+envLight*(.15+.47*pow(1.-sat(dot(n,v)),3.));
  color+=vec3(.36,.43,.48)*pow(sat(dot(R,normalize(vec3(-.51,.89,.021)))),144.);
  color+=vec3(.088,.093,.078)*pow(1.-sat(dot(n,v)),2.);
 }
 if(wallEye>2.5){
   color=mix(vec3(.011,.031,.029),color*vec3(.749,1.04,.98),(.118+.78*open)*exp(-.071*max(0.,P.z-6.)));
 }else if(wallEye>1.5){
   vec2 delta=local.xy;
   float surround=1.-smoothstep(.41,1.08,length(delta));
   float pupil=1.-smoothstep(.078,.258,length(delta+vec2(.014,.017)));
   color=color/(1.+color*.66);
   color=mix(color,vec3(.009,.013,.014),pupil*.45);
   color+=vec3(.29,.47,.48)*peak(length((delta-vec2(-.166,.216))*vec2(27.,10.)));
   color=mix(vec3(.005,.016,.016),color*vec3(.64,.97,1.09),(.12+.63*state.x)*(.14+.86*surround));
 }
 else if(wallEye>.5&&P.z>5.4)color=mix(vec3(.008,.029,.033),color,exp(-.095*(P.z-5.38)));
 if(flatMode>.5)color=vec3(.17+.31*sat(dot(n,l)));
 if(wallEye<.5&&peel.w<1.&&dot(P,peel.xyz)>peel.w)discard;
 if(opacityBody<.999&&wallEye<.5&&hash(floor(gl_FragCoord.xy))>opacityBody)discard;
 gl_FragColor=vec4(color,1.);
}`
export function eyeBatch(g,u,n,seg,wall=0){
 let geo=lensGeometry(seg),data=new T.InstancedBufferAttribute(new Float32Array(n*4),4)
 geo.setAttribute('growth',data)
 const mat=new T.ShaderMaterial({defines:seg>=64?{WET_MACRO:1}:{},uniforms:{...u,...U({wallEye:wall})},side:T.DoubleSide,vertexShader:eyeVert.replace('attribute vec4 growth;','attribute vec4 growth; varying float layer;').replace('state=growth;','layer=k;state=growth;'),fragmentShader:eyeFrag})
 let inst=new T.InstancedMesh(geo,mat,n);inst.frustumCulled=false;inst.renderOrder=2;g.add(inst)
 return {inst,data,put:(i,m,o,j,f,d)=>{inst.setMatrixAt(i,m);data.setXYZW(i,o,j,f,d)},done:()=>{inst.instanceMatrix.needsUpdate=true;data.needsUpdate=true}}
}
export class Colony{
 constructor(g,u,rig){
  this.rig=rig;this.big=eyeBatch(g,u,1,128);this.small=eyeBatch(g,u,COUNT,15)
  let rnd=seed(665),members=this.members=[]
  for(let i=0;i<=COUNT;i++){
   let a=rnd()*TAU,b=rnd()*TAU
   if(i%3===0)b=1.59+.46*sin(11*a)+(rnd()-.5)*.57
   if(i%7===0)b=4.48+.47*cos(a*9)+(rnd()-.5)*.47
   if(i>0&&i<86){a=(i*2.39)%TAU;b=1.19+(rnd()-.5)*1.49}
   let r=.0067+rnd()**2*.022
   if(i&&Math.hypot(wrap(a-SEAM)*.45,wrap(b-BROW)*.16)<.107){a+=.4}
   if(!i){a=SEAM;b=BROW;r=.064}
   let p=rig.at(a,b,.992)
   for(let other of members)if(p.distanceToSquared(other.base)<(other.r+r)**2*1.54)r*=.39
   members.push({a,b,r,base:p,j:i?rnd():.002,k:rnd(),seed:rnd()})
  }
  this.matrix=new T.Matrix4()
  this.bridges=new Braid(g,19,14,.000185,std(0xd7b098,.12,.142,{transparent:true,opacity:.72,emissive:0x351e10}))
  this.bridges.obj.renderOrder=6
  this.heroFrame=new T.Matrix4()
  this.lastTime=-100

 }
 update(s){
 const {rig,big,small,matrix:m}=this
 let dt=s.t-this.lastTime;this.lastTime=s.t
 let i=0
 for(let member of this.members){
  let {a,b,r,j,k,seed}=member,hero=i===0
  let e=rig.basis(a,b,1.002),progress=hero?s.eye:smooth(0,.11,s.wave-(.16+.64*(1.-cos(a-SEAM))*.5+.11*k))
  let mature=hero?s.blister:smooth(0,1,s.buds+k*.31)
  let size=hero?mix(.036,1,mature):mix(.29,1,mature)
  let blink=bell((s.t+k*6.1)%(6.+seed*4.2),1.5,.134)*progress
  let dilate=clamp((1.-Math.max(0,e.z.dot(s.L.clone().sub(e.p).normalize()))*s.lit)+.09*sin(s.t*(.41+j)+k*4))
  // The clear lens catches the moving bar immediately. The muscle behind it
  // does not: young and cloudy pupils lag by different amounts.
  if(member.aperture==null||dt<0||dt>.45||dt===0)member.aperture=dilate
  else member.aperture=mix(member.aperture,dilate,1.-Math.exp(-dt/(.095+.51*seed+.17*j)))
  dilate=member.aperture
  let o=progress*(1.-blink*.97)*(1.-s.relief)*(1.-s.startle*.48)
  if(s.feign)o*=1.-s.feign*(hero?.93:j>.968?.24:1.)
  if(s.experiment&&s.probe&&!hero&&s.sampleArc!=null) {
    const delta=Math.hypot(wrap(a-s.sampleArc)*.44,wrap(b-s.pinB)*.13)
    o*=smooth(.043,.103,delta)
  }
  if(s.experiment&&s.communication)o*=1.-s.communication*.71
  if(hero) {this.hero=e;this.open=o}
  let lift=hero?.16+.31*mature:.051+.22*k
  let center=e.p.clone().addScaledVector(e.z,lift*r*size)
  let v=r*size*(1.+s.stress*.09)
  m.makeBasis(e.x,e.y,e.z).scale(V(v,v*(.85+.175*seed),v*(.84+.23*k))).setPosition(center)
  if(hero)this.heroFrame.copy(m)
  ;(hero?big:small).put(hero?0:i-1,m,o,j,hero?s.lock:smooth(.25,.99,progress)*(j>.84?.26:1),dilate)
  i++
 }
 big.done();small.done()
 const live=this.bridges.obj.visible=s.f>=141&&s.f<=154.3&&this.open>.006
 if(live){
  const g=this.open
  this.bridges.update((p,i,v)=>{
   const x=-.85+1.70*(i+.25*sin(i*28.97))/18
   const rim=Math.sqrt(1.-x*x),stuck=(1.-smooth(.12,.48,g))*.78*bell(x,.23,.2)
   const mid=(.093*sin(x*4.+.016)+.029*sin(x*11.))*(1.-g)*rim
   let w=g*rim**1.55*(1.-stuck)
   const y=mid+w*mix(-.68,.83,v),q=sin(PI*v)
   const z=.68*Math.sqrt(Math.max(.0001,1.-.86*x*x-.94*y*y))-.081+.026*q
   p.set(x+q*(.012*sin(i*14.23)+.012*v),y,z).applyMatrix4(this.heroFrame)
  },(i,v)=>{
    let release=.157+.554*((.31+i*.617)%1)
    return .001+(.63+.37*cos(i*29.4))*(.48+1.26*Math.abs(v-.5)+.37*bell(v,.21,.12))*(1.-smooth(release-.047,release,g))
  })
 }

 }
}
