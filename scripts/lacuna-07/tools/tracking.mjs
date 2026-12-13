import {Pilot,avoidHardware} from '../app/control.js'
import {T,V,TAU,sin,cos,wrap} from '../app/core.js'
import {conduct,memory,shot} from '../app/director.js'
import {HEARTS} from '../app/organs.js'
import {Ribbon,SEAM,BROW} from '../app/rig.js'
import assert from 'node:assert/strict'
import {writeFile} from 'node:fs/promises'
const rig=new Ribbon(),m=memory(),camera=new T.PerspectiveCamera(),world={rig,eyes:{},organs:{},camera},pilot=new Pilot(world)
let s=conduct(155.67,155.67,m)
rig.update(s)
world.eyes.hero=rig.basis(SEAM,BROW,1.002);world.organs.hearts=HEARTS.map(h=>({position:rig.at(...h)}))
const frame=shot(s,world)
world.view=pilot.view(frame,s,m,false)
let error=0,travel=0,last=world.view.eye
for(let j=0;j<46;j++){
  pilot.drag(2,0,s.t)
  world.view=pilot.view(frame,s,m,false)
  let eye=world.view.eye
  error=Math.max(error,world.view.aim.distanceTo(frame.aim))
  travel+=eye.distanceTo(last);last=eye
}
assert(error<.00001&&travel>.29)
let rays=0,nearStart=Infinity
for(let i=0;i<32;i++){
 const a=TAU*i/32
 camera.position.set(2.8*sin(a),.0,2.8*cos(a))
 const hit=V(.922*sin(a),0,.922*cos(a)),arc=pilot.contactArc(hit),p=rig.at(arc,0,0)
 const metric=(p)=>p.clone().sub(hit).cross(hit.clone().normalize()).lengthSq()+.013*(p.clone().sub(hit).dot(hit.clone().normalize()))**2
 let delta=metric(p)-Math.min(...Array.from({length:128},(_,j)=>metric(rig.at(j*TAU/128,0,0))))
 assert(delta<.000001);nearStart=Math.min(nearStart,camera.position.distanceTo(p));rays++
}
let placements=0,minRoom=10,maxJump=0
for(let y of [-1.27,-.56,-.363,-.261,.0,.42,.581,1.111,1.588]){
 for(let r of [2.922,3.202,3.664,4.22]){
  let last
  for(let i=0;i<=1440;i++){
    let a=TAU*i/1440
    let p=avoidHardware(V(r*sin(a),y,r*cos(a)),1.23,last)
    const x=cos(.79)*(p.x-2.65)+sin(.79)*(p.z+2.13),z=-sin(.79)*(p.x-2.65)+cos(.79)*(p.z+2.13)
    if(p.y<-.46&&Math.abs(x)<1.44)minRoom=Math.min(minRoom,z-.39)
    if(p.y<.535&&Math.abs(x)<.584)assert(z>.34)
    if(p.z>2.72&&Math.abs(Math.abs(p.x)-1.214)<.121)assert(p.y>.031)
    if(p.z>1.65&&Math.abs(p.x)>1.43&&Math.abs(p.x)<2.15)assert(p.y<.53)
    if(last)maxJump=Math.max(maxJump,last.distanceTo(p))
    last=p;placements++
  }
 }
}
console.log({error,travel,rays,placements,minRoom,maxJump})
assert(minRoom>.13&&maxJump<.12)
await writeFile('review/tracking.json',JSON.stringify({error,travel,rays,placements,minRoom,maxJump},null,2))
