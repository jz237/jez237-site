// Numerical counterparts of the controls the viewer can actually use.
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {dist,evidence,project} from './browser.mjs'
import {Voyage} from '../src/course.js'
import {decodeTable} from '../src/tables.js'
import {outward,compareClocks,dualCrossing,dualEnd} from '../src/experiments.js'
import {DEG,angle,angles,toDir} from '../src/kerr.js'
import {observatory,observerSource} from '../src/station.js'
import {lamp,shoot} from '../src/lantern-paths.js'
const id=readFileSync(resolve(dist,'index.html'),'utf8').match(/data-build="(\w+)"/)[1]
const table=(n,width)=>{
  const b=readFileSync(resolve(project,'assets',n+'.f64'))
  return decodeTable(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),width)
}
const v=new Voyage(table('geodesics'),{approach:table('approach'),station:table('station',59)})
v.start('film')
let previous,peak=0
for(let i=660*60;i<=720*60;i++){
  v.seek(i/60)
  const q=v.guide(),ray=toDir(q.yaw,q.pitch)
  if(previous)peak=Math.max(peak,angle(previous,ray)*60/DEG)
  previous=ray
}
let clockError=0,frequencyError=0
const readings=[]
for(let i=1;i<=180;i++){
  const t=i*.5
  const c=compareClocks(v.fall,v.tables.station,t),l=c.light
  const q=shoot(observatory(c.t),observerSource(),[...angles(l.d),l.em],{h:.009,tol:1e-10})
  assert.ok(q)
  clockError=Math.max(clockError,Math.abs(q.proper-l.proper)*366.3)
  frequencyError=Math.max(frequencyError,Math.abs(q.g-l.g))
  if([dualCrossing,dualEnd,79,90].includes(t))readings.push({t,falling:c.falling,station:c.station,signal:c.received,
    r:c.event.r,emissionRadius:c.emitted.r,g:l.g})
}
assert.ok(clockError<.00006&&frequencyError<.000001)
const flight=[]
for(const burn of [0,.5,1,2,2.3,3.2,4,6,8,12,19,24,null]){
  v.start('escape')
  let last=v.free.F.r
  const advance=(dt,impulse)=>{
    v.advance(dt,impulse)
    assert.ok(v.free.F.r<last)
    last=v.free.F.r
  }
  for(let i=0;i<(burn??32)*10&&!v.ended;i++)advance(.1,outward)
  const t=v.free.elapsed,left=v.scene().left
  while(!v.ended&&v.free.elapsed<800)advance(.4)
  assert.ok(v.ended)
  const error=Math.abs(v.free.elapsed-t-left)
  assert.ok(error<.01)
  flight.push({burn,elapsed:v.free.elapsed,coast:left,error,peak:v.test.peak})
}
v.start('alignment')
const offsets=[]
for(let i=0;i<7;i++){
  const signed=[]
  for(const sign of [-1,1]){
    v.test.reset();v.test.adjust(i,5*sign)
    const s=v.test.view(v),l=s.lamps[i]
    const q=shoot(s.F,lamp(.8,i,5*sign*DEG),l.seed,{h:.007,tol:3e-11})
    assert.ok(q)
    const error=angle(l.d,q.d)/DEG
    assert.ok(error<1e-5)
    signed.push({offset:5*sign,angle:s.angle,error})
  }
  offsets.push(signed)
}
const report={build:id,peak,clockError,frequencyError,readings,flight,offsets}
console.log(report)
mkdirSync(evidence,{recursive:true})
writeFileSync(resolve(evidence,'experiments.json'),JSON.stringify(report,null,2))
