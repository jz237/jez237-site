import {T,V,C,pi,tau,sin,cos,pow,sqrt,abs,exp,max,min,floor,mix,sat,bump,smooth,group,put,instances,sky,beads,gleam,shader,vertex,vary,surface,addBlend,over,sphere,flat,track,rail,U,curve,tube,rng,dust,box,metal,bar,loop,texture,place,globals} from './matter.js'
import {planet,lamp,rockGeometry,shardMat,thunder,rings} from './bodies.js'
import {plume,vapor,spiral} from './weather.js'
import {sentinel,echo,lineOfSight,opening} from './motif.js'
import {orbit,photosphere,flare} from './stellar.js'
import {disk,cluster} from './cosmos.js'
import {sea,air,ridges,manta} from './ocean.js'
import {alloy} from './forges.js'
export function crystal(w){
 const s=w.scene,f=w.random
 sky(w,{tilt:-.29,haze:.068,amount:.87,yaw:-1.3,hue:0x33357f})
 disk(w,s,25,[-3,7,-39],{power:1.68,count:32514,arms:3,angle:[.67,-.18,.28],warm:0xffad69,color:0x8c7efe})
 let mat=surface(w,`
 vec3 incidence=refract(-V,N,.91);
 vec3 a=reflect(-V,N);
 vec3 reflected=texture2D(field,uvDir(a)).rgb;
 vec3 transmission=texture2D(field,uvDir(incidence)).rgb;
 vec2 q=(incidence.xy+vec2(.1,-.16))*1.74;
 q.y*=1.48;
 float r=length(q);float era=1.45*tint.b+.64*N.x;
 float v=fb(vec3(q*4.,era));
 float spiral=atan(q.y,q.x)*3.+(8.+era*2.)*log(.12+r)+.046*sec+v*2.6;
 float arm=pow(.5+.5*sin(spiral),3.);
 float dust=n3(vec3(q*131.,era));
 vec3 f=mix(vec3(.08,.36,.91),vec3(1.,.38,.12),sp(.6,.01,r+N.z*.21));
 f*=((.36+arm)*(.17+dust)*exp(-4.3*r)+exp(-16.*r)*2.);
 float seam=sp(.056,.0,min(fract(tc.x*6.),1.-fract(tc.x*6.)));
 float frost=fb(p*6.+tint);
 c=(.043+.097*frost)*tint+reflectivity*reflected*reflected+transmission*transmission;
 c+=f*(.42+1.51*frost)+vec3(.48,.83,1.2)*(.63*pow(fres,3.)+.67*seam+.63*spec(N,L,V,49.));
 alpha=.83;
 `,{field:U(texture('stars')),reflectivity:U(1.61)},{transparent:true,depthWrite:true},'','uniform sampler2D field;uniform float reflectivity;')
 let geom=new T.CylinderGeometry(.013,1.,2,6,4,true)
 let v=geom.attributes.position
 for(let i=0;i<v.count;i++){
   let y=v.getY(i),r=max(.04,(1-y)*.5)
   const q=(y>.75?.02:y<-.75?.71:1)/r
   v.setXYZ(i,v.getX(i)*q,y,v.getZ(i)*q)
 }
 geom=geom.toNonIndexed();geom.computeVertexNormals()
 const flight=[[0,-10,22,49,2,-6,3,.26,53],[.2,-2,8,28,1,3,1,-.12,56],[.37,.3,1,16,-3,2,5,-.21,61],[.58,-1,.2,1,4,2,-8,.28,64],[.71,1,2,-9,0,4,-21,.14,54],[.85,-2,7,-21,-4,7,-40,.04,58],[1,-8,12,-32,-2,8,-44,-.21,62]]
 const route=track(flight)
 // Leave a navigable channel through the *inclined* crystal axes. Check
 // along the spline, including the optional displacement of a seeded pass.
 const corridor=curve(128,u=>{
   let [x,y,z,a,b,c]=route(u)
   return [x,y,z,1.16+(w.endless?.08*sin(pi*u)*Math.hypot(x-a,y-b,z-c):0.)]
 })
 let pillars=instances(s,geom,mat,167,(o,i)=>{
   let z=f.pm(44),y=i%4<3?-1:1,x=f.pm(46)
   if(abs(x)<3.8&&abs(z)<27)x+=Math.sign(x)*5.5
   let r=.42+f(2.41)
   o.position.set(x,y*(9.4+f(8)),z)
   o.rotation.set(f.pm(.227),f(tau),f.pm(.34)+(y===1?pi:0.));o.scale.set(r,6.4+f(15),r)
   const pole=V(0,1,0).applyQuaternion(o.quaternion)
   for(let [cx,cy,cz,gap] of corridor){
     const h=max(-o.scale.y,min(o.scale.y,(cy-o.position.y)/pole.y))
     const dx=o.position.x+h*pole.x-cx,dz=z+h*pole.z-cz
     if(abs(cy-o.position.y-h*pole.y)>r+gap||abs(dz)>r+gap)continue
     let safe=sqrt((r+gap)**2-dz*dz)
     if(abs(dx)<safe)o.position.x+=(dx<0?-1:1)*safe-dx
   }
   return C(0x2285e8).lerp(C(0xeb8bc9),f())
 })
 dust(w,s,6600,46,0xb8b1fd,.79)
 rail(w,flight)
 w.freedom=.28
}
function filaments(w,core){
 const f=w.random
 function branch(scale,count,width,shade){
   return beads(w,core,count,i=>{
     let j=i%9,a=tau*j/9,u=f(),r=f()**2*width*(.61+.6*u)
     return [f.pm(r),f.pm(r),f.pm(r),(.028+f(.059))*scale,C(j%3===1?0xff865a:0x74ffee).lerp(C(0x75a9fe),u).multiplyScalar(.034+f(.24)),u,a]
   },{mode:shade,dynamic:`
     float u=att.y,phase=att.z;
     float beat=.5+.5*cos((k-.227)*TAU*2.69);
     float curl=phase+u*(2.13-beat*.74)+.47*sin(sec*.24+u*5.);
     float r=1.4+u*(13.-6.9*beat)+sin(12.*u+phase)*.63;
     float z=cos(6.*u+.12*sec+phase)*u*3.+1.58*sin(phase*2.)+beat*8.*u;
     a+=vec3(r*cos(curl),r*sin(curl),z);
     float vein=pow(.5+.5*cos(u*28.+phase*4.-sec*2.),6.);
     col*=(.52+.82*beat+vein)*(.65+.48*(1.-u));`})
 }
 branch(1,38780,.36,3);branch(4.9,8700,.81,1)
}
export function living(w){
 const s=w.scene,f=w.random
 sky(w,{tilt:.76,amount:.26,hue:0x286a93,haze:.079})
 let ocean=vapor(w,s,[0,1,-3],[28,21,19],{cold:0x00477e,hot:0xbd5363,shine:.94,weight:1.48,style:0,steps:23})
 let core=group(s);filaments(w,core)
 const birth=surface(w,`
 float n=fb(normalize(p)*5.+sec*.056);
 vec3 q=normalize(p);
 float holes=sin(q.y*26.+q.x*8.+n*4.);
 float rib=sp(.84,.97,holes);
 c=mix(vec3(.02,.62,.77),vec3(.93,.22,.08),sp(.26,.66,n));
 c*=(.25+rib+fres)*(.58+.56*sin(sec*.53)+.72*n);alpha=.69;
 `,{},{...over,side:T.DoubleSide},'p*=.82+.42*fb(position*2.4+sec*.05);')
 let heart=put(core,sphere(2.36,74),birth)
 let spark=gleam(w,core,4,0xffd090,.94,.04)
 let seeds=beads(w,core,2700,()=>{
   let u=f(),v=f.dir().multiplyScalar(u)
   return [...v.toArray(),.039+f(.14),C(f()<.84?0xfdb98a:0x52ffbc).multiplyScalar(f(.56)),u,f()]
 },{dynamic:'float u=sp(.524,.77,k);a*=1.+20.*u;a.z+=7.*u;col*=sp(.46,.63,k)*(.73+.63*sin(3.4*sec+att.y*56.));'})
 orbit(w,[[0,-1,.13,41,.24,.06,.2,56],[.17,-.53,-.22,26,.07,.04,.13,49],[.36,-.21,.1,18,-.23,-.03,-.12,55],[.54,.14,.24,12,0,.08,-.25,57],[.66,.33,-.04,9,.17,.11,-.11,57],[.81,.7,.2,16,.0,.11,.21,62],[1,1.71,.36,29,.16,.15,.17,54]])
 w.step((k,t,e)=>{
   let breath=.5+.5*cos((k-.227)*tau*2.69)
   core.rotation.z=.016*e;heart.scale.setScalar(.87+.28*breath)
   spark.energy.value=.28+2*breath;spark.scale.setScalar(.71+.64*breath)
   ocean.fx.weight.value=2.6-1.94*smooth(.11,.54,k)
 })
}
// Tide keeper. A moving dorsal ridge, light-producing flank furrows and long,
 // independently undulating membranes are all driven from a common traveling wave.
const bodyShape=`
uniform float lengthA;
float spine(float u){return (.36+u*3.35)*sin(6.6*u-sec*.397);}
vec3 vertebra(float u){
 return vec3((-u+.5)*lengthA,spine(u),(.42+u*1.58)*sin(6.5*u-sec*.213));
}
float girth(float u){
 return pow(sp(0.,.24,u),.45)*(.31+3.06*sp(.932,.25,u))+.082+sp(.89,.99,u)*.88;
}
`
function keeper(w,p){
 const g=group(p),f=w.random
 let u={lengthA:U(45.)}
 const flesh=surface(w,`
 vec3 nn=normalize(cross(dFdx(wp),dFdy(wp)));
 float light=.19+.81*max(.0,dot(nn,L));
 float edge=pow(1.-abs(dot(V,nn)),2.);
 float a=tc.y*TAU;
 float z=tc.x;
 float plankton=pow(sp(.42,.92,n3(vec3(z*391.,60.*cos(a),60.*sin(a)))),3.);
 float n=fb(p*.81+sec*.023);
 float r=sin(z*246.+a*.5+.91*n+3.1*sin(a-z*16.));
 float vein=sp(.94,.998,r);
 float pulse=sp(.21,.94,cos(z*36.-sec*.71+a));
 vec3 skin=mix(vec3(.009,.026,.054),vec3(.041,.12,.19),n);
 c=skin*(.58+1.8*light)+vec3(.05,.18,.31)*edge*1.88;
 c+=mix(vec3(.03,.62,.89),vec3(.39,.91,.7),pulse)*(vein*.44+plankton*.62)*(.18+pulse)*(.17+n);
 c+=vec3(.84,.38,.11)*exp(-26.*abs(cos(a)-.34))*(.15+plankton);
 `,u,{side:T.DoubleSide},`
 float t=uv.x;float a=TAU*uv.y;float r=girth(t);
 float crest=sp(.68,1.,cos(a))*pow(.5+.5*cos(t*97.),2.);
 p=vertebra(t)+vec3(0.,cos(a)*(r*.92+crest*.93),sin(a)*r);
 p.z*=1.+.018*sin(210.*t+cos(6.*a));
 `,bodyShape)
 const hull=put(g,new T.PlaneGeometry(2,1,386,68),flesh);hull.frustumCulled=false
 for(let side of [-1,1]){
   let wing=surface(w,`
     vec2 q=tc;float s=sp(.27,.99,q.y);
     float ray=pow(.5+.5*sin(q.x*114.+q.y*2.1),9.);
     float text=fb(p*2.+sec*.021);
     c=mix(vec3(.014,.069,.095),vec3(.083,.56,.68),s)*(.22+.46*ray+.57*text);
     c+=vec3(.34,.67,.91)*sp(.926,.999,q.y);
     alpha=.84-.36*q.y;
   `,{...u,flip:U(side)},{...over,side:T.DoubleSide},`
    float t=.113+.64*uv.x;float v=uv.y;float i=sin(uv.x*PI);
    float b=8.7*i*(1.22-uv.x)*v;
    p=vertebra(t)+vec3(-.78*b,-.19*girth(t)+.46*b*cos(sec*.34+t*7.+2.6*v),flip*(.72*girth(t)+b));
   `,bodyShape+'uniform float flip;')
   let fin=put(g,new T.PlaneGeometry(1,1,113,44),wing);fin.frustumCulled=false
 }
 // Threads follow rather than rigidly rotate with the torso.
 beads(w,g,12380,i=>{
  let u=f(),h=i%32
  return [f.pm(.16),f.pm(.053),f.pm(.09),.019+f(.061),C(i%3?0x52cffc:0xff9d75).multiplyScalar(.18+f(.31)),u,h/32*tau]
 },{dynamic:`
   float u=att.y,b=att.z;
   float h=1.+2.8*u+.6*cos(4.*b+u*14.);
   a+=vec3(-21.3-15.*u,3.64*sin(6.41-sec*.397+u*3.)+h*cos(b+.4*u),2.*sin(6.51-sec*.213+u*4.)+h*sin(b));
   col*=1.-u;`})
 return g
}
export function leviathan(w){
 let s=w.scene
 sky(w,{yaw:-2.2,tilt:-.27,haze:.082,hue:0x3e91ae})
 let skyfall=vapor(w,s,[-13,0,-9],[58,28,39],{cold:0x145078,hot:0xef9464,style:0,shine:.78,weight:4.9,steps:22,seed:3.2})
 let drift=vapor(w,s,[6,2,8],[22,11,25],{cold:0x163664,hot:0x579fb3,style:2,shine:1.2,weight:3.3,steps:15,seed:2.1})
 let sun=lamp(w,s,.79,0xffdf9f,27,15,-75)
 let animal=keeper(w,s)
 let brood=beads(w,s,9762,i=>{
   let f=w.random,a=f(tau),r=4+f(6),j=f()
   return [-28+j*54,sin(a)*r+.84+sin(j*12.)*2,cos(a)*r,.011+f(.067),C(f()<.24?0xddaa85:0x5eb9c8).multiplyScalar(.14+f(.47)),a,j]
 },{dynamic:'a.y+=1.1*sin(10.*att.z+.38*sec);a.x+=sin(sec*.19+att.z)*3.;'})
 rail(w,[[0,-24,1.3,15,-9,2,0,.13,47],[.18,-12,3.6,6.9,-2,1,1,.046,53],[.33,3,4.7,7.1,9,.4,.5,-.13,57],[.46,18,2,14,8,0,0,-.21,54],[.6,18,-5,24,4,1,1,-.09,54],[.79,3,8,43,0,1,-3,.08,49],[1,-20,17,47,4,4,-12,.29,58]])
 w.freedom=.43
 w.step((k,t,e)=>{
   animal.position.set(-5+13*smooth(.11,.91,k),.7*sin(e*.104),-3)
   animal.rotation.set(.11*sin(e*.14),-.11+.75*smooth(.29,.83,k),.1*sin(e*.093))
   brood.position.copy(animal.position);brood.rotation.copy(animal.rotation)
   drift.fx.weight.value=.16+7.3*smooth(.52,.06,k)
   skyfall.fx.weight.value=2.4-1.67*smooth(.26,.91,k)
 })
}
export function fleet(w){
 let s=w.scene,f=w.random
 sky(w,{yaw:.39,tilt:.67,amount:.83,hue:0x434f95,haze:.022})
 const sources=[[44,14,-67],[-40,3,-38],[-12,23,67]]
 let stars=sources.map((v,i)=>lamp(w,s,[2.54,1.72,3.8][i],[0xffc181,0x86c3ff,0xff7861][i],...v))
 const matter=surface(w,`
   vec3 q=normalize(cross(dFdx(wp),dFdy(wp)));
   vec3 v=reflect(-V,q);
   vec3 sk=texture2D(map,uvDir(v)).rgb;
   float hot=pow(sat(dot(v,normalize(a-wp))),47.);
   float cold=pow(sat(dot(v,normalize(b-wp))),72.);
   c=vec3(.16,.19,.23)*(.36+.42*v.y)+sk*sk*1.51;
   c+=vec3(1.61,.6,.19)*hot+vec3(.27,.61,1.31)*cold;
   c+=vec3(.49,.66,.83)*pow(1.-abs(dot(V,q)),2.4);
   c+=.29*vec3(1.,.55,.26)*sp(.021,.0,abs(p.z))*sp(.58,.92,abs(p.x));
 `,{map:U(texture('stars')),a:U(V(...sources[0])),b:U(V(...sources[1]))},{side:T.DoubleSide},`
    float x=p.x,y=p.y,z=p.z;
    p=vec3(x*(1.-.39*z),y*.22+.24*x*x,z*.58+.48*x*x);
 `,'uniform sampler2D map;uniform vec3 a,b;')
 let school=group(s)
 const swarm=instances(school,sphere(1,23),matter,1000,(o,i)=>{
   let a=f(tau),r=3.43+f()**1.47*29,z=f.pm(33)
   let x=cos(a)*r,y=sin(a)*r*.63
   o.position.set(x,y,z);o.rotation.set(f.pm(.28),.14+f.pm(.43),a+.69*sin(.095*z))
   o.scale.setScalar(.15+f()**3*1.13)
 })
 const guest=group(s,-12,23,56)
 put(guest,rockGeometry(738,18,.44),flat(0x010102)).scale.set(5.93,5.18,4.72)
 const ring=sentinel(w,guest,[0,0,-5.22],4.86,0xffb96d)
 let rail1=track([[0,0,0,33,.15,.04,.09,53],[.2,.47,.5,16,-.41,.15,-.14,53],[.43,-.27,-.38,4,-.96,.21,-.31,57],[.62,-.4,-.6,-9,-1.86,.32,-.22,58],[.81,0,-1.21,-18,-2.94,.27,.14,55],[1,1.9,-2.6,-31,-3.15,.24,.08,47]])
 w.fly=u=>{
   let [x,y,z,a,b,r,j]=rail1(u)
   w.pose(x,y,z,x+sin(a)*16,y+sin(b)*16,z-cos(a)*16,r,j)
 }
 w.step((k,t,e)=>{school.rotation.z=sin(.16*e)*.27;school.position.z=-3+4*sin(e*.082);guest.position.x=-23+14*smooth(.24,.92,k)})
 w.freedom=.15
}
export function inland(w){
 const s=w.scene,f=w.random
 w.sun.set(.56,.33,.8).normalize()
 sky(w,{amount:.76,stars:.91,haze:.034,yaw:-.34})
 const shell=surface(w,`
 vec3 q=normalize(p);float n=fb(q*4.+variant*4.);
 float gap=q.z+.041*(n-.5);
 if(gap>.947)discard;
 float land=fb(q*2.71+vec3(0.,2.,.3))+.14*fb(q*21.)+.073*n3(q*127.);
 float ridge=sp(.615,.646,land);float rim=sp(.91,.947,gap);
 vec3 rock=mix(vec3(.031,.083,.051),vec3(.48,.32,.16),n*1.41);
 vec3 lake=mix(vec3(.009,.066,.17),vec3(.039,.47,.51),sp(.43,.669,land));
 vec3 landTone=mix(rock,vec3(.04,.29,.15),sp(.24,.74,n));
 c=mix(lake,landTone,ridge)*(1.-.33*fb(q*127.));
 if(gl_FrontFacing){
  c=mix(vec3(.011,.021,.04),vec3(.211,.27,.29),fb(q*12.))*max(.15,nd);
 }else{
  float cloud=sp(.51,.75,fb(q*14.+vec3(.02*sec,.0,.2))+.09*n3(q*134.));
  c=mix(c,vec3(.94,.89,.82),cloud*.62)*(.33+.77*sp(-.81,.6,q.y-.49*q.z));
  c+=vec3(1.27,.94,.57)*(1.-ridge)*spec(-N,normalize(vec3(-.65,.41,-.29)),V,54.);
 }
 c+=rim*pow(n,2.)*vec3(1.65,.85,.26);
 `,{},{side:T.DoubleSide},'p*=1.+.009*fb(normalize(p)*23.);')
 let o=put(s,sphere(20,224),shell)
 let sun=lamp(w,s,.87,0xffe598,.77,.4,-.42)
 let haze=vapor(w,s,[1,0,-6],[19,5.1,15],{style:2,weight:1.94,cold:0x1b4f8d,hot:0xffca95,shine:1.27,steps:18})
 let mountains=instances(s,rockGeometry(17,5,.28),surface(w,`
  float v=fb(p*6.);
  c=mix(vec3(.073,.18,.17),vec3(.3,.31,.27),v)*(.33+.46*abs(nd));
  c+=vec3(.54,.59,.62)*sp(.42,.79,v)*max(.0,N.y);
 `),360,(o,i)=>{
   let v=f.dir()
   if(v.z>.88)v.z=-v.z
   o.position.copy(v).multiplyScalar(20.06);o.quaternion.setFromUnitVectors(V(0,1,0),v)
   o.scale.set(.18+f(1.12),.18+f(.79),.17+f(.93))
 })
 w.freedom=.21
 rail(w,[[0,15,11,56,0,2,1,.22,53],[.16,7,6,36,-1,0,14,.14,49],[.31,1,2,24,1,-2,13,-.13,61],[.42,2,-2,15,3,-7,5,-.26,63],[.59,9,-8,7,7,4,0,.03,64],[.73,12,-5,-2,5,16,-4,.26,70],[.84,8,4,-8,1,7,-6,.46,64],[1,1,12,-6,-5,-7,1,.31,64]])
 w.step((k,t,e)=>{o.rotation.z=.006*e;mountains.rotation.z=o.rotation.z;sun.halo.energy.value=.57+.12*sin(.34*e)})
}
