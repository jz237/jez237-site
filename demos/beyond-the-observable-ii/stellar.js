import {meshData,globals,T,V,C,pi,tau,sin,cos,pow,sqrt,abs,exp,max,min,floor,mix,sat,bump,smooth,group,put,instances,sky,beads,gleam,shader,vertex,vary,surface,addBlend,over,sphere,flat,track,rail,U,curve,tube,rng,dust,box,metal,bar,loop} from './matter.js'
import {planet,lamp,rockGeometry,shardMat,thunder,rings} from './bodies.js'
import {plume,vapor,spiral} from './weather.js'
import {instrument} from './plasma.js'
import {sentinel} from './motif.js'

// A spherical rail keeps the camera at a positive altitude even when looking along a limb.
export function orbit(w,rows,center=V()){
 w.orbitCenter=center
 let at=track(rows)
 w.fly=(u,t,s)=>{
   let [a,b,r,yaw,pitch,roll,fov]=at(u),p=V(sin(a)*cos(b),sin(b),cos(a)*cos(b)).multiplyScalar(r).add(center)
   let d=V(-sin(a)*cos(b),-sin(b),-cos(a)*cos(b))
   d.applyAxisAngle(V(cos(a),0,-sin(a)),pitch)
   d.applyAxisAngle(V(0,1,0),yaw)
   w.pose(...p.toArray(),...d.multiplyScalar(r).add(p).toArray(),roll,fov)
 }
}
export function earth(w){
 const {scene}=w
 sky(w,{tilt:.31,yaw:1.37,amount:.31,stars:.68,haze:.006})
 w.sun.set(.93,.079,-.43).normalize()
 const globe=planet(w,scene,10,'earth',0,0,0,{angle:.456,spin:.006,fill:.072,rim:1.34})
 let sun=lamp(w,scene,1.19,0xffe3ab,...w.sun.clone().multiplyScalar(124).toArray())
 const halo=gleam(w,scene,44,0xffb481,.38,.2,...sun.position.toArray())
 let aurora=beads(w,scene,8500,i=>{
   let f=w.random,l=f.pm(2.48)-.53,b=1.026+.08*sin(l*7.)+.045*sin(l*25.)+f.pm(.016),v=f(),q=10.17+v*.31
   return [sin(l)*cos(b)*q,sin(b)*q,cos(l)*cos(b)*q,.018+.082*v,C(0x61ffc5).lerp(C(0xab29ff),v*v).multiplyScalar(.039*(1-v)),l,v]
 },{mode:1,dynamic:'a.y+=.049*sin(17.*att.y+sec*.52);col*=.6+.34*sin(9.*att.y+sec*.54);'})
 w.step((u,t,s)=>{
   globe.fx.flash.value=thunder(s,2)*.92
   halo.energy.value=.15*bump(.36,.47,.59,.69,u)
   aurora.rotation.y=s*.007
   w.exposure=1.04-.24*smooth(.38,.74,u)
 })
 orbit(w,[[0,-.51,.28,20,-.27,.03,-.21,50],[.16,-.32,.51,14.5,-.39,.38,-.29,47],[.33,-.19,.42,11.42,-.76,.69,-.39,54],[.49,.09,.26,11.01,-1.06,.42,-.22,58],[.66,.46,.14,11.54,-.79,.6,.05,51],[.8,.86,.31,12.63,-.346,.63,.22,47],[1,1.32,.46,23,.36,.15,.31,53]])
}
export function flare(w,parent,r,cool=false){
 let f=w.random,arch=group(parent),c=cool?0x8beafa:0xff6924
 for(let j=0;j<27;j++){
    let a=f(.45),b=f(.28),shift=f.pm(.22)
    let m=flat(j%4===0?0xffeba8:c,.25+f(1.4),{...addBlend,opacity:.21+f(.5)})
    let line=tube(arch,curve(68,t=>[r*(cos(t*pi)*(.81+b)+.046*sin(9.*t+j)),r*((.71+a)*sin(t*pi)+.042*sin(t*17.+a*6.)),r*(shift+.22*sin(t*6.4+j)*a)]),r*(.004+f(.009)),m,58,4)
    w.step((u,t,s)=>{line.scale.y=1.+.047*sin(.63*s+j);line.rotation.x=.11*cos(.3*s+a)})
 }
 let dots=beads(w,arch,7800,i=>{
    let q=f(pi),j=f.pm(.26),h=.78+f(.48)
    return [r*(.96*cos(q)+.6*j),r*(sin(q)*h+.2*j),r*j,r*(.009+f(.066)),C(c).lerp(C(0xffda70),f()).multiplyScalar(.23*f()),q,f()]
 },{mode:1,dynamic:'float d=sin(sec*.63+att.y+att.z*11.);a.y*=.94+.12*d;col*=.55+.43*d;'})
 return arch
}
export function photosphere(w,parent,r,{hot=0xff6c12,low=0x9e1606}={}){
 let ball=put(parent,sphere(r,144),surface(w,`
 vec3 q=normalize(p);
 float f=fb(q*6.+vec3(sec*.019,0.,0.));
 float bias=fb(q*39.+f*2.+.025*sec);
 float fg=fb(q*162.+bias*3.9+sec*.022);
 float crack=abs(fg-.49);
 float pin=sp(.31,.57,bias)+sp(.38,.78,f);
 c=mix(low,hot,sp(.28,.61,f+.09*fg))*(1.13+pin);
 c*=.69+.44*sp(.016,.09,crack)+1.24*sp(.48,.82,fg);
 c=mix(c,vec3(.021,.009,.004),sp(.187,.104,f+.045*bias));
 c+=vec3(1.36,.172,.004)*pow(fres,3.)+vec3(.46,.19,.024)*sp(.71,.82,fg)*2.45;
 `,{low:U(C(low)),hot:U(C(hot))},{},'','uniform vec3 low,hot;'))
 put(ball,sphere(1.32*r,108),surface(w,`
 vec3 dir=normalize(wp-cameraPosition);vec3 arm=cameraPosition-center;
 vec3 ray=arm-dir*dot(arm,dir);float q=length(ray)/radius-1.;
 vec3 a=normalize(ray);
 float dust=fb(a*18.+sec*.024+q*4.);
 float beam=n3(a*95.+dust*2.5+q*.62);
 float power=max(.0,.39+dust+beam*.39);
 c=hot*sp(-.004,.004,q)*pow(power,2.)*exp(-q*(21.-dust*9.))*1.3;
 `,{radius:U(r),hot:U(C(hot)),center:U(ball.getWorldPosition(V()))},{...addBlend,side:T.BackSide},'', 'uniform vec3 center,hot;uniform float radius;'))
 w.solids.push([ball,r])
 w.step((u,t,s)=>{ball.rotation.y=.009*s;ball.getWorldPosition(ball.children[0].material.uniforms.center.value)})
 return ball
}
// Stream plasma along a family of uneven magnetic arches. The broad hot
// sheath is slower than the bright condensations returning to the surface.
function prominence(w,r){
 const g=group(w.scene),f=w.random
 const field=`
     float t=sec*.10,arm=floor(j/8.),leg=mod(j,8.);
     float hot=step(1.5,leg)*step(leg,3.5);
     float q=flow*PI,top=sin(q),legAngle=cos(q);
     float phase=q*3.-t*1.31+arm*3.71;
     float wind=.029*sin(phase)+.022*cos(2.34*phase+arm)+.011*sin(19.*q-t*2.4+leg);
     float salt=.012*sin(q*27.+t+arm*2.1)+.007*cos(q*47.-t*2.2+leg);
     float fil=.063*sin(leg*5.36+2.*q+arm)+.026*cos(j*6.81+phase);
     float rain=.5+.5*sin(phase*1.74+sin(phase)*2.+leg*.18);
     vec3 local=vec3(legAngle*(.74+.038*arm+fil)+.06*top+wind+salt,
        top*(.79+.061*arm+wind+fil)+salt*.6,
        .15*sin(arm*2.4)+.12*cos(phase)+fil+wind);
     local*=${r.toFixed(3)};
 `
 // A ribbon is always facing the eye; its direction is the projected field
 // tangent. One instanced draw bridges the knots even in an extreme close-up.
 const streams=shader(w,`
   varying vec3 tex;
   vec3 path(float j,float flow,out float energy){
     ${field}
     energy=(.07+.65*rain*rain+.24*hot)*(.61+.43*cos(leg*.81));
     return (modelViewMatrix*vec4(local,1.)).xyz;
   }
   void main(){
     float j=float(gl_InstanceID),e,dummy;
     vec3 v=path(j,uv.x,e),tangent=path(j,uv.x+.0009,dummy)-path(j,uv.x-.0009,dummy);
     vec3 normalToFlow=normalize(cross(v,tangent)+vec3(1.e-9));
     v+=normalToFlow*(uv.y-.5)*(.15+.055*sin(j+uv.x*28.+.38*sec));
     gl_Position=projectionMatrix*vec4(v,1.);
     tex=vec3(uv.x*115.+j,j+uv.y-.5,e);
   }`,`
   varying vec3 tex;
   void main(){
     float edge=abs(fract(tex.y+.5)-.5)*2.;
     float glow=.51*exp(-edge*edge*39.)+.42*sq(1.-edge);
     float field=n2(vec2(tex.x+sec*.84,tex.y*5.));
     gl_FragColor=vec4(vec3(1.,.24,.023)*tex.z*glow*(.34+1.82*field),1.);
   }`,{},{...addBlend,side:T.DoubleSide})
 streams.forceSinglePass=true
 const ribbon=new T.InstancedMesh(new T.PlaneGeometry(1,1,260,1),streams,47)
 ribbon.frustumCulled=false;g.add(ribbon)
 for(let layer=0;layer<2;layer++){
   beads(w,g,layer?22600:8500,()=>{
     const a=f(),b=f(1),stream=floor(f(47)),front=stream%8
     const core=front===0||front===3
     const hot=C(core?0xffa93a:0xff450d).lerp(C(0xffef9a),f(layer ? .36 : .17))
     const radius=r*(layer ? .002+f(.013) : .025+f(.071))
     return [a,f.pm(),f.pm(),radius,hot.multiplyScalar((layer ? .19 : .026)*(core ? 1.71 : 1.)*(.22+b)),stream,f()]
   },{mode:1,dynamic:`
     float j=att.y,flow=fract(a.x+sec*.1*(.126+.076*sin(j))*(mod(j,2.)<1.?1.:-1.));
     ${field}
     float spread=(.006+.024*att.z*att.z)*(1.+.9*top);
     a=local+${r.toFixed(3)}*spread*a.yzy;
     radius=min(radius,max(.001,length((modelViewMatrix*vec4(a,1.)).xyz)*.045));
     col*=.26+rain*rain*1.46+hot*.24;
   `})
 }
 return g
}
export function sun(w){
 w.freedom=.24
 sky(w,{amount:.048,haze:0,stars:.14})
 let star=photosphere(w,w.scene,17)
 const arch=prominence(w,5.1);arch.position.set(-.5,16.12,1.4);arch.rotation.y=.34
 let reference=planet(w,w.scene,17/109,'earth',1.61,17.9,2,{fill:.84,rim:1.4,spin:.11})
 let small=gleam(w,reference,.29,0x76befe,.51)
 let dust1=plume(w,w.scene,[-6,15,0],4,3,0xff8035,5.1,2700)
 const arclets=[]
 for(let i=0;i<9;i++){
  let root=group(w.scene);root.rotation.z=i*.725+.27;root.rotation.x=.26*sin(i)
  let p=beads(w,root,1600,j=>{
    let a=w.random(pi),r=.51+w.random(1.88)
    return [cos(a)*r,16.87+sin(a)*r,w.random.pm(.31),.087+w.random(.34),C(0xff5512).multiplyScalar(w.random(.86)),a]
  },{mode:1,dynamic:'a.y+=.16*sin(sec*.67+att.y);'})
 }
 w.step((u,t,s)=>{w.exposure=.49;arch.scale.y=.73+smooth(.13,.58,u)*.6;reference.visible=!!globals.comparison.value;w.sun.set(.58,-.84,.28).normalize()})
 rail(w,[[0,-17,18.2,25,-7,11,4,-.31,53],[.18,-9,19,14,-2,16,3,-.11,53],[.32,-3.6,17.8,8,.37,17.3,2,.02,61],[.5,.51,18.7,5,1.51,18,2,.14,54],[.61,1.39,18.3,3.4,1.58,18.,1.42,.17,59],[.72,2.07,19.,.14,2.2,20.6,-4.8,.29,65],[.87,5.,23,-8,0,18.,2,.31,56],[1,27.,18.,-21,-1,7.,3.,.24,57]])
}
export function mountain(w){
 sky(w,{tilt:-.6,amount:.81,yaw:.2,haze:.026})
 w.sun.set(.81,.18,.5).normalize()
 const par=group(w.scene)
 const main=put(par,rockGeometry(301,67,.284),shardMat(w,false))
 main.scale.set(5.18,3.16,4.72)
 const rocks=instances(par,rockGeometry(113,2,.27),shardMat(w,false),180,(o,i)=>{
   let f=w.random,d=f.dir(),q=.026+.23*f()**7
   o.position.copy(d).multiply(V(5.06,3.46,4.67))
   o.scale.setScalar(q);o.rotation.set(f(tau),f(tau),f(tau))
 })
 let moon=put(w.scene,rockGeometry(56,10,.14),shardMat(w,false))
 moon.scale.set(.74,.81,.84)
 const shadow=U(V())
 let a=main.material
 a.uniforms.satPos=shadow;a.fragmentShader='uniform vec3 satPos;'+a.fragmentShader.replace('gl_FragColor=vec4(max(vec3(0.),c),alpha);','vec3 l=satPos-wp; c*=1.-.96*sp(.92,.64,length(cross(l,L)))*step(0.,dot(l,L));gl_FragColor=vec4(max(vec3(0.),c),alpha);')
 w.step((u,t,s)=>{
   par.rotation.set(.16+.032*s,.036*s,-.31+.016*s)
   let theta=(u-.47)*2.13
   moon.position.copy(w.sun).multiplyScalar(8.5*cos(theta)).addScaledVector(V(-.5,0,.81),8.5*sin(theta));moon.position.y+=.28*sin(.25*s)
   shadow.value.copy(moon.position);moon.rotation.set(.11*s,.028*s,1.)
 })
 orbit(w,[[0,-.48,.23,23,.28,.16,-.16,43],[.24,.16,.46,12,.086,.088,.07,47],[.49,.28,.43,8.78,-.388,.24,.16,65],[.71,.61,-.02,10.7,-.46,.079,.37,55],[.9,1.35,-.38,15.3,.06,.0,.28,49],[1,1.82,-.38,19.4,.18,.09,.13,48]])
}
// A curving cloud deck crossing the camera's flight corridor. The low
// vortices deform real relief, then finer scales self-shadow the crest.
function updrafts(w,parent){
 const header=`
 uniform float electricity;
 float dome(vec2 pt){
   float r=length(pt),az=atan(pt.y,pt.x);
   vec2 advect=rot(.82*r-.07*sec)*pt;
   float swirl=sin(az*4.+23.*r-sec*.17)*sp(.03,.19,r);
   vec3 belts=vec3(advect.x*5.,advect.y*5.5,r*13.-sec*.058);
   float n=.54*n3(belts+.245*swirl)+.46*fb(belts*1.81+.27*swirl);
   float inner=sp(.27,.09,r+.12*(n-.5));
   float jets=sp(.63,.82,n+.08*swirl);
   float spire=exp(-28.*abs(r-.57-.048*swirl-.047*n));
   return (.031+.209*n*n+.024*swirl+.098*jets+.051*spire-.021*inner)*sp(.96,.69,r);
 }`
 const storm=surface(w,`
 vec2 loc=tc*2.-1.;
 float r=length(loc);
 float eye=sp(.7,.23,r);
 float depth=length(cameraPosition-wp);
 vec2 streamline=rot(.82*r-.07*sec)*loc;
 float ribbon=fb(vec3(streamline*21.,r*41.-sec*.041));
 float billow=fb(wp*30.+ribbon+vec3(sec*.11,-sec*.08,.5));
 float height=dome(loc);
 vec3 fac=normalize(.44*normalize(cross(dFdx(wp),dFdy(wp)))+.56*normalize(wp));
 float scatter=sat(.4+.62*dot(fac,L));
 float shadow=sp(-.155,.057,height-dome(loc+vec2(-.023,.036)));
 float rim=sp(.62,.9,ribbon+.18*billow);
 vec3 cloud=mix(vec3(.27,.039,.007),vec3(.827,.226,.048),.39+.29*eye+.17*billow);
 cloud=mix(cloud,vec3(1.24,.883,.59),sp(.32,.77,1.14*height+.54*billow+.1*ribbon+.31*r-.12*eye));
 cloud*=.48+.4*ribbon+.32*billow;
 c=cloud*(vec3(.33,.192,.167)+(.56+.41*shadow)*(.32+.73*scatter));
 c+=vec3(.86,.72,.45)*.23*rim;
 float current=sp(.49,.91,ribbon+.089*billow)*exp(-.98*length(wp-vec3(2.74,-3.59,11.56)));
 c+=electricity*current*vec3(1.83,1.57,2.24);
 c=mix(c,vec3(.87,.44,.25),.31*sp(1.,9.,depth));
 alpha=sp(.954,.62,r+.095*(ribbon-.53))*sp(-.025,.061,height)*(.17+.61*gate(.24,.43,.81,.99,k));
 `,{electricity:U(0)},{...over,depthWrite:true,side:T.FrontSide},`
   vec2 loc=uv*2.-1.;
   vec2 v=vec2(1.71,-4.17)+loc*vec2(4.71,2.42);
   vec3 slope=vec3(v,sqrt(max(.21,144.-dot(v,v))));
   float h=max(.01,dome(loc))+.009;
   p=slope+normalize(slope)*(h-.078*sp(.7,.93,length(loc)));
 `,header)
 const deck=put(parent,meshData('storm',()=>new T.PlaneGeometry(1,1,276,164)),storm)
 deck.frustumCulled=false;deck.renderOrder=-2
 w.step((u,t,s)=>storm.uniforms.electricity.value=.99*thunder(s,4.8))
}
export function jupiter(w){
 w.freedom=.34
 sky(w,{tilt:-.32,yaw:.81,amount:.25})
 w.sun.set(-.62,.34,.76).normalize()
 let g=planet(w,w.scene,12,'jupiter',0,0,0,{angle:-.12,spin:.002,custom:.292,fill:.11})
 let o=group(w.scene)
 updrafts(w,o)
 let v=vapor(w,o,[1.85,-4.61,11.52],[4.1,1.16,1.1],{style:5,weight:1.29,hot:0xffaf6a,cold:0xc04b26,frequency:6,steps:19})
 v.material.depthTest=false;v.renderOrder=1
 let stripe=beads(w,o,14300,i=>{
    let f=w.random,a=f(tau),d=1.26+f(3.19)
    let x=d*cos(a)+1.72,y=d*.48*sin(a)-4.16
    let z=sqrt(max(0,144.-x*x-y*y))+.04+f(.13)
    return [x,y,z,.021+f(.19),C(f()<.5?0xffc687:0xf07645).multiplyScalar(.23*f()),a,d]
 },{mode:1,dynamic:'a.xy=rot(.019*sec)*(a.xy-vec2(1.72,-4.16))+vec2(1.72,-4.16);a.z+=.031*sin(sec+.3*att.y);'})
 let satellite=planet(w,w.scene,.71,'rock',-6,2.8,17,{color:0xffb74b})
 g.rotation.z=.073
 w.step((u,t,s)=>{
   g.fx.flash.value=.46*thunder(s)
   v.fx.weight.value=.04+.52*smooth(.38,.76,u)
   satellite.position.x=-8+u*22
   w.exposure=.83-.12*bump(.13,.34,.52,.73,u)
 })
 rail(w,[[0,-14,4.1,28,-5,1,0,-.22,51],[.15,-6,1.6,24,0,-2,5,-.06,44],[.31,.4,-3,20,1,-4,9,.12,40],[.47,3,-5,15,1.8,-4.2,10.5,.23,55],[.63,1.82,-3.8,13.,1.89,-4.4,11.13,.07,66],[.75,.16,-4.71,12.1,2,-4.2,11.42,-.14,66],[.89,4,-5.64,11.8,7,-6,9,-.19,61],[1,11,-6,11,18,-3,1.,-.31,58]])
}
// Compact science bus with folded thermal blankets, a spun dish, a
// three-sided deployable truss and a shielded optical bench. All the small
// fasteners and struts share two instance draws, even in a rear inspection.
export function probe(w){
 const p=group(w.scene)
 const brass=0xb38349,foil=0xe6b05e,alloy=0xa2b2b8,silver=0xe3e1d4,paint=0x263241,onyx=0x0b121b
 const white=metal(0xc7cecb,.48,.27)
 const rails=[],panels=[]
 const beam=(a,b,r,c=alloy)=>{
   const dir=b.clone().sub(a)
   rails.push([a.clone().lerp(b,.5),V(r,dir.length(),r),c,new T.Quaternion().setFromUnitVectors(V(0,1,0),dir.normalize())])
 }
 const card=(x,y,z,dx,dy,dz,c,yaw=0,lean=0)=>panels.push([V(x,y,z),V(dx,dy,dz),c,new T.Quaternion().setFromEuler(new T.Euler(lean,yaw,0,'YXZ'))])
 const skin=surface(w,`
  float f=fb(p*6.+3.*n3(p*22.));
  float q=abs(sin(f*9.+p.y*15.));
  vec3 M=normalize(N+.17*(vec3(f,q,n3(56.*p))-.52));
  float glint=spec(M,L,V,143.);
  c=tint*(.16+.19*f+.83*max(0.,dot(M,L)))*(.72+.36*q)+vec3(.45,.58,.82)*fres*.1;
  c+=vec3(.97,.88,.65)*glint*.56;
 `)
 const wrap=surface(w,`
  float creases=fb(p*17.+3.*fb(p*28.));
  vec3 n=normalize(N+.53*(vec3(creases,n3(p*26.+creases),n3(p*19.))-.46));
  float noon=sat(dot(L,n));
  c=vec3(.66,.29,.047)*(.23+.65*noon+1.7*spec(n,L,V,33.))*(.22+.95*creases);
  c+=vec3(.71,.41,.12)*pow(abs(2.*creases-1.),2.)+.066*pow(fres,2.);
 `)
 put(p,new T.CylinderGeometry(.576,.56,.72,12),wrap)
 const foot=(a,r,h)=>V(r*sin(a),h,r*cos(a))
 for(let i=0;i<12;i++){
   let a=(i+.5)*tau/12,s=sin(a),c=cos(a)
   for(let h of [-.36,.356])beam(foot(a-tau/24,.589,h),foot(a+tau/24,.589,h),.018,silver)
   beam(foot(a-tau/24,.582,-.354),foot(a-tau/24,.582,.35),.012,paint)
   if(i%3===1){
     card(.574*s,0,.574*c,.255,.55,.034,paint,a)
     for(let j=0;j<10;j++)card(.604*s,-.23+j*.051,.604*c,.236,.018,.057,silver,a,.23)
   }else{
     card(.57*s,.087,.57*c,.15,.215,.03,i%2?onyx:brass,a)
     for(let u of [-1,1])beam(foot(a+.029*u,.588,-.22),foot(a+.062*u,.58,.044),.011,alloy)
   }
 }
 // The dish is a mesh of revolution; deformed rim and feed stay in
 // the same coordinate frame as the seams, rivets and rear stiffeners.
 const rad=1.045,yOf=r=>.447+.305*r*r
 const dish=surface(w,`
   float r=length(p.xz),a=atan(p.z,p.x);
   float segment=abs(sin(a*12.))*r;
   float shade=sp(.001,.018,segment)*sp(.0,.025,abs(r-.864))*sp(.0,.02,abs(r-.291));
   float front=step(0.,V.y);
   float casts=sp(.017,.006,abs(sin(a*1.5))*r);
   float grain=.86+.12*n3(p*193.)+.033*sin(375.*r);
   vec3 enamel=mix(vec3(.095,.114,.14),vec3(.84,.82,.74),front);
   float fall=sp(.029,.22,r);
   c=enamel*(.34+.71*max(nd,.0))*grain*(.64+.36*shade)*(.68+.32*fall);
   c*=1.-front*casts*.33;
   c+=vec3(.54,.59,.66)*pow(fres,3.)*.29+vec3(.63,.54,.39)*spec(N,L,V,73.);
 `,{},{side:T.DoubleSide})
 put(p,new T.LatheGeometry(curve(27,i=>new T.Vector2(.055+(rad-.055)*i,yOf(.055+(rad-.055)*i))),96),dish)
 let rim=loop(p,rad,.013,white,96);rim.position.y=yOf(rad);rim.rotation.x=pi/2
 for(let i=0;i<24;i++){
   let a=tau*i/24
   for(let j=0;j<3;j++){
     let r=.25+j*.264
     beam(foot(a,r,yOf(r)-.026),foot(a,r+.264,yOf(r+.264)-.026),.013,i%2?alloy:silver)
   }
   if(i%2===0)beam(foot(a,.42,.286),foot(a,.75,yOf(.75)-.05),.019,onyx)
   if(i%8===0){
     let hub=foot(a,.086,1.316)
     beam(foot(a,.938,yOf(.938)),hub,.014,paint)
     beam(foot(a+.009,.938,yOf(.938)),hub,.005,foil)
     beam(foot(a,.067,1.38),foot(a,.641,1.),.003,alloy)
   }
 }
 beam(V(0,.15,0),V(0,.481,0),.234,paint)
 beam(V(0,1.108,0),V(0,1.385,0),.089,paint)
 for(let i=0;i<7;i++)beam(V(0,1.14+.034*i,0),V(0,1.157+.034*i,0),i<3?.107:.094,i%2?silver:foil)
 for(let j of [-1,1]){
   const length=j>0?2.83:4.12,seg=j>0?8:15
   const node=(i,b)=>{
     let u=i/seg,a=tau*b/3,r=.128-.062*u
     return V(j*(.48+u*(length-.48)),-.17-u*.056+r*cos(a),r*sin(a))
   }
   for(let i=0;i<seg;i++)for(let b=0;b<3;b++){
     beam(node(i,b),node(i+1,b),.013,silver)
     beam(node(i,b),node(i+1,b+1),.007,i%3?alloy:brass)
     if(i%2===0)beam(node(i,b),node(i,b+1),.008,paint)
   }
   beam(node(0,0),node(seg,0),.019,brass)
   const x=j*length
   if(j>0){
     beam(V(1.91,-.23,0),V(2.76,-.23,0),.159,alloy)
     for(let i=0;i<18;i++)beam(V(1.91+i*.045,-.23,0),V(1.926+i*.045,-.23,0),.208,paint)
     for(let a=0;a<8;a++)card(2.34,-.23+.213*cos(a*pi/4),.213*sin(a*pi/4),.75,.091,.009,paint,0,a*pi/4)
     beam(V(2.72,-.23,0),V(2.91,-.23,0),.104,brass)
   }else{
     card(x,-.22,.012,.401,.36,.475,foil)
     card(x+.21,-.212,0,.125,.48,.31,paint)
     for(let side of [-1,1]){
       beam(V(x-.09*side,-.2,.21),V(x-.09*side,-.2,.51),.074,paint)
       beam(V(x-.09*side,-.2,.48),V(x-.09*side,-.2,.505),.085,alloy)
       beam(V(x-.09*side,-.2,.505),V(x-.09*side,-.2,.513),.054,0x001436)
     }
     beam(V(x,-.36,0),V(x-.13,-1.05,-.13),.009,silver)
   }
 }
 // A pair of fine aerials and an offset instrument platform below the bus.
 for(let i of [-1,1]){
   beam(V(0,-.36,i*.37),V(.23,-2.77,i*3.18),.008,alloy)
   beam(V(0,-.36,i*.37),V(.035,-.764,i*.85),.024,paint)
 }
 card(-.12,-.433,.09,.651,.19,.49,onyx)
 beam(V(-.22,-.543,0),V(-.22,-.731,0),.182,brass)
 for(let i=0;i<12;i++)beam(foot(tau*i/12,.13,-.706).add(V(-.22,0,0)),V(-.22,-.76,0),.014,silver)
 for(let [arr,g] of [[panels,box()],[rails,new T.CylinderGeometry(1,1,1,10)]]){
   instances(p,g,skin,arr.length,(o,i)=>{
     const [v,d,c,q]=arr[i]
     o.position.copy(v);o.scale.copy(d);o.quaternion.copy(q);return c
   })
 }
 gleam(w,p,.093,0xff9367,1.06,.28,.25,-.29,.539)
 return p
}
export function boundary(w){
 sky(w,{tilt:.57,amount:.64,stars:1.21,yaw:.51,haze:.066})
 w.sun.set(.24,.47,1).normalize()
 let craft=probe(w);craft.scale.setScalar(.41)
 w.solids.push([craft,1.045]);w.freedom=.22
 let back=gleam(w,w.scene,3.46,0xffdfb4,1.25,.21,-17,14,-74)
 let ripple=vapor(w,w.scene,[0,0,-31],[65,6,52],{style:2,weight:1.58,shine:.76,cold:0x005586,hot:0xff5656,steps:17})
 ripple.rotation.x=.98
 let ions=beads(w,w.scene,16400,i=>{
    let f=w.random,x=f.pm(32),y=f.pm(18)
    return [x,y,-23+2.1*sin(x*.18)+f.pm(1.21),.043+f(.19),C(f()<.62?0x5ae5ff:0xff8864).multiplyScalar(.18+f(.24)),f(),f(tau)]
 },{dynamic:'a.z+=1.1*sin(sec*.67+att.z+a.y*.16);a.x+=sin(a.y*.56+sec*.48);col*=.55+.42*sin(a.x*7.+sec);',mode:1})
 // A change of flow, rather than an opaque surface. Adjacent families of
 // particles take a new bearing as they leave this last local magnetic lobe.
 const series=instrument(w)
 const streams=beads(w,w.scene,59850,i=>{
   const f=w.random,band=floor(i/950),side=band<38?1:-1
   let y=.42*(band%38-18)+.69*sin(4.83*band)
   const v=i%950/950
   let r=f()**4
   return [v,f.pm(.18)*r+y,side*(.4+sin(band*.57))+.066*f.pm()*r,.031+f(.053),
     C(side>0?0x5ce6ff:0xff8963).multiplyScalar(.028+f(.29)),side,band]
 },{mode:1,dynamic:`
    float s=fract(a.x+att.y*sec*(.018+.007*cos(att.z)));
    float x=74.*s-37.;
    float bow=6.*(1.-exp(-sq(.076*x)));
    float y=a.y+.21*x+1.42*sin(x*.19+att.z*.088+sec*.25);
    a=vec3(x,y,-22.+att.y*(.62+bow)+2.8*sin(.095*x+.18*y+.15*sec)+a.z);
    if(att.y<0.)a.xy=rot(1.74)*a.xy;
    col*=(.26+1.35*pow(.5+.5*cos(34.*s+att.z*.22-sec*.74),4.))*gate(.0,.15,.85,1.,s);
    col*=sp(.21,2.3,distance(a,cameraPosition));`})
 w.step((u,t,s)=>{
   craft.rotation.set(.59,.053*s,.35);craft.position.set(0,sin(.27*s)*.14,-1-u*5.8)
   let field=0
   for(let {at,power} of series){
     const a=t-at
     field+=power*bump(-.23,.08,.25,1.05,a)
   }
   streams.gain.value=.08+.77*smooth(.34,.69,u)+1.25*field
   ripple.fx.weight.value=1.21+.5*smooth(.3,.71,u)
   ions.gain.value=.24+.56*smooth(.48,.72,u)+.66*field
 })
 rail(w,[[0,-1.,.54,2.6,.13,.05,-.63,.1,44],[.21,-.83,-.58,-.47,-.12,-.1,-2.29,-.08,53],[.298,.28,-.85,-2.24,0,-.09,-3.1,-.14,59],[.381,1.24,-.45,-3.12,0,-.02,-3.46,-.12,53],[.49,3.42,1.4,-.22,.11,0,-5,-.15,58],[.69,2.1,2.3,-8,-3.,.12,-23,.15,65],[.82,-2,4,-19,-8.,2.,-39,.32,64],[1,0,-7,-54,0,4,-86,.06,54]])
}
