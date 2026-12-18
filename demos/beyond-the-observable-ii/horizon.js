import {T,V,C,pi,tau,sin,cos,pow,sqrt,abs,exp,max,min,floor,mix,sat,bump,smooth,group,put,instances,sky,beads,gleam,shader,vertex,vary,surface,addBlend,over,sphere,flat,track,rail,U,curve,tube,rng,dust,box,metal,bar,loop,texture,place,globals} from './matter.js'
import {planet,lamp,rockGeometry,shardMat,thunder,rings} from './bodies.js'
import {plume,vapor,spiral} from './weather.js'
import {sentinel,echo,lineOfSight,opening} from './motif.js'
import {orbit,photosphere,flare} from './stellar.js'
import {disk,cluster} from './cosmos.js'
import {sea,air,ridges,manta} from './ocean.js'

// A local impact-parameter model, not a geodesic integrator. Intersect both
// sweeps of a bent ray with a tilted luminous disk; even its reverse is visible.
const bending=`
uniform vec3 centre,axis,fire,edge;uniform float unit,flow,sideA;
uniform sampler2D stars;
vec3 annulus(vec3 x,float r,float b,float toward,float order){
 float d=length(x),s=atan(x.z,x.x);
 vec2 war=rot(.33*log(d+.1)-sec*.045/pow(max(.4,d),1.5))*x.xz;
 float ripple=fb(vec3(war*4.,d*22.-sec*.17));
 float fil=fb(vec3(war*2.+ripple,d*47.+ripple*3.+sec*.29));
 float a=gate(1.13,1.52,3.35,6.6,d+(.5-ripple)*.21);
 float hot=exp(-.92*abs(d-1.43));
 float w=(.16+.84*hot)*a*pow(.47+fil+.46*(ripple-.5),3.);
 float beam=pow(max(.16,1.+.62*toward),2.13);
 vec3 f=mix(edge,fire,sat(.15+hot+.28*fil));
 vec3 rays=f*w*beam*(.54+1.62*hot);
 return rays*order*flow;
}
`
export function abyss(w,par,r,point,tilt=0,style=0){
 let g=group(par,...point),pivot=group(g),c=V(...point),norm=V(0,1,0)
 pivot.rotation.z=tilt
 const u={centre:U(c),unit:U(r),axis:U(norm),flow:U(1.),sideA:U(1),stars:U(texture('stars')),fire:U(C([0xffdea1,0x97faff,0xffaf80][style])),edge:U(C([0xbd3b14,0x3f40d7,0xe23532][style]))}
 let mat=surface(w,`
 vec3 ray=-V;
 vec3 eye=(cameraPosition-centre)/unit;
 float s=-dot(eye,ray);
 if(s<=.0)discard;
 vec3 bv=eye+s*ray;
 float b=length(bv);
 if(b>7.)discard;
 vec3 lean=bv/max(.0001,b);
 float front=dot(ray,axis),height=dot(lean,axis);
 float phase=mod(atan(front,height)+6.283185,PI);
 float phiMax=PI+min(5.35,.83/max(.08,b-.76));
 vec3 bend=normalize(ray*cos(phiMax-PI)-lean*sin(phiMax-PI));
 float rin=sp(.996,1.006,b);
 vec3 field=texture2D(stars,uvDir(bend)).rgb;
 float speck=hash(floor(uvDir(bend)*vec2(1600.,800.)));
 vec3 flame=fire*(.025+.16*pow(speck,48.))*exp(-1.4*abs(b-1.27));
 c=(field*field*vec3(.58,.71,1.2)+flame)*rin;
 for(int i=0;i<3;i++){
    float a=phase+float(i)*PI;
    float omega=PI*a/phiMax;
    if(a>phiMax || (b<1. && a>1.46))continue;
    float d=b/max(.0001,sin(omega)*(1.0+.17/max(b,.8)));
    if(d>7.||d<.8) continue;
    vec3 x=(lean*sin(a)-ray*cos(a))*d;
    float toward=dot(normalize(cross(axis,x)),V);
    float order=i==0?1.:(i==1?.81:.57);
    float crossing=abs(dot(axis,ray));
    if(i==0&&b<1.)order*=sp(.74,1.,b);
    c+=annulus(x,d,b,toward,order);
 }
 float lane=abs(b-1.);
 c+=fire*(.8*exp(-lane*109.)+.17*exp(-lane*16.))*(.86+.6*dot(cross(ray,axis),lean))*flow;
 alpha=sp(6.7,4.05,b);
 `,u,{...over,side:T.BackSide},'',bending)
 const o=put(g,sphere(r*7.08,64),mat);o.renderOrder=-4
 // The lens is a radiance integral; a separate depth-only core clips the
 // far jet, foreground dust behind the capture surface, and the other disk.
 const occ=put(g,sphere(r*.994,88),flat(0x010103,1,{transparent:true,opacity:.003,depthWrite:true}))
 occ.renderOrder=-3.82
 g.dial=pivot;g.flow=u.flow
 w.step(()=>{g.updateWorldMatrix(true,true);g.getWorldPosition(c);norm.set(0,1,0).transformDirection(pivot.matrixWorld)})
 return g
}
function jet(w,p,r){
 let f=w.random
 for(let i of [-1,1]){
   let o=group(p)
   if(i<0)o.rotation.z=pi
   const spray=beads(w,o,12500,()=>{
     let a=f(tau),h=f(),r0=.13+h*1.84,x=r0*sqrt(f())
     return [cos(a)*x,h,sin(a)*x,.014+.056*f(),C(f()<.2?0xff9358:0x7fa8fc).multiplyScalar(.66+f()),h,a]
   },{dynamic:`
      float y=fract(att.y+.044*sec);
      a.xz*=pow((.12+y)/(.12+att.y),.83);
      a.xz=rot(y*14.-sec*.46)*a.xz;
      a.y=(y*20.15+1.19);
      a.x+=y*.46*sin(9.*y-sec*.4);
      col*=gate(0.,.12,.66,1.,y)*(.24+.65*sq(cos(11.*y)));
    `,mode:3})
   spray.scale.setScalar(r)
   const fog=vapor(w,o,[0,r*9.4,0],[r*3,r*10,r*3],{hot:0x5686d9,cold:0x6e3d6d,weight:2,style:4,shine:.72,steps:14})
 }
}
export function m87(w){
 let s=w.scene
 sky(w,{yaw:2.54,amount:.29,haze:.021,stars:.53,tilt:.8})
 const event=abyss(w,s,2.4,[0,0,0],-.37);jet(w,event.dial,2.4)
 orbit(w,[[0,.25,.91,40,.048,.26,.23,47],[.19,.38,.79,23,-.18,.12,.12,51],[.41,.5,.51,15,-.12,-.02,-.12,53],[.62,.37,.055,11,0,0,-.22,53],[.83,-.15,.16,7.9,-.27,0,-.28,56],[1,-.68,.24,5.41,-.27,.06,-.17,65]])
 dust(w,s,1700,21,0xf4a575,.63)
 w.step((k,t,e)=>event.dial.rotation.x=-.045+.065*sin(e*.132))
}
export function twin(w){
 let s=w.scene
 sky(w,{tilt:-.97,haze:.058,amount:.85,stars:1.12})
 const a=abyss(w,s,2.1,[4,0,0],-.29,1),b=abyss(w,s,1.37,[-5,0,0],.71,2)
 const f=w.random
 let ring=beads(w,s,23100,i=>{
    let a=f(tau),r=9.7+f()**2*12,y=f.pm(1.3)*f()
    return [r*cos(a),y+sin(2*a)*.75,r*sin(a),.087+f(.043),C(i%7?0xff9763:0x58a9ed).multiplyScalar(.054+f(.19)),a,r]
 },{dynamic:'a.xz=rot(sec*.083*(10./att.z))*a.xz;a.y+=.5*sin(4.*att.y+sec*.26);'})
 ring.rotation.z=.2
 // The hot stream may cross in front of a hole, but never shine through its shadow.
 let u=ring.material.uniforms
 u.p1=U(a.position);u.p2=U(b.position)
 ring.material.vertexShader=ring.material.vertexShader.replace("attribute vec3 hue,att;",`
 uniform vec3 p1,p2;
 float eclipse(vec3 d,vec3 origin,float rad){
   vec3 v=origin-cameraPosition;
   float t=dot(normalize(d),v);
   if(t<=0.||t>length(d))return 1.;
   return sp(.991,1.014,length(cross(normalize(d),v))/rad);
 }
 attribute vec3 hue,att;`).replace("vec4 mv=modelViewMatrix",`
   vec3 delta=(modelMatrix*vec4(a,1.)).xyz-cameraPosition;
   col*=eclipse(delta,p1,2.1)*eclipse(delta,p2,1.37);
   vec4 mv=modelViewMatrix`)
 orbit(w,[[0,.12,-.49,33,.18,.02,-.09,51],[.25,.59,-.15,23,-.02,.1,.12,48],[.43,.97,.27,12,-.15,.085,.18,55],[.56,1.4,.43,8.9,-.36,.04,.21,62],[.78,2.2,.36,13,-.09,.01,.15,56],[1,2.58,.09,23,.08,.06,.04,50]])
 w.steps.unshift((k,t,e)=>{
  const h=e*.105+.12
  a.position.set(3.3*cos(h),1.61*sin(h),3.2*sin(h))
  b.position.copy(a.position).multiplyScalar(-1.59)
  a.dial.rotation.x=.23*sin(.18*e);b.dial.rotation.z=.69+.21*cos(e*.08)
 })
}
// Spiral and elliptical galaxies rendered as oriented sprites with individual arms, dust and nuclei.
export function islands(w,p,n,r,z,scale=1,power=1,spread=1,deep=false){
 const f=w.random
 let colors=[0xffe197,0xed8268,0xffb479,0xc2cafd,0xe7dcce,0x9185ff,0x65a5ff,0xcb735a]
 return beads(w,p,n,i=>{
  let d=f()**1.25,b=.023+f()**9*.25
  let x=f.pm(r),y=f.pm(r*spread),depth=f.pm(z),color=C(colors[floor(f(8))])
  if(deep){
    // Taper the photographic aperture rather than exposing the edges of
    // a cuboid. Nearer light moves outward before the far galaxies resolve.
    let rho=sqrt((x/r+1)*.5),phi=pi*y/(r*spread)
    let gap=1+.12*sin(phi*3+depth*.023)+.06*cos(phi*5-depth*.01)
    x=cos(phi)*rho*r*gap;y=sin(phi)*rho*r*gap*spread
    color.multiplyScalar(smooth(.996,.49,rho))
    color.lerp(C(0xe67334).multiplyScalar(Math.hypot(color.r,color.g,color.b)),smooth(.22,-.93,depth/z)*.39)
  }
  return [x,y,depth,(.28+d*1.68)*scale,color.multiplyScalar((b+.16)*power),f(tau),f()]
 },{fragment:`
  vec2 q=rot(aux.y)*v*2.;
  q.y/=max(.17,.97-aux.z*.83);
  float rad=length(q);float ang=atan(q.y,q.x);
  float arm=sin(2.*ang+7.2*log(rad+.046)+aux.y);
  float det=hash(floor(q*29.))*sp(.3,.81,aux.z);
  a=(.43+sp(.46,.7,aux.z)*.39*arm)*exp(-4.*rad)*(1.+det*2.3);
  a+=1.84*exp(-12.*rad)+1.14*exp(-66.*rad);
  a*=sp(1.,.73,rad);
  c=mix(c,vec3(.74,.61,.45)*min(1.,length(c)*3.7),.28*sp(.36,.06,rad));
  `})
}
export function lensing(w){
 const s=w.scene, f=w.random
 sky(w,{tilt:.7,haze:.006,stars:.23,amount:.08})
 islands(w,group(s,0,0,-60),3400,95,48,1.2,.8)
 const front=group(s)
 islands(w,front,169,12,8,1.34,1.26,.63)
 const aim=group(s,0,0,-5.2);aim.rotation.z=.28
 for(let i=0;i<5;i++){
   let a=[.21,1.51,2.76,4.06,5.4][i],len=[1.01,1.24,.32,.72,.62][i],r=7.4+f.pm(1.24)
   let o=group(aim);o.rotation.z=a
   let cloud=beads(w,o,8100,j=>{
     let q=f.pm()*.52,dist=Math.abs(q),shape=sin(17*q)+.68*sin(31*q)
     let rad=r+.063*shape+f.pm(.21)*(.68-dist)+.048*f.pm()
     let theta=q*len,glow=exp(-sq(j%9)*.8)
     return [rad*cos(theta),rad*sin(theta),f.pm(.31),.031+f(.091),C(abs(q)<.06?0xffe2b5:0x659efc).multiplyScalar((.012+.039*glow+f(.039))*(1.08-dist)),q,i]
   },{dynamic:`
    a.xy=rot(.035*sin(sec*.19+att.z))*a.xy;
    float pulse=exp(-sq((att.y-.42*sin(.16*sec))/.035));col+=pulse*vec3(.14,.035,.018);
   `})
 }
 disk(w,front,4.9,[.3,-.1,.4],{arms:4,tight:1.86,power:1.14,color:0xdfb08f,warm:0xf8c98d,angle:[1.08,.5,-.36],count:18200})
 rail(w,[[0,-4,-1,39,-1,1,-3,-.08,43],[.19,1,-2,27,1,0,-3,.04,46],[.41,4,.86,15,6.5,3,-5,.34,42],[.61,1,5,6.2,3,7,-6,.12,47],[.8,-6,3,4,-7,2,-5,-.26,59],[1,-4,2,-1,-6,1,-11,-.17,61]])
}
function sq(x){return x*x}
export function field(w){
 const s=w.scene,f=w.random
 sky(w,{amount:.12,stars:.33,haze:.002,tilt:.2})
 let stack=group(s,0,0,-51)
 const veil=islands(w,stack,14760,115,107,1.25,1,1,true)
 const pocket=islands(w,group(s,0,0,-12),4210,32,42,.48,1.44,1,true)
 let homes=[
  [-4,2,13,5.1,.3,-.5,1],[6,-3,-7,3,1.27,-.42,0],[-3,-1,-27,4,1.55,-.25,1],
  [4,2,-44,3.2,-.27,.15,2],[1.4,-.3,-61,7,.52,.89,1]]
 const subjects=group(s,0,0,-15)
 for(let [x,y,z,r,a,b,j] of homes)disk(w,subjects,r,[x,y,z+15],{angle:[a,b,b-.24],arms:j+2,power:1.37,seed:f(7185),count:8800,color:[0x94c1f5,0xed934c,0xd079cf][j]})
 rail(w,[[0,-1,1,71,0,.1,12,-.04,38],[.18,-2,.8,38,0,.2,12,-.1,43],[.36,.2,-1.2,17,2,-1,3,-.035,52],[.47,1.9,.15,2,3,-1,-7,.09,59],[.63,.71,-1,-19,-1,0,-27,-.18,51],[.79,-3,1,-41,1,1,-49,-.12,53],[1,-2.6,3,-65,2,1,-76,.21,61]])
 w.step(k=>{
   let appear=smooth(.031,.262,k),open=smooth(.012,.314,k)
   veil.gain.value=.00082+1.29*appear
   pocket.gain.value=.00015+smooth(.083,.3,k)*1.02
   stack.scale.setScalar(.12+.88*open)
   subjects.scale.setScalar(.013+.987*smooth(.028,.31,k))
 })
}
