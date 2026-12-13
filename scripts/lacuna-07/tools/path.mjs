import {V,TAU,POST,SPARS,RAIL,PI,sin,cos} from '../app/core.js'
import {avoidHardware,bridge} from '../app/control.js'
import {writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
let min=Infinity,worst=0,segments=0
const pose=(a,r,y=0)=>({eye:V(r*sin(a),y,r*cos(a)),aim:V(0,.1,.2),fov:32,focus:2,aperture:1})
for(let i=0;i<32;i++){
 let start=pose(i*.344,1.036+i%6*.57,.03)
 for(let j=0;j<16;j++){
  let end=pose(i*.344-PI+j*PI/8,1.044+j%5*.75,.68)
  let last=start.eye
  for(let k=0;k<=120;k++){
   const p=bridge(start,end,k/120).eye
   min=Math.min(min,Math.hypot(p.x,p.z))
   worst=Math.max(worst,p.distanceTo(last))
   last=p
  }
  assert(last.distanceTo(end.eye)<1e-5)
  segments++
 }
}
let column=Infinity,lamp=Infinity,count=0
for(let k=0;k<3;k++){
 let a=POST+k*TAU/3
 for(let j=0;j<=202;j++){
   let light=j/202*TAU
   for(let y of [.07,1.15,1.29,1.346,1.412,1.467])for(let obs of [a,light])for(let rad of [1.54,1.625,1.75,1.82,1.856,1.87,1.92]){
    let p=avoidHardware(pose(obs,rad,y).eye,light)
    if(y>1.248&&y<1.444)assert(Math.hypot(Math.hypot(p.x,p.z)-RAIL,y-1.346)>.09798)
    column=Math.min(column,Math.hypot(p.x-SPARS*sin(a),p.z-SPARS*cos(a)))
    lamp=Math.min(lamp,Math.hypot(p.x-RAIL*sin(light),p.z-RAIL*cos(light)));count++
   }
 }
}
console.log({min,worst,segments,column,lamp,count})
assert(min>=1.021&&worst<.105&&column>.18&&lamp>.136)
await writeFile('review/path.json',JSON.stringify({min,worst,segments,column,lamp,count},null,2))
