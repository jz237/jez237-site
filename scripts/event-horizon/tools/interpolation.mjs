// Test the actual interpolated directions, travel times and frequency shifts
// between table knots against newly integrated past light cones.
import {angles,angle,DEG,makeFall,M_SEC} from '../src/kerr.js'
import {lamp,shoot,spread} from '../src/lantern-paths.js'
import {observerSource} from '../src/station.js'
import {tourData,departureOffset} from '../src/film.js'
import {decodeTable,lookup} from '../src/tables.js'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {dist,evidence} from './browser.mjs'
const build=readFileSync(resolve(dist,'index.html'),'utf8').match(/data-build="(\w+)"/)[1]
const read=(path,n)=>{
  const b=readFileSync(resolve(dist,path+'.f64'))
  return decodeTable(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),n)
}
const rows=read('geodesics')
const tables={station:read('station',59),approach:read('approach')}
const fall=makeFall()
const sources=Array.from({length:7},(_,i)=>lamp(.8,i))
let seed=12022026
const rand=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32
const cases=[.04,25.698,28.05,69.88,70.13,114.901,168.75,219.99,220.01,247.07,266.208,275.98,286.53,289.93,290.01,334.5,359.97,419.99,420,420.01,584.52,653.311,658.807,659.99,660.001,672.634,688.78,695.61,711.23,...Array.from({length:72},()=>720*rand())].sort((a,b)=>a-b)
const stats=[]
for(const t of cases){
  const {F,lamps}=tourData(rows,tables,t)
  assert.equal(lamps.length,t>=660||t>=220&&t<=276?8:7,'at '+t+' kinds '+lamps.map(l=>[l.index,l.previous].join('/')).join(','))
  for(const l of lamps){
    const src=l.index===7?observerSource():sources[l.index]
    if(l.previous)src.t-=departureOffset
    const root=shoot(F,src,[...angles(l.d),l.em],{h:.007,tol:1e-9,limit:18})
    assert.ok(root,'t='+t+' lamp '+(l.index+1))
    stats.push({t,lamp:l.index+1,deg:angle(l.d,root.d)/DEG,g:Math.abs(l.g-root.g),time:Math.abs(l.em-root.em),beam:Math.abs(l.beam/root.beam-1)})
  }
}
const metrics={}
for(const k of ['deg','g','time','beam']){
  const s=stats.toSorted((a,b)=>a[k]-b[k])
  metrics[k]={p95:s[Math.floor(s.length*.95)][k],max:s.at(-1)[k],t:s.at(-1).t,n:s.at(-1).lamp}
}
const watch=[-3663,-1465,-183,-46,0,54,126,198,234,fall.atRadius(.46).tau*M_SEC]
const reference=watch.map(s=>({s,r:fall.atTime(s/M_SEC).r,spread:spread(lookup(rows,s/M_SEC).lamps)}))
const summary={build,events:cases.length,images:stats.length,metrics,reference,stats}
mkdirSync(evidence,{recursive:true})
writeFileSync(resolve(evidence,'interpolation.json'),JSON.stringify(summary,null,2))
console.log(cases.length,stats.length,metrics)
console.table(reference)
assert.ok(metrics.deg.max<.05)
assert.ok(metrics.g.max<.01)
