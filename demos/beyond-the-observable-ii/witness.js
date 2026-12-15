import {T,V,C,pi,tau,sin,cos,pow,sqrt,abs,exp,max,min,floor,mix,sat,bump,smooth,group,put,instances,sky,beads,gleam,shader,vertex,vary,surface,addBlend,over,sphere,flat,track,rail,U,curve,tube,rng,dust,box,metal,bar,loop,texture,place,globals} from './matter.js'
import {planet,lamp,rockGeometry,shardMat,thunder,rings} from './bodies.js'
import {plume,vapor,spiral} from './weather.js'
import {sentinel,echo,lineOfSight,opening} from './motif.js'
import {orbit,photosphere,flare} from './stellar.js'
import {disk,cluster} from './cosmos.js'
import {sea,air,ridges,manta} from './ocean.js'
import {alloy} from './forges.js'
import {islands} from './horizon.js'
// A colony divides into telescoping forks; all generations leave a wake
// through a common longitudinal coordinate, without changing topology.
export function reef(w){
 const s=w.scene,f=w.random
 sky(w,{amount:.67,tilt:.53,hue:0x3f977a,haze:.051})
 let moon=planet(w,s,8.2,'rock',16,3,-49,{air:0x7dffe1,rim:1.38,fill:.34,color:0xfbc9b2})
 let sister=planet(w,s,5,'ice',-14,-8,-14,{air:0x78fabc,rim:1.32,fill:.41,color:0x9ecac7})
 let mother=lamp(w,s,1.2,0xffe6b1,-27,15,-64)
 let gears=[],twigs=[],buds=[]
 function sprout(v,d,r,i){
   let a=f.dir().multiplyScalar(.22+i*.11)
   let q=d.clone().add(a).normalize()
   let dest=v.clone().addScaledVector(q,r)
   twigs.push([v,dest,r,i,f()]);buds.push(dest)
   if(!i)return
   let join=f.dir().cross(q).normalize(),side=q.clone().cross(join).normalize()
   for(let j=0;j<2;j++){
     let b=q.clone().addScaledVector(join,(j===1?1:-1)*(.61+f(.49))).addScaledVector(side,f.pm(.28))
     sprout(dest,b,.69*r,i-1)
   }
 }
 for(let i=0;i<76;i++){
    let a=i*1.894,r=8.7+f(1.5),p=V(r*cos(a),r*sin(a),30-i*.94)
    sprout(p,V(-cos(a),-sin(a),-.11+f.pm(.11)),2.61+f(.94),4)
 }
 const vtx=`
  vec3 q=(instanceMatrix*vec4(p,1.)).xyz;
  float n=length(q.xy);
  float z=34.-k*78.;
  float op=gate(-14.,-2.,3.,14.,q.z-z);
  q.xy+=normalize(q.xy)*op*(2.28*sp(7.,.12,n)+.78);
  q.xy=rot(.14*sin(sec*.23+q.z*.41)+.16*op)*q.xy;
  q.x+=sin(q.z*.19)*1.12;q.y+=cos(q.z*.21)*.81;
  p=(inverse(instanceMatrix)*vec4(q,1.)).xyz;
 `
 const material=surface(w,`
   float t=sin(tc.y*27.);
   float flow=pow(.5+.5*cos(1.31*wp.z+sec*2.5),6.);
   float bands=sp(.73,.95,t);
   c=tint*(.26+.54*max(.0,nd)+.31*fres)*(.52+.48*step(.16,tc.y));
   c+=vec3(.21,.87,.69)*(bands*(.21+flow)+.29*spec(N,L,V,42.));
 `,{}, {},vtx)
 instances(s,new T.CylinderGeometry(.76,1.,1,7),material,twigs.length,(o,i)=>{
  let [a,b,r,l,u]=twigs[i],h=.061*r+.024
  o.position.lerpVectors(a,b,.5);o.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize())
  o.scale.set(h,r*1.053,h)
  return C(0x3f8099).lerp(C(0xe9a971),u)
 })
 let pearly=surface(w,`
  float f=pow(.5+.5*cos(1.31*wp.z+sec*2.5),6.);
  c=tint*(.24+.82*fres+1.31*f)+vec3(.25,.81,.93)*spec(N,L,V,34.);
 `,{}, {},vtx)
 instances(s,new T.IcosahedronGeometry(1,0),pearly,buds.length,(o,i)=>{
    o.position.copy(buds[i]);o.scale.setScalar(.134+.054*twigs[i][3])
    return i%6===0?0xffbf5f:0x38cba7
 })
 dust(w,s,11700,34,0x7ce6ce,.75)
 w.freedom=.24
 w.fly=(k,t,e)=>{
   let z=34.-k*78,x=sin(z*.19),y=cos(z*.21)
   w.pose(x,y,z,1.56*sin((z-10)*.19),1.44*cos((z-10)*.21),z-10,.18*sin(k*9.),57+4*cos(7*k))
 }
}
export function orchard(w){
 let s=w.scene,f=w.random
 sky(w,{amount:.52,haze:.062,hue:0x8c2e27,tilt:.25})
 vapor(w,s,[-1,3,-31],[72,23,39],{style:2,weight:2.24,steps:14,hot:0xe64a1c,cold:0x55162c,shine:1.07})
 let rack=group(s)
 let wall=alloy(w,0xb69463,0xff973d)
 let holders=[]
 for(let j=0;j<11;j++){
   let y=f.pm(4),x=(j%2?-1:1)*(6+f(9)),z=18-5.54*j
   if(j===6){x=4;y=.1}
   let g=group(rack,x,y,z),dark=j===6,r=dark?2.4:1.35+f(.91)
   if(!dark){
    let star=photosphere(w,g,r,{hot:j%3?0xf37114:0xfc3343,low:0x5b1000})
    let halo=gleam(w,g,r*5.8,0xff7c23,.59,.12,0,0,r*1.1)
   }else{
    let shade=put(g,sphere(2.4,88),flat(0x080613))
    const light=gleam(w,g,10,0x7fafff,1.61,.04,0,0,-2.7)
    let cast=put(g,new T.CylinderGeometry(2.4,.8,17,72,1,true),surface(w,`
     c=vec3(.25,.47,.96)*(.76+.63*n3(p*2.+sec*.08));alpha=.29*pow(fres,2.)*sp(0.,.51,tc.y);
    `,{},{...addBlend,side:T.DoubleSide}),0,-8.6,0)
    put(g,new T.CircleGeometry(2.42,76),flat(0x93caff,2.2),0,-6.6,0).rotation.x=-pi*.5
   }
   let grip=group(g);holders.push(grip)
   for(let sign of [1,-1]){
    let jaw=group(grip,0,sign*(r+.86),0)
    loop(jaw,1.35,.21,wall,36).rotation.x=pi*.5
    bar(jaw,V(0,sign*.19,0),V(0,sign*13,0),.56,wall,.89,11)
    let siphon=beads(w,jaw,1480,()=>{
      let a=f(tau),p=f(),rad=1.12*(1.-.27*p)
      return [cos(a)*rad,-sign*p*(.96+r),sin(a)*rad,.023+f(.058),C(dark?0x679af8:0xff9031).multiplyScalar(f(.87)+.14),p,sign]
    },{dynamic:'a.xz=rot(att.z*(sec*.86+att.y*5.1))*a.xz;col*=.52+.46*cos(sec*3.-31.*att.y);'})
   }
   grip.rotation.z=f.pm(.41)
 }
 const link=instances(s,box(),wall,104,(o,i)=>{
   o.position.set(f.pm(29),f.pm(14),f.pm(39))
   if(abs(o.position.x)<4)o.position.x+=7
   o.rotation.set(f(.4),f(.39),f(.1))
   o.scale.set(f(.6)+.3,.24+f(.6),f(1.46))
 })
 rail(w,[[0,-4,8,34,5,-1,10,-.19,56],[.2,1,1,17,-1,0,4,.19,57],[.39,-.53,.3,2,-4,1,-9,-.14,56],[.64,-1,-2,-10,4,.1,-14,-.17,57],[.77,-1.25,-2,-16.8,4,-1,-15,.18,53],[1,-9,5,-29,5,-1,-8,.09,59]])
 w.freedom=.25
 w.step((k,t,e)=>{holders.forEach((h,i)=>h.rotation.x=.24*sin(e*.16+i));w.exposure=.7+.28*bump(.46,.6,.79,.97,k)})
}
const dropHeader=`
 uniform sampler2D chart,earth,clouds;
 uniform float focus;
`
export function rain(w){
 const s=w.scene,f=w.random
 sky(w,{amount:.27,stars:.61,haze:.061,hue:0x5662ad,tilt:.29})
 let cover=vapor(w,s,[-5,6,-29],[44,28,14],{weight:1.76,shine:.66,hot:0x877df7,cold:0x482148,style:5,steps:15})
 let head=gleam(w,s,37,0xffb081,.64,.52,22,11,-40)
 function drop(focus){
  return surface(w,`
   vec3 d=normalize(p);
   vec3 q=reflect(-V,d);
   vec3 n=refract(-V,d,.78);
   n.xz=rot(.27*sec+.8*tint.r)*n.xz;
   vec3 reflection=texture2D(chart,uvDir(q)).rgb;
   vec3 view=texture2D(chart,uvDir(n)+.046*tint.rb).rgb;
   float grain=fb(4.*n+3.2*tint+.029*sec);
   float stratum=fb(n*17.+grain+sec*.032);
   float sky=sp(.14,.71,n.y+.17*grain);
   vec3 ground=mix(vec3(.022,.031,.06),tint,sky*.48);
   c=ground+view*view*1.62+reflection*reflection*.92;
   c+=tint*sp(.53,.81,grain+.34*stratum)*.61;
   if(focus>.1){
     vec3 back=normalize(n+vec3(0.,.31,.14));
     vec2 uv=uvDir(back)+vec2(.21,.02);
     vec3 blue=texture2D(earth,uv).rgb;
     float cover=texture2D(clouds,uv).r;
     float flash=gate(.39,.452,.48,.535,k)+.76*gate(.581,.605,.611,.648,k);
     float bolt=sp(.024,.004,abs(d.x+.1-.32*d.y+.091*(n2(d.xy*16.)-.5)));
     vec3 storm=vec3(.017,.039,.076)+vec3(.27,.48,1.)*(.52*stratum+flash)*(.47+cover);
     storm+=flash*bolt*vec3(1.,1.,1.8)*gate(-.74,-.6,.21,.29,d.y);
     storm+=blue*blue*sp(.21,.7,d.y)*1.13;
     c=mix(c,storm,sp(.92,.47,fres));
   }
   c+=vec3(.3,.65,.93)*pow(fres,3.1)+vec3(1.03,.87,.69)*spec(d,L,V,91.)*2.4;
  `,{focus:U(focus),chart:U(texture('stars')),earth:U(texture('earth')),clouds:U(texture('clouds'))},{},focus?'':'p+=.041*normalize(p)*sin(4.*p.y+sec*.53);',dropHeader)
 }
 let droplets=instances(s,sphere(1,16),drop(0),1150,(o,i)=>{
   let d=f.dir().multiplyScalar(6.+f()**.84*37.)
   if(abs(d.x)<4&&abs(d.y)<4)d.y+=9
   o.position.copy(d);o.scale.setScalar(.05+f()**3*1.17)
   return C([0xff795b,0x54d3e3,0x434894,0x9965fc,0x79a4eb][i%5]).multiplyScalar(.39+f(.67))
 })
 let close=put(s,sphere(1.86,98),drop(1))
 let ringsG=group(s,0,-6,0)
 let tide=sea(w,{y:-8,swell:.076,water:0x070521,shallow:0x5ed6ff,skyline:0x524571,zenith:0x1e0e35,shine:0xff6f4f})
 w.sun.set(.46,.59,.29).normalize()
 orbit(w,[[0,.27,.68,26,.18,-.18,.17,56],[.2,-.07,.48,14,-.12,-.14,-.11,56],[.39,-.49,.13,6.81,.14,.04,-.17,50],[.54,-.08,.07,4.45,0,0,.01,56],[.68,.47,-.15,4.74,.02,.08,.14,52],[.86,1.11,.32,10,.01,.16,.08,58],[1,1.93,.57,21,-.26,.06,-.12,52]])
 w.step((u,t,e)=>{
   droplets.rotation.y=.019*e;droplets.position.y=.61*sin(.52*e)
   close.position.y=.18*cos(e*.28)
   tide.fx.phase.value=2.21*smooth(.45,1,u);tide.fx.wake.value=.78
 })
}
function rotor(w,parent,r,tone,j){
 let p=group(parent),f=w.random
 let copper=alloy(w,0xb79365,tone)
 for(let scale of [1,.92,.74]){
   loop(p,r*scale,.21*scale,copper,120)
   loop(p,r*scale-.25,.039,flat(tone,2.31),154)
 }
 instances(p,box(),copper,210,(o,i)=>{
   let a=tau*i/210,b=r*(i%2?1.083:.87)
   o.position.set(cos(a)*b,sin(a)*b,0)
   o.rotation.set(0,f.pm(.053),a)
   o.scale.set(i%2?1.3:2.12,.23+f(.26),1+f(.51))
 })
 for(let h=0;h<7;h++){
   let a=tau*h/7
   let g=group(p,0,0,.31);g.rotation.z=a
   put(g,box(r*.51,.71,.86),copper,.56*r,0,0)
   put(g,box(r*.53,.12,.106),flat(tone,1.1),.56*r,0,.47)
   put(g,new T.CylinderGeometry(.77,.74,1.76,18),copper,.34*r,0,0).rotation.x=pi/2
 }
 return p
}
export function engine(w){
 let s=w.scene,f=w.random
 sky(w,{amount:.31,stars:.47,haze:.051,hue:0x7d6975})
 disk(w,s,24,[7,2,-65],{angle:[.64,.53,-.2],arms:2,count:15800,color:0x7ed4ff})
 islands(w,s,687,112,97,2.7,1.1)
 w.sun.set(.43,.32,.78).normalize()
 let rim=rotor(w,s,14,0xf9924b,0),back=rotor(w,s,12,0x5dc2fa,1)
 rim.position.z=2.1;back.position.z=-2.1
 let os=group(s)
 for(let i of [0,1]){
   let wing=rotor(w,os,20,i?0xb43e33:0xd79262,i)
   wing.position.set((i?1:-1)*41,-7,-18);wing.rotation.y=i?.63:-.63
   w.step((k,t,e)=>wing.rotation.z=e*(i?1:-1)*.053)
 }
 // Two overlapping shutters actually withdraw, revealing the way forward.
 const wall=alloy(w,0x7f7770,0xff8931)
 let shutters=[]
 for(let i of [-1,1]){
   let root=group(i>0?rim:back)
   put(root,box(7.5,8.6,.52),wall)
   put(root,box(.16,8.57,.18),flat(i===1?0x58d5ff:0xffb439,1.62),-i*3.67,0,.37)
   shutters.push(root)
 }
 const seam=gleam(w,s,7,0xfa7954,.1,.57,.0,0,2.47)
 rail(w,[[0,36,-18,26,11,1,-6,-.33,61],[.19,22,4,18,9,5,-2,-.11,54],[.34,3,9,14,-2,4,-1,.29,52],[.51,-6,2,21,-2,0,0,.14,53],[.63,-1,0,16,0,0,-1,.04,46],[.77,0,0,1.1,0,.4,-10,0,61],[1,2,1,-22,6,1,-69,-.28,53]])
 w.step((u,t,e)=>{
   let a=(u-.629)*5.4+.12*sin(e*.19)*smooth(.61,.35,u)
   rim.rotation.z=a;back.rotation.z=-a
   let open=smooth(.602,.706,u)
   shutters.forEach((o,i)=>o.position.x=(i?1:-1)*(3.53+5.23*open))
   seam.energy.value=1.71*bump(.54,.621,.64,.74,u)
 })
}
export function array(w){
 const s=w.scene,f=w.random
 sky(w,{amount:.65,stars:1.22,hue:0x433992,haze:.047,tilt:.54})
 let red=lamp(w,s,.96,0xff9b56,23,5,-68)
 vapor(w,s,[-16,-5,-82],[53,27,25],{style:2,hot:0xf18558,cold:0x972559,weight:1.42,steps:12})
 const skin=surface(w,`
    float bulge=length(p.xy);
    float a=atan(p.y,p.x);
    float ribs=pow(.5+.5*cos(18.*a),26.);
    float band=pow(.5+.5*cos(133.*bulge+.35*cos(8.*a)),7.);
    c=mix(vec3(.11,.12,.21),vec3(.64,.36,.14),.39+.38*cos(11.*bulge+a*2.))*(.32+.91*abs(nd));
    c+=vec3(.23,.47,.65)*(.05+.18*band+.26*ribs+.29*fres*fres);
    c+=vec3(1.,.53,.21)*sp(.99,.998,bulge);
    c+=vec3(.12,.72,1.18)*sp(.186,.03,bulge);
 `,{},{side:T.DoubleSide},'p.z=.37*dot(p.xy,p.xy)+.019*cos(atan(p.y,p.x)*18.)*length(p.xy);')
 let dishes=[],geometry=new T.CircleGeometry(1,72,0,tau)
 // Concentric rings rather than a flat fan; give the parabolic ribs real depth.
 geometry=new T.RingGeometry(.001,1.,54,14)
 const dish=place(s,new T.InstancedMesh(geometry,skin,107))
 const stand=place(s,new T.InstancedMesh(new T.CylinderGeometry(.035,.051,.77,7),metal(0xffbd75,.54),107))
 for(let i=0;i<107;i++){
   let row=i%9,x=(row-4)*7+f.pm(.37),z=11-floor(i/9)*7
   let y=sin(.097*x+.126*z)*3.81+f.pm(1)
   if(Math.abs(x)<3&&z>0)y+=6
   let size=2.36+f(.76)
   let facing=new T.Quaternion().setFromUnitVectors(V(0,0,1),f.dir())
   dishes.push([V(x,y,z),facing,size,f(.06)+.31+.018*row-.0022*z])
 }
 const b=new T.Object3D(),o=new T.Object3D(),v=V(),aim=new T.Quaternion(),pole=new T.Quaternion().setFromAxisAngle(V(1,0,0),pi*.5)
 b.up.set(0,1,0)
 rail(w,[[0,-19,-6,22,-5,0,1,.16,55],[.21,-12,6,9,0,-3,-6,-.24,58],[.4,-3,10,3,0,0,-18,-.11,51],[.62,9,13,11,1,1,-15,.14,56],[.79,18,19,19,-6,-4,-27,.23,50],[1,24,22,31,-1,-2,-31,.16,51]])
 dish.frustumCulled=stand.frustumCulled=false
 w.preRender=cam=>{
   let u=w.us.k.value
   for(let i=0;i<dishes.length;i++){
     let [pos,q,r,t]=dishes[i]
     b.position.copy(pos);v.subVectors(cam.position,pos).normalize()
     aim.setFromUnitVectors(V(0,0,1),v)
     b.quaternion.copy(q).slerp(aim,smooth(t,t+.157,u));b.scale.setScalar(r)
     b.updateMatrix();dish.setMatrixAt(i,b.matrix)
     b.translateZ(.37*r);b.quaternion.multiply(pole);b.updateMatrix();stand.setMatrixAt(i,b.matrix)
   }
   dish.instanceMatrix.needsUpdate=stand.instanceMatrix.needsUpdate=true
 }
}
export function observer(w){
 const s=w.scene
 const sky1=sky(w,{tilt:.51,yaw:.17,amount:1.6,stars:2.3,haze:.089,hue:0x4159af})
 let l=islands(w,s,1369,150,130,1.43,1.26)
 let shell=group(s)
 let edge=surface(w,`
   vec3 d=normalize(p);
   float contour=fb(4.*d+vec3(.01*sec,.07,.031*sec));
   c=vec3(.0006,.0006,.0011)+vec3(.065,.047,.16)*pow(fres,5.)*contour;
   c+=vec3(.091,.059,.25)*pow(fres,11.)*sp(.44,.71,contour);
 `,{}, {},`
   vec3 q=normalize(p);
   p*=.91+.21*fb(q*4.+vec3(0.,.019*sec,variant))+.11*sin(6.*q.x+.13*sec);
   p.y+=.11*sin(p.x*6.+sec*.11);
 `)
 const hush=put(shell,sphere(1,165),edge)
 hush.scale.set(20,15,11)
 let ring=put(shell,sphere(1,77),surface(w,`
   float n=fb(3.*normalize(p)+.02*sec);
   c=vec3(.13,.23,.81)*(.29+n)*pow(fres,4.);
   alpha=.14;
 `,{},{...addBlend,side:T.DoubleSide}));ring.scale.set(21.6,16.3,12.44)
 let visitor=lamp(w,s,.69,0xffcf9d,11,4,-65)
 rail(w,[[0,-8,6,51,-1,2,-12,-.07,47],[.22,-4,3,37,3,-4,-7,.08,54],[.44,7,.2,29,2,2,0,.16,56],[.63,8,-1,26,-5,2,0,-.11,57],[.78,1,-4,24,-1,3,0,-.28,62],[1,-7,-4,19,11,3,0,.17,66]])
 w.preRender=cam=>{
   const k=w.us.k.value,e=w.us.sec.value
   let x=44.-62.*smooth(.041,.48,k)+21.*smooth(.51,.85,k)
   shell.position.set(x+cam.position.x*.36,10-15*smooth(.25,.79,k)+cam.position.y*.39,-8+2*sin(e*.17))
   shell.rotation.set(.22*sin(e*.19),e*.054,.1+.61*sin(e*.096))
 }
}
