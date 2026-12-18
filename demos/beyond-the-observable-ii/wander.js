import {T,V,C,pi,tau,sin,cos,pow,sqrt,abs,exp,max,min,floor,mix,sat,bump,smooth,group,put,instances,sky,beads,gleam,shader,vertex,vary,surface,addBlend,over,sphere,flat,track,rail,U,curve,tube,rng,dust,box,metal,bar,loop,texture,place,globals} from './matter.js'
import {planet,lamp,rockGeometry,shardMat,thunder,rings} from './bodies.js'
import {plume,vapor,spiral} from './weather.js'
import {sentinel,echo,lineOfSight,opening} from './motif.js'
import {orbit,photosphere,flare} from './stellar.js'
import {disk,cluster} from './cosmos.js'
import {sea,air,ridges,manta} from './ocean.js'
import {islands} from './horizon.js'
// Infinite mode has a second cast of moving landmarks. The large-scale
// environment is fixed by the seed; proximity to the route changes the reading.
export function wander(w){
 let f=rng(w.seed^0x572ea31)
 let root=group(w.scene),side=f()<.5?1:-1
 let home=w.companion
 let distant=group(root)
 const cool=[0x68e8f7,0x937ebd,0x8fffc1,0x6598e8],warm=[0xffb379,0xf28c6b,0xffda98,0xe79fbe]
 let tone=floor(f(4)),hi=warm[tone],lo=cool[tone]
 const v=f(70),h=f.pm(8)
 if(home===0){
   let body=group(distant),r=5.6+f(7)
   planet(w,body,r,f()<.5?'ice':'lava',0,0,0,{color:lo,air:lo,fill:.16,bio:.49,spin:.041})
   let moons=[]
   if(f()>.41){let belt=group(body);belt.rotation.set(f(.51),0,f.pm(.9));rings(w,belt,r,{power:.51})}
   for(let i=0;i<2+floor(f(3));i++){
    moons.push(planet(w,body,.7+f(1.29),'rock',0,0,0,{color:hi,fill:.17}))
   }
   w.step((k,t,e)=>{moons.forEach((m,i)=>{
    let a=(.038+i*.007)*e+i*3.71
    m.position.set(r*(1.7+.71*i)*sin(a),.71*r*cos(i+a),r*cos(a)*(1.68+.61*i))
   })})
 }else if(home===1){
   let count=2100+floor(f(8551))
   let wake=beads(w,distant,count,i=>{
     let d=f()**2,a=f(tau),r=.18+d*3.39*f()
     return [-d*59.,r*sin(a),r*cos(a),.04+f(.22),C(lo).lerp(C(hi),1.-d).multiplyScalar(.13+f(.52)),d,f()]
   },{dynamic:'a.y+=att.y*3.9*sin(5.*att.y+sec*.12);a.x*=1.+.221*sin(att.z*8.+sec*.23);col*=1.-att.y;'})
   put(distant,rockGeometry(w.seed,6,.37),shardMat(w)).scale.setScalar(1.1)
   gleam(w,distant,8,lo,.91,.43)
   distant.rotation.z=side*.27
 }else if(home===2){
   let fog=vapor(w,distant,[0,0,0],[38,11+f(14),28],{style:f()<.31?3:2,weight:1.76,shine:.59,steps:12,hot:hi,cold:lo,seed:f(15)})
   let pocket=cluster(w,distant,[5,1,3],14,1780,hi,1.23)
   distant.rotation.z=f.pm(.61)
   w.step((k,t,e)=>{fog.fx.weight.value=1.94+.71*sin(e*.19+v);pocket.light.energy.value=.6+.47*cos(e*.13)})
 }else if(home===3){
   let r=7+f(16)
   let host=disk(w,distant,r,[0,0,0],{arms:2+floor(f(3)),color:lo,warm:hi,count:5320,angle:[f.pm(1),.35,f(tau)],seed:w.seed,power:.91})
   let groupA=islands(w,distant,48,34,15,1.74,.57)
 }else if(home===4){
   const arc=group(distant)
   let flakes=instances(arc,rockGeometry(w.seed,2,.38),shardMat(w,false),315,(o,i)=>{
     let a=f(tau),r=9+f(6)
     o.position.set(cos(a)*r,sin(a)*r,f.pm(2.1))
     o.rotation.set(f(tau),f(tau),f(tau));o.scale.setScalar(.17+f()**4*1.17)
   })
   arc.rotation.x=.74+f(.58)
   const sun=lamp(w,distant,1.85,hi,0,0,0)
   w.step((k,t,e)=>arc.rotation.z=e*.049)
 }else{
   const troop=instances(distant,new T.OctahedronGeometry(1,0),metal(0xfff4e4,.23,.65),130,(o,i)=>{
      let j=i/130,p=j*7.2+f.pm(.41)
      o.position.set(sin(p)*16+f.pm(1.35),6.*cos(p)+f.pm(1.4),j*28-9)
      o.scale.set(.16+f(.5),.28+f(.8),.75+f(1.3))
      o.rotation.set(-.47+f.pm(.17),p,f(tau));return i%6?hi:lo
   })
   w.step((k,t,e)=>troop.rotation.y=e*.05)
 }
 let angle=f.pm(.41)
 w.step((k,t,e)=>{
   let u=smooth(.0,.914,k),target=w.look.clone().sub(w.pos).normalize()
   let right=target.clone().cross(V(0,1,0)).normalize()
   let offset=home===1?1.21-2.46*u:.7-.53*u+.21*sin(.05*e+v)
   let far=63.+v
   let heading=target.applyAxisAngle(V(0,1,0),side*offset)
   heading.y+=.14+h*.023
   // Blend a drifting flock into an inertial sky; no parallax-locked HUD.
   let d=V(27*side-32*side*u,11+h,-85+19*u).applyAxisAngle(V(0,1,0),angle)
   distant.position.copy(d).lerp(w.pos.clone().addScaledVector(heading,far),home===1?.79:.26)
   distant.position.y+=3.2*cos(.071*e+v)
 })
 if(w.rare){
   const accent=group(w.scene)
   if(w.rare===1){
     // A very old gate lit from the inside.
     for(let i=0;i<4;i++){
       let p=sentinel(w,accent,[0,0,-i*1.81],4+i*.63,i%2?hi:lo)
       w.step((k,t,e)=>p.rotation.z=(i+1)*e*.046)
     }
   }else if(w.rare===2){
     for(let j=0;j<4;j++){
       let animal=manta(w,accent,1.57+f(.86),j*2,lo)
       animal.rotation.set(.93,1.59,.33);animal.position.set(j*4,sin(j*1.22)*2.,-j*1.4)
       animal.material.depthTest=true;animal.children[0].material.depthTest=true
     }
   }else{
     let spray=beads(w,accent,7391,i=>{
       let v=f.dir().multiplyScalar(1+f(1.1))
       return [...v.toArray(),.056+f(.09),C(i%4?lo:hi).multiplyScalar(f(.76)),f(),f()]
     },{dynamic:'a*=.3+7.*sp(.29,.59,k);col*=gate(.21,.34,.48,.71,k);'})
     let spark=gleam(w,accent,13,hi,.7,.34)
     w.step((k,t,e)=>spark.energy.value=1.96*bump(.21,.29,.33,.48,k))
   }
   w.step((k,t,e)=>{
     let d=w.look.clone().sub(w.pos).normalize(),r=d.clone().cross(V(0,1,0)).normalize()
     let q=smooth(.16,.74,k)
     accent.position.copy(w.pos).addScaledVector(d,21+14*q).addScaledVector(r,side*(24.-43*q))
     accent.position.y+=4*sin(q*4.37)
     accent.scale.setScalar(.0001+bump(.14,.32,.56,.75,k))
     accent.lookAt(w.pos)
   })
 }
}
