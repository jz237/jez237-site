// A powered observing platform is fixed in Kerr–Schild coordinates.
// The fall begins at r = 8.23 after a short powered departure.
import {SPIN,makeFall,fromEvent,frame,DEG,M_SEC,boost,velocityIn,unit,angles} from './kerr.js'
import {worldState,changeFrameImage} from './dynamics.js'
import {lamp,shoot} from './lantern-paths.js'
import {lookup} from './tables.js'
export const release=makeFall().atRadius(8.23)
export const platform=makeFall().atRadius(8.65)
export function fixed(F){
  const u=[0,0,0,1/Math.sqrt(1-F.m.f)]
  return boost(F,velocityIn(F,u))
}
export function observatory(t=platform.t){
  return fixed(fromEvent({...platform,t}))
}
export function observerSource(){
  return {X:worldState(frame(1.6)),a:SPIN,t:0}
}
export function stationTrack(defaultRows,sign=1,length=50,delta=.12,h=.017){
  const rows=[],rain=fromEvent(platform),O=observatory()
  const sources=Array.from({length:7},(_,i)=>lamp(SPIN,i))
  const initial=lookup(defaultRows,platform.tau)
  const seeds=initial.lamps.map(l=>[...angles(changeFrameImage(rain,O,l).d),l.em])
  if(sign>0){
    const v=velocityIn(O,rain.u)
    sources.push(observerSource())
    seeds.push([...angles(unit(v)),platform.t+.035])
  }
  let last
  for(let i=0;i<=length/delta;i++){
    const offset=sign*(sign>0?Math.max(.06,delta*i):delta*i)
    const F=observatory(platform.t+offset)
    const images=[]
    for(let j=0;j<sources.length;j++){
      const guess=seeds[j]
      let res
      if(last&&i>1){
        const seed=guess.map((x,k)=>x+(x-last[j][k]))
        res=shoot(F,sources[j],seed,{h,tol:1e-9})
      }
      res=res||shoot(F,sources[j],guess,{h,tol:1e-9})
      if(!res)throw Error('Lost station image '+(j+1)+' at offset '+offset+' from '+guess)
      images.push(res)
    }
    last=seeds.slice()
    for(let j=0;j<images.length;j++)seeds[j]=images[j].seed
    rows.push({offset,F,images})
  }
  return rows
}
