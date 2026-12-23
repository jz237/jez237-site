import {Optics} from '../src/gpu.js'
import {frame,fromEvent,photon,toDir,angle,DEG,radius} from '../src/kerr.js'
import {stepper,state} from '../src/hamilton.js'
import {exterior} from '../src/film.js'
import {observatory} from '../src/station.js'
import {patch,findStar,pulsar} from '../src/sight.js'
const gpu=new Optics(document.querySelector('canvas'))
// Independent KS Cartesian integration with three large distant
// cutoffs. Cancel the leading inverse-radius error by extrapolation.
function reference(F,d){
  const X=state(F.x,photon(F,d).p)
  const step=stepper(F.a)
  const distant=T=>radius(step(X,-T,.0012,true).Y,F.a)-T
  const a=distant(1e5),b=distant(2e5),c=distant(4e5)
  return [2*c-b,Math.abs((2*c-b)-(2*b-a))]
}
window.skyCheck=()=>{
 const hits=[]
 for(const [name,F] of [[0,exterior(0)],[66,exterior(66)],[116,exterior(116)],[200,exterior(200)],[240,exterior(240)],[360,exterior(360)],[420,exterior(420)],[600,exterior(600)],[654,exterior(654)],['station',observatory()]]){
   const stars=[pulsar,patch(-.23,.0895,1),patch(.314,.105,1),patch(.123,-.1,1),patch(-.117,-.067,1)]
   const list=stars.map(n=>findStar(F,n,[Math.PI,0],.013)?.seed)
   list.push(...[46,62,81,104,128,170,192,211,254,271,293,312].map((a,i)=>[a*DEG,Math.sin(i*1.02)*.21]))
   for(const [index,p] of list.entries()){
     if(!p)continue
     const [yaw,pitch]=p
     gpu.bind(F,{yaw,pitch,fov:1},1,1,{disk:true,step:.15,limit:184,timed:true})
     gpu.trace(1,1)
     const map=gpu.read()
     if(Math.hypot(...map.slice(0,3))<.5)continue
     const [delay,convergence]=reference(F,toDir(yaw,pitch))
     hits.push({name,index,delay,gpu:map[3],seconds:Math.abs(delay-map[3])*366.3,convergence})
   }
 }
 return hits
}
