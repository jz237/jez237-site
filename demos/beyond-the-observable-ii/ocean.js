import {meshData,T,V,C,pi,tau,sin,cos,pow,sqrt,abs,exp,max,min,sat,smooth,mix,bump,group,put,instances,sky,beads,gleam,shader,vertex,vary,surface,addBlend,over,sphere,flat,track,rail,U,curve,tube,rng} from './matter.js'
import {planet,rings,lamp,rockGeometry,shardMat} from './bodies.js'
import {vapor,spiral,plume} from './weather.js'
const seaHeader=`
uniform vec3 deepSea,shallow,glint,heaven,horizon,starDir;
uniform float swell,shore,live,falling,phase,wake,dual;
uniform vec3 secondSun;
uniform vec4 school[4];
uniform float nightWater;
float H(vec2 x){
  float s=sec*.64;
  float q=sin(x.x*.47+x.y*.19+s*.9)*.33+sin(.28*x.y-.11*x.x+s*.71)*.42;
  q+=.22*sin(x.y*.87+.64*x.x+1.2*s+.58*q);
  q+=.105*(n2(x*2.3+s*.41)*2.-1.);
  if(dual>.0)q+=dual*(1.14*sin(.36*x.x+.28*x.y+s*.82)+1.35*cos(x.y*.42-.24*x.x+s*.65));
  return q*swell;
}
float wavelet(vec2 x){
  float s=sec*.29;
  vec2 q=x*vec2(.78,1.12);
  float d=n2(q*1.9+vec2(s*.53,-s))+.7*n2(q.yx*4.+s*.56)+.18*n2(q*9.-s*1.1);
  return .018*d+.025*sin(q.y*2.24+2.9*d+1.8*s);
}
`
export function sea(w,{y=0,water=0x05222c,shallow=0x37fff9,shine=0xffd2a0,zenith=0x192136,skyline=0x774539,swell=.26,shore=0,life=0,fall=0,dual=0}={}){
 let u={deepSea:U(C(water)),shallow:U(C(shallow)),glint:U(C(shine)),heaven:U(C(zenith)),horizon:U(C(skyline)),swell:U(swell),shore:U(shore),starDir:U(w.sun),dual:U(dual),secondSun:U(V(-.4,.25,-1)),nightWater:U(w.id===1||w.id===60?1:0),school:U(Array.from({length:4},()=>new T.Vector4(0,0,1,0))),live:U(life),falling:U(fall),phase:U(0),wake:U(0)}
 let m=surface(w,`
 vec2 x=wp.xz;
 float dist=distance(cameraPosition,wp);
 float nearD=sp(95.,4.,dist);
 float b=wavelet(x);float d=.064;
 vec2 micro=vec2(wavelet(x+vec2(d,0.))-b,wavelet(x+vec2(0.,d))-b)/d;
 float h=H(x);
 vec2 macro=vec2(H(x+vec2(d,0.))-h,H(x+vec2(0.,d))-h)/d;
 N=normalize(vec3(-macro.x,1.,-macro.y)-vec3(micro.x,0.,micro.y)*(.46+.38*nearD));
 vec3 refl=reflect(-V,N);
 vec3 source=normalize(starDir);
 float lightDot=clamp(dot(refl,source),.0,1.);
 float skydome=sp(-.08,.57,refl.y);
 vec3 skyColor=mix(horizon,heaven,skydome)*(.68+.29*n3(5.*refl+sec*.018));
 float gleamA=pow(lightDot,24.)*.17+pow(lightDot,210.)*2.6+pow(lightDot,670.)*6.;
 float ripple=exp(-abs(refl.x-source.x)*27.)*sp(-.04,.24,refl.y)*sp(.5,.95,lightDot);
 c=deepSea*(.3+.44*max(.0,N.y)+h*.41);
 c+=skyColor*(.072+.73*pow(1.-sat(dot(N,V)),4.));
 c+=glint*(gleamA+ripple*.35);
 if(dual>.0){
   float l=sat(dot(refl,normalize(secondSun)));
   float path=exp(-abs(refl.x-normalize(secondSun).x)*24.)*sp(-.01,.19,refl.y)*sp(.55,.97,l);
   c+=vec3(.25,.58,1.3)*(pow(l,21.)*.19+pow(l,271.)*5.+.5*path);
   vec2 lanes=abs(vec2(.56*x.x-.35*x.y-13.+sec*.31,.57*x.x+.54*x.y+10.-.29*sec));
   c*=.29+.71*sp(.4,3.1,min(lanes.x,lanes.y));
   c+=vec3(.48,.89,1.)*sp(.52,.77,h)*pow(n2(5.*x+sec*.27),2.)*.24;
 }
 float l=x.y+mix(23.,-11.,phase);
 float trail=abs(x.x-(3.9*sin(.21*x.y+sec*.09)+.93*sin(.36*x.y+1.1))-.52*h);
 float glow=exp(-2.34*trail)*exp(-.022*abs(x.y+4.))*(.31+.64*sin(.88*sec+.45*x.y)*.5+.53*nearD);
 float fleck=pow(n2(x*12.+sec*.73),5.)*sp(.12,.64,h+swell);
 c+=shallow*live*(glow*(.32+b*8.+fleck)+.07*fleck+.033*exp(-trail*.44));
 if(nightWater>.5&&dist<61.){
    for(int i=0;i<4;i++){
      vec4 animal=school[i];
      vec2 q=(x-animal.xy)/animal.z;
      q+=.63*micro+vec2(.11*sin(sec+.8*q.y),.051*cos(.71*sec+q.x));
      float outer=length(q*vec2(.83,1.22));
      float sweep=exp(-1.13*outer*outer);
      float ring=exp(-sq((outer-1.02-.44*sin(1.63*sec+float(i)))*7.));
      float trail=exp(-sq((abs(q.x)-.41-.37*q.y)*3.))*sp(-.5,.8,q.y)*exp(-.71*abs(q.y));
      float flakes=sp(.62,.87,n2(x*23.-sec*.3));
      c+=shallow*animal.w*((sweep*.164+.031*ring+.31*trail)*(.52+.88*b+flakes));
    }
 }
 c+=shallow*exp(-abs(length(x-vec2(0.,-3.))-phase*17.+.32*h)*4.)*wake;
 if(falling>.0)c+=vec3(.93,.49,.76)*falling*exp(-abs(x.x+12.)*2.)*(.21+nearD);
 c=mix(c,horizon,sp(29.,198.,dist)*(.41+.59*shore));
 if(cameraPosition.y<wp.y-.36)c*=vec3(.22,.52,.66);
 `,u,{side:T.DoubleSide},`
 vec2 coord=position.xy;coord*=.38+dot(coord,coord)*.00021;
 p=vec3(coord.x,H(coord),coord.y);
 `,seaHeader)
 let mesh=put(w.scene,meshData("water",()=>new T.PlaneGeometry(208,208,244,244)),m,0,y,0);mesh.frustumCulled=false
 w.waterline=y;mesh.fx=u;return mesh
}
export function air(w,upper,low,haze=.72,height=.25){
 let m=shader(w,`varying vec3 d;void main(){d=position;vec4 clip=projectionMatrix*vec4(mat3(viewMatrix*modelMatrix)*position,1.);gl_Position=clip.xyww;}`,`
 varying vec3 d;uniform vec3 upper,low;uniform float haze,height;
 void main(){
  vec3 q=normalize(d);float h=exp(-abs(q.y)/height);
  float f=fb(q*vec3(4.,17.,3.)+vec3(sec*.006,0.,0.));
  vec3 c=mix(upper,low,h)*(.49+.61*f+.21*pow(sat(dot(q,sun)),6.));
  gl_FragColor=vec4(c,sat(haze+h*.43));
 }`,{upper:U(C(upper)),low:U(C(low)),height:U(height),haze:U(haze)},{...over,side:T.BackSide,depthTest:true})
 let a=put(w.scene,sphere(1,54),m);a.renderOrder=-9;a.frustumCulled=false
 return m.uniforms
}
export function ridges(w,color=0x744226,z=-23,h=3,delta=0){
 let f=w.random
 let g=group(w.scene,0,0,z)
 let m=surface(w,`
 float n=fb(p*4.);
 float haze=sp(8.,69.,length(wp-cameraPosition));
 c=base*(.085+.26*max(0.,nd))*(.21+1.1*n)+nd*nd*.048*base;
 c=mix(c,base*(.26+.16*haze),haze);
 `,{base:U(C(color))},{},'','uniform vec3 base;')
 instances(g,rockGeometry(42,4,.23),m,85,(o,i)=>{
   let x=f.pm(63),j=f.pm(9)
   o.position.set(x,-.68+delta,j)
   o.scale.set(1.+f(9),.38+f(h)*(.31+.7*abs(sin(x*.13))),2+f(6));o.rotation.y=f(tau)
 })
 return g
}
export function titan(w){
 w.freedom=.68
 const {scene}=w
 sky(w,{yaw:1.4,amount:.18,haze:.015})
 w.sun.set(.44,.17,-1.).normalize()
 let haze=air(w,0x451f12,0xffab4e,.35,.21)
 let sat=planet(w,scene,24,'saturn',-52,56,-110,{ring:true,fill:.24})
 let belt=group(scene,-52,56,-110);belt.rotation.z=.19;rings(w,belt,24)
 let sun=lamp(w,scene,1.5,0xffcf80,61.6,23.8,-140)
 const mist=vapor(w,scene,[0,12,1],[38,8,31],{style:5,hot:0xff9c44,cold:0xa74212,weight:5,shine:1.58,steps:20})
 const water=sea(w,{water:0x30190f,shallow:0xf8c979,shine:0xffcb75,swell:.086,zenith:0x68351e,skyline:0xf8a867,shore:1})
 ridges(w,0xb86622,-40,4)
 let beach=ridges(w,0x7e451f,-1,1.56,-.1);beach.position.x=-15;beach.rotation.y=.98;beach.scale.z=.48
 let edge=ridges(w,0x9b5025,-5,.95);edge.rotation.y=-.49;edge.position.x=24;edge.scale.x=.27
 let curtain=gleam(w,scene,24,0xff8f4a,.28,0,0,12,-21)
 w.step((u,t,s)=>{
  mist.fx.weight.value=4.4*smooth(.65,.21,u)+.12
  haze.haze.value=.17+.79*smooth(.09,.42,u)
  sat.visible=belt.visible=u<.47;belt.children[0].fx.power.value=.81-.8*smooth(.09,.35,u)
  curtain.energy.value=.45*bump(.11,.24,.39,.63,u)
  sun.halo.energy.value=.68+.19*sin(.13*s)
  water.fx.swell.value=.048+.046*smooth(.4,.89,u)
  w.exposure=1.09-.41*smooth(.12,.43,u)
 })
 rail(w,[[0,-5,25,11,-19,39,-73,-.07,54],[.17,-3,16,6,2,17,-27,.04,57],[.32,-2,9,1,4,1,-13,.11,61],[.49,1.8,3,-4,7,.25,-22,.057,51],[.67,3.6,.56,-11,14,1,-34,-.04,47],[.84,6,1.4,-20,6,.81,-39,-.11,49],[1,6,4.3,-27,-5,6,-55,-.06,57]])
}

import {opening,echo,sentinel} from './motif.js'
// Ray-shaped submerged caustics are emissive; the membrane breaks the surface at departure.
export function manta(w,parent,r,phase,color=0x48fff3){
 let m=surface(w,`
   vec2 z=tc*2.-1.;
   float w=abs(z.x),h=z.y;
   float sheetLight=n2(5.*wp.xz+sec*.15);
   float below=sp(.19,-.13,wp.y);
   float breadth=1.-sp(.84,1.,w);
   float cells=abs(sin(12.6*w+1.59*h+.81*sin(3.4*h)));
   float river=sp(.33,.051,cells)*(.38+.62*breadth);
   float rim=pow(max(w,abs(h)),11.);
   float pulse=pow(.5+.5*cos(20.*w+3.4*h-1.21*sec+phase),5.);
   // Fine splashes of colour down the pectoral fins, and the arc of the gills.
   vec2 spark=vec2(w*22.+.52*h,h*7.2+2.6*w+.23*sin(4.*w));
   float grain=hash(floor(spark)+phase);
   float dots=sp(.23,.09,length(fract(spark)-.5))*sp(.31,.87,grain)*sp(.04,.21,w);
   float gills=sp(.66,.97,cos(62.*(h-.4*w)))*gate(.031,.065,.154,.21,w)*gate(-.64,-.55,-.14,-.09,h);
   float spine=exp(-53.*w)*(.61+.31*cos(h*23.-sec));
   float eye=sp(.037,.009,length((vec2(w,h)-vec2(.161,-.826))*vec2(1.,.47)));
   vec3 accent=mix(hue,vec3(.31,.57,1.11),sp(.12,.91,w))*(.77+.29*sheetLight);
   float mantle=.8*exp(-9.*w)*sp(.93,.53,h);
   float mantleVeins=.24+.65*sp(.55,.78,fb(vec3(9.*w,4.*h,phase+sec*.18)));
   c=accent*(.057+.18*river+.41*rim+.7*spine+.45*gills+mantle*mantleVeins);
   c+=hue*(.17+.97*pulse)*(dots*1.99+rim*.29+river*.25);
   c+=vec3(1.35,.93,.37)*(eye*3.+.71*dots*pow(grain,7.));
   alpha=opacity*(1.-below*(.43-.31*sheetLight));
 `,{phase:U(phase),hue:U(C(color)),opacity:U(.82)},{...addBlend,side:T.DoubleSide,depthTest:false},`
   float x=uv.x*2.-1.,h=uv.y*2.-1.,w=abs(x);
   float flap=sec*(1.27+.17*cos(phase))+phase;
   float a=flap-2.28*w-.63*h;
   float fold=pow(w,1.71);
   float front=-.566+.69*pow(w,1.32)-.204*exp(-sq((w-.119)*31.));
   float back=.687-.494*sp(.02,.77,w)-.073*w+.093*exp(-sq((w-.18)*10.));
   back=max(back,front+.011);
   float thick=(.093+.043*cos(4.*h))*exp(-8.*w);
   float y=thick+.032*sin(flap-.73*h)+fold*(.463*sin(a)+.074)+.031*sin(22.*w-3.*h-flap)*sq(h);
   float z=mix(front,back,.5+.5*h);
   p=vec3(x*(1.-.13*fold*sq(sin(a))),y,z+.044*fold*sin(1.31*a));
 `,'uniform float phase,opacity;uniform vec3 hue;')
 let o=put(parent,new T.PlaneGeometry(1,1,88,36),m);o.frustumCulled=false;o.renderOrder=3
 let line=beads(w,o,288,i=>{let t=i/288;return [0,.033,.57+t*2.12,.016+.039*(1-t),C(color).multiplyScalar(.041*(1-t)),t,phase]},{dynamic:'a.x+=.26*att.y*sin(sec*1.14+att.z-att.y*7.);a.y+=.19*att.y*cos(sec*1.3-att.y*4.)+.024*cos(sec*1.31+att.z);',cfg:{depthTest:false}})
 line.renderOrder=4;o.scale.setScalar(r);o.fx=m.uniforms
 return o
}
export function tidal(w){
 const {scene,random:f}=w
 w.freedom=.4
 let end=w.id===60
 let stars=sky(w,{tilt:-.33,yaw:1.6,amount:.61,stars:1.34,haze:.047})
 w.sun.set(.6,.086,-1.).normalize()
 let haze=air(w,0x071629,0x225675,.22,.125)
 let ocean=sea(w,{swell:.24,life:.34,water:0x002731,shallow:0x06cfce,zenith:0x163b59,skyline:0x20536c,shine:0xffbd77})
 let anchor=group(scene,end?-40:44,22,-93)
 let world=planet(w,anchor,22,'ice',0,0,0,{color:0x86bcd3,air:0x47dcff,rim:1.5,fill:.038,spin:.004})
 let ring=group(anchor);ring.rotation.z=.39;ring.rotation.x=.12
 let bank=rings(w,ring,22,{power:.36})
 let sun=lamp(w,scene,1.22,0xffc486,75,10.75,-125)
 let moon=planet(w,scene,4.63,'rock',end?-14:14,36,-85,{fill:.22,air:0xe99872})
 let canopy=vapor(w,scene,[-37,41,-114],[79,35,45],{weight:1.46,cold:0x0f3065,hot:0x2d8595,style:2,steps:15,shine:.68})
 let reef=ridges(w,0x143654,-59,5)
 let rays=[]
 for(let i=0;i<12;i++){
   let a=manta(w,scene,i===0?1.31:.35+f(.54),f(tau),i%4===2?0x639bff:0x51fff4)
   rays.push([a,f.pm(6),f(12)])
 }
 const target=group(scene,3,19,-53)
 let flight=beads(w,target,12300,i=>{
   let t=f(),a=.9+t*5.09,b=16.23+f.pm(.23+.26*sin(11*a))+.64*sin(a*6)+f.pm(1.8)*f()**4
   return [b*cos(a),b*sin(a),b*.12*sin(3*a)+f.pm(.9),.026+f(.105),C(i%6===0?0xffca82:0x53f7ff).multiplyScalar(.39+f(2.)),t,f(tau)]
 },{dynamic:'float arc=sin(sec*.38+att.z);a.z+=.35*arc;a.y+=.16*arc; col*=.74+.36*arc;'})
 let ribbon=beads(w,scene,8400,i=>{
  let q=f(),a=q*6.+f.pm(.13),h=f.pm(1.)
  return [3.1*sin(a*1.6)+q*2.9+f.pm(1.3)*f(),.16+h*.31+18.9*pow(q,2.31),4.-q*56.+f.pm(.79),.013+f(.034),C(f()<.17?0xffcd81:0x73fff2).multiplyScalar(.14+f(.52)),q,f(tau)]
 },{dynamic:'a.x+=.39*sin(2.2*att.y+sec*.2);a.y+=.39*att.y*sin(sec*.67+att.z);col*=.35+.6*sp(.0,.28,k)+.31*cos(att.y*17.-sec);'})
 let reply=end?echo(w,target):null
 if(reply)reply.position.set(0,0,3)
 const cam=track([[0,-4.7,-2.6,-4.1,3.1,-8,.03,52],[.17,-3.1,-1.9,0,3.,-9,.02,49],[.245,-2.6,-.42,.1,3.,-17,.014,50],[.34,-2.1,1.37,0,4,-37,-.09,52],[.54,-1.,1.56,-1.6,7,-52,.04,53],[.74,0.,2.96,-1.6,2.4,-39,.01,53],[.8,.2,3.6,-.15,.06,-22,.03,55],[1,.7,1.74,-1.2,3,-57,0,53]])
 if(end){
  let deep=put(scene,sphere(172,84),surface(w,`
    vec3 dir=normalize(wp-cameraPosition);
    c=mix(vec3(.001,.004,.014),vec3(.005,.031,.065),sp(-.61,.15,dir.y));
    c+=vec3(.007,.045,.063)*sp(.28,.63,fb(dir*6.+sec*.014));
    alpha=sp(.27,-.24,cameraPosition.y);
  `,{},{...over,side:T.BackSide,depthTest:false}))
  deep.renderOrder=-6
  beads(w,scene,1600,i=>[f.pm(17),-f(8),f.pm(12),.015+f(.039),C(0x46e4ed).multiplyScalar(f(.61)),f(),f(9)],{dynamic:'a.y=mod(a.y+sec*(.34+att.y),8.)-8.;col*=sp(.24,.19,k);'})
  const glints=beads(w,scene,60,i=>{
    const a=i/60*tau,r=4.9+.6*sin(a*6.)
    return [cos(a)*r,.28,-16.+r*sin(a),.18+.16*f(),C([0x92fdef,0xff9452,0x71bafa,0xa973ee,0xffce86][Math.floor(i/12)]),i/60,f()]
  },{mode:3,dynamic:'float beat=gate(.759,.764,.776,.799,k-.019*att.y)+.65*gate(.779,.783,.791,.81,k-.014*att.y);col*=beat*(.81+att.z);a.y+=.06*cos(16.*att.y+sec);'})
 }
 w.step((u,t,s)=>{
   let h=end?1.-u:u
   if(end){
    target.position.x=-1;target.position.z=-56;target.rotation.z=pi
    target.position.y=13.1
    reply.visible=u>.5;reply.scale.setScalar(max(.0001,10.5*bump(.5,.74,.79,.89,u)))
    ocean.fx.wake.value=1.33*bump(.747,.76,.88,.96,u);ocean.fx.phase.value=smooth(.76,.925,u)
   }
   flight.gain.value=end?.066+.55*bump(.48,.65,.75,.8,u):.032+1.2*smooth(.29,.79,u)
   ribbon.gain.value=(end?.42:1.26)*smooth(.035,.49,h)
   ocean.fx.live.value=.12+.25*bump(.14,.41,.53,.86,h)
   haze.haze.value=.22*(1.-smooth(.37,.99,h))
   let i=0
   for(let [m,x,z] of rays){
    let l=smooth(.31+z*.013,.91+z*.006,h),j=end?-1:1
    m.position.set(x*.89+3.34*sin(.75*i+5*h+.06*s)+2.71*l,.017+.055*sin(z+.72*s)+l*(13.9+4*sin(i)),11-z*1.84-h*51.)
    if(!i)m.position.set(1.5-3.5*sin(h*5.9+.19),-.134+.087*cos(s*.82)+16.6*l,10-h*52)
    m.rotation.set(.13*cos(.32*s+z)+l*.82,.32*cos(.44*i+.39*s)+j*.03+(end?pi:0),l*.54*cos(i+s*.26)+.1*sin(z+s*.86))
    if(end){
      const turn=smooth(.693,.79,u)
      m.position.x=sin(i*4.83)*(6.7-2.2*turn)+1.61*sin(.34*s+i)
      m.position.z=-9.4-z*.84-12.*h-10.*turn
      m.rotation.y=pi+.22*cos(.41*s+i)+pi*turn
      m.position.y*=1.-smooth(.53,.66,u)
    }
    if(!end){
      const leap=bump(.192,.267,.279,.351,h)
      if(!i){
        m.position.x+=.84*sin(8.1*h+1.41)
        m.position.y+=leap*1.21
        m.rotation.z-=leap*.51
      }
      if(i===1){
        let bank=bump(.073,.216,.278,.384,h)
        m.position.x=mix(m.position.x,-2.91+4.87*sin(16.*h+.84),bank)
        m.position.y+=bank*(.51+.37*sin(29.*h))
        m.position.z=mix(m.position.z,13.9-49*h,bank)
        m.rotation.z+=bank*.58
      }
    }
    if(i<4)ocean.fx.school.value[i].set(m.position.x,m.position.z,m.scale.x,exp(-abs(m.position.y)*1.08))
    let gain=(.73+.26*sin(z+s*.4))*smooth(-1.,5.,w.pos.z-m.position.z)
    m.fx.opacity.value=gain;m.children[0].gain.value=gain
    i++
   }
   w.exposure=.94+.18*cos(u*pi)
 })
 w.fly=(u,t,s)=>{
   if(end){let [x,y,tx,ty,tz,r,f]=cam(u);w.pose(x,y,12.-19*u,tx,ty,tz,r,f)}
   else{
    let a=opening(u),l=smooth(.42,.99,u)
    w.pose(a.x,a.y+12*l, a.z-10*l, mix(2.9,3.,u)-3.7*sin(u*tau),mix(3.21,19.4,l)-3.4*bump(.05,.24,.32,.59,u)-4.9*bump(.027,.15,.194,.367,u),-27-33*u,-.07*sin(u*tau),52+7*l)
   }
 }
}
