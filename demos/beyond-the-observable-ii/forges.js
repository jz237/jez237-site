import {T,V,C,pi,tau,sin,cos,pow,sqrt,abs,exp,max,min,floor,mix,sat,bump,smooth,group,put,instances,sky,beads,gleam,shader,vertex,vary,surface,addBlend,over,sphere,flat,track,rail,U,curve,tube,rng,dust,box,metal,bar,loop,texture,place,globals} from './matter.js'
import {planet,lamp,rockGeometry,shardMat,thunder,rings} from './bodies.js'
import {plume,vapor,spiral} from './weather.js'
import {sentinel,echo,lineOfSight,opening} from './motif.js'
import {orbit,photosphere,flare} from './stellar.js'
import {disk,cluster} from './cosmos.js'
import {sea,air,ridges,manta} from './ocean.js'
import {abyss} from './horizon.js'
export function alloy(w,base=0x5d5756,trim=0x6deaff,extra={}){
 return surface(w,`
 vec2 q=tc*vec2(8.,12.);
 vec2 v=fract(q),g=min(v,1.-v);
 float rnd=hash(floor(q)+.043*floor(p.zz));
 float groove=sp(.013,.054,min(g.x,g.y));
 float panel=hash(floor(q*vec2(3.,7.)));
 float lip=gate(.011,.017,.11,.13,g.y)*step(.74,panel);
 float edge=sp(.012,.0,min(min(tc.x,1.-tc.x),min(tc.y,1.-tc.y)));
 float specA=spec(N,L,V,37.)+spec(N,normalize(vec3(-.9,.6,.45)),V,72.);
 float gloss=.53+.31*panel+.17*rnd;
 c=tint*base*(.34+.66*groove)*gloss*(vec3(.17,.26,.41)+1.21*max(nd,.0)*vec3(1.36,.87,.56)+.18*max(N.y,.0));
 c+=vec3(1.,.93,.71)*specA*gloss*.64;
 c+=high*(.061*edge+.48*lip+1.1*sp(.972,.99,rnd)*sp(.64,.68,panel))*(.35+.38*groove);
 c+=.075*pow(fres,3.)*high;
 `,{base:U(C(base)),high:U(C(trim))},{side:T.DoubleSide,...extra},'','uniform vec3 base,high;')
}
export function rogue(w){
 const s=w.scene,f=w.random
 const night=sky(w,{tilt:-.33,amount:.91,haze:.035,yaw:.4,stars:1.35})
 w.sun.set(-.1,.21,-1.).normalize()
 const o=planet(w,s,10,'dark',0,0,0,{spin:0,color:0x071324,air:0x177da0,fill:.052,rim:.14,bio:0})
 const axis=V(.22,.052,.97).normalize()
 const summit=group(s,...axis.clone().multiplyScalar(10.02).toArray())
 summit.quaternion.setFromUnitVectors(V(0,1,0),axis)
 let light=gleam(w,summit,7.6,0x76fff1,0,.25)
 const grit=beads(w,summit,5500,i=>{
   let d=f(tau),r=.03+f(1.19)
   return [cos(d)*r,.039+f(1.97),sin(d)*r,.009+f(.043),C(f()<.7?0x57fcff:0xeed4a7).multiplyScalar(.13+f(1.5)),d,f()]
 },{dynamic:`float u=sp(.286,.54+att.z*.05,k);a.xz*=.03+2.5*u;
 a.y*=4.*u*(1.-u);col*=gate(.28,.321,.405,.556,k);`})
 const meteor=gleam(w,s,1.38,0xffce87,1.65,.42)
 let trail=beads(w,meteor,1340,i=>{
   let a=f()**2;return [a*3+f.pm(.037),a*2+f.pm(.055),a*3.5,.021+f(.037),C(0xffaf69).multiplyScalar(f()*.25*(1.-a)),a]
 })
 orbit(w,[[0,-.37,.04,47,.23,.06,.09,51],[.15,-.18,.11,31,.21,.11,-.06,47],[.29,.06,.21,19,-.136,-.08,.06,53],[.4,.21,.13,13.4,.05,.26,.15,57],[.56,.33,.06,11.28,.89,.035,.16,60],[.68,.62,-.06,14.7,.41,.09,.1,57],[.79,1.06,-.2,19,.12,.09,.01,55],[1,1.77,.07,30,-.13,0,-.2,51]])
 w.step((u,t,e)=>{
   let p=smooth(.072,.297,u)
   meteor.position.copy(summit.position).addScaledVector(V(18,12,21),1.-p)
   meteor.visible=u<.31&&u>.035;meteor.energy.value=.21+1.76*p
   grit.visible=u>.28&&u<.556
   light.visible=u>.282&&u<.417
   light.energy.value=2.61*bump(.282,.312,.325,.417,u)
   o.fx.bio.value=1.03*smooth(.281,.34,u)
   o.fx.custom.value=smooth(.256,.96,u)*2.05-.017
   night.dim.value=.86-.51*smooth(.3,.52,u)
 })
}
export function cities(w){
 const s=w.scene,f=w.random
 sky(w,{yaw:-1.24,haze:.019,stars:.82,hue:0x8daada})
 w.sun.set(-.26,.43,-1.).normalize()
 const globe=planet(w,s,10,'city',0,0,0,{spin:.017,fill:.06,angle:-.43,rim:1.45,color:0xffba6d})
 const shell=group(globe)
 instances(shell,box(),alloy(w,0x404154,0xffc367),2800,(o,i)=>{
   let d=f.dir(),h=.07+f()**15*.45
   o.position.copy(d).multiplyScalar(9.966+.5*h)
   o.quaternion.setFromUnitVectors(V(0,1,0),d)
   o.scale.set(.062+f(.12),h,.062+f(.117))
 })
 const torus=group(s);torus.rotation.set(1.27,.41,.21)
 const gold=flat(0xffbe77,1.81)
 let white=alloy(w,0xd0c6af,0xe4f8ff)
 for(let j of [0,.09]){
  loop(torus,11.6+j,.021,white,224)
  loop(torus,11.649+j,.0048,gold,222)
 }
 const cars=beads(w,torus,1170,i=>{
   let a=f(tau),r=11.64+f(.11);return [cos(a)*r,sin(a)*r,f.pm(.032),.028+f(.052),C(i%2?0x6bddfa:0xffb373).multiplyScalar(f(.7)+.45),i%2?1:-1,f()]
 },{dynamic:'a.xy=rot(.124*sec*att.y)*a.xy;'})
 orbit(w,[[0,-1.4,.73,32,.16,.04,-.41,51],[.15,-.94,.35,21,.11,.12,-.24,47],[.29,-.43,.09,13.91,.3,.17,.14,60],[.51,.25,.12,11.78,.87,.435,.25,54],[.69,.82,.29,13.38,.51,.3,.16,59],[.85,1.23,.72,17,.24,.03,-.16,53],[1,1.7,.91,25,0,.03,-.34,50]])
 w.freedom=.53
 w.step((u,t,e)=>{globe.fx.bio.value=1.09-.63*bump(.37,.58,.66,.76,u);torus.rotation.z=e*.042})
}
export function tides(w){
 const s=w.scene
 let stars=sky(w,{tilt:.29,haze:.04,amount:.41,yaw:-2.13})
 let atmosphere=air(w,0x122347,0xc47156,.44,.24)
 const sun=lamp(w,s,6,0xffad73,49,22,-134),other=lamp(w,s,3.9,0x6eb7ff,-43,13,-134)
 let source1=gleam(w,s,38,0xff8e56,.68,.21),source2=gleam(w,s,23,0x5faaff,.43,.32)
 let tide=sea(w,{dual:1,water:0x073456,swell:.38,shine:0xffa062,shore:.31,skyline:0x9d5a3d,zenith:0x07192f})
 let cliff=group(s),f=w.random
 instances(cliff,rockGeometry(918,14,.29,.62),surface(w,`
   // Strata are at a common sea level. Water drains from ledges after
   // each swell, leaving only the lower part of each rock reflective.
   float close=sp(41.,6.,distance(cameraPosition,wp));
   float n=fb(wp*2.61);
   float seam=wp.y*8.71+n*5.3+sin(wp.x*1.2+wp.z*.16);
   float joint=abs(sin(seam));
   float grain=fb(wp*29.+2.13*n);
   float split=abs(n3(wp*5.61+grain*.7)-.47);
   float relief=.18*n+.074*grain+.027*joint+.03*sp(.013,.088,split);
   vec3 dx=dFdx(wp),dy=dFdy(wp),rx=cross(dy,N),ry=cross(N,dx);
   float det=dot(dx,rx);
   vec3 grad=(rx*dFdx(relief)+ry*dFdy(relief))*sign(det);
   N=normalize(N*max(abs(det),1.e-10)-grad*(.11+.23*close));
   float run=.54+.11*sin(3.4*wp.x+2.2*wp.z+sec*1.76)+.21*n;
   float wet=sp(run+1.12,run-.18,wp.y);
   vec3 ore=mix(vec3(.047,.034,.027),vec3(.197,.119,.074),sp(.21,.76,n));
   vec3 bounce=vec3(.016,.036,.079)*(.36+.64*max(0.,-N.x));
   float occlusion=(.35+.84*grain)*(.42+.58*sp(.01,.143,joint))*(.55+.45*sp(.012,.083,split));
   c=(ore*(.18+1.08*max(0.,dot(N,L)))+bounce)*occlusion*(1.-.56*wet);
   c+=vec3(.84,.58,.39)*spec(N,L,V,69.)*(.11+.8*wet);
   c+=vec3(.028,.074,.13)*wet*(.61+grain)*pow(1.-sat(dot(V,N)),2.);
   float splash=wp.y+.19*(grain-.52)-.114*sin(wp.z*2.8+sec*2.);
   c+=vec3(.048,.142,.151)*sp(.29,-.21,splash)*(.28+.7*n);
   c+=vec3(.09,.18,.22)*sp(.094,.017,abs(splash-.042))*(.43+.3*sin(2.3*sec+4.1*n));
 `),55,(o,i)=>{
   let h=f(5.82),r=1+f(2.8),p=i%2?-1:1
   o.position.set((8+f(15))*p,-.89,-34+f(54));o.rotation.set(.21*p,f(tau),p*.22);o.scale.set(r,h,r*.91)
 })
 let mist=vapor(w,s,[9,7,-37],[51,6,17],{style:2,weight:1.59,cold:0x535088,hot:0xffb75d,steps:13,shine:.91})
 let flare=gleam(w,s,5,0xffb787,.26,.03,-7,2,-24)
 rail(w,[[0,-3,21,25,0,-2,-4,-.22,49],[.17,3,9,19,2,0,0,-.13,54],[.29,4,3,11,-1,2,-14,.14,57],[.48,-3,2.28,-2,-2,1,-13,.07,53],[.67,-.5,2.3,-17,.1,3,-33,-.16,49],[.83,2,5,-26,-4,6,-57,-.12,43],[1,6,13,-39,-9,22,-91,.13,51]])
 w.freedom=.34
 w.step((u,t,e)=>{
   let a=smooth(-.1,1.1,u)
   sun.position.set(54-79*a,26-18*a,-133)
   other.position.set(-57+84*a,7+33*a,-135)
   source1.position.copy(sun.position);source2.position.copy(other.position)
   w.sun.copy(sun.position).normalize();tide.fx.secondSun.value.copy(other.position).normalize()
   tide.fx.swell.value=.16+.29*bump(.24,.46,.61,.93,u)
   atmosphere.low.value.lerpColors(C(0xcb704a),C(0x727999),a)
 })
}
// Recessed tiles cover both faces, except where a connected wound crosses the daylight pole.
export function shell(w){
 const s=w.scene,f=w.random
 w.freedom=.23
 sky(w,{amount:.5,stars:.72,tilt:.17,haze:.014})
 let star=photosphere(w,s,4.71)
 let g=group(s)
 const tiles=[],splinters=[]
 for(let i=1;i<49;i++){
   const b=pi*(i/50-.5),n=floor(99*cos(b))
   for(let j=0;j<n;j++){
     let a=(j+.5*(i%2))*tau/n,p=V(cos(b)*sin(a),sin(b),cos(b)*cos(a))
     let crack=.34+.062*sin(atan(p)*6)+f.pm(.051)
     if(p.z>cos(crack)){if(p.z<cos(.23))splinters.push(p);continue}
     if(f()<.014)continue
     tiles.push([p,f(),a,b,n])
   }
 }
 const wall=alloy(w,0x8c7262,0xff9e41)
 instances(g,box(),wall,tiles.length,(o,i)=>{
    let [p,d,a,b,n]=tiles[i]
    o.position.copy(p).multiplyScalar(22+.23*d)
    o.rotation.set(-b,a,0,'YXZ')
    o.scale.set(21.67*tau*cos(b)/n,1.311,.58+d*.54)
    if(d<.028)return 0x28495c
    return f()<.21?0xbdcccc:0xffdfbd
 })
 instances(g,box(),wall,splinters.length,(o,i)=>{
   let p=splinters[i]
   o.position.copy(p).multiplyScalar(20+f(7))
   o.rotation.set(f(tau),f(pi),f(pi));o.scale.set(.24+f(.45),.37+f(.4),.16+f(.28))
 })
 const skin=surface(w,`
   float r=length(p.xy);if(abs(p.z)<.01)discard;
   vec3 q=normalize(p);float f=n3(q*89.);
   if(q.z>.92&&length(q.xy)<.35+.04*sin(atan(q.x,q.y)*6.))discard;
   float grid=sin(q.y*410.+.03*f);
   c=vec3(1.,.32,.045)*(.44+.51*grid)*(.62+.4*f+.38*sin(3.*q.y+sec*.08));
 `,{},{side:T.DoubleSide})
 put(g,sphere(22,112),skin)
 let ember=gleam(w,s,21,0xff7741,.51,.14,0,-.2,5)
 let ff=flare(w,s,2.28);ff.position.set(0,4.46,.25);ff.rotation.z=.46
 for(let i=0;i<3;i++){
   let path=group(s);path.rotation.set(.64+.31*i,-.37+i*.47,.12*i)
   for(let t of [-1,1])loop(path,15.4+i*.97+.04*t,.032,t===1?wall:flat(0xffba65,1.24),174)
   instances(path,box(),wall,164,(o,j)=>{
     let a=tau*j/164,r=15.4+i*.97
     o.position.set(cos(a)*r,sin(a)*r,0);o.rotation.z=a;o.scale.set(.37,.09,.17)
   })
   w.step((k,t,e)=>path.rotation.z=e*(i-1)*.036)
 }
 rail(w,[[0,-28,11,72,1,-5,1,.19,49],[.2,-13,4,40,0,0,19,-.12,54],[.34,-4,2.4,27,-.1,-1,17,-.25,58],[.46,.8,-1.3,19,1,.6,12,-.13,65],[.58,4,-3,9,1,0,0,.09,61],[.69,10,-2,2,1,4,0,.26,58],[.81,12,6,-7,1,3,-2,.34,62],[1,3,12,-8,1,-2,3,.1,61]])
 w.step((k,t,e)=>{
   g.rotation.z=e*.009
   w.sun.copy(w.pos).normalize().multiplyScalar(1.-2*smooth(.36,.54,k))
   w.sun.y+=.35;w.sun.normalize()
   w.exposure=.91-.31*smooth(.31,.55,k)
   w.skyLight.intensity=.48+.96*smooth(.39,.6,k)
 })
}
function atan(p){return Math.atan2(p.x,p.y)}
export function harvest(w){
 const s=w.scene,f=w.random
 sky(w,{tilt:.56,amount:.59,haze:.046,hue:0x98293d})
 const well=abyss(w,s,2.36,[0,0,0],-.37,1)
 const steel=alloy(w,0xb1704a,0xffcd73),rod=flat(0xff9d39,2.6)
 let hub=group(s);hub.rotation.z=-.37
 let units=[]
 for(let i=0;i<11;i++){
   let a=i*tau/11,p=group(hub,sin(a)*13.6,(i%2?-.71:1.)*3.41,cos(a)*13.6)
   p.rotation.y=a
   let unit=group(p);units.push(unit)
   let outer=group(unit);outer.rotation.z=i*.6
   for(let j=0;j<2;j++)loop(outer,2.28-.29*j,[.136,.046][j],j===0?steel:rod,38,pi*1.76).rotation.z=-.82
   const cut=instances(outer,box(),steel,29,(o,j)=>{
      let a=j*.178-.79
      o.position.set(2.52*cos(a),2.52*sin(a),0)
      o.rotation.z=a;o.scale.set(.7+f(.75),.33,.45)
   })
   put(unit,new T.CylinderGeometry(.32,.49,1.54,10),steel).rotation.x=pi/2
   gleam(w,unit,1.43,0xff8e46,1.17,.19,0,0,.91)
   const power=beads(w,p,1300,()=>{
     let u=f(),a=f(tau),r=f(.041)+.47*sin(pi*u)
     return [r*sin(a),r*cos(a)-p.position.y*u,-u*9.4,.018+f(.054),C(0x33d8ff).lerp(C(0xfbb645),u).multiplyScalar(.12+f(.58)),u,a]
   },{dynamic:'a.xy+=.24*sin(19.*att.y-sec*.49+vec2(.0,1.6))*att.y;col*=.46+.45*cos(37.*att.y+sec*3.);'})
 }
 w.sun.set(-.94,.24,.16).normalize()
 rail(w,[[0,-6,12,42,-4,-1,1,-.2,49],[.22,1,6,26,1,1,6,.08,53],[.39,4,3.5,18,1,3,12,.19,53],[.52,1,2,16,0,3,10,.05,58],[.66,-3,.8,11,-3,0,0,-.23,61],[.82,-8,-1.4,6,0,.1,0,-.26,63],[1,-10,-3,-2,0,-1,1,.08,57]])
 w.freedom=.37
 w.step((k,t,e)=>{
   hub.rotation.y=.048*sin(e*.11)
   units.forEach((u,i)=>{u.rotation.x=.33*sin(e*.096+i*.84);u.rotation.y=.15*cos(e*.23+i);u.rotation.z=.059*e*(i%2?1:-1)})
   units[0].rotation.y+=.85*sin(k*5.6)*smooth(.19,.61,k)
   units[0].rotation.x+=.88*smooth(.33,.69,k)
 })
}
export function arks(w){
 const s=w.scene,f=w.random
 sky(w,{tilt:.38,amount:.47,haze:.052,hue:0x468aa3,yaw:-.93})
 w.sun.set(.86,.42,.19).normalize()
 let home=planet(w,s,35,'jupiter',-35,-29,-58,{spin:-.006,air:0x71caed,color:0x78cfda,fill:.19,angle:1.92})
 let fleet=group(s)
 let hull=alloy(w,0x8b8988,0x398289),frame=metal(0x4d565a,.43,.24)
 const positions=Array.from({length:42},(_,i)=>i===0?V(.4,1.,0):V((i%2?-1:1)*(6.+f(34)),f.pm(13),8-f(68)))
 const deck=group(fleet)
 let matrices=[]
 function part(coords,scale,rot=0){
    matrices.push([coords,scale,rot])
 }
 part([0,0,0],[1.78,.91,8.9])
 part([0,.17,4.22],[1.44,1.01,1.35])
 for(let side of [-1,1]){
   for(let i=0;i<13;i++){
     let r=(.69+.31*sin(i*pi/12))*(.93+.09*sin(i*23))
     part([side*.95*r,.18,-3.56+i*.54],[r*.74,r*1.81,.36])
     part([side*1.37*r,-.12,-3.56+i*.54],[r*.51,.41,.41])
   }
   part([side*.32,.57,-2.3],[.19,1.1,.79])
   part([side*.41,-.61,2.4],[.38,.64,.55])
 }
 const q=new T.Object3D(),v=V(),rot=new T.Quaternion()
 let properties=positions.map((pos,i)=>{
   q.position.copy(pos);q.rotation.set(i?f.pm(.68):.04,i?f.pm(2.26):-.26,i?f.pm(1.45):.17)
   q.scale.setScalar(i?.24+f(1.24):1)
   q.updateMatrix();return [q.matrix.clone(),q.quaternion.clone(),q.scale.x]
 })
 instances(fleet,box(),hull,positions.length*matrices.length,(o,i)=>{
   let j=floor(i/matrices.length),[pos,sz,ang]=matrices[i%matrices.length],[matrix,quat,r]=properties[j]
   o.position.set(...pos).applyMatrix4(matrix);o.scale.set(...sz).multiplyScalar(r)
   o.quaternion.copy(quat)
   return i%3?0xacb9b6:0xeecc9c
 })
 deck.position.copy(positions[0]);deck.quaternion.copy(properties[0][1])
 let dock=group(deck,0,.14,4.93)
 loop(dock,.427,.072,hull,36)
 let hoop=loop(dock,.35,.018,flat(0xff9744,.1))
 let glass=put(dock,new T.CircleGeometry(.34,32),flat(0x100d0c))
 let response=gleam(w,dock,.96,0xff8b42,0,.38,0,0,.079)
 dust(w,s,1930,25,0xbcd7f7,.68)
 rail(w,[[0,-9,6,28,5,0,-18,.21,58],[.18,-6,1,16,-1,1,0,-.24,51],[.37,-3,-1,6.7,.1,1,2,-.21,59],[.56,-1,.5,6.67,-.71,.96,4.71,.06,47],[.69,-.33,1.47,6.01,-.87,1.04,4.88,.11,46],[.82,2.38,3.2,4,.2,.86,-1,.16,55],[1,5,5,-5,-12,1,-37,-.03,52]])
 w.freedom=.3
 w.step((k,t,e)=>{
   let on=smooth(.571,.647,k)*(.9+.14*sin(e*1.51))
   response.energy.value=on*1.47;hoop.material.color.copy(C(0xff803b)).multiplyScalar(.081+on*3.09)
   glass.material.color.copy(C(0xff6f29)).multiplyScalar(.002+on*.26)
 })
}
