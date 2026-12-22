import {track,spread} from '../src/lantern-paths.js'
import {M_SEC,DEG,angles,makeFall} from '../src/kerr.js'
const test=(s,opts)=>{
 const times=[0]
 for(const v of s){
  const start=times.at(-1)*M_SEC, n=Math.ceil(Math.abs(v-start)/Math.max(1,Math.abs(start)*.055,Number(process.argv[2]||5)))
  for(let i=1;i<=n;i++)times.push((start+(v-start)*i/n)/M_SEC)
 }
 const start=performance.now()
 const data=track(times,opts)
 for(const {tau,r,pt} of data){
  const t=tau*M_SEC
  if(!s.includes(Math.round(t))&&Math.abs(t)>1e-6)continue
  console.log(t.toFixed(3),r.toFixed(5),spread(pt).toFixed(5),pt.map(p=>p.g.toFixed(3)).join(' '),Math.max(...pt.map(p=>p.error)).toExponential(1),Math.max(...pt.map(p=>p.nullError)).toExponential(1),angles(pt[0].d).map(v=>(v/DEG).toFixed(3)))
 }
 console.log(data.length,'rows',(performance.now()-start).toFixed(1),'ms')
}
console.log('horizons',makeFall().duration*M_SEC)
for(const times of [[-46,-60,-183,-1465,-3663],[54,60,126,198,234,238,239],[0]]) {
 try { test(times,times[0]===0?{offset:5*DEG}:{h:.012,tol:1e-9}) } catch(e){console.error(e)}
}
