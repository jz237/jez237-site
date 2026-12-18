import {meshData,bake,T,V,C,pi,tau,sin,cos,pow,sqrt,abs,exp,max,min,floor,mix,sat,bump,smooth,group,put,instances,sky,beads,gleam,shader,vertex,vary,surface,addBlend,over,sphere,flat,track,rail,U,curve,tube,rng,dust} from './matter.js'
import {planet,lamp,rockGeometry,shardMat} from './bodies.js'
import {plume,vapor} from './weather.js'
import {air} from './ocean.js'
import {sentinel} from './motif.js'

export function flatland(seed){
 const f=rng(seed),grid=bake("noise",()=>Float32Array.from({length:256*256},()=>f.pm()))
 function n(x,y){
   let a=floor(x),b=floor(y),u=x-a,v=y-b
   u=u*u*(3-2*u);v=v*v*(3-2*v)
   let i=(a&255),j=((a+1)&255),s=(b&255)<<8,t=((b+1)&255)<<8
   return mix(mix(grid[s+i],grid[s+j],u),mix(grid[t+i],grid[t+j],u),v)
 }
 return (x,y)=>n(x,y)*.54+n(2.31*x,2.31*y)*.26+n(4.43*x,4.43*y)*.127+n(x*10.2,y*10.2)*.073
}
const terrainHeader=`
uniform vec3 hi,lo,haze,origin;uniform float fog,mode,chasm,lift;
uniform sampler2D contact;
float stratum(vec3 p,float k){
 return sin(p.y*k+.61*n3(p*1.7)+.32*sin(p.z*2.));
}
`
export function relief(w,fn,config){
 w.terrain=fn
 let {hi,lo,haze,fog,mode}=config
 const fx={contact:U(null),hi:U(C(hi)),lo:U(C(lo)),haze:U(C(haze)),fog:U(fog),mode:U(mode),chasm:U(0),lift:U(0),origin:U(V())}
 const m=surface(w,`
 float dist=distance(cameraPosition,wp);
 vec3 q=wp;
 float rock=fb(q*1.84),fine=n3(q*28.)*.22+n3(q*6.)*.31+rock*.55;
 vec3 gN=normalize(cross(dFdx(wp),dFdy(wp)));
 if(gN.y<0.)gN=-gN;
 // Low-angle light catches outcrops; fine relief filters continuously with distance.
 float ripple=sin(19.*q.z+2.*sin(.85*q.x+rock*3.)+3.*rock);
 float micro=1.-sp(.026,.105,length(fwidth(q)));
 vec3 crag=vec3(n3(q*18.),n3(q*16.+34.2),n3(q*9.-21.))-.5;
 vec3 grain=vec3(n3(q*99.),n3(q*117.+31.),n3(q*91.+6.))-.5;
 N=normalize(mix(N,gN,.31)+crag*sp(91.,7.,dist)*.39+.24*micro*grain);
 fine+=.058*micro*(grain.x+.62*ripple);
 vec2 mask=texture2D(contact,wp.xz*vec2(.015625,.0125)+vec2(.5,.55)).rg;
 float incidence=L.y/max(.02,length(L.xz));
 float hard=mode<.5?.018:.067;
 float shade=sp(tc.x-hard,tc.x+hard,incidence)*(1.-mask.g*.91);
 float aperture=(1.-.6*tc.y)*(1.-.72*mask.r);

 vec3 base=mix(lo,hi,sp(.13,.88,fine*.77+.36*N.y-.1));
 vec3 emit=vec3(0.);
 float light=dot(N,L);
 float horizon=sp(.0,.05,L.y);
 if(mode<.5){
    // Moon: rock stepped into predawn light, higher slopes first.
    light*=sp(.86,-.2,lift-q.y+.45*rock);
    base*=.87+.19*n3(q*6.);
 }else if(mode<1.5){
    float strata=stratum(q,6.)*.16+stratum(q,19.)*.12+stratum(q,37.)*.046;
    base*=.86+strata*sp(.91,.1,N.y);
    base=mix(base,lo,sp(.83,.32,N.y)*.44);
    float shadow=sp(-1.,1.,wp.y+wp.x*.49-1.95+.62*n3(q*.33));
    light*=.13+.9*shadow;
 }else if(mode<2.5){
    vec2 d=wp.xz-vec2(-1.,-11.);
    float fissure=exp(-85.*abs(.5-f2(.62*d+.15*rock)));
    float r=length(d);
    emit=vec3(2.5,.27,.015)*(.35+.65*rock)*(sp(1.26,.65,r)+fissure*sp(16.,0.,r)*.76);
    base*=1.-.38*n3(q*3.);
 }else if(mode<4.5){
    float line=.5-fract(q.y*2.9+.14*rock+.058*q.x);
    float layer=exp(-63.*abs(line))*(1.-N.y);
    float vein=abs(sin(q.x*2.1+1.42*sin(.43*q.z)+rock*.52));
    base=mix(base,lo,.36*layer+.56*exp(-19.*vein));
    light+=.13*spec(N,L,V,56.);
    emit=vec3(.042,.54,.86)*exp(-2.8*abs(q.y+1.42))*(.24+.76*rock)*chasm;
 }else{
    float current=abs(.5-fb(q*.6+sec*.031));
    emit=vec3(.89,.06,.039)*exp(-102.*current)*sp(1.6,-.56,q.y);
 }
 vec3 bounce=mode<.5?vec3(.057,.068,.108):mode<1.5?vec3(.163,.116,.096):vec3(.072,.096,.135);
 c=base*(bounce*(.47+N.y*.63)*aperture+shade*max(.0,light)*vec3(1.03,.92,.8)*1.32)*(.69+fine*.56)+emit;
 float heightFog=exp(-.32*max(0.,q.y))*sp(4.,50.,dist)*fog;
 c=mix(c,haze,sat(sp(16.,110.,dist)*fog+.48*heightFog));
 `,fx,{side:T.DoubleSide},'',terrainHeader)
 const shape=meshData("relief",()=>{
 const shape=new T.PlaneGeometry(2,2,322,382),a=shape.attributes.position
 for(let i=0;i<a.count;i++){
   let q=a.getX(i),z=-a.getY(i)
   let x=q*(19.+53.*q*q),y=-4.+z*(33.+42.*z*z)
   a.setXYZ(i,x,fn(x,y),y)
 }
 // Static skyline in the horizontal direction of the key light. Store the
 // obscuring slope, not a fixed shadow, so sunrise can move across the rim.
 const uv=shape.attributes.uv
 const sx=mode===0?.67:w.sun.x,sz=mode===0?-1:w.sun.z,len=Math.hypot(sx,sz)
 const X=sx/len,Z=sz/len
 const strides=[.33,.56,.91,1.38,2.,2.85,4.05,5.5,7.7,10.3,13.8,17.9,23.,30.,40.]
 for(let j=0;j<383;j++){
  const z=j/191-1,dz=191/(33+126*z*z)
  for(let i=0;i<323;i++){
    let index=i+j*323,q=i/161-1,dx=161/(19.+159.*q*q),y=a.getY(index)
    let esc=-2,well=0
    for(let d of strides){
      let x=Math.round(i+dx*d*X),s=Math.round(j+dz*d*Z)
      if(x<0||x>=323||s<0||s>=383)break
      let n=x+s*323,h=a.getY(n)-y
      let u=a.getX(n)-a.getX(index),v=a.getZ(n)-a.getZ(index)
      esc=max(esc,(h-.042)/max(.13,Math.sqrt(u*u+v*v)))
    }
    if(i>4&&i<318&&j>4&&j<378){
      for(let h of [1,4]){
        let l=a.getY(index-h)+a.getY(index+h),b=a.getY(index-h*323)+a.getY(index+h*323)
        well+=sat(((l-2*y)*dx+(b-2*y)*dz)/h)*.5
      }
    }
    uv.setXY(index,min(2,esc),well)
  }
 }
 shape.computeVertexNormals();return shape
 })
 let mesh=put(w.scene,shape,m)
 mesh.fx=fx;w.relief=mesh
 // Reverse the sampling warp and interpolate the exact triangle under a rock.
 const knots=shape.attributes.position
 function invert(x,a,b){
   let q=Math.cbrt(x/b)
   for(let i=0;i<6;i++)q-=(q*(a+b*q*q)-x)/(a+3*b*q*q)
   return q
 }
 w.heightOnMesh=(x,z)=>{
   let u=min(321.9999,max(0,(invert(x,19,53)+1)*161)),v=min(381.9999,max(0,(invert(z+4,33,42)+1)*191))
   let i=floor(u)+323*floor(v),d=u-floor(u),e=v-floor(v)
   return d+e<=1?knots.getY(i)*(1-d-e)+knots.getY(i+1)*d+knots.getY(i+323)*e:
     knots.getY(i+324)*(d+e-1)+knots.getY(i+1)*(1-e)+knots.getY(i+323)*(1-d)
 }
 return mesh
}
function stones(w,fn,where,count,material){
 const f=w.random,m=w.relief.fx,earthy=w.id===5
 // The scattered rubble is the same material as the cliff, with scattered
 // fresh fractures. Only ice gets a bright specular response.
 const mat=material||surface(w,`
   vec3 g=wp*13.;
   float grit=fb(g)+.21*n3(g*4.1);
   float ledge=sin(.45*g.y+1.4*grit+g.z*.025);
   vec3 face=normalize(N+.27*(vec3(fb(g+.4),grit,n3(g*2.2))-.52));
   float light=sp(-.06,.23,dot(face,L))*max(.0,dot(face,L));
   float litSlope=sp(-.55,2.2,wp.y+.46*wp.x-1.6);
   if(mode>.5&&mode<1.5)light*=.15+.85*litSlope;
   if(mode<.5)light*=sp(.86,-.2,lift-wp.y+.31*grit);
   vec3 stone=mix(lo,hi,sp(.42,.93,grit*.76+.28*face.y))*(.85+.43*grit+.091*ledge);
   vec3 bounce=mode>.5&&mode<1.5?vec3(.18,.123,.092):vec3(.084,.085,.125);
   c=tint*stone*(bounce*(.58+.44*face.y)+1.14*vec3(.98,.93,.86)*light);
   c+=.025*pow(sat(dot(reflect(-L,face),V)),16.)*grit;
   c=mix(c,haze,sp(19.,93.,length(wp-cameraPosition))*fog);
 `,m,{},'','uniform vec3 hi,lo,haze;uniform float mode,lift,fog;')
 let rocks=instances(w.scene,rockGeometry(72,2,.29),mat,count,(o,i)=>{
    let [x,z,r]=where(i,f)
    if(earthy)r*=.77
    o.position.set(x,w.heightOnMesh(x,z)-r*.12,z)
    o.scale.set(r*(.87+f(.57)),r*.53,r*1.02);o.rotation.set(f(.46),f(6),f(.53))
    return C(material?0xe3ebf9:0xfff8f1).multiplyScalar(.58+f(.64))
 })
 // Contact and penumbra share a two-channel, scene-local atlas.
 const n=1024,field=bake('rubble',()=>{
    let data=new Uint8Array(n*n*2),o=new T.Object3D(),matrix=new T.Matrix4()
    let xl=w.id===3?.67:w.sun.x,zl=w.id===3?-1:w.sun.z
    const h=Math.hypot(xl,zl),length=w.id===3?3.9:min(4.6,h/max(.1,w.sun.y))
    xl/=h;zl/=h
    for(let j=0;j<count;j++){
      rocks.getMatrixAt(j,matrix);matrix.decompose(o.position,o.quaternion,o.scale)
      let {x,z}=o.position,r=o.scale.z
      if(r<.024)continue
      let cx=(x/64+.5)*n,cy=(z/80+.55)*n
      let radius=Math.ceil(r*n/64*(3+length))
      for(let y=max(0,floor(cy-radius));y<min(n,cy+radius);y++)for(let a=max(0,floor(cx-radius));a<min(n,cx+radius);a++){
        let i=(a+y*n)*2,u=(a+.5-cx)*64/n/r,v=(y+.5-cy)*80/n/r
        let l=-(xl*u+zl*v),w=-zl*u+xl*v
        let near=smooth(2.8,.26,u*u+v*v),tail=smooth(1.35,.34,w*w+(l-.33*length)**2/(.65+.44*length)**2)
        data[i]=max(data[i],255*near);data[i+1]=max(data[i+1],246*tail)
      }
    }
    return data
 })
 let tex=new T.DataTexture(field,n,n,T.RGFormat)
 tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true
 m.contact.value=tex;w.cleanup.push(()=>tex.dispose())
 return rocks
}
export function moon(w){
 w.freedom=.1
 const f=flatland(w.seed)
 let sk=sky(w,{amount:.13,stars:.32,haze:.005,tilt:.26})
 let earth=planet(w,w.scene,9.6,'earth',-36,18,-123,{angle:-1.49,spin:.003,fill:.19})
 let sol=lamp(w,w.scene,1.4,0xfff7de,89,14,-128)
 function crater(x,z){
   let d=Math.hypot(x+3,z+14),a=Math.atan2(z+14,x+3)
   let r=d-13-.72*f(x*.12,z*.12)
   let rim=3.65*exp(-r*r*.169)*(1+.18*sin(11*a)+.29*f(x*.3,z*.3))+smooth(-4,3,r)*1.65
   let peak=2.3*exp(-d*d*.087)
   let small=abs(Math.hypot(x-4,z-10)-3)
   return rim+peak+.73*exp(-small*small*1.63)+f(x*.29,z*.29)*(.55+.29*rim)+.13*f(x*2,z*2)+smooth(28,47,d)*(3.4+4.9*f(x*.071,z*.071))
 }
 let land=relief(w,crater,{hi:0xb1b0b3,lo:0x3f3938,haze:0x595560,mode:0,fog:.094})
 stones(w,crater,(_,r)=>[r.pm(23),r.pm(26)-3,.033+r()**7*.59],970)
 w.step((u,t,s)=>{
   w.sun.set(.67,mix(.026,.41,smooth(.13,.89,u)),-1.).normalize()
   sol.position.copy(w.sun).multiplyScalar(166)
   sol.halo.energy.value=.82
   land.fx.lift.value=5.-6.7*smooth(.16,.83,u)
   earth.fx.flash.value=0
 })
 rail(w,[[0,7,17,24,-8,7,-37,.065,50],[.18,3,9,12,-13,9,-46,.0,47],[.31,0,6.98,-.17,-7,3,-22,-.058,54],[.44,-1,1.54,-6,-9,3,-34,-.036,51],[.57,-5,1.23,-10,-2,3,-25,.045,50],[.71,-7,3.36,-16,3,2,-23,.14,49],[.88,-5.,7.9,-24,13,3,-40,.08,54],[1,4,13,-31,27,11,-59,.04,59]])
}
export function mars(w){
 w.freedom=.08;let f=flatland(w.seed)
 const bed=z=>4.1*sin(z*.17)-1.42*cos(z*.29)
 const ground=(x,z)=>{
   let d=abs(x-bed(z)),s=smooth(3.3,8.4,d+1.22*f(x*.26,z*.21)+.6*f(x*.72,z*.69))
   let y=8*s+.44*sin(11*s)+.17*sin(28*s)
   return y+f(x*.25,z*.21)*(.31+2.12*s)+.13*f(x*1.81,z*1.6)+smooth(8,20,d)*(1.7+2.76*f(x*.11,z*.11))
 }
 w.sun.set(.26,.44,-1).normalize()
 sky(w,{amount:.04,stars:.14})
 air(w,0x943e23,0xffad6b,.99,.63)
 lamp(w,w.scene,1.4,0xffcab6,43,73,-165)
 const land=relief(w,ground,{hi:0xf2a571,lo:0x933b21,haze:0xe8784c,mode:1,fog:.82})
 stones(w,ground,(_,r)=>{let z=r.pm(32);return [bed(z)+r.pm(5.8),z,.012+.49*r()**7]},1020)
 let cloud=vapor(w,w.scene,[1,5,-36],[51,17,14],{cold:0xca5128,hot:0xffce7c,weight:3.4,shine:1.29,style:5,seed:.26,steps:18})
 let haze=vapor(w,w.scene,[0,1,0],[12,2.3,25],{cold:0xc68977,hot:0xffbf95,weight:1,shine:1.06,style:2,steps:15})
 let fine=dust(w,w.scene,2400,29,0xffad6c,.38)
 w.step((u,t,s)=>{
   cloud.position.z=-66+u*46;cloud.position.x=-17+u*21;cloud.position.y=7+3.*u
   cloud.fx.weight.value=2.3+u*4;haze.fx.weight.value=1.3*smooth(.66,.26,u)
   fine.position.x=-12+u*24
 })
 const at=track([[0,16,11,-2,-.057,51],[.18,8,3.4,-.26,.092,54],[.35,-4,1.23,.4,-.13,61],[.51,-13,2.1,-.64,.113,54],[.62,-19,6,1.,.184,53],[.75,-25,13,4.3,.034,56],[.89,-29,20,11.,-.19,56],[1,-33,26,19.,-.09,62]])
 w.fly=u=>{
   let [z,y,dx,bank,fov]=at(u)
   w.pose(bed(z)+dx,y,z,bed(z-8)+dx*.26,max(1.3,y*.59),z-9.6,bank,fov)
 }
}
export function io(w){
 w.freedom=.24
 let f=flatland(w.seed)
 const fn=(x,z)=>{
   let d=Math.hypot(x+1,z+11),base=3.82*exp(-.19*d)
   return base-1.55*exp(-1.4*d*d)+f(.41*x,.41*z)*(.39+.12*base)+.095*f(x*2,z*2)+smooth(17,51,d)*f(.07*x,.07*z)*7
 }
 sky(w,{yaw:2.1,amount:.25,haze:.012})
 w.sun.set(-.72,.31,.5).normalize()
 const giant=planet(w,w.scene,56,'jupiter',-48,51,-128,{angle:1.04,fill:.09,spin:.004})
 giant.rotation.z=.22
 relief(w,fn,{hi:0xffdf75,lo:0x773608,haze:0xfca353,mode:2,fog:.24})
 stones(w,fn,(_,r)=>[r.pm(17),r.pm(28),.021+.32*r()**6],680)
 let eruption=plume(w,w.scene,[-1,2.46,-11],10.65,16.55,0xffbb63,6.8,14900)
 let core=gleam(w,w.scene,5.5,0xff4c15,2,.05,-1,3.2,-11)
 let gas=vapor(w,w.scene,[-1,11.4,-11],[8,3.5,8],{style:5,cold:0x723959,hot:0xffbb6c,weight:1.1,shine:.83,steps:16})
 w.step((u,t,s)=>{
   let a=.12+.87*smooth(.15,.49,u)
   eruption.scale.set(a,.13+.88*smooth(.11,.42,u),a)
   core.energy.value=.79+a*1.12+.13*sin(s*4.)
   gas.scale.set(9*a,.4+2.*a,9*a);gas.fx.weight.value=smooth(.29,.53,u)
 })
 rail(w,[[0,-8,1.36,17,-6,5,-16,-.07,54],[.19,-10,3,7,-3,5,-13,.0,48],[.34,-9,5,-2,-2,7,-12,.045,54],[.53,-3,8,-8,-1,8,-11,.088,68],[.7,5,12,-8,-3,6,-11,-.11,58],[.85,11,15,-14,-4,6,-9,-.21,58],[1,16,21,-28,-5,6,-9,-.08,66]])
}
export function frost(w){
 let jet=w.id===12
 w.freedom=.13
 let f=flatland(w.seed),split=z=>1.81*sin(z*.28)+.44*sin(z*.83)
 const cut=(x,z)=>{
  let d=abs(x-split(z))+.164*f(x*1.2,z*1.2),q=smooth(.38,1.02,d)
  let r=abs(d-1.4)
  return mix(-4.2,.13,q)+.59*exp(-r*r*1.5)+q*(f(x*.42,z*.4)*.48+f(x*2,z*2)*.19)+smooth(9,28,d)*(2.01+f(x*.16,z*.16)*4)
 }
 sky(w,{tilt:-.47,yaw:4.22,amount:.61})
 w.sun.set(-.74,.25,jet?-1:.48).normalize()
 let ground=relief(w,cut,{hi:0xe7f7ff,lo:0x456279,haze:0x6a8294,mode:3,fog:.28})
 stones(w,cut,(_,r)=>{let z=r.pm(36);return [split(z)+(r()<.5?1:-1)*(1.2+r(10)),z,.019+r()**5*.45]},660,shardMat(w,true))
 if(jet){
   lamp(w,w.scene,1.1,0xffd6a2,-61,21,-82)
   for(let j=0;j<6;j++){
     const z=-3-5.7*j,x=split(z)
     let stream=plume(w,w.scene,[x,-.85,z],16+j*3,5+j,0x8ecbff,11+j,4000)
     let veil=vapor(w,w.scene,[x,9,z],[3.36,17,3],{style:4,weight:1.7,cold:0x527ab1,hot:0xade9ff,shine:.65,steps:13,seed:j*.11})
     w.step((u,t,s)=>{stream.rotation.z=.17*sin(.19*s+j);veil.rotation.z=stream.rotation.z;veil.fx.weight.value=.6+.39*sin(s*.3+j)})
   }
   let grain=group(w.scene)
   put(grain,rockGeometry(112,7,.22),shardMat(w,true))
   let light=gleam(w,grain,3.32,0x7adfff,.62,.12)
   w.step((u,t,s)=>{
     let h=smooth(.45,.99,u)
     let forward=w.look.clone().sub(w.pos).normalize()
     let offset=V(-.72+1.21*h,.64-.88*h,0)
     grain.position.copy(w.pos).addScaledVector(forward,5.4-2.7*sin(pi*h)).add(offset)
     grain.scale.setScalar(.001+.306*bump(.46,.63,.86,.98,u));grain.rotation.set(.39*s,.17*s,.12*s)
     light.energy.value=.08+.27*h
   })
   rail(w,[[0,18,6,13,-3,1,-8,.13,49],[.2,5,1.8,3,-4,5,-16,.0,53],[.39,1,5,-7,-1,7,-18,-.12,56],[.53,-.2,13,-17,-3,17,-27,-.06,64],[.66,-1.2,22,-23,-1,27,-29,.11,46],[.79,-2,39,-27,-1,46,-33,.12,44],[1,2,56,-36,7,65,-64,.08,60]])
 }else{
   const moon=planet(w,w.scene,12,'rock',25,14,-105,{color:0xada090,fill:.088})
   const light=gleam(w,w.scene,2.3,0x28c9ff,.78,.16)
   let track1=track([[0,27,16,9,-.13,57],[.22,12,4,4,.08,51],[.45,-.2,1.74,.73,-.13,56],[.63,-8,1.26,.0,-.14,58],[.78,-14,1.,.08,.1,65],[.9,-21,2.9,.51,.15,52],[1,-26,6.8,1.7,.041,53]])
   w.fly=(u,t)=>{
    let [z,y,d,roll,fov]=track1(u),look=smooth(.49,.71,u)*smooth(.96,.76,u)
    w.pose(split(z)+d,y,z,split(z-4),.3-3.4*look,z-8+5.9*look,roll,fov)
    let sz=z-9+5.9*look
    light.position.set(split(sz),-.61,sz);light.energy.value=1.91*bump(.26,.48,.71,.84,u)
    ground.fx.chasm.value=.89*bump(.42,.71,.78,.88,u)
   }
 }
}
export function dwarf(w){
 w.freedom=.19
 w.sun.set(-.42,.28,-.82).normalize()
 sky(w,{amount:.4,tilt:.19,yaw:1.6})
 let star=lamp(w,w.scene,5,0xff8755,-37,24,-73)
 let vapor1=vapor(w,w.scene,[-24,20,-72],[21,12,14],{cold:0x811326,hot:0xff7a35,weight:1.23,style:4})
 let fn=flatland(w.seed)
 let ground=(x,z)=>2.6*abs(fn(x*.23,z*.23))+.25*fn(x*2,z*2)+smooth(3,22,abs(x))*(2+7*fn(x*.16,z*.12))
 let g=relief(w,ground,{hi:0x852635,lo:0x1d1427,mode:5,haze:0x740911,fog:.62})
 let wave=vapor(w,w.scene,[-2,5,-17],[51,11,28],{style:2,weight:1.16,cold:0x41121d,hot:0xff6148})
 w.step((u,t,s)=>{
   let v=bump(.29,.39,.46,.71,u)
   star.halo.energy.value=1.26+v*3.4;vapor1.fx.weight.value=.166+v*3
   wave.position.z=-44+smooth(.28,.86,u)*76;wave.fx.weight.value=v*1.43
   w.exposure=.63+.82*v
 })
 rail(w,[[0,-2,2.7,21,-23,12,-35,.14,54],[.26,3,3,11,-21,16,-41,.1,47],[.4,1,3.5,6,-13,8,-27,.04,52],[.69,-3,5,-14,8,2,-26,-.07,57],[1,7,32,-28,31,16,-52,-.117,64]])
}
