import {SPIN,DEG,M_SEC,clamp,dot,angles,fromEvent} from './kerr.js'
import {platform,observatory} from './station.js'
import {lookup} from './tables.js'
import {shoot,lamp,spread} from './lantern-paths.js'
import {curve,rad,smooth} from './composition.js'

export const names={dual:'Two clocks',alignment:'Move the seven',escape:'Try to escape',tide:'Sacrifice a star'}
export const isTrial=mode=>['dual','alignment','escape'].includes(mode)
export const dualCrossing=40,dualEnd=56,dualLength=90
export const launchWindow=30
export const escapeRadius=1.312
export const outward=[0,0,-1]
export const stacked=aspect=>aspect<1.16
export const splitAspect=aspect=>stacked(aspect)?aspect*2:aspect/2

// The station's proper time is its elapsed KS time divided by its
// constant dt/dτ. The falling clock has a different, variable rate.
const stationRate=observatory().u[3]
export function compareClocks(fall,rows,time){
  const last=fall.atRadius(fall.marks.inner)
  const lag=curve([[0,1.26],[6,2.44],[18,8.62],[30,12.43],
    [dualCrossing,-platform.t],[dualEnd,last.t-platform.t],
    [60,15.9],[68,21.8],[78,30.2],[85,35.64],[90,38.75]],time)[0]
  const t=platform.t+lag
  // Invert the *actual* world line, never interpolate a movie frame.
  let a=last.r,b=platform.r
  for(let i=0;i<38;i++){
    const r=(a+b)/2
    if(fall.atRadius(r).t>t)a=r
    else b=r
  }
  const event=time>=dualEnd?last:fall.atRadius(time===dualCrossing?fall.marks.outer:(a+b)/2)
  const light=lookup(rows,lag).lamps[7]
  const emitted=fall.atTime(light.proper)
  return {event,t,lag,light,emitted,ended:time>=dualEnd,
    crossing:(0-platform.tau)*M_SEC,
    station:lag*M_SEC/stationRate,falling:(event.tau-platform.tau)*M_SEC,
    received:(light.proper-platform.tau)*M_SEC}
}
const adjust=(fov,aspect)=>Math.min(122,2*Math.atan(Math.tan(.5*fov*DEG)/Math.min(1,aspect))/DEG)
export function dualView(v){
  const t=v.t,aspect=splitAspect(v.aspect)
  const aim=v.cutout?.signal??.5
  const key=[t,aspect,v.comfort,aim].join(',')
  if(v.test.cache?.key===key)return v.test.cache
  const clock=compareClocks(v.fall,v.tables.station,t)
  const {light,event}=clock
  const [yaw,pitch]=angles(light.d)
  const fov=curve([[0,76],[17,67],[37,53],[56,40],[66,30],[76,17],[81,9.2],[83,9.2],[86,23],[90,68]],t)[0]
  const release=smooth((t-82)/8)
  const field=adjust(fov,aspect)
  const shift=Math.atan((1.-2.*aim)*Math.tan(.5*field*DEG))
  const remote={yaw:yaw*(1.-release),pitch:(pitch-shift)*(1.-release),fov:field,roll:0}
  const eye=curve([[0,-86.1,3.6,49],[8,-82,3.2,55],[23,-75,4.5,70],
    [39,-74,5.2,72],[45,-75,4.6,69],[54,-81.5,3.6,59],[56,-81.5,3.6,59]],t)
  const camera=rad(eye[0],eye[1],adjust(eye[2],aspect))
  const station=observatory(clock.t)
  const F=fromEvent(event)
  return v.test.cache={key,F,clock,camera,remote,station}
}

// Re-solve the retarded emission event for each altered world line.
// Obtain the physical source by an axial rotation of its original
// initial data. The unaltered track supplies a starting guess only.
export class Alignment {
  constructor(){
    this.delta=Array(7).fill(0)
    this.sources=Array(7).fill(null)
    this.selected=0
  }
  adjust(i,x){
    if(!Number.isInteger(i)||i<0||i>6||!Number.isFinite(x))return
    const n=Math.round(clamp(x,-5,5)*10)/10
    if(this.delta[i]===n)return
    this.delta[i]=n
    this.sources[i]=n?lamp(SPIN,i,n*DEG):null
    this.cache=this.meeting=this.envelope=null
  }
  reset(){for(let i=0;i<7;i++)this.adjust(i,0)}
  solve(v,t){
    const tau=(t-420)/M_SEC,F=fromEvent(v.fall.atTime(tau))
    const base=lookup(v.defaultRows,tau)
    const lamps=base.lamps.map(l=>{
      const source=this.sources[l.index]
      if(!source)return l
      const seed=[...angles(l.d),l.em]
      const q=shoot(F,source,seed,{h:.015,tol:1e-9})||
        shoot(F,source,seed,{h:.009,tol:1e-10,limit:22})
      if(!q)throw Error('No light path found for lantern '+(l.index+1))
      return {...q,index:l.index}
    })
    const axes=lamps.map(l=>angles(l.d))
    const bounds=[0,1].map(k=>{
      const values=axes.map(d=>d[k]),a=Math.min(...values),b=Math.max(...values)
      return [(a+b)*.5,(b-a)/DEG]
    })
    return {F,base,lamps,angle:spread(lamps),bounds}
  }
  view(v){
    const {t,aspect,cutout}=v
    if(this.cache?.t===t&&this.cache.aspect===aspect&&this.cache.cutout===cutout)return this.cache
    this.meeting??=this.solve(v,420)
    const current=t===420?this.meeting:this.solve(v,t)
    // Follow the centre of the constellation, keeping magnification
    // fixed throughout a replay, including the moment of alignment.
    if(!this.envelope){
      const bounds=[this.meeting,...v.range.map(at=>this.solve(v,at))].map(s=>s.bounds)
      this.envelope=[0,1].map(i=>Math.max(...bounds.map(b=>b[i][1])))
    }
    const [x,y]=this.envelope,[a,b]=current.bounds
    const {center=.471,room=.51}=cutout??{}
    const fov=clamp(Math.max((x+.20)*1.38/aspect,(y+.15)*1.37/room),2.99,122)
    // Offset the optical axis for the available screen, leaving the
    // geodesic directions and the fixed replay focal length untouched.
    const shift=Math.atan((1.-2.*center)*Math.tan(.5*fov*DEG))
    const camera={yaw:a[0],pitch:b[0]-shift,fov,roll:0}
    return this.cache={...current,camera,t,aspect,cutout,meeting:this.meeting.angle}
  }
}
export function escapeData(F,baseline){
  const gradient=F.m.grad
  const dr=dot(F.u,gradient)
  // A future light ray may point anywhere on the unit sphere of the
  // ship. The extremum of dr is the norm of the spatial projection.
  const cone=dr+Math.hypot(...F.basis.map(axis=>dot(axis,gradient)))
  return {dr,cone,beta:F.speed??0,baseline}
}
