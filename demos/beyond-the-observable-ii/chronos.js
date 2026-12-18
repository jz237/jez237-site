import {T,V,C,pi,tau,sin,cos,pow,sqrt,abs,exp,max,min,floor,mix,sat,bump,smooth,group,put,instances,sky,beads,gleam,shader,vertex,vary,surface,addBlend,over,sphere,flat,track,rail,U,curve,tube,rng,dust,box,metal,bar,loop,texture,place,globals} from './matter.js'
import {planet,lamp,rockGeometry,shardMat,thunder,rings} from './bodies.js'
import {plume,vapor,spiral} from './weather.js'
import {sentinel,echo,lineOfSight,opening} from './motif.js'
import {orbit,photosphere,flare} from './stellar.js'
import {disk,cluster} from './cosmos.js'
import {sea,air,ridges,manta} from './ocean.js'
import {alloy} from './forges.js'
import {islands} from './horizon.js'
export function river(w){
 const s=w.scene,f=w.random
 sky(w,{amount:.61,hue:0x489591,haze:.044,yaw:.36,tilt:-.51})
 let planetShader=surface(w,`
   vec3 d=normalize(p);
   float height=fb(3.3*d+variant*7.)+.21*fb(d*24.)+.053*fb(d*197.);
   float sea=.37+.24*sp(.08,.31,k)-.05*sp(.61,.82,k);
   float shore=sp(sea-.003,sea+.023,height);
   float spring=sp(.17,.36,k);float life=gate(.27,.39,.53,.684,k);
   float forest=sp(.53,.75,k);
   float trees=fb(d*54.+vec3(.1,2.7,1.));
   float rainfall=fb(d*6.-2.)*.91+.21*trees;
   vec3 land=mix(vec3(.33,.14,.069),vec3(.67,.44,.29),trees);
   land=mix(land,mix(vec3(.011,.036,.016),vec3(.083,.28,.09),trees),sp(.49-.27*forest,.68-.27*forest,rainfall)*spring);
   vec3 water=mix(vec3(.009,.051,.133),vec3(.021,.39,.46),sp(sea-.13,sea,height));
   vec3 surface=mix(water,land,shore);
   float f=fb(d*10.+vec3(sec*.039,0.,0.));
   float clouds=sp(.49,.71,f+.13*n3(d*139.+f))*(.5+.51*spring);
   float arc=pow(1.-abs(sin(d.x*71.+18.*d.y+2.6*fb(d*8.))),5.);
   float glow=sp(.61,.98,n3(d*410.))+.36*sp(.41,.72,trees)+.51*arc;
   float settlement=sp(.44,.57,fb(d*12.))*shore*sp(sea+.23,sea+.04,height);
   surface=mix(surface,vec3(.22,.18,.14),settlement*life);
   c=mix(surface,vec3(.96,.98,1.),clouds*.74)*(.063+1.16*max(.0,nd));
   c+=vec3(.45,.87,1.)*(1.-shore)*spec(N,L,V,66.)*.76;
   c+=vec3(1.71,.81,.29)*life*settlement*glow*(1.-.63*clouds);
   c+=vec3(.05,.29,.62)*pow(fres,5.)*(.39+sp(-.3,.4,nd));
 `)
 let world=put(s,sphere(10,164),planetShader)
 let halo=put(s,sphere(10.51,106),surface(w,`
  float b=length(cross(-V,cameraPosition));
  c=vec3(.12,.46,1.2)*exp(-10.*abs(10.-b))*.56;
 `,{},{...addBlend,side:T.BackSide}))
 const moss=surface(w,`
   float t=sp(.58,.78,k);
   vec3 rock=mix(vec3(.19,.22,.24),vec3(.034,.15,.032),sp(.32,.63,n3(p*4.))*t);
   float light=sp(.7,.81,hash(floor(tc*vec2(11.,31.))));
   c=rock*(.18+.84*max(0.,nd))+vec3(1.,.42,.17)*light*gate(.28,.39,.5,.61,k);
   c*=tint;
 `,{},{},'p*=vec3(1.,.005+.995*gate(.269,.42,.53,.74,k)+.07*sp(.59,.68,k),1.);')
 const blocks=instances(world,box(),moss,4270,(o,i)=>{
    let a=f.pm(1.33)-.24,b=f.pm(.65)
    let d=V(cos(b)*sin(a),sin(b),cos(b)*cos(a))
    let h=.031+f()**5*.24
    o.position.copy(d).multiplyScalar(9.976)
    o.quaternion.setFromUnitVectors(V(0,1,0),d)
    o.scale.set(.054+f(.063),h*2,.048+f(.043))
    return i%5?0xf5e6c7:0x83cad4
 })
 const star=lamp(w,s,1.65,0xffc269,74,11,-117)
 orbit(w,[[0,-.73,.65,33,.11,-.11,.22,45],[.15,-.56,.32,21,.15,-.11,.09,47],[.29,-.114,.01,14,.04,.13,-.12,54],[.44,.25,.06,11.35,.86,.28,-.14,54],[.55,.56,.1,10.76,.91,.21,.07,60],[.68,.92,.18,12,.57,.18,.26,56],[.83,1.23,.46,20,.16,.06,.13,51],[1,1.51,.65,34,-.14,0,0,49]])
 w.freedom=.39
 w.step((k,t,e)=>{
   world.rotation.y=.023*e-.35
   let a=2.31*bump(.21,.44,.53,.81,k)
   w.sun.set(cos(a)*.82,.32+.16*sin(.31*e),.77-1.57*sin(a*.79)).normalize()
   blocks.visible=k>.23
 })
}
export function reverse(w){
 let s=w.scene,f=w.random
 sky(w,{amount:.48,stars:1.23,tilt:.41,haze:.032,hue:0x866091})
 let shell=vapor(w,s,[0,0,0],[34,32,38],{cold:0x5439a7,hot:0xff7549,style:3,steps:26,weight:4.1,shine:1.4})
 let mist=vapor(w,s,[0,0,0],[13,13,13],{cold:0x94284e,hot:0xffba71,style:5,steps:14,weight:2.6,shine:.72})
 let debris=group(s)
 beads(w,debris,58770,i=>{
   let a=f.dir(),h=f()**4
   let spike=pow(abs(sin(7.*a.y)*cos(a.x*8.)),1.7)
   a.multiplyScalar(14.+(2.+7.*spike)+h*12.7)
   let hue=C(0x69bbff).lerp(C(0xff883d),f()**.77)
   return [...a.toArray(),.018+f(.117),hue.multiplyScalar(.18+.83*f()),h,spike]
 },{mode:3,dynamic:`
    float u=sp(.02,.749,k);
    a*=mix(1.31,.078,sp(.0,.91+att.y*.09,u));
    a.xy=rot(.08*sec-.26*u*att.z)*a.xy;col*=1.-sp(.61,.72,k);
 `})
 let star=photosphere(w,s,4.74)
 let flash=gleam(w,s,19,0xffdb9b,1.53,.54,0,0,4.73)
 let loops=flare(w,s,2.24);loops.position.y=4.69
 orbit(w,[[0,-.91,.13,43,.13,.11,.14,57],[.22,-.59,.16,23,.09,-.13,-.18,61],[.38,-.11,-.06,14,-.04,.13,-.32,64],[.58,.17,.06,10,.01,.05,-.12,56],[.75,.41,.23,13,.02,.09,.08,52],[1,.94,.61,24,-.06,.16,.24,47]])
 w.step((k,t,e)=>{
   let a=smooth(.05,.69,k),q=smooth(.51,.68,k)
   shell.scale.set(34-27*a,32-25*a,38-31*a);shell.fx.weight.value=4.6*(1.-q)
   mist.fx.weight.value=3.2*bump(.08,.47,.51,.69,k)
   star.scale.setScalar(.048+.95*q);loops.scale.setScalar(.001+smooth(.63,.73,k))
   star.children[0].material.uniforms.radius.value=4.74*star.scale.x
   flash.energy.value=.13+1.57*bump(.36,.57,.66,.77,k)
   flash.position.z=star.scale.x*4.74
   w.exposure=1.03-.49*bump(.33,.57,.76,.95,k)
 })
}
export function membrane(w){
 const s=w.scene,f=w.random
 sky(w,{amount:.95,yaw:-1.76,haze:.067,hue:0xe75530})
 disk(w,s,31,[25,-4,-73],{angle:[.86,.92,.12],color:0xff7542,arms:2,count:17400})
 disk(w,s,22,[-27,5,59],{angle:[.62,.69,.72],color:0x22bdea,arms:4,count:18900})
 const film=surface(w,`
  vec3 rd=normalize(wp-cameraPosition);float r=length(p.xy);
  float n=fb(vec3(.29*p.xy,sec*.03));
  vec3 d=reflect(rd,normalize(vec3(.1*sin(n*5.),.1*cos(n*3.),1.)));
  vec3 chart=texture2D(map,uvDir(d)).rgb;
  float t=fb(d*5.+.1*n);
  vec3 dust=mix(vec3(.012,.02,.16),vec3(.31,.11,.55),t);
  c=1.31*chart*chart+dust*sp(.25,.73,t);
  c+=vec3(.18,.63,.77)*sp(.71,.98,n);
  c+=vec3(.021,.34,.37)*pow(1.-abs(dot(rd,N)),4.);
  alpha=sp(56.,27.,r)*(.27+.6*pow(fres,.84)+.19*n);
 `,{map:U(texture('stars'))},{...over,side:T.DoubleSide},`
   p.z=.18*sin(p.x*.61+sec*.32)*cos(p.y*.47-sec*.27);
 `,'uniform sampler2D map;')
 let sheet=put(s,new T.PlaneGeometry(117,117,144,141),film)
 let ice=surface(w,`
  vec3 ray=refract(-V,N,.85);
  vec3 v=reflect(-V,N);
  float seam=sp(-.021,.021,wp.z);
  vec3 angular=mix(v,ray,.67);
  vec3 env=texture2D(map,uvDir(normalize(angular))).rgb;
  vec3 blue=vec3(.04,.21,.5),orange=vec3(.79,.24,.05);
  vec3 stone=mix(blue,orange,seam);
  float n=fb(p*5.+variant);
  float crack=pow(.5+.5*cos(29.*p.y+12.*n),16.);
  float bubbles=sp(.79,.96,n3(p*61.));
  c=stone*(.26+.59*n+.5*abs(nd)+crack*.3)+vec3(.42,.63,.95)*pow(fres,3.);
  c+=1.68*env*env+vec3(.92,.82,.67)*bubbles*.63+spec(N,L,V,28.);
  c+=vec3(.55,.86,1.24)*exp(-33.*abs(wp.z));
 `,{map:U(texture('stars'))},{},'','uniform sampler2D map;')
 let chip=put(s,rockGeometry(8356,19,.42),ice)
 chip.scale.set(1.91,2.88,1.27)
 let chips=instances(s,rockGeometry(3148,3,.36),ice,269,(o,i)=>{
   let a=f(tau),r=6.4+f(31)
   o.position.set(cos(a)*r,sin(a)*r,f.pm(7));o.rotation.set(f(tau),f(tau),f(tau));o.scale.setScalar(.08+f()**2*1.14)
 })
 orbit(w,[[0,.06,-.31,27,.1,.11,.14,51],[.23,.61,.21,13,-.16,-.13,.21,53],[.41,1.21,.29,8.1,.03,.04,.04,51],[.54,1.56,.24,6.4,.01,.02,-.09,54],[.66,1.96,.04,7.1,.21,.01,-.21,56],[.77,2.47,-.26,9,.25,.1,.08,54],[1,3.01,-.28,17,.18,.09,.22,49]])
 w.step((u,t,e)=>{chip.rotation.set(.22*sin(e*.17),e*.086,e*.059);chips.rotation.z=e*.011})
}
export function horizon(w){
 let s=w.scene,f=w.random
 sky(w,{tilt:.47,haze:.031,amount:.41,yaw:1.14})
 w.sun.set(-.63,.29,-1).normalize()
 let sun=lamp(w,s,3.8,0xffae68,-63,29,-100)
 air(w,0x08102a,0x895c54,.28,.17)
 let water=sea(w,{swell:.36,shine:0xffa464,water:0x0a2a39,skyline:0x985846,zenith:0x140f27,life:.16,fall:.76})
 let planet1=planet(w,s,16,'ice',-35,21,-74,{color:0x6ea9e3,air:0x9bafff,rim:.81})
 let g=group(s,0,0,-13);g.rotation.y=.32
 const surf=surface(w,`
  vec2 q=tc*vec2(39.,89.);
  q.y-=sec*3.;
  float swirl=f2(q*.14);float water=f2(q+2.21*swirl);
  float white=sp(.56,.81,water+.14*swirl);
  float tail=sp(.79,.96,tc.y);
  float strand=pow(.5+.5*sin(418.*tc.x+2.9*swirl),9.);
  c=mix(vec3(.018,.076,.112),vec3(.036,.41,.58),.6*swirl+.41*abs(nd));
  c+=vec3(.67,.81,.92)*(.54*strand+.73*white);
  c+=vec3(.95,.63,.38)*pow(fres,4.)*.78;
  alpha=(.69+.21*white)*sp(1.,.57,tc.y)*gate(.0,.09,.93,1.,tc.x);
 `,{},{...over,side:T.DoubleSide},`
   float a=uv.y*PI*1.63;
   float v=uv.x-.5;
   float r=12.+v*1.13+sin(v*8.+a*3.-sec*.35)*.42;
   p=vec3(-r*cos(a),r*sin(a)+2.,v*(18.-uv.y*8.)+.7*sin(a*3.+v*5.));
   p.y+=8.*sp(.57,1.,uv.y);
   p.x+=3.*sin(a)*uv.y;
 `.replace('PI*1.63','PI*1.06'))
 let arc=put(g,new T.PlaneGeometry(1,1,78,145),surf);arc.frustumCulled=false
 let foam=beads(w,g,20762,i=>{
   let a=f(),r=12.+f.pm(1.76)*f()
   return [r,0,f.pm(9.),.019+f(.077),C(0x93ecff).multiplyScalar(.12+f(.66)),a,f()]
 },{dynamic:`float q=fract(att.y+sec*.037);float v=PI*q*1.06;
 a=vec3(-a.x*cos(v)+3.*sin(v)*q,a.x*sin(v)+1.3+sp(.57,1.,q)*8.,a.z*(1.-.41*q));
 a.x+=att.z*1.36*sin(14.*q+sec*.52);
 float end=sp(.68,1.,q);a.y-=end*9.;
 col*=.22+.6*sp(.12,.7,q);`})
 const rain=beads(w,g,8526,i=>[10+f.pm(4),f(),f.pm(8),.03+f(.068),C(0x8ee4ff).multiplyScalar(.15+f(.35)),f(),f()],{dynamic:'float u=fract(att.z+.16*sec);a.y=12.-u*u*12.;col*=sp(.01,.27,u);'})
 let mist=vapor(w,s,[5,2,-18],[22,5,9],{style:2,weight:1.36,steps:12,cold:0x3356a5,hot:0xffad78})
 rail(w,[[0,-14,1.61,16,-10,3,-12,-.21,49],[.19,-9,5,6,-11,7,-11,-.32,56],[.31,-5,14,-2,-6,11,-9,-.47,66],[.5,3,11,-6,4,10,-19,-.21,62],[.68,8,6,-2,7,5,-14,.29,61],[.81,3,5,7,-1,7,-12,.07,57],[1,-4,3,25,0,5,-13,-.09,56]])
 w.freedom=.38
 w.step((u,t,e)=>{water.fx.wake.value=.44;water.fx.phase.value=.1+.88*((e*.071)%1)})
}
export function stair(w){
 let s=w.scene,f=w.random
 sky(w,{tilt:-1.04,hue:0x3e47a5,haze:.069,amount:.46})
 let shapes=group(s)
 let color=[0xe16787,0x75c0ef,0xffbb67,0x6c78f4]
 const at=k=>V(6.26*sin(6.*k),23.-51.*k,6.96*cos(6.*k))
 const ghost=group(s)
 const echo1=gleam(w,ghost,2.17,0xffefbe,1.41,.29)
 const trace=beads(w,s,8911,i=>{let k=i/8910,p=at(k*1.16);return [...p.toArray(),.027+f(.063),C(0xf5b286).multiplyScalar(f(.48)),k,f()]},{dynamic:`col*=gate(.003,.11,.24,.34,att.y*1.16-k);a+=.041*sin(vec3(att.z*17.)+sec*.71);`})
 const brass=surface(w,`
   vec2 h=min(tc,1.-tc);
   float bevel=sp(.012,.0,min(h.x,h.y));
   float grain=n3(p*vec3(17.,118.,33.));
   float seam=sp(.03,.01,abs(h.x-.081));
   float channel=sp(.03,.0,abs(h.y-.061));
   float flare=pow(.5+.5*cos(24.*tint.r-.64*sec),11.);
   c=mix(vec3(.24,.161,.121),vec3(.095,.111,.165),tint.b)*(.18+.84*sat(nd)+.31*grain);
   c+=vec3(.38,.41,.48)*(spec(N,L,V,26.)+.23*pow(fres,2.));
   c+=vec3(.71,.42,.22)*(bevel*.58+seam*.22);
   c+=tint*channel*(.21+1.51*flare);
 `)
 let planes=[]
 for(let i=0;i<13;i++){
   let phi=i*2.2,r=12.38+1.77*sin(phi*1.82)
   let p=group(shapes,0,22-4.61*i,0);p.rotation.set(pi*.5+.28*sin(phi),.3*cos(phi),phi)
   planes.push(p)
   let tone=color[i%4]
   loop(p,r,.048,flat(tone,1.4),96)
   loop(p,r+.31,.012,flat(tone,1.92),96)
   loop(p,r-1.9,.051,metal(0x96754c),96)
   let stone=planet(w,p,1.11+f(.81),i%2?'rock':'ice',r,0,0,{color:tone,air:0x618cfc,fill:.46})
   let grid=instances(p,box(),brass,84,(o,j)=>{
      let a=tau*j/84; o.position.set((r-1.21)*cos(a),(r-1.21)*sin(a),0)
      o.rotation.z=a;o.scale.set(2.23,.42,.11+f(.064));return C(tone).multiplyScalar(.46+.44*j/84)
   })
 }
 let hub=group(s)
 const focus=beads(w,hub,3700,i=>{
    let a=f(tau),h=f.pm(37)
    return [cos(a)*1.3,h,1.3*sin(a),f(.098),C(0x72a8ff).multiplyScalar(.18+f(.42)),a,h]
 },{dynamic:'a.xz=rot(sec*.073+att.z*.28)*a.xz;'})
 w.step((k,t,e)=>{
   planes.forEach((p,i)=>p.rotation.z=i*2.2+e*(i%2?.054:-.065))
   ghost.position.copy(at(k+.239))
 })
 w.fly=(k,t,e)=>{
   let q=at(k),target=at(k+.22);target.multiplyScalar(.77)
   w.pose(...q.toArray(),...target.toArray(),.29*sin(k*9.),64-7*cos(k*7.))
 }
 w.freedom=.21
}
export function dark(w){
 const s=w.scene,f=w.random
 let bg=sky(w,{tilt:.56,amount:1.1,stars:1.89,haze:.079,hue:0x3169ac})
 const distant=beads(w,s,64131,i=>{
   let v=f.dir().multiplyScalar(114+f(38))
   return [...v.toArray(),.06+f(.31),C(i%5?0xc1eaff:0xffc9a8).multiplyScalar(f(.57)),f(),f()]
 },{mode:3,order:-7})
 let o=group(s)
 // Parallax through three non-coplanar stellar nurseries. There is no black
 // torus. Extinction in the cold lanes hides different stars in each layer.
 // From just one bearing the interstices line up into the remembered arc.
 const skyDust=new T.PlaneGeometry(41,41)
 for(let j=-1;j<=1;j++){
   const disk=surface(w,`
    float a=atan(p.y,p.x),rad=length(p.xy);
    if(rad>19.5||rad<1.)discard;
    vec2 h=p.xy*.49+vec2(17.03*slab+variant,.006*sec);
    float cellular=f2(h*.73);
    float billow=f2(h*1.8+vec2(2.*cellular,.16*slab));
    vec2 along=vec2(cos(a),sin(a));
    float thin=f2(h*7.8+vec2(billow,cellular)*3.1);
    float grain=n2(h*69.+4.21*thin);
    float pores=.57*billow+.28*thin+.15*grain;
    float band=10.+.36*cos(3.*a)+.1*sin(11.*a)+(.52+1.12*sin(2.*a+.37))*slab;
    float outer=band+(cellular-.5)*4.15+1.61*(pores-.5);
    float lip=rad-outer;
    float width=1.03+.64*sin(a*3.6)+.47*sin(a*6.4)+1.46*(billow-.37);
    float rim=abs(lip)+.27*(.5-grain);
    float front=sp(.95,.49,along.x+.025*along.y+.27*(cellular-.49));
    float entry=sp(-.24,.23,1.25*k+.33-along.y*.35-.63*slab*slab);
    float dusk=front*sp(width+1.33,width-.63,rim)*(.65+.78*pores);
    float seam=sp(3.86+.84*cellular,1.39,rim)*front;
    float light=sp(.23,.89,.31*cellular+.69*pores+.17*cos(lip*3.+billow*4.));
    float shade=(1.-exp(-2.59*dusk*entry));
    float ridge=exp(-1.3*abs(rim-width-.42))*seam*light;
    float hair=sp(.12,.01,abs(.54*thin+.46*billow-.41))*seam;
    float sheetLight=sp(18.8,9.,rad)*sp(.7,4.,rad)*light;
    vec3 cloud=mix(vec3(.048,.138,.24),vec3(.34,.139,.075),sp(.28,.76,cellular+.1*slab-.11*along.y));
    float gas=(.74*ridge+.064*hair+.092*sheetLight)*(.21+grain+thin*.58);
    float thickness=sp(.015,.26,abs(dot(N,V)));
    c=mix(cloud*(.42+.48*pores),vec3(.00054,.00063,.00136),shade);
    alpha=thickness*(shade+gas*(1.-shade));
   `,{slab:U(j)},{...over,side:T.DoubleSide,forceSinglePass:true},'','uniform float slab;')
   let sheet=put(o,skyDust,disk,0,0,j*2.72)
   sheet.renderOrder=-3+j
   sheet.rotation.x=.109*j;sheet.rotation.y=.09*j
   w.step((u,t,e)=>{
     sheet.rotation.z=j*(.48*smooth(.62,.02,u)-.28*smooth(.69,.97,u))+.024*sin(.19*e+j)
     sheet.position.x=j*(1.19*smooth(.57,.06,u)+.97*smooth(.7,.96,u))
   })
 }
 // Resolved embers physically travel behind the obscuring front.
 beads(w,o,22300,i=>{
    let a=f(tau),r=10+f.pm(8)*f(),z=f.pm(2.)-3.2,h=f()**7
    return [r*cos(a),r*sin(a),z,.007+.024*f()+.044*h,
      C(i%5?0x9dccff:0xffb570).multiplyScalar(.2*f()+.51*h),a,f()]
 },{mode:3,order:-5,dynamic:'float a0=att.y+.005*sec*(.45+att.z);a.xy=length(a.xy)*vec2(cos(a0),sin(a0));'})
 beads(w,o,2900,i=>{
   let a=f(tau),r=10.+1.51*sin(2.31*a)+f.pm(1.66)
   return [r*cos(a),r*sin(a),f(.48)+3.74,.009+.032*f(),C(0xffce98).multiplyScalar(f()**2*.42),a,f()]
 },{mode:3,dynamic:'col*=mix(.18,.01,sp(.19,.71,k))*sp(-.21,.23,att.z+.27*cos(att.y*3.15)-k);'})
 let knot=group(o)
 for(let a of [-.36,.08,.52])gleam(w,knot,1.27,0xffd39a,1.77,.34,cos(a)*10,sin(a)*10,0)
 rail(w,[[0,-18,2,7,-10,1,0,.27,53],[.21,-11,-3,11,-8,1,1,.1,47],[.39,-4,-4,18,-3,-1,0,-.17,54],[.61,2,2,28,0,0,1,-.21,53],[.79,4,5,31,1,0,0,-.1,52],[1,11,2,21,8,1,0,-.04,57]])
 w.step((k,t,e)=>{
    o.rotation.y=.75*smooth(.64,.01,k);o.rotation.z=.36*sin(e*.067)
    knot.scale.setScalar(.49+.51*smooth(.26,.63,k))
    bg.dim.value=.87+1.08*smooth(.19,.69,k)
 })
}
