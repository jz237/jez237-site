// The first 290 seconds and the exterior coda need their own retarded
// solutions. Continue the seven roots backward along the camera's actual
// worldline. Separately continue all eight forward at the fixed station.
import {exterior} from '../src/film.js'
import {release,stationTrack} from '../src/station.js'
import {angles,DEG,plus} from '../src/kerr.js'
import {lamp,shoot} from '../src/lantern-paths.js'
import {decodeTable,lookup} from '../src/tables.js'
import {readFileSync,writeFileSync} from 'node:fs'
const path=name=>new URL('../assets/'+name,import.meta.url)
const raw=readFileSync(path('geodesics.f64'))
const rows=decodeTable(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength))
const ref=lookup(rows,release.tau)
const sources=ref.lamps.map((l,i)=>lamp(.8,i))
const pack=(t,pt)=>[t,0,0,...pt.flatMap(p=>[...p.d,p.g,p.em,p.beam,p.proper])]
const store=(name,table)=>writeFileSync(path(name),Buffer.from(new Float64Array(table.flat()).buffer))
const opts={h:parseFloat(process.argv[2]||'.014'),tol:4e-8}
let seeds=ref.lamps.map(p=>[...angles(p.d),p.em])
let prev,step=0
let track=[]
function sample(t,last,depth=0){
  const F=exterior(t),images=[]
  for(let j=0;j<sources.length;j++){
    let guess=seeds[j]
    if(prev&&step>0)guess=plus(guess,plus(guess,prev[j],-1),(last-t)/step)
    const res=shoot(F,sources[j],guess,opts)||shoot(F,sources[j],seeds[j],opts)
    if(!res){
      if(depth>8)throw Error('No past image of '+(j+1)+' at '+t+' previous '+seeds[j])
      const mid=(t+last)*.5
      sample(mid,last,depth+1)
      return sample(t,mid,depth+1)
    }
    images.push(res)
  }
  step=last-t
  prev=seeds
  seeds=images.map(p=>p.seed)
  track.push(pack(t,images))
  if(t%50===0)console.log(t,images.map(p=>angles(p.d).map(x=>Math.round(x/DEG)).join('/')).join(' '),images.map(p=>p.g.toFixed(2)).join(' '))
}
console.time('approach')
const keys=Array.from({length:1161},(_,i)=>290-.25*i)
// Resolve fast changes in angular velocity and both endpoints.
for(const p of [0,13,17,22,25,28,31,36,43,70,90,103,132,146,161,177,188,199,211,220,276,290]){
  for(let j=-19;j<=19;j++){
    if(j%5===0)continue
    const t=p+j/20
    if(t>0&&t<290)keys.push(t)
  }
}
keys.sort((a,b)=>b-a)
for(const [i,t] of keys.entries())sample(t,keys[i-1]??t)
store('approach.f64',track.reverse())
const observer=stationTrack(rows,1,46.25,.125,.011)
store('station.f64',observer.map(row=>pack(row.offset,row.images)))
console.timeEnd('approach')
console.log(track.length,'approach samples',observer.length,'station samples')
