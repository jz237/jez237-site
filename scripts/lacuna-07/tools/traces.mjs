import {T,V,TAU,wrap} from '../app/core.js'
import {memory,conduct} from '../app/director.js'
import {Ribbon} from '../app/rig.js'
import {Fluid} from '../app/water.js'
import {ridgePoint} from '../app/maps.js'
import assert from 'node:assert/strict'
import {writeFile} from 'node:fs/promises'
const rig=new Ribbon(),g=new T.Group(),inscription=new Fluid(g,{},rig),m=memory()
const active=new Set(),tip=new T.Matrix4(),point=V()
let sampled=0,peak=0,contact=0,maxError=0,pane=0
for(let f=12;f<45;f+=.045){
 const s=conduct(f,f,m)
 rig.update(s)
 inscription.update(s,1080)
 const {tips,braid}=inscription
 if(!tips.visible){if(f<13)pane++;continue}
 for(let j=0;j<12;j++){
  tips.getMatrixAt(j,tip);point.setFromMatrixPosition(tip)
  const r=Math.hypot(point.x,point.z)
  peak=Math.max(peak,r)
  if(r>.884496){
   let d=Math.min(.99999,Math.max(0,s.trace*12-j))*3
   let [x,y]=ridgePoint(3*j+Math.floor(d),d%1)
   const aim=(1.21/1536)
   let e1=.8845*wrap(Math.atan2(point.x,point.z)-x*aim/12.1-.0005)
   let e2=point.y-.0402+y*aim/10.2
   contact++;maxError=Math.max(maxError,Math.hypot(e1,e2))
   active.add(j)
  }
 }
 for(let i=0;i<braid.pts.count;i+=6){
  peak=Math.max(peak,Math.hypot(braid.pts.getX(i),braid.pts.getZ(i)))
  sampled++
 }
}
const q={leads:active.size,positions:sampled,contacts:contact,maxErrorMeters:maxError,largestRadiusMeters:peak,outerInnerSeparationMeters:.922-.885}
console.log(q)
assert(active.size===12&&pane>20&&maxError<.00001&&peak<.8858)
await writeFile('review/traces.json',JSON.stringify(q,null,2))
