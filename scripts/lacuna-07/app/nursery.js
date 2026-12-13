import {T,V,TAU,PI,group,mesh,sin,cos,U,seed,clamp,smooth,mix,bell,gate,common} from './core.js'
import {eyeBatch} from './eyes.js'
import {box,basic,batch} from './set.js'
import {Larva,patches} from './larva.js'

// Beyond the shutter. This gallery exists in the reflected view as well as
// the real view. The wet cases, foetuses and vascular lines are separate
// closed surfaces in a single, continuous set of polar coordinates.
const vertex=`
attribute vec4 lane;
varying vec3 P;
varying vec2 st;
varying vec4 detail;
uniform float time,reply,swell,wave;
const float pi=3.14159265, tau=2.*pi;
float sq(float f){return f*f;}
float rush(float z){return exp(-sq((z-wave)*.74));}
float R(float a,float z){
 float w=smoothstep(5.15,13.,z),h=.023*sin(3.*a+z*.67)+.057*cos(2.*a+.84*z);
 return (1.398+.142*(z-5.)+.118*sin((z-5.)*1.37)*w)
   *(1.+h*w+.019*cos(a*16.+.66*z)+.007*sin(7.*a+z*.51+time*.43))
   -.035*w*sin(.86*time-.9*z)-.045*rush(z);
}
vec3 locate(float a,float z,float delta){
 float r=R(a,z)+delta;
 return vec3(r*1.111*sin(a)+.077*sin(z*.68),r*cos(a)-.097,z);
}
varying vec3 N;
vec3 pointAt(vec2 coord){
 float u=coord.x,v=coord.y;
 vec3 p=vec3(0.);
 #ifdef WALL
  float a=u*tau,z=5.14+16.52*v;
  float fold=.039*cos(41.*a+z*.81+sin(7.*a+z*.63))+.017*sin(73.*a+z*.98);
  p=locate(a,z,fold);
 #endif
 #ifdef RIM
  float a=u*tau,b=v*tau;
  float z=lane.x+.116*sin(a*3.+lane.z*4.)+.039*sin(17.*a);
  float r=lane.y*(1.+.139*cos(4.*b+a*19.3)+.044*sin(58.*a+3.*b));
  p=locate(a,z+sin(b)*r,-.095+r*cos(b));
 #endif
 #ifdef LINES
  float z=5.21+u*15.9,b=v*tau;
  float a=lane.x+z*(.022+.008*lane.w)+.096*sin(1.89*z+lane.w*4.)+.073*cos(.96*z+lane.w*.71)+.017*sin(lane.w*14.+z*4.3);
  float r=lane.y*(1.+.28*sin(z*12.+lane.w)+.29*rush(z));
  p=locate(a+sin(b)*r/R(a,z),z,-.14-.072*sin(z*1.61+lane.z)-cos(b)*r);
 #endif
 #if defined(CASE) || defined(BROOD) || defined(VEIN)
  float a=lane.x,z=lane.y,scale=lane.z,k=lane.w;
  vec3 n=vec3(-sin(a),-cos(a),0.),right=vec3(cos(a),-sin(a),0.);
  vec3 base=locate(a,z,-.223);
  float awake=.66*rush(z)+.14*sin(1.43*time-.52*z+k*3.);
  float h=scale*(1.+.055*awake),q=u*tau;
  float s=sin(a)*.8+cos(k*8.)*.54;
  vec3 X=right*cos(s)+vec3(0.,0.,sin(s)),Y=right*(-sin(s))+vec3(0.,0.,cos(s));
  #ifdef CASE
   float j=(v-.5)*pi;
   vec3 axis=X*(.403*cos(q)*cos(j))+Y*(.607*sin(j))+n*(.316*sin(q)*cos(j));
   p=base+h*axis*(1.+.039*cos(12.*q+3.*j)+.015*sin(9.*j+8.*q));
  #endif
  #ifdef BROOD
   float b=v*tau,off=sin(.47*time-2.*k+z*.23)*.21;
   float wobble=.025*sin(3.*q+4.*k+1.36*time);
   float r=.055+.029*cos(q-.3)+.005*sin(q*8.+b*6.)+.014*rush(z)+.024*sin(.7+3.*k);
   p=base+h*(X*((.191+wobble+r*sin(b))*cos(q+off))+Y*((.292+r*sin(b))*sin(q))+n*(.049+.048*cos(q*3.+k)+r*cos(b)));
  #endif
  #ifdef VEIN
   float w=u,b=v*tau;
   float dc=(.012+.005*cos(41.*w+lane.w))*cos(b);
   p=base+h*(X*(.023*cos(w*11.+k)) + Y*(.19+.77*w+.012*sin(b)) +n*(.058+.15*sin(w*3.)+dc-.196*w*w));
  #endif
 #endif
 #ifdef SEAL
   float q=u*tau,r=.04+v*5.17,z=20.55+1.19*v+.21*sin(27.*q+v*14.+.07*time)*v+.106*cos(62.*q+v*26.)*v;
   p=vec3(sin(q)*r,cos(q)*r-.26,z);
 #endif
 return p;
}
void main(){
 st=uv;detail=lane;
 P=pointAt(uv);
 vec3 U=pointAt(uv+vec2(.0004,0.))-P,V=pointAt(uv+vec2(0.,.0004))-P;
 N=normalize(cross(U,V));
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}
`
const fragment=`
${common}
varying vec3 P;
varying vec2 st;
varying vec4 detail;
varying vec3 N;
uniform float wave,reply,swell,curtain;
void main(){
 vec3 n=normalize(N),v=normalize(cameraPosition-P);
 if(dot(n,v)<0.)n=-n;
 vec3 ln=normalize(vec3(-.97,.79,6.6)-P);
 vec3 q=texture2D(mapBio,st*vec2(2.,1.)).rgb;
 vec3 m=texture2D(mapBio,st*vec2(7.,4.)+vec2(.38,.72)).rgb;
 n=normalize(n+.134*(q.gbr-.26)+.066*(m.gbr-.22));
 float glancing=pow(1.-sat(dot(v,n)),2.);
 float beam=sat(dot(n,ln)*.56+.48);
 float spec=pow(sat(dot(reflect(-v,n),ln)),46.);
 float z=P.z,w=peak((z-wave)*.82),k=detail.w;
 float life=.1+.062*sin(3.*z-k*23.-1.13*time)+w*.63;
 float alpha=1.;
 vec3 shell=vec3(.074,.114,.116);
 #ifdef SEAL
  shell=vec3(.083,.164,.177)*(.63+.38*cos(27.*st.x*tau+st.y*14.));
 #endif
 #ifdef WALL
  vec3 wmap=texture2D(mapBio,st*vec2(9.,8.)).rgb;
  shell=mix(vec3(.006,.012,.017),vec3(.089,.069,.055),sat(.2+wmap.g-.55*wmap.b));
  shell*=.38+smoothstep(.31,.63,wmap.g);
  shell*=.49+.31*beam+.23*sin(72.*z+3.*m.g);
 #endif
 #ifdef RIM
  float flutes=pow(.5+.5*sin(245.*st.x+2.*m.g+q.b),3.);
  shell=mix(vec3(.188,.148,.116),vec3(.311,.288,.214),q.g)*(.66+.23*flutes);
  if(detail.w>.5)shell*=vec3(.25,.41,.54);
  shell*=.71+.32*sat(.5+.78*cos(tau*st.y));
 #endif
 #ifdef LINES
  shell=mix(vec3(.105,.014,.009),vec3(.204,.093,.054),sat(k));
  shell+=vec3(.32,.08,.007)*w*step(.43,k);
  shell*=.48+.58*q.g;
 #endif
 #ifdef VEIN
  shell=vec3(.213,.068,.018)*(.59+q.g+w);
 #endif
 #ifdef CASE
  float stripe=sat(.5+.5*cos(st.x*38.*pi+m.g*3.+q.b*2.));
  shell=mix(vec3(.024,.068,.064),vec3(.139,.204,.174),stripe*.23+.39*q.g+.38*glancing);
  shell+=vec3(.09,.031,.018)*life;
  float cap=sat(m.r*1.6+m.b*.85+q.r*.78+q.b*.49);
  shell=mix(shell,vec3(.11,.016,.013),cap);
  alpha=sat(.18+.67*glancing+.11*stripe+.77*cap+spec*.69);
 #endif
 #ifdef BROOD
  float edge=pow(sat(.44+.56*cos(19.*tau*st.x+6.*st.y+q.g)),3.4);
  float gold=sat((k-.56)*2.61);
  shell=mix(vec3(.073,.076,.049),vec3(.24,.086,.028),gold)*(.82+.15*edge);
  shell*=1.-sat(.84*m.b+1.2*q.r);
  shell+=vec3(.078,.035,.011)*life;
 #endif
 float exposure=.57+.43*beam;
 vec3 col=shell*exposure*(.56+.66*m.g);
 col*=vec3(.63,.761,.78)+vec3(.12,.106,.076)*white;
 col+=vec3(.71,.86,.83)*spec*.245+glint(P,n,v,.095)*.098;
 col+=vec3(.027,.051,.048)*glancing;
 #ifdef CASE
   vec3 R=reflect(-v,n);
   float gleam=peak((R.z+.72)*14.)*sat((R.y+.44)*1.48);
   col+=vec3(.39,.44,.43)*gleam+.14*textureCube(env,R).rgb;
   alpha=sat(alpha+.44*gleam);
 #endif
 #ifdef BROOD
  col+=vec3(.116,.031,.001)*(.06+.46*life+.74*w);
 #endif
 float depth=exp(-.116*max(z-5.36,0.));
 col=mix(vec3(.009,.025,.029),col*(.76+.77*w),depth)*curtain;
 col*=1.-.42*swell;
 if(flatMode>.5)col=vec3(.32+.2*n.y);
 gl_FragColor=vec4(col,alpha);
}
`
function gallery(g,u){
 const rnd=seed(7096)
 function batch(name,x,y,data,clear=false){
  const mat=new T.ShaderMaterial({uniforms:u,defines:{[name]:1},vertexShader:vertex,fragmentShader:fragment,
   side:T.DoubleSide,transparent:clear,forceSinglePass:true,depthWrite:!clear})
  const obj=mesh(g,patches(x,y,data),mat);obj.frustumCulled=false
  if(clear)obj.renderOrder=4
 }
 batch('WALL',228,95,[[0,0,0,0]])
 batch('SEAL',180,31,[[0,0,0,0]])
 const rims=[],lines=[],pods=[]
 for(let j=0;j<10;j++){
  const z=5.57+j*1.575
  const c=rnd()
  rims.push([z,.072+.064*rnd(),c,.2],[z+.215,.024+.026*rnd(),c,.74])
  for(let i=0;i<12;i++){
   if(j===0&&i%3===1||rnd()<.28)continue
   const angle=TAU*(i+.13+.47*rnd()+j*.36)/12
   pods.push([angle,z+.61+rnd()*.49,.55+j*.024+.39*rnd(),rnd()])
  }
 }
 for(let i=0;i<68;i++)lines.push([i*TAU/68+.014*rnd(),.006+.036*rnd()**2,rnd(),rnd()])
 batch('RIM',156,9,rims);batch('LINES',116,5,lines)
 batch('BROOD',34,11,pods);batch('VEIN',15,5,pods);batch('CASE',32,21,pods,true)
 // Range cues drift in front of the folded bodies, not across the screen.
 const count=1880,gp=new T.BufferGeometry(),pts=[]
 for(let i=0;i<count;i++)pts.push(rnd(),rnd(),rnd())
 gp.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 const dust=new T.Points(gp,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,
  vertexShader:`
   uniform float time,wave,swell,curtain;varying float strength;
   void main(){
    float z=5.24+position.z*12.35;
    float a=position.x*6.28318+.11*time+z;
    float r=.08+pow(position.y,.45)*(1.24+.077*(z-5.));
    float f=exp(-pow(abs(z-wave),2.));
    vec3 p=vec3(sin(a),cos(a),0.)*(r+.124*f+.19*swell)+vec3(0.,-.1,z+.15*cos(a)+.116*f);
    vec4 loc=viewMatrix*vec4(p,1.);
    gl_Position=projectionMatrix*loc;
    gl_PointSize=clamp((1.+3.*position.y)*3.6/max(1.,-loc.z),1.,6.);
    strength=(.08+.21*position.x+.12*f)*curtain;
   }`,
  fragmentShader:`varying float strength;void main(){
    gl_FragColor=vec4(.46,.61,.62,strength*(1.-smoothstep(.09,.5,length(gl_PointCoord-.5))));
  }`}))
 dust.frustumCulled=false;dust.renderOrder=8;g.add(dust)
 return pods
}
// Locate the lenses in the same receding polar bed as the transparent
// cases. Their sequence of attention travels back from the far end.
function sleepers(g,u,pods){
 const entries=pods.filter(([a,z,h,k])=>z<15&&k>.17)
 const eyes=eyeBatch(g,u,entries.length,27,3)
 const sites=entries.map(([a,z,h,k])=>{
  const w=smooth(5.15,13,z)
  let r=(1.398+.142*(z-5)+.118*sin((z-5)*1.37)*w)
  r*=1+(.023*sin(3*a+z*.67)+.057*cos(2*a+.84*z))*w+.019*cos(a*16+.66*z)
  const p=V(1.111*(r-.225)*sin(a)+.077*sin(z*.68), (r-.225)*cos(a)-.097,z)
  p.add(V(-.205*h*sin(a),-.205*h*cos(a),-.121*h))
  const dir=V(-.71*sin(a),-.71*cos(a),-.77).normalize()
  const x=V().crossVectors(V(0,1,0),dir).normalize()
  const y=V().crossVectors(dir,x)
  const size=h*(.118+.127*k)
  const mat=new T.Matrix4().makeBasis(x,y,dir).multiply(new T.Matrix4().makeRotationZ(.57*sin(2*a+5*k)))
  mat.scale(V(size,size*.896,size*.86)).setPosition(p)
  const start=246.6+(13.-z)*1.28+1.48*k
  return {mat,k,start,z}
 })
 return (b,t)=>{
   const {a,accept}=b
   for(let i=0;i<sites.length;i++){
     const {mat,k,start,z}=sites[i]
     const blink=bell(sin(.491*t+34.3*k),0,.067)
     const active=smooth(start,start+.73+1.47*k,a)
     const release=accept?1.-smooth(254.2+.48*z,258.6+.55*z,a):1.
     const aperture=active*release*(.83+.141*cos(1.37*t+17.76*k))*(1.-.991*blink)
     eyes.put(i,mat,aperture,k*.69,active,.29+.33*sin(t*.371+k*7))
   }
   eyes.done()
 }
}
export class Nursery{
 constructor(w){
  const g=this.g=group(w.scene);g.visible=false;g.userData.inCube=true
  this.u=U({reply:0,swell:0,wave:0,curtain:0})
  const pods=gallery(g,{...w.u,...this.u})
  this.sleepers=sleepers(g,w.u,pods)
  this.kin=new Larva(g,w.u,true)
  this.watcher=eyeBatch(g,w.u,1,108,2)
  this.giant=new T.Matrix4().makeScale(-2.43,2.42,-1.29).setPosition(.119,-.341,19.09)
  this.open=0
  // A survey light from the original human lab still runs through the
  // first few metres. Its stanchions disappear into the engulfing bed.
  const rail=group(g),m=w.well.m
  const strip=basic(0xb2ccbc,1.35)
  for(let side of [-1,1]){
    const x=side*1.427
    const rack=group(rail,x,-.521,7.4)
    rack.rotation.y=.103*side;rack.rotation.z=.28*side
    box(rack,m.brushed,0,0,0,.086,.123,4.28)
    box(rack,m.gasket,-.046*side,.017,0,.024,.046,4.27)
    box(rack,m.bronze,-.067*side,.063,0,.026,.019,4.36)
    for(let j=0;j<12;j++){
      let depth=-1.96+.357*j
      box(rack,m.nickel,0,0,depth,.141,.157,.037)
      box(rack,m.gasket,-.079*side,.016,depth,.017,.041,.022)
      if(j%5!==3&&j!==7)box(rack,strip,-.058*side,.011,depth+.176,.011,.014,.243)
    }
    for(let j=0;j<2;j++){
      let light=group(rail,.95*side,.895+.31*j,7.24+j*2.26)
      light.rotation.z=-.81*side;light.rotation.y=.081*side;light.rotation.x=-.155
      box(light,m.paint,0,.044,0,.205,.112,1.91)
      box(light,m.gasket,0,-.041,0,.159,.072,1.77)
      box(light,strip,0,-.078,0,.074,.021,1.604)
      for(let l=-3;l<=3;l++)box(light,m.dark,0,-.091,l*.216,.155,.023,.014)
    }
  }
  batch(rail)
 }
 update(s){
  const b=s.after
  this.g.visible=b?.a>=225&&s.incident==null
  if(!this.g.visible)return
  const {a,accept,rush,arrival,echo}=b,{t}=s
  const S=(i,j)=>smooth(i,j,a),B=(i,j)=>bell(a,i,j)
  const {body}=this.kin,u=this.u
  this.sleepers(b,t)
  const opening=accept?gate(254,262,266,272,a):S(261.3,266.4)
  this.open=opening*(1.-.99*B(269.04,.14))
  this.watcher.put(0,this.giant,this.open,.618,1.,.38+.13*sin(t*.79))
  this.watcher.done()
  // Answer: it approaches more softly, then backs away into the brood.
  // Refusal: on the final contraction the whole gallery wakes behind it.
  const surge=accept?.53*S(259,268.9):rush
  const release=accept?(1.-echo)/.42:.067*S(270,281)
  const front=surge*(1.-release)
  const undulate=.5+.5*sin(t*1.284-.39)
  u.reply.value=+accept
  u.swell.value=front
  u.curtain.value=.37+.53*S(230,242)+.1*undulate
  u.wave.value=a<252?mix(4,24,S(234.5,251.7)):a<271?mix(23,2,S(252,269.7)):mix(1,23,((a-271+(s.afterlab||0))%12)/12)
  const size=1.051+.44*S(241,260)+.045*undulate
  const x=.44*sin(.37*t)*(.84-.53*arrival-.215*front)+.12*front+(accept?.46*S(262,272):0)
  const y=-.11+.57*sin(.244*t)*(.7-.31*arrival-.27*front)-(accept?.27*S(258,272):0)
  const z=16.3-6.23*arrival+.37*sin(.43*t)*(1.-front)-3.496*surge+2.61*release
  body.position.set(x,y,z)
  body.rotation.set(-.12+.19*cos(t*.223),PI+.72*(1-arrival)*sin(.31*t)+.105*sin(.47*t)+(accept?.83*S(264,275):0),-.311+.165*sin(.641*t)+.99*(1.-arrival),'YXZ')
  body.scale.setScalar(size)
  const pump=accept?.28*B(264.48,1.63):1.31*B(266.75,.75)+.87*B(268.64,.65)
  const fan=clamp(.087+.26*S(238,246)+.54*S(248,261)+.085*undulate-.3*B(265,.93))
  const lids=clamp(.20*S(236,246)+.86*S(247,260)-.89*B(265.39,.69)-.81*release-(accept?.8*S(264,268):0))
  this.kin.update(t*.514,fan,clamp(pump),1.,.62*b.childBeat+.35*undulate,1.-release*.39,sin(.53*t)*.57,.54*front,lids,b.triad)
 }
}
