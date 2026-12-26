import {makeFall,DEG,SPIN,clamp,fromEvent,frame,metric,position,boost,velocityIn,scale,plus,M_SEC,THETA,angles,toDir} from './kerr.js'
import {platform,release,observatory,fixed} from './station.js'
import {changeFrameImage} from './dynamics.js'
import {lookup} from './tables.js'
import {curve,rad,smooth,mix} from './composition.js'

const pos=[[0,52,90,-19.7],[13,52,90,-17.7],[17,52,90,-14.3],[22,52,90,-10.67],
  [25,52,90,-9.46],[28,52,90,-9.2],[31,52,90,-8.94],[36,52,90,-5.28],[43,52,90,-3.12],
  [70,52,90,-3.12],[90,45.5,88.1,9.6],[103,41,87.3,17],[132,41,87.3,17],
  [146,32,83.2,12.9],[161,19.2,81,6.3],[177,12.8,85.13,3.2],[188,10.9,86.8,-.52],
  [199,9.7,85.83,-5.81],[211,8.81,82,-8.55],[220,platform.r,80,platform.psi/DEG]]
const fall=makeFall(),platformRate=observatory().u[3]
const delta=release.tau-platform.tau
const startKS=platform.t-delta*platformRate
const stationRate=.59
const dropStart=startKS-stationRate*56
const ramp=(x,h)=>{
  const s=clamp(x/h,0,1)
  return h*s**3*(1-.5*s)+Math.max(0,x-h)
}
const approxKS=t=>dropStart+(t-220)*1.58+1.37*(ramp(t-69,6)-ramp(t-148,12)-82)
const orbit=t=>{
  let [r,theta,psi]=curve(pos,t)
  // Smooth the approach to both ends of the locked-off view. At rest
  // d(position)/dt must vanish before the camera can hold the framing.
  if(t>86&&t<148){
    const w=smooth(Math.min(t-86,148-t)/6)
    for(const s of [-3,-2,-1,1,2,3]){
      const h=[0,.226,.109,.035][Math.abs(s)]*w
      const here=curve(pos,t),near=curve(pos,t+s)
      r+=(near[0]-here[0])*h
      theta+=(near[1]-here[1])*h
      psi+=(near[2]-here[2])*h
    }
  }
  // Speed up only the exterior tour. Acceleration follows the spline in
  // space. The four-velocity below is computed from that actual tangent.
  let time=approxKS(t)
  if(t<70){
    // Brake in physical time at the endpoints of the alignment.
    time=approxKS(70)+(t-70)*.124+4.46*(psi+3.12)
      +2.2*(ramp(t-31,10)-ramp(39,10))+1.8*(t-ramp(t,12)-6)
  }
  return {r,theta:theta*DEG,psi:psi*DEG,a:SPIN,t:time}
}
export function exterior(t) {
  if(t<220){
    const e=orbit(t),F=fromEvent(e)
    const at=t=>{
      const x=orbit(t)
      return [...position(x.r,x.theta,x.psi,x.a),x.t]
    }
    const dir=plus(at(t+.001),at(t-.001),-1)
    const norm=-F.m.inner(dir,dir)
    if(!(norm>0))throw Error('Exterior camera exceeded light speed at '+t)
    return boost(F,velocityIn(F,scale(dir,1/Math.sqrt(norm))))
  }
  if(t<276)return observatory(startKS+stationRate*(t-276))
  if(t<290){
    const s=(t-276)/14
    const E=fall.atTime(platform.tau+delta*s*s)
    E.t-=delta*platformRate*(1-s)**2
    const F=fromEvent(E)
    const d=plus(scale(F.u,s),[0,0,0,platformRate],1.-s)
    const u=scale(d,1/Math.sqrt(-F.m.inner(d,d)))
    return boost(F,velocityIn(F,u))
  }
  return fromEvent(fall.atTime(filmTau(t)))
}
export function filmTau(t){
  if(t>=360)return (t-420)/M_SEC
  // Time lapse eases to unit watch speed with zero curvature at 06:00.
  const h=70,s=(t-290)/h
  const a=release.tau,b=-60/M_SEC
  const da=delta*2/14*h,db=h/M_SEC
  return a+(b-a)*s**3*(10-15*s+6*s*s)+da*s*(1-s)**3*(1+3*s)
    -db*s**3*(1-s)*(1+3*(1-s))
}
export const departureOffset=46.8
export function stationTime(t) {
  return curve([[660,15.8],[662,16.4],[670,21.2],[678,26.9],[686,32.3],[690,34.75],[693,36.65],[704,40.5],[720,41.23]],t)[0]
}
// Keys are director's choices, in degrees. Radii, directions to each
// emitter, beam areas and colours are calculated separately.
export const overture=[
  [0,-87,2,14,-7],[4,-86.72,3.7,15.8,-5],[10,-85.8,3.6,29,-2],[14,-69,1.6,48,0],
  [19,6,.3,48,0],[22,11,0,44,0],[28,12.12,0,42.5,0],[34,12.1,0,48,0],
  [39,9.5,-1,58,-1],[44,52,1,70,-3],[51,150,9,57,-2],[55,170.1,14.2,21,-.5],[58.7,172.80,14.74,10.9,0],
  [60.2,173.11,14.77,11.1,0],[62.5,175.1,13.96,17,0],
  [66,185.963998,10.114174,38,0],[69,185.963998,10.114174,38,0],[72,194,10.25,51,0],[81,292,5,65,-1],[90,359,1,48,-4],
  [103,362.15,.5,28.6,-10],[115,362.1,.5,27.1,-12],[131,362.05,.5,26.9,-12.3],[141,357,.6,31,-5],
  [150,356,0,34,7],[158,344,-2,50,2],
  // Follow the same loop at r = 13.25 from first heating to fallback.
  [162,329,-10,46,0],[164,326,-14,29,-1],[165.6,326,-17.2,27,-2],
  [167,329,-19,34,-3],[168,332,-22.6,42,-4],[169.6,336,-29,55,-4],
  [171,336,-35,63,-3],[173,332,-39,72,-2],[174.6,335,-34,78,-1],
  [176,336,-25,70,-2],[179,323,-22,37,-6],[184,329,-23,34,-6],[188,336,-17,40,-6],[194,352,-5,51,-6],[205,372,6,67,3],[215,373,4,64,2],
  [220,367,0,55,1],[228,354,0,36,0],[238,358,1,32,0],[247,363,1,39,0],
  [253,369,2,47,0],[258,348,3,65,0],[266,273,2,86,0],[274,249,-3.2,84,0],[285,280,-2,87,0],
  [290,293,-2,79,0],[300,301,-.5,76,0],[313,314,0,73,0],[325,339,3,75,-3],
  [336,357,1,87,-7],[350,364,2,103,-8],[360,357,1,109,-6]
]
export const interior=[
  [490,182,1,52,0],[496,180,.5,51,0],[506,194,6,48,2],[518,212,10,55,3],
  [529,229,11,57,4],[540,248,8,60,2],[552,272,5,49,0],[561,274.4,3.6,27,0],
  [568,274.8,-5.75,13,0],[573,274.66,-5.9,12.4,0],[582,269,3.5,49,-2],
  // Leave the stamp and follow the light underneath the disk before
  // turning back to the shadow. Stay on the same falling world line.
  [591,251,-8,62,-4],[601,236,-31,70,-5],[610.583835,233.54916,-48.45783,66,0],
  [619,250,-40,78,4],[632,310,-6,105,2],[643,370,4,111,-1],[651,378,4,115,0],[660,375,4,117,0]
]
// At 01:06 and 11:53, solve the direction to the pulsar and register
// the apparent midpoint of the close pair. The two observers have
// different aberration, so the second view needs a slightly longer lens.
export const coda=[
  [660,-14.4,.8,39,.8],[664,-12,.4,34,1],[670,-7,-.5,28,1],
  [677,.25,-.35,23,1],[681,6.6,.31,16,0],[685,14.36,1.41,9.4,0],
  [688,17.15,2.17,5.5,0],[690,18.77,2.79,5.5,0],[692.5,20.86,3.83,5.5,0],
  [696,30,5.1,16,0],[700,57,5.6,39,1],[705,112,5.4,58,2],
  [710,166,1.8,41,0],[713,179.900044,.311509,34.052851,-.124571],
  [720,179.900044,.311509,34.052851,-.124571]
]
export function guidedFilm(t,crossing){
  if(t>=660)return rad(...curve(coda,t))
  if(t<360){
    const q=curve(overture,t)
    if(t>70)q[0]-=360
    return rad(...q)
  }
  return rad(...curve(crossing.concat(interior),t))
}
// An earlier lamp makes the same plunge one coordinate-time offset
// before the observer. Its pulses are periodic on the emitter's watch.
export function tourData(rows,tables,t) {
  let F,lamps,left,pg,phase,beat8,clock
  if(t<290){
    F=exterior(t)
    lamps=lookup(tables.approach,t)?.lamps??[]
    if(t>=220 && t<=276) {
      const lag=F.t-platform.t+departureOffset
      const visible=lookup(tables.station,lag)?.lamps[7]
      if(visible){
        beat8=visible.proper*4.75
        const blink=(.5+.5*Math.cos(2*Math.PI*beat8))**8
        lamps.push({...visible,previous:true,em:visible.em-departureOffset,area:9260,amp:smooth((visible.proper+4.928)/.49)*(.28+blink)})
      }
    }
    left=290-t
    clock='UNTIL RELEASE'
  }else if(t<660) {
    F=exterior(t)
    const light=lookup(rows,F.tau)
    lamps=light?.lamps??[]
    pg=light?.pg
    phase=light?.phase*M_SEC
    left=(fall.duration-F.tau)*M_SEC
  }else{
    const elapsed=stationTime(t)
    F=observatory(platform.t+elapsed)
    lamps=lookup(tables.station,elapsed)?.lamps??[]
    pg=F.u[3]
    phase=pg*(t-660)
    left=720-t
    clock='TO END'
  }
  if(t<360){
    const start=lookup(rows,-60/M_SEC)
    const x=Math.min(1,(360-t)/70)
    // Join the projection-time music to the true pulsar phase and slope.
    pg=start.pg+(1.-start.pg)*smooth(x)
    phase=start.phase*M_SEC+(t-360)+(1.-start.pg)*70*(x-x*x*x+.5*x*x*x*x)
  }
  return {F,lamps,left,pg,phase,clock,beat8}
}
export function preshow(t){
  return {companion:t<660,companionYaw:-64*DEG*smooth((t-185)/35)*(1-smooth((t-291)/54)),
    focus:t<13.6?1.-smooth((t-8.9)/4.7):0,
    defocus:smooth((t-9.2)/4.8)*(1.-smooth((t-14.4)/5.6)),
    fade:t<660?smooth(t/2.85):smooth((t-661.15)/1.25)*(1.-smooth((t-717.5)/2.5))}
}
