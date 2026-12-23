// The launch editor uses 0.1° detents. Save what the player actually
// computes at each setting so a second solver can verify the sky directions.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {dist,evidence,project} from './browser.mjs'
import {decodeTable} from '../src/tables.js'
import {Voyage} from '../src/course.js'
import {compareClocks} from '../src/experiments.js'
import {angle,DEG} from '../src/kerr.js'
const table=(name,width=52)=>{
  const b=readFileSync(resolve(project,'assets',name+'.f64'))
  return decodeTable(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),width)
}
const build=readFileSync(resolve(dist,'index.html'),'utf8').match(/data-build="(\w+)"/)[1]
const v=new Voyage(table('geodesics'),{approach:table('approach'),station:table('station',59)})
v.start('alignment')
const settings=[]
for(let i=0;i<7;i++){
  const row=[]
  v.test.reset()
  for(let n=-50;n<=50;n++){
    v.test.adjust(i,n/10)
    const view=v.test.view(v)
    const {d,g,em}=view.lamps[i]
    assert(Number.isFinite(g)&&g>0&&em<0)
    if(n!==0)assert(view.angle>.001)
    if(row.length)assert(angle(row.at(-1).d,d)/DEG<.3)
    row.push({deg:v.test.delta[i],d,g,em,spread:view.angle})
  }
  settings.push(row)
}
const station=[0,5,10,15,20,25,30,35,40,45,50,55,56,60,65,70,75,79,80,85,90].map(t=>{
  const clock=compareClocks(v.fall,v.tables.station,t)
  const {g,d,em}=clock.light
  return {t,ks:clock.t,g,d,em,r:clock.emitted.r,seen:clock.received,station:clock.station,falling:clock.falling}
})
mkdirSync(evidence,{recursive:true})
writeFileSync(resolve(evidence,'editor-sweep.json'),JSON.stringify({build,settings,station}))
console.log(build,settings.flat().length,'individual launch settings,',station.length,'station signals')
