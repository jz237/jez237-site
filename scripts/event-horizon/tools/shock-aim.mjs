// Solve the direct photon from representative stream crossings to
// the stationary eye, for camera composition only.
import {DEG,frame,angles,unit,plus,dot} from '../src/kerr.js'
import {orbits,overlaps} from '../src/debris.js'
import {shoot} from '../src/lantern-paths.js'
import {worldState} from '../src/dynamics.js'
import {fixed} from '../src/station.js'
const {r=45,theta=59,psi=60}=JSON.parse(process.argv[2]||'{}')
const F=fixed(frame(r,theta*DEG,psi*DEG,.8))
const events=overlaps(orbits())
for(let k=0;k<events.length;k++){
  if(k%12&&k<163)continue
  const e=events[k]
  const O=fixed(frame(e.r,Math.PI/2,Math.atan2(e.y,e.x),.8))
  const source={X:worldState(O),t:0,a:.8}
  const d=plus(O.x,F.x,-1)
  F.t=Math.hypot(...d)+5
  let seed=[...angles(unit(F.basis.map(w=>dot(d,w)))),0]
  let p
  for(let i=0;i<6;i++){
    p=shoot(F,source,seed,{h:.010,tol:3e-8})
    if(!p)break
    F.t-=p.em
    seed=p.seed.slice();seed[2]=0
    if(Math.abs(p.em)<1e-6)break
  }
  if(p)console.log([e.t,F.t+e.t,...angles(p.d).map(x=>x/DEG),e.beta,e.x,e.y].map(x=>x.toFixed(2)).join(' '))
  else console.log('failed',e.t)
}
