import {T,V,C,pi,tau,sin,cos,pow,sqrt,abs,exp,max,min,floor,mix,sat,bump,smooth,group,put,instances,sky,beads,gleam,shader,vertex,vary,surface,addBlend,over,sphere,flat,track,rail,U,curve,tube,rng,dust,box,metal,bar,loop,texture,place,globals} from './matter.js'
import {planet,lamp,rockGeometry,shardMat,thunder,rings} from './bodies.js'
import {plume,vapor,spiral} from './weather.js'
import {sentinel,echo,lineOfSight,opening} from './motif.js'
import {orbit,photosphere,flare} from './stellar.js'
import {disk,cluster} from './cosmos.js'
import {sea,air,ridges,manta} from './ocean.js'
import {islands} from './horizon.js'
// Sheet, filament, knot: connect the three nearest neighbors of each seed,
// then distribute emitters about the bent spines by a highly nonuniform law.
function network(w,parent,thinking){
 let f=rng(870253)
 let roots=Array.from({length:482},(_,i)=>{
   const p=i===0?V():V(f.pm(54),f.pm(33),f.pm(44))
   p.y+=4.*sin(p.z*.094)-2.8*sin(p.x*.23)
   return p
 })
 const lanes=[]
 roots.forEach((p,j)=>{
   let near=[]
   for(let i=0;i<roots.length;i++){
     if(i===j)continue
     let d=p.distanceToSquared(roots[i])
     if(near.length===4&&near[3][0]<=d)continue
     let k=near.length
     while(k>0&&near[k-1][0]>d)k--
     near.splice(k,0,[d,i]);if(near.length>4)near.pop()
   }
   for(let [,i] of near){
     if(i<j)continue
     let q=roots[i],r=p.distanceTo(q)
     if(r>21)continue
     let middle=p.clone().lerp(q,.5).addScaledVector(f.dir(),r*.13)
     lanes.push([p.clone(),middle,q.clone(),f(1)])
   }
 })
 const stars=beads(w,parent,91500,i=>{
   let [p,m,q,k]=lanes[i%lanes.length],s=f(),a=f.pm(),y=f()**3
   let u=s<.5?2*s*s:1-2*(1-s)*(1-s)
   let v=p.clone().lerp(m,u).lerp(m.clone().lerp(q,u),u)
   v.addScaledVector(f.dir(),(.07+.84*y)*(.61+abs(2*u-1)*.88)+f()**13*3.2)
   let tone=C(thinking?0x4593e0:0x769cfc).lerp(C(thinking?0xe73889:0xffad69),k*.79)
   let b=(.17+f()**6*1.1)*(.31+k)
   return [...v.toArray(),.045+f(.14),tone.multiplyScalar(b),k,u]
 },{mode:3,gain:1.18,dynamic:thinking?
   'float n=.5+.5*cos(.32*sec-att.y*16.-att.z*4.);col*=.25+n*.69; a+=.09*sin(sec*.53+a*1.224);':
   'col*=.76+.21*sin(att.z*7.+sec*.19);'})
 const gas=beads(w,parent,28841,i=>{
   let [p,m,q,k]=lanes[i%lanes.length],s=f()
   let v=p.clone().lerp(m,s).lerp(m.clone().lerp(q,s),s).addScaledVector(f.dir(),f(.5))
   return [...v.toArray(),.39+f(1.46),C(thinking?0x7946eb:0x577adc).lerp(C(thinking?0x4febee:0xed918a),k).multiplyScalar(.025+.061*f()),s,k]
 },{mode:1})
 const nodes=beads(w,parent,roots.length,i=>[...roots[i].toArray(),.6+f(1.78),C(i%7?0xffd2c3:0x70aaff).multiplyScalar(.07+f(.56)),f(tau),f()])
 return {stars,gas,nodes,roots}
}
export function web(w){
 const {scene:s,random:f}=w,thinking=w.id===57
 sky(w,{amount:.056,stars:.14,haze:.004})
 let g=group(s),net=network(w,g,thinking)
 g.rotation.z=.14
 if(!thinking){
   disk(w,g,1.6,[0,0,0],{arms:3,power:1.2,count:8600})
   islands(w,g,3100,69,62,.53,.72,.6)
   rail(w,[[0,-.47,.7,2.75,.1,0,0,.21,47],[.15,-3,1.5,6,0,0,-1,-.03,50],[.31,-6,2,14,-4,1,3,-.16,56],[.48,-15,3,20,6,2,6,-.19,51],[.67,-26,1,49,7,5,-8,.08,63],[.79,0,11,70,1,6,-9,.18,58],[1,52,43,70,-6,2,1,.09,47]])
 }else{
   // Rebuild the actual navigation thread; in its absence use the opening trajectory.
   let trace=lineOfSight(w.trace),route=w.route||[]
   const path=trace.map(([x,y],i)=>V(x*18,y*18,5*sin(i/(trace.length-1)*6)+2))
   const spline=new T.CatmullRomCurve3(path)
   const relay=beads(w,g,12490,i=>{
     let u=f(),p=spline.getPoint(u)
     p.addScaledVector(f.dir(),.16+f()**5*1.08)
     return [...p.toArray(),.081+f(.3),C(i%12?0xffc890:0x73ffff).multiplyScalar(.16+f(1.1)),u,f()]
   },{dynamic:`
    float wave=sp(.13,.765,k)*1.07-.024;float s=wave-att.y;
    col*=sp(-.016,.034,s)*(.18+1.52*exp(-sq(s*13.)));
    a.z+=.21*sin(6.*att.y-sec*.62);`})
   const sites=route.length?route:Array.from({length:56},(_,i)=>i+1)
   beads(w,g,sites.length,i=>{
    let a=(i+.5)/sites.length,v=spline.getPoint(a)
    return [...v.toArray(),.56+(sites[i]%9)*.083,C([0x66faff,0xe79458,0xde6391,0x938aff,0xffdc83][floor((sites[i]-1)/12)]),a,sites[i]]
   },{dynamic:'float phase=sp(.13,.765,k)*1.07-.024-att.y;col*=sp(-.012,.012,phase)*(.38+3.*exp(-sq(phase*32.)));'})
   // A second filament carries every sampled forward bearing. It is
   // intentionally not smoothed across visits: each kink belongs to a turn.
   if(w.spine?.length>=3){
     const tape=w.spine,headings=tape.map(([x,y],i)=>{
       let p=spline.getPoint(i/(tape.length-1))
       return p.add(V(2.97*x,3.18*y,1.16+1.73*y))
     })
     const history=new T.CatmullRomCurve3(headings)
     const points=headings.length*44
     beads(w,g,points,i=>{
       let u=i/(points-1),p=history.getPoint(u)
       let id=sites[min(sites.length-1,floor(u*sites.length))]
       p.addScaledVector(f.dir(),.08*f())
       return [...p.toArray(),.059+.042*f(),C(id%4?0x65caff:0xdb8cff).multiplyScalar(.35+.54*f()),u,f()]
     },{dynamic:'float d=sp(.126,.769,k)*1.07-.028-att.y;col*=sp(-.021,.016,d)*(.27+2.8*exp(-sq(15.*d)));'})
     beads(w,g,sites.length*42,i=>{
       let a=(floor(i/42)+.5)/sites.length,l=(i%42)/42
       let p=spline.getPoint(a).lerp(history.getPoint(a),l)
       return [...p.toArray(),.047+.025*sin(pi*l),C(0x98d6ff).multiplyScalar(.84),a,l]
     },{dynamic:'float d=sp(.126,.769,k)*1.07-.028-att.y;col*=sp(-.023,.01,d)*(.07+1.38*exp(-sq(19.*d)));'})
   }
   const light=gleam(w,g,3,0xffdd96,2.15,.49)
   w.step((u,t,e)=>{
     let p=smooth(.13,.765,u);light.position.copy(spline.getPoint(p))
     light.energy.value=2.13*bump(.08,.19,.75,.91,u)
   })
   const at=track([[0,8,-4,28,.06,.12,56],[.28,0,5,16,.79,-.16,61],[.58,-1,0,24,1,.12,53],[.78,0,.5,48,.06,0,50],[1,7,5,54,0,.04,45]])
   w.fly=u=>{
     let [x,y,z,follow,a,b]=at(u),p=spline.getPoint(smooth(.12,.79,u)).multiplyScalar(follow).applyAxisAngle(V(0,0,1),.14)
     w.pose(p.x+x,p.y+y,p.z+z,p.x,p.y,p.z,a,b)
   }
 }
}
export function silence(w){
 let s=w.scene
 let commons=sky(w,{tilt:.56,amount:.091,stars:.1,haze:.001})
 const f=w.random
 const wall=group(s)
 beads(w,wall,18274,i=>{
    let v=f.dir().multiplyScalar(182+f(57))
    v.z*=(.84+.16*sin(v.x*.043))
    return [...v.toArray(),.18+f(.71),C(f()<.15?0xff8165:0x86b4fc).multiplyScalar(.19*f()),f(),f()]
 },{dynamic:'float ahead=sp(.39,.9,normalize(a).z);col*=.19+ahead*3.2;'})
 const edge=islands(w,group(s,0,2,21),310,21,6,1.56,.78)
 const far=group(s,0,0,-145)
 let a=gleam(w,far,4.3,0xffbb78,2.18,.28),track=beads(w,far,1480,i=>{
   let u=f()
   return [-u*18+f.pm(.4),u*u*4+f.pm(.32),f.pm(.38),.04+f(.23),C(0xd16b49).multiplyScalar(.25*f()),u]
 },{dynamic:'col*=gate(.48,.67,.82,.95,k)*(1.-att.y);'})
 const railAt=rail(w,[[0,1,4,45,1,1,10,-.16,54],[.26,-4,1,19,1,.8,-38,.13,58],[.43,-2,-2,1,-1,-3,-115,.048,44],[.63,0,-4,-21,-11,-2,-111,.0,39],[.83,3,-2,-30,12,4,-112,-.038,32],[1,7,0,-36,16,3,-151,.025,37]])
 w.step((u,t,e)=>{
   const q=smooth(.47,.85,u)
   far.position.set(-15.+41.*q,-3.+6.*q+sin(e*.26)*.39,-145)
   a.energy.value=.2+1.32*smooth(.21,.74,u)
   a.scale.setScalar(.87+.1*sin(e*.68))
   commons.dots.gain.value=.08+.27*smooth(.5,.29,u)
 })
}
const thermalMath=`
 vec3 d=normalize(wp-cameraPosition);
 vec3 q=d*9.;
 float temp=texture2D(survey,uvDir(d)).r;
 float z=sp(.045,.963,temp);
 vec3 b=mix(vec3(.003,.012,.12),vec3(.012,.37,.91),sp(.04,.48,z));
 b=mix(b,vec3(1.,.86,.49),sp(.31,.57,z));
 b=mix(b,vec3(.78,.038,.008),sp(.55,.84,z));
 c=b*(.34+.32*abs(temp-.5));
`
export function scatter(w){
 const s=w.scene,f=w.random
 const sky1=sky(w,{amount:.21,stars:.34,haze:.014,tilt:-.13})
 const glow=surface(w,thermalMath+`
 float split=sp(-1.18,.76,2.16*sp(0.,.4,k)+.27*sin(q.y*.7)-1.61-.6*d.x);
 alpha=split*.91*(1.-.94*sp(.56,.86,k));
 `,{survey:U(texture("wmap"))},{...over,side:T.BackSide},'','uniform sampler2D survey;')
 let memory=put(s,sphere(1100,88),glow);memory.renderOrder=-5
 let plasma=vapor(w,s,[0,-3,-14],[35,16,39],{style:2,weight:2.2,steps:23,hot:0xff7e31,cold:0x532560,shine:1.7,frequency:3.15})
 const photons=beads(w,s,21900,i=>{
   let a=f.dir().multiplyScalar(f()**.8*59)
   return [...a.toArray(),.012+f(.065),C(f()<.6?0xffaf49:0x65cbff).multiplyScalar(.15+.24*f()),f(),f(65)]
 },{dynamic:'a+=sp(.35,.9,k)*5.*normalize(position);col*=sp(.21,.65,k)*(.45+.45*cos(att.z+.93*sec));',mode:3})
 w.step((u,t,e)=>{
   let h=smooth(.39,.84,u)
   plasma.fx.weight.value=h*3.71
   sky1.dots.gain.value=.34*smooth(.35,.03,u)
   w.exposure=1.-.23*bump(.14,.38,.62,.86,u)
 })
 rail(w,[[0,-8,7,45,4,3,-15,-.17,41],[.19,-1,9,28,15,7,-2,-.04,48],[.39,10,13,13,0,13,-2,.22,58],[.55,19,12,1,4,6,-12,.16,65],[.7,8,6,-6,-3,1,-17,.08,59],[.86,-4,-2,-20,-7,2,-30,-.2,49],[1,-9,-6,-35,-4,3,-50,.06,56]])
}
export function shore(w){
 let s=w.scene
 sky(w,{tilt:.09,yaw:.4,amount:.36,haze:.013,hue:0xc37465})
 w.sun.set(-.31,.07,-1).normalize()
 let crest=lamp(w,s,1.09,0xffbd81,-37,8,-116)
 let plate=sea(w,{swell:.062,shine:0xf58456,water:0x0b0c20,shallow:0xffc079,skyline:0x67322d,zenith:0x111737})
 air(w,0x251434,0xe0613a,.27,.158)
 const ring=group(s,0,7,-31)
 let mir=surface(w,`
  float r=length(p.xy);
  vec2 q=tc-.5;
  float n=fb(vec3(q*13.,.07*sec));q=rot(1.42*sq(r)+.26*n+sec*.013)*q;
  float ridge=abs(r-.86+.024*(n-.5));
  vec3 v=reflect(-V,N);v.y=-v.y;
  vec3 sky=texture2D(chart,uvDir(normalize(v+vec3(q*1.35,.08*n)))).rgb;
  float f=fb(vec3(5.*q,sec*.034));
  c=vec3(.016,.028,.056)*(1.+f)+2.9*sky*sky;
  c+=vec3(.19,.48,.73)*pow(f,3.6);c+=vec3(1.32,.46,.21)*(.066+exp(-71.*ridge))*(.64+n);
  c+=vec3(.54,.34,.23)*pow(max(.0,cos(178.*r+5.*n)),13.)*sp(.53,.95,r)*n;
  alpha=sp(.99,.86,r);
 `,{chart:U(texture('stars'))},{...over,side:T.DoubleSide},`
   p.z=.07*sin(11.*p.x+sec*.21)*cos(11.*p.y-sec*.26);
 `,'uniform sampler2D chart;')
 let iris=put(ring,new T.PlaneGeometry(2,2,109,102),mir);iris.scale.setScalar(13.5)
 let twin=put(s,iris.geometry,mir,0,-7,-31);twin.scale.set(13.5,-13.5,13.5)
 let low=group(s)
 const dust1=beads(w,low,12400,i=>{
    let a=w.random(tau),r=11.8+w.random.pm(1.01)*w.random()
    return [r*cos(a),r*sin(a),w.random.pm(1.8)*w.random(),w.random(.085)+.021,C(i%8?0xffaa5d:0x89ccff).multiplyScalar(.12+w.random()),a,w.random()]
 },{dynamic:'a.xy=rot(sec*.044+.23*att.z)*a.xy;a.z+=.81*sin(sec*.2+att.y*5.);'})
 let echo1=echo(w,ring,0xffcc8d);echo1.position.z=1.45;echo1.scale.setScalar(5)
 rail(w,[[0,19,13,29,-3,2,-11,-.16,55],[.17,8,5,17,-13,3,-32,-.08,48],[.31,-5,1.01,7,-1,6,-30,.11,48],[.5,-9,.42,-11,0,3,-28,.18,57],[.65,-4,1.4,-19,0,4,-32,.04,64],[.81,.4,3,-26,1,5,-33,-.07,60],[1,0,4,-36,0,3,-51,-.16,51]])
 w.freedom=.31
 w.step((k,t,e)=>{
   let angle=.18+.47*smooth(.33,.84,k)
   ring.rotation.x=angle;low.position.copy(ring.position);low.rotation.copy(ring.rotation)
   twin.rotation.x=-angle;plate.fx.phase.value=sat(k);plate.fx.wake.value=.37*bump(.41,.56,.67,.89,k)
   echo1.visible=k>.2;echo1.scale.setScalar(6.4*smooth(.2,.45,k))
 })
}
