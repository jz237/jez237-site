import {orbits,overlaps,cells} from '../src/debris.js'
import {giantRadius,tidalRadius} from '../src/tidal.js'
const settings=JSON.parse(process.argv[2]||'{}')
console.time('parcels')
const x=orbits(settings)
console.timeEnd('parcels')
const {span,critical}=x
console.log({critical,first:span(64)})
console.log({giantRadius,tidalRadius,min:x.min,max:x.max,error:x.error})
console.time('check')
const events=overlaps(x)
console.timeEnd('check')
const groups=[]
for(const e of events){
 if(!groups.length||e.t-groups.at(-1).at(-1).t>1)groups.push([])
 groups.at(-1).push(e)
}
for(const g of groups.slice(0,10)){
 const hi=g.reduce((a,b)=>a.beta>b.beta?a:b),mid=g[g.length>>1]
 console.log(g.length,g[0].t+' - '+g.at(-1).t,'peak',hi.t,hi.r.toFixed(4),hi.beta.toFixed(5),span(hi.i).toFixed(4),span(hi.j).toFixed(4))
 console.log('middle',mid.t,mid.x.toFixed(3),mid.y.toFixed(3),mid.r.toFixed(3),mid.beta.toFixed(5),span(mid.i).toFixed(4),span(mid.j).toFixed(4))
}
