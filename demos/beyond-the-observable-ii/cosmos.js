import {T,V,C,pi,tau,sin,cos,pow,sqrt,abs,exp,max,min,floor,mix,sat,bump,smooth,group,put,instances,sky,beads,gleam,shader,vertex,vary,surface,addBlend,over,sphere,flat,track,rail,U,curve,tube,rng,dust,loop,metal,box} from './matter.js'
import {planet,lamp,rockGeometry,shardMat,thunder,rings} from './bodies.js'
import {vapor,plume} from './weather.js'
import {sentinel,echo} from './motif.js'
import {orbit} from './stellar.js'
import {ionization,cocoon,shock as filament} from './fronts.js'

const palettes=[[0x327cc4,0xff954c],[0x146371,0xff9a49],[0xad2337,0x43cce6],[0xad461e,0x7fbdff],[0x214586,0xc84c70],[0x91481e,0xedbe82]]
export function cluster(w,p,[x,y,z],r,n,clr=0x81caff,power=1){
 let f=w.random
 const o=group(p,x,y,z)
 let stars=beads(w,o,n,()=>{
   let a=f.dir().multiplyScalar(r*(.012+f()**.73))
   let h=f()**12
   return [...a.toArray(),r*(.0023+h*.024),C(f()<.09?0xffab5e:clr).lerp(C(0xffffff),f(.86)).multiplyScalar(.16+h*1.8),f(),h]
 },{mode:3,gain:power,dynamic:'col*=.89+.1*sin(att.y*5.+sec*.39);'})
 let star=gleam(w,o,.38*r,clr,.72*power,.44)
 o.light=star;o.stars=stars
 return o
}
export function nursery(w){
 const {scene,random:f}=w
 let pillars=w.id===16,veil=w.id===17,style=pillars?1:veil?2:0
 let [cold,hot]=palettes[w.id-15]
 sky(w,{yaw:-2.4,tilt:.4,amount:.37,hue:cold,haze:.12})
 let clouds=[]
 if(pillars){
   cocoon(w)
   const spine=group(scene,0,-3,0);spine.rotation.z=.29
   for(let i=0;i<4;i++){
     let x=[-7.7,0,5.4,8.11][i],y=[.4,-1.4,-5.1,-8.9][i],z=[-5,2,-2.,4.3][i],r=[7.1,5.6,4.7,3.1][i]
     let obj=vapor(w,spine,[x,y,z],[r,34,r*1.3],{style,cold:0x361826,hot:0xff883f,weight:9.2,shine:.46,frequency:7.1,steps:28,seed:i*.371})
     clouds.push(obj)
     let lane=vapor(w,spine,[x+.18,y+11.8,z],[r*.48,r*.65,r*.56],{style:5,cold:0x501d24,hot:0xffb864,weight:3.9,shine:.77,frequency:3.,steps:19,seed:i})
     clouds.push(lane)
     let t=cluster(w,spine,[x-.3,y+11.6,z+.2],r*.76,172,0xff9c4e,.48)
     w.step((u,t0,s)=>{t.stars.gain.value=.17+smooth(.41,.68,u)*1.5;t.light.energy.value=.17+1.3*smooth(.33,.69,u)})
   }
   const deep=vapor(w,scene,[0,6,-24],[64,54,30],{style:0,cold:0x13395d,hot:0x2ddfe5,weight:3.51,shine:1.12,seed:.4,steps:20})
   let coldColor=C(0x072d57),warm=C(0xff703d)
   w.step((u,t,s)=>{
     let a=smooth(.41,.69,u)
     clouds.forEach((q,i)=>{
       q.fx.weight.value=(i%2?1.6:8)*(1.-.82*a)
       q.fx.hot.value.copy(warm).lerp(coldColor,a)
     })
     deep.fx.hot.value.lerpColors(C(0x2889af),C(0x913e51),a)
   })
   rail(w,[[0,-13,-6,34,-3,2,-2,-.04,53],[.19,-6,4,22,-3,3,0,.12,53],[.38,3,8,14,-4,8,3,.26,46],[.52,5,10,5,-3,9,1,.18,61],[.69,-1.1,9.6,1.9,-4,9,-1,-.04,62],[.8,-5,11,-3,-9,12,-13,-.18,58],[1,-13,17,-9,-12,4,-27,-.14,64]])
 }else if(veil){
   const bank=group(scene);bank.rotation.z=.47;filament(w,bank)
   for(let j=0;j<4;j++){
    let wave=vapor(w,scene,[.3,j*.92-1.5,j*7.-11],[30,12,14],{style,weight:2.,cold:j%2?0x551f1c:0x08395e,hot:j%2?0xfa4b57:0x5bf8f0,shine:1.31,steps:19,frequency:2.8+j*.49,seed:j*.248})
    wave.rotation.z=.47;wave.rotation.y=j*.19
   }
   for(let j=0;j<2;j++){
    let root=group(scene);root.rotation.z=.47
    beads(w,root,22600,()=>{
     let x=f.pm(25),z=f.pm(8)+j*6-8,y=3.1*sin(x*.17+z*.21+.34*j)+f.pm(.36)*f()+sin(x*2.+z*3.)*.08
     return [x,y,z,.021+f(.096),C(j?0xe65449:0x2bc8e2).multiplyScalar(f(.33)),x,z]
    },{mode:1,dynamic:'a.y+=.16*sin(sec*.27+att.y*.38+att.z);'})
   }
   rail(w,[[0,-25,-12,0,0,0,-7,-.12,56],[.27,-15,-6,2,0,1,-5,.21,46],[.45,-5,-4,4,2,2,-4,.4,64],[.64,1,8,9,3,2,-2,.3,57],[.8,4,21,7,0,1,0,.14,51],[1,15,30,-5,-3,0,0,-.07,55]])
 }else{
   ionization(w)
   let g=vapor(w,scene,[0,0,6],[21,16,12],{style:5,weight:6.2,cold:0x331b35,hot:0xf66b4b,frequency:5,steps:34,seed:1.72})
   let deep=vapor(w,scene,[0,0,-9],[24,16,18],{style:0,weight:2.7,cold:0x1e1471,hot:0xff427a,shine:1.13,steps:26,seed:.3})
   let pocket=vapor(w,scene,[1,-1,-7],[8,6,6],{style:3,weight:1.73,cold:0x1467bf,hot:0x9afbef,shine:.46,frequency:3.,steps:22})
   cluster(w,scene,[.9,-.3,-7.3],4.2,760,0x77deff,1.48)
   cluster(w,scene,[2,1.1,-10.1],3.7,340,0xffb594)
   let first=gleam(w,scene,3.,0x85b9ff,1.12,.52,-.52,1.28,-8.)
   w.step((u,t,s)=>{
    g.fx.weight.value=6.*smooth(.51,.19,u)+.37
    first.energy.value=.64+1.11*smooth(.25,.57,u)
   })
   rail(w,[[0,3.4,-7,25,2,.4,1,-.24,54],[.18,-5,-4,15,1,0,-2,-.02,55],[.36,-2,1,6,4,1,-6,.18,62],[.53,1,1.,-2,1,-1,-8,.13,54],[.71,1,-.8,-6,-1,1,-9,-.07,66],[.87,-3,3,-11,3,1,-7,-.31,56],[1,4,8,-21,0,0,-3,-.37,54]])
 }
 cluster(w,scene,[9.4,6.1,-24],16,820,0x7abeff,.61)
 cluster(w,scene,[-16,8,-11],6.3,310,0xffaa76,.85)
 dust(w,scene,3400,23,0xffcbaa,.6)
}
export function pulsar(w){
 sky(w,{tilt:-.3,yaw:2.6,amount:.22,stars:.61,hue:0x51449f,haze:.22})
 const {scene,random:f}=w
 let wall=vapor(w,scene,[0,0,-1],[20,14,19],{style:3,cold:0x15346a,hot:0xee5826,weight:2.4,shine:.62,frequency:8.,steps:24})
 let ball=put(scene,sphere(.33),flat(0x99e6ff,4))
 let core=gleam(w,scene,4.31,0x5794ff,1.29,.59)
 let spin=group(scene);spin.rotation.z=.51
 for(let j=0;j<6;j++){
   let r=1.54+j*1.26
   const wind=beads(w,spin,3400,i=>{
     let a=f(tau),p=.71*j
     let fringe=.5+.5*cos(3*a+p+.52*cos(7*a-p)),wisp=f.pm()
     let k=r*(1.012+.066*sin(2*a-.3*p)+.023*sin(5*a+p)+.009*sin(13*a-p)+wisp*(.009+.067*fringe))
     let y=f.pm(.08+.21*fringe)+.19*cos(2*a+p)+.07*sin(7*a+p)
     let lum=(.025+f(.19))*(.42+.93*fringe)*(.48+.63*abs(sin(a*1.5+p)))
     return [k*cos(a),y,k*sin(a),.044+f(.18),C(j%2?0x356cff:0x4ce1ff).multiplyScalar(lum),a,p+wisp*.28]
   },{mode:1,dynamic:`
     float ripple=sin(3.*att.y+.42*sec+att.z);
     a.y+=.138*ripple+.056*sin(att.y*6.+att.z-.68*sec);
     a.xz*=1.+.026*sin(att.y+.91*sec+att.z);
     col*=.19+.92*pow(.5+.5*cos(2.*att.y-1.71*sec+att.z+.54*ripple),2.);`})
   w.step((u,t,s)=>{wind.scale.setScalar(1.+.054*sin(1.36*s-j*1.1));wind.rotation.z=.1*sin(j+.25*s)})
 }
 let axis=group(spin)
 const jets=beads(w,axis,14580,i=>{
  let y=f.pm(18),r=(.035+.044*abs(y))*sqrt(f()),a=f(tau)
  return [r*cos(a),y,r*sin(a),.036+f(.245),C(i%2?0x77a9ff:0x935eff).multiplyScalar(.029+f(.112)),f(),f(tau)]
 },{mode:1,dynamic:'col*=.68+.28*cos(sec*1.75+att.z-a.y);'})
 axis.rotation.z=.57
 w.step((u,t,s)=>{axis.rotation.y=.81*s;axis.rotation.x=.57*cos(s*.64);core.energy.value=.88+.18*sin(1.7*s)})
 orbit(w,[[0,-1.82,.02,24,.1,.1,-.3,51],[.23,-.54,.26,11,-.1,.17,-.18,49],[.42,.35,.11,5,.32,-.14,.02,57],[.62,1.87,-.62,3.2,-.16,-.2,.23,67],[.84,2.96,-.31,9,.17,.1,.4,56],[1,3.65,.63,20,.21,.03,.25,59]])
}

const diskCode=`
 vec2 co=p.xy;float dz=abs(dot(N,V));
 float radius=length(co);
 vec2 perturb=vec2(f2(co*6.+seed),f2(co*6.84+3.7));
 float curl=sp(.25,.92,radius);
 co.x-=curl*tail*(.31*co.x+.7*co.y+.11);
 co.y+=curl*tail*(.33*co.y-.13*co.x);
 co+=(perturb-.5)*(.032+.042*radius);
 float r=length(co)+.0001,az=atan(co.y,co.x);
 float phi=arms*(az-tight*log(.17+.91*r)-phase);
 float arm=.5+.5*cos(phi+2.82*(perturb.x-.5));
 float field=f2(co*43.+perturb*4.);
 float fine=f2(co*131.+field*2.);
 float density=sp(1.1,.54,r)*(.05+1.61*pow(arm,2.1))*(.15+.7*field+.61*fine)*sp(.13,.24,r);
 float dust=sp(.33,.83,field*.6+fine*.56+.1*(.5+.5*cos(phi+1.3)));
 float cutoff=sp(1.19,.9,radius);
 float bulge=exp(-10.*r)*pow(.16+field,1.39);
 vec3 fil=mix(warm,hue,sp(.12,.43,r+.27*field-.09));
 vec3 neb=fil*pow(fine,1.25)*density*.86;
 neb+=vec3(.93,.083,.126)*density*sp(.63,.79,fine)*.48;
 neb+=warm*bulge*1.46;
 float cloudLane=dust*sp(.34,.81,arm+.18*sin(phi));
 float tilt=.7+.5*sp(.61,0.,dz);
 c=(neb*(1.-.94*cloudLane)*tilt+warm*exp(-r*16.)*.57)*lum;
 alpha=sp(1.15,.72,r)*cutoff*sat((.17+density*.68+cloudLane*.59+bulge)*lum)*sp(.014,.29,distance(wp,cameraPosition));
`
// Integrate an absorbing layer over the stellar populations. In the plane
// of the galaxy the line of sight runs through several clouds, not a decal.
function diskDust(w,gate,fx,mode){
 const head='varying vec3 eye;'
 const m=shader(w,vertex('eye=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;',head),vary+head+`
 uniform float arms,seed,phase,tight,tail,family;
 uniform vec3 hue,warm;
 void main(){
   vec3 ray=normalize(p-eye);
   vec3 size=vec3(1.13,1.13,.122);
   vec3 inv=sign(ray)/max(vec3(.00001),abs(ray));
   vec3 slab=min((size-eye)*inv,(-size-eye)*inv);
   float nearT=max(0.,max(slab.x,max(slab.y,slab.z)));
   float thick=length(p-eye)-nearT;
   if(thick<.0001)discard;
   vec3 col=vec3(0.);
   float through=1.,num=floor(mix(6.,12.,min(1.,detail)));
   float stepSize=thick/num;
   float t=nearT+stepSize*(.295+.41*hash(gl_FragCoord.xy));
   for(int i=0;i<12;i++){
     if(float(i)>=num||through<.037)break;
     vec3 loc=eye+t*ray;t+=stepSize;
     vec2 b=loc.xy;
     float r0=length(b),d=sp(.25,.92,r0)*tail;
     b.x-=d*(.31*b.x+.7*b.y+.11);b.y+=d*(.33*b.y-.13*b.x);
     float r=length(b);
     if(r>1.08||r0>1.1)continue;
     float az=atan(b.y,b.x);
     float spiral=arms*(az-tight*log(.17+.91*r)-phase);
     float warps=.008*sin(az*4.+r*10.)+.014*tail*sin(az*2.+.83);
     float h=abs(loc.z-warps);
     if(h>.091)continue;
     float plane=exp(-h*(48.+21.*r));
     vec3 q=vec3(b*28.,loc.z*47.)+seed;
     float swarm=n3(q*.37+vec3(3.4,.9,.008*sec));
     float streak=n3(q+1.26*swarm);
     float clots=n3(q*4.7+streak*2.27);
     float field=.37*swarm+.31*streak+.32*clots;
     float phi=spiral+3.56*(swarm-.47)+1.28*(streak-.5);
     float belt=pow(.5+.5*cos(phi-.63),6.);
     float ha=pow(.5+.5*cos(phi+1.0),4.);
     float inter=.069+.84*belt+.19*pow(.5+.5*cos(phi*3.+2.*field),7.);
     if(family==20.){
       float radial=r+.043*swarm+.013*streak+.017*sin(2.*az);
       float lanes=exp(-126.*abs(radial-.32))+exp(-82.*abs(radial-.51))+exp(-114.*abs(radial-.756));
       inter=.17+inter*.53+1.77*lanes;
       ha=.89*exp(-31.*abs(radial-.59))+.4*ha;
     }
     float alpha=plane*sp(1.09,.67,r)*sp(.066,.21,r)*sp(1.12,.89,r0);
     float clouds=inter*sp(.26,.67,field)*(.19+.97*clots);
     float den=alpha*(.036+clouds*2.36+.14*ha);
     float light=exp(-r*2.7)*.19+sp(.44,.79,field)*.063;
     vec3 scattering=vec3(.26,.117,.07)*light*(1.-.78*clouds);
     vec3 young=mix(hue,vec3(.54,.72,1.),.68)*(.09+.83*field)*ha*sp(.56,.81,streak)*.39;
     vec3 hydrogen=vec3(.82,.075,.113)*ha*sp(.52,.79,field)*sp(.5,.88,clots)*.58;
     vec3 core=vec3(0.);
     if(family==19.){
       vec2 p2=rot(phase-.21)*b;
       core=vec3(1.,.625,.24)*exp(-length(p2*vec2(6.,31.)))*plane;
     }
     float a=1.-exp(-den*stepSize*38.);
     col+=through*(a*scattering+(alpha*(hydrogen+young)+core*.49)*stepSize*16.);
     through*=1.-a;
   }
   gl_FragColor=vec4(col,1.-through);
 }`,{...fx,family:U(mode)},{...over,premultipliedAlpha:true,side:T.BackSide})
 const veil=put(gate,box(2.26,2.26,.244),m);veil.renderOrder=4
}
export function disk(w,parent,R,at,opt={}){
 const f=rng(opt.seed??81),o=group(parent,...at),arms=opt.arms??3,tail=opt.tail??0,tight=opt.tight??3.91
 o.rotation.set(...(opt.angle||[.46,-.37,-.27]))
 const hue=C(opt.color??0x6c9fef),warm=C(opt.warm??0xffbe7d),N=opt.count??29800,phase=f(tau)
 let gate=group(o);gate.scale.setScalar(R)
 let fx={seed:U(f(8)),arms:U(arms),tail:U(tail),hue:U(hue),warm:U(warm),phase:U(phase),tight:U(tight),lum:U(opt.power??1)}
 const body=surface(w,diskCode,fx,{...over,side:T.DoubleSide},'','uniform vec3 hue,warm;uniform float seed,arms,tail,phase,tight,lum;')
 let card=put(gate,new T.PlaneGeometry(2.42,2.42),body);card.renderOrder=-1;card.frustumCulled=false
 if(w.id>=19&&w.id<=23&&N>=12000)diskDust(w,gate,fx,w.id)
 let nests=Array.from({length:141},()=>[f()**.88,floor(f(arms)),f.pm(.12)])
 const pattern=(i,gas)=>{
   let j=nests[i%141],clump=i%7===2,rad=clump?j[0]+f.pm(.029):.006+f()**1.29
   let curve=(clump?j[1]:floor(f(arms)))*tau/arms+phase+tight*Math.log(.17+.91*rad)
   let a=curve+(clump?j[2]:f.pm(.21)*f()+f.pm(.195))+sin(17*rad+phase)*.077+.052*sin(31*rad+phase*2.11)
   if(i%5===0||rad<.18)a=f(tau)
   let spread=gas?.074:.025
   let d=rad+(f.pm()+f.pm())*spread,z=(.019+.104*exp(-rad*10.))*f.pm()
   let x=cos(a)*d,y=sin(a)*d,at=smooth(.25,.92,d)
   x+=at*tail*(.31*x+.7*y+.11);y-=at*tail*(.33*y-.13*x)
   let c=warm.clone().lerp(hue,smooth(.08,.39,d)).lerp(C(0xfff7eb),f(.53))
   if(clump&&i%2===0)c=C(0xff6884)
   let h=f()**12,size=gas?.031+.084*f():.00084+h*.004
   c.multiplyScalar(gas?.006+f(.009):.081+.53*h)
   return [R*x,R*y,R*z,size*R,c,rad,f()]
 }
 let points=beads(w,o,N,i=>pattern(i,false),{mode:3,gain:opt.power??1.16,dynamic:'col*=.64+.36*sp(.045,.8,-(modelViewMatrix*vec4(a,1.)).z);'})
 // The cloud population can span hundreds of screen pixels per point.
 // Keep all stars and the absorbing dust lane at native resolution.
 const diffuse=w.id>=19&&w.id<=23
 let mist=beads(w,o,floor(N*.13),i=>pattern(i,true),{mode:1,gain:1.,order:1,u:diffuse?{sheetScale:U(1)}:{}})
 if(diffuse)(w.gasPass??=[]).push(mist)
 if(w.id===19&&N>40000){
   let barStars=beads(w,o,9200,i=>{
     let along=f.pm(.36),div=f()**2*exp(-abs(along)*3.)
     return [along*R,f.pm(.097)*div*R,f.pm(.076)*div*R,.00066*R+f(.0019*R),C(i%7?0xffcd83:0xfff9e5).multiplyScalar(.16+.19*f()),along]
   },{mode:3})
   barStars.rotation.z=phase-.21
 }
 if(w.id===20&&N>40000){
   const clouds=beads(w,o,13400,i=>{
      let a=f(tau),d=(i%3?.578:.36)+f.pm(.041)*f()-.023*sin(2.*a)
      return [d*cos(a)*R,d*sin(a)*R,f.pm(.021)*R,.00042*R+f()**3*.00248*R,C(i%3?0x84c8ff:0xff91af).multiplyScalar(.12+.32*f()),d]
   },{mode:3})
 }
 let heart=gleam(w,o,R*.21,opt.warm??0xffc281,.68,.12)
 let star=gleam(w,o,R*.041,0xfff6ed,2.1,.41)
 let angle=o.rotation.z
 o.userData.fx=fx
 w.step((u,t,s)=>{o.rotation.z=angle+s*(opt.spin??.003)})
 return o
}
// M32 and M110 are spheroids, not little copies of their spiral primary.
// Resolve each halo into old stars with a dense nucleus and extended wings.
function spheroid(w,at,r,tilt,short,compact){
 const g=group(w.scene,...at),f=w.random
 g.rotation.set(.18,.27,tilt)
 beads(w,g,compact?5500:6300,()=>{
   let a=f.dir(),q=f(),d=r*(.009+pow(q,compact?1.66:1.24)*(.62+.48*q*q))
   let tip=pow(f(),8),flux=(.04+f(.13)+.5*tip)*(compact ? .62 : .31)
   const tone=C(0xffc88c).lerp(C(0xecf1ff),f(.84)).multiplyScalar(flux)
   return [d*a.x,d*short*a.y,d*(.43+short*.42)*a.z,r*(.017+.027*tip),tone]
 },{mode:3})
 gleam(w,g,r*.95,0xffdfbf,compact ? .25 : .11)
}
export function galactic(w){
 const {scene,id}=w
 let sky1=sky(w,{tilt:.15,amount:.12,haze:.012,stars:.52})
 if(id===19){
   let galaxy=disk(w,scene,24,[0,0,0],{arms:4,count:62000,angle:[-1.57,0,.22],tight:3.3})
   let dustCloud=vapor(w,scene,[5,.1,1.2],[11,2.6,13],{weight:2.7,cold:0x0f0a12,hot:0x69382a,style:5,shine:.33,steps:16})
   cluster(w,scene,[4,.3,7.3],2.6,1800,0x9cb6ff)
   rail(w,[[0,5.1,-.12,11,1,.24,-6,-.13,62],[.18,3.2,.19,7.47,-3,.18,-6,.06,61],[.34,2.2,1.24,3.8,-4,.27,-4,.16,59],[.5,1.2,6,11,-3,0,-2,.04,59],[.72,16,21,24,1,0,1,-.13,54],[.89,7,39,17,0,0,1,-.35,49],[1,-6,46,12,2,0,3,-.37,51]])
 }else if(id===20){
   let galaxy=disk(w,scene,19,[0,0,0],{arms:2,tight:5.4,seed:302,color:0x587eb6,warm:0xffcea2,angle:[-pi*.5,.035,.04],count:57000})
   spheroid(w,[-11,3,6],2.56,.74,.49,false)
   spheroid(w,[14,-1.86,1],1.34,-.21,.82,true)
   vapor(w,scene,[-7,-.1,1],[7,.96,6],{weight:3.65,cold:0x130f1a,hot:0x84452b,style:5,shine:.24,steps:19})
   rail(w,[[0,-10,1.13,38,0,.21,1,-.32,42],[.17,-16,4,27,2,0,4,-.27,47],[.38,-14,13,18,2,0,2,-.23,53],[.59,-7,8,9,-4,.1,0,-.06,52],[.77,-8,.31,2,.2,0,-4,.08,61],[.88,-7,-1,-2,1,.2,-2,.19,62],[1,1,-5,-12,8,.05,-3,.15,53]])
 }else if(id===21){
   disk(w,scene,11,[-3,0,0],{arms:2,tight:2.53,seed:17,angle:[-pi/2,0,.07],count:49000})
   disk(w,scene,4.37,[9.7,.94,3.6],{arms:2,tail:.52,seed:9,tight:2.1,color:0xe69b68,angle:[-1.24,.54,-.29],count:17000})
   const f=w.random
   beads(w,scene,8400,i=>{
     let t=f(),v=f.pm()*(.18+f(1.14)),a=t*3
     return [1.7+7.96*t+f.pm(.4),t*.92+.32*v,5.18+1.9*sin(a)-1.37*t+v*.89,.011+f(.039),C(f()<.24?0xffbf8b:0x97c9ff).multiplyScalar(f(.12))]
   })
   rail(w,[[0,-8,14,20,-2,0,0,-.23,51],[.18,-1,6,11,2,0,-1,-.15,48],[.38,3,.86,7,9,.71,5,.08,62],[.53,7.5,.92,6.4,10,1,2,.23,58],[.73,15,6.4,1,1,0,2,.32,59],[.88,8,22,-4,2,0,1,.09,52],[1,-6,27,-9,0,2,2,-.06,50]])
 }else if(id===22){
   let a=disk(w,scene,8.1,[-8,2,0],{arms:2,tail:.76,seed:942,angle:[.51,.33,-.89],color:0x549cf6,count:35200})
   let b=disk(w,scene,7.2,[9,-3,0],{arms:2,tail:-.82,seed:135,angle:[-.71,-.16,1.45],color:0xd45989,count:32500})
   let f=w.random
   // The two tails are anchored to the moving nuclei. Material at the
   // tidal tips retains most of its original velocity as the cores pass.
   for(let [host,j] of [[a,-1],[b,1]]){
     let anchor=group(scene)
     let scatter=(i,gas)=>{
       let u=f()**1.18
       let spread=(.24+.75*(1-u)+.7*u*u)*f()**1.85*(gas?1.7:1)
       let x=3.94+16.15*sin(u*2.26+.07)+.28*sin(5.*u)
       let y=1.5-3.*sin(u*5.3)+9.5*u*u
       let z=-1.46-7.3*u+1.97*cos(3.8*u)
       let color=C(j<0?0x7eb4ee:0xff976e).lerp(C(0xffe5d1),f(.44))
       color.multiplyScalar((gas?.025:.49)*(.097+f()**2.7)*smooth(1.,.67,u))
       return [j*(x+spread*f.pm(1.2)),j*(y+spread*f.pm()),j*z+spread*f.pm(),gas?.44+f(1.09):.016+f()**6*.134,color,u,j]
     }
     const tail=beads(w,anchor,11900,i=>scatter(i,false),{mode:3,dynamic:'a.x+=att.z*att.y*(8.83*tanh(sec*.023));a.y+=att.z*tanh(sec*.053)*sin(att.y*6.)*2.17;'})
     const clouds=beads(w,anchor,2380,i=>scatter(i,true),{mode:1,dynamic:'a.x+=att.z*att.y*(8.83*tanh(sec*.023));a.y+=att.z*tanh(sec*.053)*sin(att.y*6.)*2.17;'})
     w.step((u,t,e)=>{
       anchor.position.set(j<0?-8+smooth(0,.91,u)*10.35:8-smooth(0,.91,u)*11.7,host.position.y,0)
     })
   }
   let bridge=vapor(w,scene,[0,0,0],[3.93,6.,2.82],{style:2,weight:.13,cold:0xbc294e,hot:0xff9167,steps:16,frequency:3.7})
   bridge.rotation.z=1.09
   let knots=Array.from({length:9},(_,i)=>cluster(w,scene,[f.pm(2.53),f.pm(3.4),f.pm(2)],1.5,218,0x90ceff,.65))
   w.step(u=>{
     let t=smooth(0,.91,u)
     a.position.x=-8+t*10.35;b.position.x=8-t*11.7
     bridge.fx.weight.value=1.6*bump(.18,.49,.66,.96,u);bridge.fx.shine.value=1.17+.18*sin(u*14.)
     knots.forEach((g,i)=>{g.scale.setScalar(.001+smooth(.19+i*.04,.45+i*.045,u)*1.12)})
   })
   rail(w,[[0,20,-4,-4,8,-3,2,.21,51],[.24,14,8,0,7,-2,0,-.13,58],[.42,6,6,11,1,0,0,-.24,53],[.58,-2,-.5,4,1,1,-2,.03,71],[.78,2,-4,-10,1,0,0,.18,57],[1,3,-16,-31,1,0,0,.43,57]])
 }else{
   let data=[[-4.6,1.3,-1,4.47],[4,-1.7,-1.8,4.1],[1.7,4.2,-4.7,3.52],[-2.4,-5,-2.7,2.95],[4.,3.,13.67,2.88]]
   data.forEach(([x,y,z,r],i)=>disk(w,scene,r,[x,y,z],{arms:i%2+2,tail:.31,seed:111+i,angle:[i*.57+.2,-i*.4,i*.6],color:[0x609aff,0xff91a0,0xc87560,0x779aca,0x419eec][i],count:13600}))
   const bow=group(scene,0,.4,0);bow.rotation.z=.63;filament(w,bow,1)
   let shock=vapor(w,scene,[0,0,1],[7.,8,6],{style:2,hot:0xff6338,cold:0x0489f2,weight:2,shine:1.36,steps:20})
   shock.rotation.z=1.13
   rail(w,[[0,2,1,28,1,1,0,-.06,46],[.21,8,2,18,1,1,4,.12,53],[.36,6,.8,11,-2,.4,1,.06,59],[.55,1,-2,5,-3,.5,-3,-.11,65],[.7,-3,2,-1.7,0,1,-7,-.18,64],[.84,-8,9,-9,1,.1,1,.06,55],[1,-1,13,-18,3,1,0,.21,51]])
 }
}
