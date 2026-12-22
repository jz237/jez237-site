import {fromEvent,makeFall,DEG,toDir,angles,dot} from '../src/kerr.js'
import {pulsar,east,north,skyAt,findStar} from '../src/sight.js'
console.log(pulsar,east,north)
const f=makeFall()
for(let r of [20,10,3,1.6,1.2,.8,.45]){
 const F=fromEvent(f.atRadius(r))
 const star=findStar(F,pulsar,[Math.PI,0])
 console.log('r',r,star?.seed.map(x=>x/DEG),star?.g)
 if(r!==1.6)continue
 for(let p of [30,0,-30]){
 let line=[]
 for(let i=-180;i<=180;i+=15){
 const c=skyAt(F,toDir(i*DEG,p*DEG))
 const n=c?.n
 line.push(i+' '+(c?[Math.atan2(dot(n,east),dot(n,pulsar))/DEG,Math.asin(dot(n,north))/DEG].map(Math.round).join(',')+' g'+c.g.toFixed(1):' —'))
 }
 console.log(p+'°',line.join(' | '))
 }
}
