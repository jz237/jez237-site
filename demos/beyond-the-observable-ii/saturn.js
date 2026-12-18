import {T,V,C,pi,tau,sin,cos,max,min,pow,mix,sat,smooth,bump,rng,group,put,sphere,track,gleam,instances,beads,sky,flat,surface,texture,over,addBlend,U,curve,tube} from './matter.js'
import {planet,rings,lamp,rockGeometry,shardMat,thunder} from './bodies.js'

import {spiral} from './weather.js'
export function broken(w,parent,r,color=0xa8e7ff){
 let g=group(parent),arc=tube(g,curve(86,v=>[r*cos(v*4.94+.74),r*sin(v*4.94+.74),r*.08*sin(2*pi*v)]),r*.008,flat(color,1.28))
 for(let a of [-.34,.08,.54]){
   const o=gleam(w,g,r*.29,color,2,.1,r*cos(a),r*sin(a),0)
   put(g,sphere(r*.033,18),flat(color,4),o.position.x,o.position.y,0)
 }
 return g
}
// The close fragments contain a second, moving optical surface. Resolve
// pockets at different refraction depths in local coordinates; a view-angle
// change displaces the pockets independently from the frost on the crust.
function ringIce(w,warm){
 return surface(w,`
   vec3 localRay=normalize(tint);
   vec3 ray=refract(-localRay,normalize(p),.758);
   float frost=fb(p*4.1+fb(p*14.)*.6);
   float grain=fb(p*33.+n3(p*6.)*.5);
   vec3 drift=vec3(n3(p*8.),n3(p*8.+1.23),n3(p*8.+2.1))-.5;
   vec3 skin=normalize(N+.34*drift+.12*(grain-.5));
   vec3 refl=reflect(-V,skin);
   float a=dot(skin,L),scatter=sp(-.8,1.,a);
   float horizon=pow(1.-sat(dot(skin,V)),3.);
   float rim=sp(.7,.93,dot(refl,L));
   vec3 key=mix(vec3(.45,.74,1.),vec3(1.15,.72,.32),goldK);
   vec3 interior=vec3(.0023,.011,.025)+vec3(.038,.104,.155)*scatter*scatter;
   float lead=0.,specks=0.,veins=0.,shell=0.;
   float close=sp(6.,1.,length(cameraPosition-wp));
   for(int j=0;j<5;j++){
      float z=float(j)*.19+.06;vec3 q=p+ray*z;
      float fine=abs(n3(q*4.+.25*n3(q*22.))-.49);
      veins+=exp(-185.*fine)*(.85-.71*z);
      float tube=abs(fract(dot(q,vec3(1.8,2.35,-2.03))+.24*frost+.084*grain)-.5);
      lead+=exp(-157.*tube)*(.82-.65*z);
      vec3 tc=q*mix(6.4,13.,z);
      vec3 i=floor(tc);
      float seed=hash(i.xy+i.z*1.61);
      vec3 v=fract(tc)-.5-.21*(vec3(seed,hash(i.yz),hash(i.zx))-.5);
      float r=length(v),s=.096+.196*seed*seed;
      float edge=exp(-58.*abs(r-s))*sp(.46,.84,seed);
      specks+=edge*(1.19-v.y*2.8)*(.94-.6*z);
      shell+=sp(s,s-.031,r)*sp(.55,.91,seed);
   }
   float inside=1.-sp(.69,.99,frost+.24*grain);
   vec3 sky=texture2D(heaven,uvDir(refl)).rgb;
   float reflectedRing=exp(-17.*abs(refl.y+.13))*sp(.18,.86,abs(refl.x))*(.48+.42*sin(refl.y*530.));
   float side=sp(.14,-.9,V.z)*sp(-.82,-.12,nd);
   float shine=pow(sat(dot(refl,L)),138.);
   float dawn=sp(-.5,.25,nd+.33*warmLight);
   float trace=(.36*veins+.14*lead+.79*specks)*inside;
   vec3 depth=interior*(.42+frost+.41*grain)*(1.-.58*sat(shell))*(.51+.68*inside);
   c=depth+(sky*sky+.02+key*(.28*reflectedRing+.4*rim))*(.24+1.04*horizon);
   c+=key*(.095+.51*dawn)*trace*(.11+.89*close);
   c+=key*(shine*1.55+pow(max(.0,a),1.7)*(.32+.98*frost)*grain+.62*horizon*(.47+grain));
   c+=key*sp(.72,.86,grain)*(.5+.4*horizon);
   c*=mix(.13,1.,sp(-.15,5.4,k*68.));
   c+=key*(.018+.039*grain)*horizon;
 `,{heaven:U(texture('stars')),goldK:warm,warmLight:warm},{},`
    vec3 v=cameraPosition-(modelMatrix*vec4(p,1.)).xyz;
    tint=vec3(dot(v,normalize(modelMatrix[0].xyz)),dot(v,normalize(modelMatrix[1].xyz)),dot(v,normalize(modelMatrix[2].xyz)));
 `,'uniform sampler2D heaven;uniform float goldK,warmLight;')
}
export function saturn(w){
 w.freedom=.065
 const {scene,random:f}=w,stars=sky(w,{tilt:-.57,yaw:2.1,amount:.42,stars:1.1,haze:.019})
 const saturn=planet(w,scene,10,'saturn',0,0,0,{ring:true,fill:.079,spin:.006,rim:1.08,flatten:.923}),disc=rings(w,scene,10)
 saturn.scale.y=.923
 w.sun.set(6.36,1.74,-4.58).normalize()
 let sun=lamp(w,scene,2.37,0xffe6bc),corona=gleam(w,scene,136,0xffbe72,.4,.14)
 let moon=planet(w,scene,0.78,'rock',0,0,0,{color:0x918476,air:0xffcd82,fill:.12,rim:.36})
 let rock=shardMat(w),ice=group(scene)
 let iceG=rockGeometry(33,17,.22,.77),crystal=ringIce(w,rock.uniforms.warm)
 // The flight lane is a deliberate slit cut through the swarm.
 const way=track([
 [-9,-3.04,-1.19,33.14,.21,.085,-.11,56],[0,-1.96,-.59,27.1,.32,.134,-.131,53],
 [1.85,-1.37,-.38,25.09,.327,.151,-.12,52],[3.1,-1.11,-.285,23.94,.396,.18,-.118,50],
 [4,-1.01,-.245,23.43,.391,.161,-.10,51],[8,-.81,-.176,22.45,.205,.081,-.06,53],
 [13,-.65,-.10,21.17,.113,.052,.055,56],[16,-.32,.21,20.32,.091,.005,.105,58],
 [21,.47,1.12,19.21,.24,-.025,.16,58],
 [26.5,2,2.57,18.,.429,.021,.105,58],[31,3.64,3.69,17.29,.427,-.042,.05,59],
 [36,5.61,4.36,16.96,.047,-.136,-.08,56],
 [41,7.25,4.96,16.5,-.204,-.298,-.182,57],
 [47,8.95,5.49,15.54,-.00,-.417,-.28,56],
 [53,10.28,5.18,14.3,-.107,-.45,-.295,52],
 [59,11.71,4.59,13.02,-.21,-.32,-.1,55],
 [68,14.9,3.14,10.66,-.855,-.207,.157,59]])
 w.fly=(u,t)=>{
   let [x,y,z,yaw,pitch,bank,fov]=way(t*68/w.duration),range=16.2
   w.pose(x,y,z,x+range*sin(yaw)*cos(pitch),y+range*sin(pitch),z-range*cos(yaw)*cos(pitch),bank,fov)
 }
 const boulders=[
 [-.69,-.086,23.12,.168,.176,.13,.19],[-.12,.128,22.91,.16,.1,.21,-.43],
 [-1.518,-.09,21.89,.424,.67,.425,-.14],[-.017,.08,21.62,.405,.63,.316,.126],
 [.41,-.227,20.38,.133,.15,.17,.21],[-1.76,.34,20.18,.62,.34,.56,-.13],
 [1.15,-.22,19.38,.49,.57,.4,.06],[2.,.19,16.22,.34,.27,.31,.11],
 [-4.1,.56,16.8,.82,.53,.66,-.04],[-3.92,.09,19.55,.37,.48,.54,.095],
 [6.3,.52,13.5,.31,.44,.43,.03],[8.11,.47,11.08,.66,.47,.57,-.066]]
 boulders.forEach(([x,y,z,sx,sy,sz,rate],i)=>{
  let o=put(ice,i%2?iceG:rockGeometry(2+i,16,.25,.78),crystal,x,y,z)
  o.rotation.x=i;o.scale.set(sx,sy,sz)
  w.step((u,t,s)=>{o.rotation.y=i+s*rate;o.rotation.z=rate*s*.65})
 })
 for(let k=0;k<3;k++){
  let o=instances(ice,rockGeometry(17+k,1),rock,610,(o,i)=>{
   let x=f.pm(9),z=12.7+f(12),y=f.pm(.072),size=(.012+pow(f(),8)*.095)
   if(z>19.42&&x<1.8&&x>-2.1){x+=x>0.?2.12:-2.12}
   o.position.set(x,y,z);o.scale.set(size,size*(.28+f(.68)),size*(.56+f(.71)))
   o.rotation.set(f(tau),f(tau),f(tau))
   return C(0xd0e6ff).multiplyScalar(.25+f(1.12))
  })
  o.rotation.y=.001*k
  w.step((u,t,s)=>{o.rotation.y=(s-10)*(.0027+k*.0012)})
 }
 const grains=beads(w,scene,36600,()=>{
    let r=12.5+f(11.2);if(r>19.11&&r<19.88)r-=1.52
    let a=f.pm(1.38),q=pow(f(),5)
    return [r*sin(a),f.pm(.074+q*.10),r*cos(a),.002+.007*q,C(f()<.8?0xb8dcfc:0xffc89e).multiplyScalar(.11+f(.51)),f(),r]
  },{mode:2,dynamic:'a.xz=rot(sec*.012*pow(16./att.z,1.5))*a.xz; col*=.63+.25*sin(sec*att.y*3.+att.z*45.);'})
 // The glint leaks around the limb well before the direct light is visible.
 const eclipse=put(scene,sphere(.843,62),surface(w,`
  vec3 dir=normalize(wp-cameraPosition),center=core-cameraPosition;
  vec3 q=dir*dot(dir,center)-center;float radius=length(q)/.78;
  vec3 rim=normalize(q);
  float x=.18+max(0.,dot(rim,edgeAxis));
  float a=sp(.993,1.009,radius)*exp(-max(.0,radius-1.)*93.);
  c=vec3(1.45,.56,.135)*a*heat*x*x;
 `,{heat:U(0),edgeAxis:U(V(1,0,0)),core:U(moon.position)},{...addBlend,side:T.BackSide},'','uniform vec3 core,edgeAxis;uniform float heat;'))
 eclipse.renderOrder=3
 const shadow=put(scene,new T.PlaneGeometry(13,1.65),surface(w,`
 float d=length((tc-.5)*2.);
 c=vec3(.0002,.0008,.003);alpha=.88*sp(1.,.39,d)*opacity;`,{opacity:U(0)},over,'','uniform float opacity;'))
 shadow.renderOrder=8
 let marks=group(scene)
 for(let j=0;j<3;j++){
  let a=[-.48,-.04,.41][j];let x=.9*cos(a)-.6,y=sin(a)*.88
  gleam(w,marks,.235,0xa4edff,2.75,.18,x,y,0)
  put(marks,sphere(.033,18),flat(0xffd78f,6),x,y,0)
 }
 const ghost=group(scene)
 const arms=spiral(w,ghost,5,[0,0,0],{count:8200,arms:2,angle:[1.09,-.21,-.32]})
 const echo=spiral(w,ghost,2.1,[-1,.7,.1],{count:4600,arms:2,angle:[.26,.53,.87]})
 const local=V(),side=V(),up=V()
 w.step((u,t,s)=>{
   let p=68*u,a=Math.atan2(8.36,13.42)-.032*(p-26.5)
   let d=Math.hypot(8.36,13.42)
   moon.position.set(d*sin(a),4.31+.013*(p-26.5),d*cos(a))
   let to=local.copy(moon.position).sub(w.pos),separation=side.copy(to).cross(w.sun).length()
   let visible=smooth(.67,.85,separation)*smooth(13,21,p)
   eclipse.position.copy(moon.position)
   const solar=eclipse.material.uniforms
   solar.heat.value=bump(22.1,24.2,30.52,32.51,p)*(.54+1.45*smooth(28.1,31.3,p))
   solar.edgeAxis.value.copy(w.sun).multiplyScalar(to.dot(w.sun)).sub(to).normalize()
   sun.position.copy(w.sun).multiplyScalar(258).add(w.pos)
   corona.position.copy(sun.position)
   sun.halo.energy.value=3.27*visible;corona.energy.value=.65*visible
   rock.uniforms.warm.value=smooth(26,30,p)
   disc.fx.power.value= .05+.44*smooth(1,21,p)+.28*visible
   disc.fx.flare.value=bump(27.4,29.4,32.5,35,p)*1.86
   disc.fx.flareCenter.value.set(14.14-(p-27.4)*2.75,0,8.3+(p-27.4)*2.06)
   saturn.fx.flash.value=bump(34,37,44,46,p)*thunder(s,5.7)*.72
   w.exposure=.251+.78*smooth(0,16,p)-.27*visible+.19*smooth(31,45,p)-.14*bump(30.74,31.85,32.5,35.74,p)
   let forward=local.copy(w.look).sub(w.pos).normalize()
   side.copy(forward).cross(V(0,1,0)).normalize();up.copy(side).cross(forward)
   shadow.position.copy(w.pos).addScaledVector(forward,8.3).addScaledVector(side,(p-44)*1.73).addScaledVector(up,-1.)
   shadow.quaternion.setFromRotationMatrix(new T.Matrix4().lookAt(w.pos,w.look,V(0,1,0)));shadow.rotateZ(-.42)
   shadow.material.uniforms.opacity.value=bump(37,40,48,49,p)
   marks.position.copy(w.pos).addScaledVector(forward,7.5).addScaledVector(side,1.02).addScaledVector(up,.19)
   marks.lookAt(w.pos);marks.visible=p>43&&p<66;marks.scale.setScalar(.001+bump(43,46,62,66,p))
   grains.gain.value=.36+.28*visible
   let part=bump(55,60,63,67,p)
   ghost.visible=part>.0001
   ghost.position.copy(w.pos).addScaledVector(forward,6.4).addScaledVector(side,1.03-.15*(p-58)).addScaledVector(up,.19)
   ghost.lookAt(w.pos);ghost.scale.setScalar(.004+part*part*.67)
   for(let g of [arms,echo]){
    g.userData.stars.gain.value=part;g.userData.gas.gain.value=part*.47;g.userData.core.energy.value=.43*part;g.userData.nucleus.energy.value=part
   }
 })
}
