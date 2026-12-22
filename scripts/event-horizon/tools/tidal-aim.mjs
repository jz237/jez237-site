import {DEG,frame,angles,unit,plus,dot} from '../src/kerr.js'
import {sampleStar} from '../src/tidal.js'
import {shoot} from '../src/lantern-paths.js'
import {fixed} from '../src/station.js'
import {writeFileSync} from 'node:fs'
// Calculate the guide from the direct light of the central parcel,
// independent of the renderer. No sky or object positions are fitted.
const {r=45,theta=59,psi=60,out=false}=JSON.parse(process.argv[2]||'{}')
const F=fixed(frame(r,theta*DEG,psi*DEG,.8))
const S=sampleStar(.971,.003,.72),source={X:S.parcel(0),t:0,a:.8}
const d=plus(source.X.slice(0,3),F.x,-1)
let seed=[...angles(unit(F.basis.map(e=>dot(d,e)))),-23]
const rows=[]
let last
for(let t=12;t<=250;t+=.5){
  F.t=t
  const guess=last?plus(seed,plus(seed,last,-1)):seed
  const q=shoot(F,source,guess,{h:.009,tol:1e-8})||shoot(F,source,seed,{h:.01,tol:3e-8})
  if(!q){console.log('failed',t,guess);break}
  last=seed;seed=q.seed
  const [yaw,pitch]=angles(q.d).map(x=>x/DEG)
  rows.push([t,yaw,pitch,q.r,q.g,q.em])
  if(t%10===0)console.log(t,'r',q.r.toFixed(2),'direction',yaw.toFixed(3),pitch.toFixed(3),'g',q.g.toFixed(3),'em',q.em.toFixed(2))
}
if(out)writeFileSync(new URL('../src/aim.json',import.meta.url),JSON.stringify({r,theta,psi,rows:rows.map(row=>row.map(x=>+x.toFixed(7)))})+'\n')
